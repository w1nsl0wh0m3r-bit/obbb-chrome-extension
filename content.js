// OBBB Tax Savings Calculator - Content Script
console.log('OBBB Tax Savings Calculator loaded on:', window.location.hostname);

// Salary detection patterns
const salaryPatterns = [
  /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(?:\/\s*(?:hour|hr|h))/gi,     // $45/hr, $22.50/hour
  /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(?:per\s+hour)/gi,             // $45 per hour
  /\$(\d{1,3}(?:,\d{3})*)\s*(?:\/\s*(?:year|yr|annually?))/gi,          // $85,000/year
  /\$(\d{1,3}(?:,\d{3})*)\s*(?:per\s+year|annually?)/gi,               // $85,000 per year
  /\$(\d{1,3}(?:,\d{3})*)\s*(?:\/\s*(?:month|mo))/gi,                  // $7,000/month
  /\$(\d{1,3}(?:,\d{3})*)\s*(?:per\s+month)/gi,                        // $7,000 per month
  /\$(\d{1,3}(?:,\d{3})*)\s*(?:k|K)\b/g,                               // $85k, $85K
  /(\d{1,3}(?:,\d{3})*)\s*(?:k|K)\s*(?:\/\s*(?:year|yr|annually?))?/g, // 85k, 85K/year
  /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*-\s*\$?(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(?:\/\s*(?:hour|hr|h))/gi, // $22-28/hour
  /\$(\d{1,3}(?:,\d{3})*)\s*-\s*\$?(\d{1,3}(?:,\d{3})*)\s*(?:\/\s*(?:year|yr))?/gi // $60,000-$80,000/year
];

// Tips-eligible job keywords
const tipsEligibleKeywords = [
  'server', 'bartender', 'waitress', 'waiter', 'delivery', 'driver',
  'restaurant', 'food service', 'hospitality', 'barista', 'cashier'
];

// Storage for dismissed tooltips
let dismissedTooltips = new Set();

// Load dismissed tooltips from storage
chrome.storage.local.get(['dismissedTooltips'], function(result) {
  if (result.dismissedTooltips) {
    dismissedTooltips = new Set(result.dismissedTooltips);
  }
});

function calculateOBBBSavings(salaryText) {
  const text = salaryText.toLowerCase();
  let savings = 0;
  let warning = '';
  
  // Extract numeric values
  const matches = salaryText.match(/\d{1,3}(?:,\d{3})*/g);
  if (!matches) return { savings: 0, warning: '' };
  
  const numbers = matches.map(m => parseInt(m.replace(/,/g, '')));
  
  if (text.includes('/hour') || text.includes('/hr') || text.includes('per hour')) {
    // Hourly wage calculation
    const hourlyWage = Math.max(...numbers);
    if (hourlyWage > 0) {
      // Assume 500 OT hours at 1.5x rate
      const otHours = 500;
      const otRate = hourlyWage * 1.5;
      const otPay = otHours * otRate;
      
      // Cap deduction at $12.5K, apply 22% tax bracket
      const deduction = Math.min(otPay, 12500);
      savings = Math.round(deduction * 0.22);
      
      // Check for tips eligibility
      const isTipsEligible = tipsEligibleKeywords.some(keyword => 
        document.body.textContent.toLowerCase().includes(keyword)
      );
      
      if (isTipsEligible) {
        // Add estimated tips deduction (conservative estimate)
        const tipsDeduction = Math.min(3000, deduction); // Additional tips deduction
        savings += Math.round(tipsDeduction * 0.22);
      }
    }
  } else if (text.includes('/year') || text.includes('annually') || text.includes('/month') || text.includes('k')) {
    // Annual salary calculation
    let annualSalary = Math.max(...numbers);
    
    // Convert monthly to annual if needed
    if (text.includes('/month') || text.includes('per month')) {
      annualSalary *= 12;
    }
    
    // Convert K notation
    if (text.includes('k') && annualSalary < 1000) {
      annualSalary *= 1000;
    }
    
    if (annualSalary > 50000) {
      // Conservative estimate for salaried workers
      savings = 2750; // Up to $2,750 standard estimate
      
      if (annualSalary > 150000) {
        warning = 'Phase-out applies';
        savings = Math.round(savings * 0.5); // Reduce savings due to phase-out
      }
    }
  }
  
  return { savings, warning };
}

function createTooltip(element, salaryText) {
  const calculation = calculateOBBBSavings(salaryText);
  
  if (calculation.savings === 0) return;
  
  const tooltipId = `obbb-tooltip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Check if this element already has a tooltip
  if (element.querySelector('.obbb-tooltip')) return;
  
  const tooltip = document.createElement('div');
  tooltip.className = 'obbb-tooltip';
  tooltip.id = tooltipId;
  
  const savingsText = calculation.savings >= 1000 
    ? `$${(calculation.savings/1000).toFixed(1)}K` 
    : `$${calculation.savings}`;
  
  tooltip.innerHTML = `
    <div class="obbb-tooltip-content">
      <span class="obbb-close">×</span>
      <div class="obbb-savings">💰 OBBB Savings: ~${savingsText}/year</div>
      ${calculation.warning ? `<div class="obbb-warning">${calculation.warning}</div>` : ''}
      <div class="obbb-cta">Click to calculate your exact savings</div>
    </div>
  `;
  
  // Position tooltip near the salary text
  const rect = element.getBoundingClientRect();
  tooltip.style.position = 'absolute';
  tooltip.style.top = `${rect.bottom + window.scrollY + 5}px`;
  tooltip.style.left = `${rect.left + window.scrollX}px`;
  tooltip.style.zIndex = '10000';
  
  // Close button functionality
  const closeBtn = tooltip.querySelector('.obbb-close');
  closeBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    tooltip.remove();
    // Remember this dismissal
    dismissedTooltips.add(salaryText);
    chrome.storage.local.set({
      dismissedTooltips: Array.from(dismissedTooltips)
    });
  });
  
  // Click to open calculator
  tooltip.addEventListener('click', function(e) {
    if (e.target === closeBtn) return;
    e.preventDefault();
    e.stopPropagation();
    window.open('https://obbbtaxguide.com/calculator', '_blank');
  });
  
  document.body.appendChild(tooltip);
  
  // Auto-remove after 10 seconds
  setTimeout(() => {
    if (tooltip && tooltip.parentNode) {
      tooltip.remove();
    }
  }, 10000);
}

function scanForSalaries() {
  // Don't scan if user has dismissed tooltips recently
  const currentUrl = window.location.href;
  
  // Get all text nodes in the document
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: function(node) {
        // Skip script, style, and other non-visible elements
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        
        const style = window.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden') {
          return NodeFilter.FILTER_REJECT;
        }
        
        const tagName = parent.tagName.toLowerCase();
        if (['script', 'style', 'meta', 'head'].includes(tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        
        return NodeFilter.FILTER_ACCEPT;
      }
    },
    false
  );
  
  const textNodes = [];
  let node;
  while (node = walker.nextNode()) {
    textNodes.push(node);
  }
  
  textNodes.forEach(textNode => {
    const text = textNode.textContent;
    
    salaryPatterns.forEach(pattern => {
      pattern.lastIndex = 0; // Reset regex state
      let match;
      
      while ((match = pattern.exec(text)) !== null) {
        const fullMatch = match[0];
        
        // Skip if user dismissed this exact salary text
        if (dismissedTooltips.has(fullMatch)) continue;
        
        // Skip very small amounts (likely not salaries)
        const numbers = fullMatch.match(/\d{1,3}(?:,\d{3})*/g);
        if (numbers) {
          const maxNum = Math.max(...numbers.map(n => parseInt(n.replace(/,/g, ''))));
          if (maxNum < 10) continue; // Skip amounts under $10
        }
        
        // Create tooltip for this element
        const element = textNode.parentElement;
        if (element && !element.querySelector('.obbb-tooltip')) {
          createTooltip(element, fullMatch);
        }
      }
    });
  });
}

// Run scan when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', scanForSalaries);
} else {
  scanForSalaries();
}

// Re-scan when content changes (for dynamic pages)
const observer = new MutationObserver(function(mutations) {
  let shouldScan = false;
  mutations.forEach(function(mutation) {
    if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
      shouldScan = true;
    }
  });
  
  if (shouldScan) {
    setTimeout(scanForSalaries, 1000); // Debounce scans
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Clean up old tooltips periodically
setInterval(() => {
  const tooltips = document.querySelectorAll('.obbb-tooltip');
  tooltips.forEach(tooltip => {
    const rect = tooltip.getBoundingClientRect();
    // Remove if off-screen
    if (rect.top < -100 || rect.top > window.innerHeight + 100) {
      tooltip.remove();
    }
  });
}, 5000);