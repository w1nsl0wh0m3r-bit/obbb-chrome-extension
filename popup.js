// OBBB Tax Savings Calculator - Popup JavaScript

document.addEventListener('DOMContentLoaded', function() {
  const wageTypeSelect = document.getElementById('wage-type');
  const amountInput = document.getElementById('amount');
  const otHoursInput = document.getElementById('ot-hours');
  const jobTypeSelect = document.getElementById('job-type');
  const hoursGroup = document.getElementById('hours-group');
  const resultsDiv = document.getElementById('results');
  const savingsAmountDiv = document.getElementById('savings-amount');
  const warningDiv = document.getElementById('warning');

  // Show/hide OT hours based on wage type
  wageTypeSelect.addEventListener('change', function() {
    if (this.value === 'hourly') {
      hoursGroup.style.display = 'block';
    } else {
      hoursGroup.style.display = 'none';
    }
    calculateSavings();
  });

  // Calculate on input changes
  amountInput.addEventListener('input', calculateSavings);
  otHoursInput.addEventListener('input', calculateSavings);
  jobTypeSelect.addEventListener('change', calculateSavings);

  function calculateSavings() {
    const wageType = wageTypeSelect.value;
    const amount = parseFloat(amountInput.value) || 0;
    const otHours = parseInt(otHoursInput.value) || 500;
    const jobType = jobTypeSelect.value;

    if (amount <= 0) {
      resultsDiv.style.display = 'none';
      return;
    }

    let savings = 0;
    let warning = '';

    if (wageType === 'hourly') {
      // Hourly wage calculation
      const otRate = amount * 1.5;
      const otPay = otHours * otRate;
      
      // Cap deduction at $12.5K, apply 22% tax bracket
      const deduction = Math.min(otPay, 12500);
      savings = Math.round(deduction * 0.22);
      
      // Tips eligible bonus
      if (jobType === 'tips') {
        const tipsDeduction = Math.min(3000, deduction);
        savings += Math.round(tipsDeduction * 0.22);
      }
      
      // Warning for very high hourly wages
      if (amount > 100) {
        warning = 'High income - phase-out rules may apply';
      }
      
    } else {
      // Annual salary calculation
      let annualSalary = amount;
      
      if (annualSalary > 50000) {
        // Conservative estimate for salaried workers
        savings = 2750; // Up to $2,750 standard estimate
        
        if (annualSalary > 150000) {
          warning = 'Phase-out applies - actual savings may be lower';
          savings = Math.round(savings * 0.5);
        }
        
        // Tips eligible bonus (less common for salary but possible)
        if (jobType === 'tips') {
          savings += 500; // Additional estimate for tips
        }
      } else {
        savings = Math.round(annualSalary * 0.03); // 3% estimate for lower salaries
      }
    }

    // Display results
    if (savings > 0) {
      resultsDiv.style.display = 'block';
      
      if (savings >= 1000) {
        savingsAmountDiv.textContent = `$${(savings/1000).toFixed(1)}K`;
      } else {
        savingsAmountDiv.textContent = `$${savings}`;
      }
      
      if (warning) {
        warningDiv.textContent = warning;
        warningDiv.style.display = 'block';
      } else {
        warningDiv.style.display = 'none';
      }
    } else {
      resultsDiv.style.display = 'none';
    }
  }

  // Try to auto-fill from current tab
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const currentTab = tabs[0];
    const url = currentTab.url;
    
    // Check if we're on a job site
    const jobSites = ['indeed.com', 'linkedin.com', 'glassdoor.com', 'ziprecruiter.com'];
    const isJobSite = jobSites.some(site => url.includes(site));
    
    if (isJobSite) {
      // Try to extract salary info from page title or URL
      chrome.scripting.executeScript({
        target: { tabId: currentTab.id },
        function: extractSalaryFromPage
      }, (results) => {
        if (results && results[0] && results[0].result) {
          const { amount, type } = results[0].result;
          if (amount) {
            amountInput.value = amount;
            if (type) {
              wageTypeSelect.value = type;
              if (type === 'salary') {
                hoursGroup.style.display = 'none';
              }
            }
            calculateSavings();
          }
        }
      });
    }
  });

  // Track usage analytics (anonymously)
  chrome.storage.local.get(['usageCount'], function(result) {
    const count = (result.usageCount || 0) + 1;
    chrome.storage.local.set({ usageCount: count });
  });
});

// Function to extract salary info from current page
function extractSalaryFromPage() {
  const text = document.body.textContent;
  
  // Simple extraction patterns
  const hourlyPattern = /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(?:\/\s*(?:hour|hr|h))/i;
  const salaryPattern = /\$(\d{1,3}(?:,\d{3})*)\s*(?:\/\s*(?:year|yr)|k\b|annually?)/i;
  
  const hourlyMatch = text.match(hourlyPattern);
  const salaryMatch = text.match(salaryPattern);
  
  if (hourlyMatch) {
    return {
      amount: parseFloat(hourlyMatch[1].replace(/,/g, '')),
      type: 'hourly'
    };
  }
  
  if (salaryMatch) {
    let amount = parseFloat(salaryMatch[1].replace(/,/g, ''));
    if (text.toLowerCase().includes('k') && amount < 1000) {
      amount *= 1000;
    }
    return {
      amount: amount,
      type: 'salary'
    };
  }
  
  return null;
}