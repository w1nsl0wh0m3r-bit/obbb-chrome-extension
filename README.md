# OBBB Tax Savings Calculator - Chrome Extension

💰 See how much you could save in taxes on any job listing. Free.

## Description

The OBBB Tax Savings Calculator is a Chrome extension that automatically detects salary and wage information on job listing websites and shows you estimated tax savings from the Overtime and Bonus Buyback (OBBB) deduction.

### Features

- 🔍 **Automatic Detection**: Scans job listings on Indeed, LinkedIn, Glassdoor, and ZipRecruiter
- 💰 **Instant Estimates**: Shows potential tax savings directly on the page
- 🧮 **Built-in Calculator**: Mini calculator in the extension popup
- 🎯 **Smart Targeting**: Works on hourly wages, annual salaries, and tip-eligible positions
- 🚫 **Non-Intrusive**: Small, dismissible tooltips that don't break page layout
- 🔒 **Privacy First**: No data collection or tracking

### How It Works

1. **Browse job listings** on supported sites
2. **See tooltips** appear near salary/wage information
3. **Click tooltips** to get detailed calculations at obbbtaxguide.com
4. **Use the popup calculator** for quick estimates

### Calculation Logic

- **Hourly Workers**: Assumes 500 overtime hours/year at 1.5x rate, caps deduction at $12.5K, applies 22% tax bracket
- **Salaried Workers**: Conservative estimate based on overtime eligibility
- **Tips-Eligible Roles**: Additional deduction estimate for service industry workers
- **High Earners**: Includes phase-out warnings for income over $150K

## Installation

### From Chrome Web Store (Coming Soon)

1. Visit the [Chrome Web Store listing](#) 
2. Click "Add to Chrome"
3. Confirm installation
4. Start browsing job listings!

### Developer Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked" and select the extension folder
5. The extension is now installed and ready to use

## Supported Websites

- Indeed.com
- LinkedIn.com/jobs
- Glassdoor.com
- ZipRecruiter.com

## Privacy

This extension:
- ✅ Does NOT collect or transmit any personal data
- ✅ Does NOT track your browsing history
- ✅ Only processes salary information locally in your browser
- ✅ Remembers dismissed tooltips locally to improve user experience

## Chrome Web Store Listing Copy

### Title
OBBB Tax Savings Calculator

### Short Description
See how much you could save in taxes on any job listing. Free.

### Detailed Description

**Discover Your Tax Savings Potential While Job Hunting**

The OBBB Tax Savings Calculator automatically detects salary and wage information on popular job sites and shows you how much you could save with the Overtime and Bonus Buyback (OBBB) tax deduction.

**🔍 What It Does:**
• Scans job listings on Indeed, LinkedIn, Glassdoor, and ZipRecruiter
• Detects hourly wages, annual salaries, and salary ranges
• Shows estimated annual tax savings in an attractive tooltip
• Provides a built-in calculator for custom scenarios
• Links to detailed calculations and OBBB information

**💰 Smart Calculations:**
• Hourly workers: Estimates overtime pay and applies OBBB deduction rules
• Salaried workers: Conservative estimates based on overtime eligibility  
• Tips-eligible roles: Additional deduction estimates for service workers
• High earners: Includes phase-out warnings and adjusted estimates

**🔒 Privacy First:**
• No data collection or tracking
• All calculations happen locally in your browser
• No personal information is transmitted
• Open source and transparent

**🚫 Non-Intrusive Design:**
• Small, elegant tooltips that don't break page layouts
• Easily dismissible if you prefer not to see them
• Remembers your preferences per website
• Clean, professional appearance matching modern job sites

**Perfect for:** Job seekers who want to understand the full value of potential positions, including tax benefits from overtime work.

**Learn More:** Visit obbbtaxguide.com to understand how the OBBB deduction could benefit your specific situation.

### Category
Productivity

### Screenshots Descriptions

1. **Main Feature**: Screenshot showing a tooltip next to a salary listing on Indeed.com with estimated savings
2. **Calculator Popup**: Screenshot of the extension's built-in calculator interface
3. **Multiple Sites**: Collage showing the extension working on LinkedIn, Glassdoor, and ZipRecruiter
4. **Detailed View**: Screenshot showing the tooltip with phase-out warning for high-income positions

## Development

### File Structure
```
obbb-chrome-extension/
├── manifest.json          # Extension manifest (V3)
├── content.js            # Content script for salary detection
├── popup.html           # Extension popup interface
├── popup.js            # Popup calculator logic
├── background.js       # Service worker
├── styles.css         # Tooltip and popup styles
├── icons/            # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md        # This file
```

### Testing

To test the extension:

```bash
cd ~/Projects/obbb-chrome-extension
npx web-ext lint  # Validate manifest and files
```

Or manually:
1. Load the unpacked extension in Chrome
2. Visit Indeed, LinkedIn, Glassdoor, or ZipRecruiter
3. Look for job listings with salary information
4. Verify tooltips appear and calculations are reasonable

### Contributing

This extension is part of the OBBB Tax Guide project. Visit [obbbtaxguide.com](https://obbbtaxguide.com) for more information about the OBBB deduction and tax strategy.

## License

Copyright 2026 OBBB Tax Guide. All rights reserved.

## Support

For support, visit [obbbtaxguide.com/support](https://obbbtaxguide.com/support) or email support@obbbtaxguide.com.