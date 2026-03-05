// OBBB Tax Savings Calculator - Background Service Worker

// Install and activate listeners
chrome.runtime.onInstalled.addListener(function(details) {
  console.log('OBBB Tax Savings Calculator installed');
  
  if (details.reason === 'install') {
    // First time installation
    chrome.storage.local.set({
      installDate: Date.now(),
      usageCount: 0,
      dismissedTooltips: []
    });
    
    // Open welcome page
    chrome.tabs.create({
      url: 'https://obbbtaxguide.com/extension'
    });
  } else if (details.reason === 'update') {
    // Extension updated
    console.log('OBBB Extension updated to version', chrome.runtime.getManifest().version);
  }
});

// Handle extension icon clicks
chrome.action.onClicked.addListener(function(tab) {
  // This shouldn't fire since we have a popup, but keeping for safety
  console.log('Extension icon clicked');
});

// Message handling for content script communication
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'openCalculator') {
    chrome.tabs.create({
      url: 'https://obbbtaxguide.com/calculator'
    });
    sendResponse({success: true});
  }
  
  if (request.action === 'trackEvent') {
    // Simple anonymous usage tracking
    chrome.storage.local.get(['events'], function(result) {
      const events = result.events || [];
      events.push({
        event: request.event,
        timestamp: Date.now(),
        url: sender.tab ? new URL(sender.tab.url).hostname : 'unknown'
      });
      
      // Keep only last 100 events
      if (events.length > 100) {
        events.splice(0, events.length - 100);
      }
      
      chrome.storage.local.set({ events });
    });
    sendResponse({success: true});
  }
  
  return true; // Keep message channel open for async response
});

// Cleanup old data periodically
chrome.alarms.create('cleanup', { periodInMinutes: 60 * 24 }); // Daily

chrome.alarms.onAlarm.addListener(function(alarm) {
  if (alarm.name === 'cleanup') {
    chrome.storage.local.get(['dismissedTooltips', 'events'], function(result) {
      // Clear old dismissed tooltips (keep for 7 days)
      const dismissedTooltips = result.dismissedTooltips || [];
      const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      
      // Clear old events (keep for 30 days)
      const events = result.events || [];
      const oneMonthAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      const recentEvents = events.filter(event => event.timestamp > oneMonthAgo);
      
      chrome.storage.local.set({
        dismissedTooltips: [], // Reset dismissed tooltips weekly
        events: recentEvents
      });
      
      console.log('OBBB Extension: Cleanup completed');
    });
  }
});

// Context menu for debugging (only in dev mode)
if (chrome.runtime.getManifest().name.includes('Dev')) {
  chrome.contextMenus.create({
    id: 'obbb-debug',
    title: 'OBBB: Scan for salaries',
    contexts: ['page']
  });
  
  chrome.contextMenus.onClicked.addListener(function(info, tab) {
    if (info.menuItemId === 'obbb-debug') {
      chrome.tabs.sendMessage(tab.id, {action: 'forceScan'});
    }
  });
}