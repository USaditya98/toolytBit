/**
 * Laravel Code Analyzer Pro - Background Script
 * Service worker for handling extension lifecycle and messaging
 */

// Initialize background script
console.log('🚀 Laravel Code Analyzer Pro background script initializing...');

/**
 * Setup install listener
 */
chrome.runtime.onInstalled.addListener((details) => {
  console.log('📦 Extension installed:', details.reason);
  
  if (details.reason === 'install') {
    showWelcomeNotification();
  }
});

/**
 * Setup message listener for communication between popup and content scripts
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    switch (message.action) {
      case 'showNotification':
        showNotification(message.title, message.message);
        sendResponse({ success: true });
        break;
      
      case 'getTabInfo':
        getTabInfo().then(sendResponse);
        return true; // Keep message channel open for async response
      
      default:
        console.warn('⚠️ Unknown message action:', message.action);
        sendResponse({ success: false, error: 'Unknown action' });
    }
  } catch (error) {
    console.error('❌ Message handling error:', error);
    sendResponse({ success: false, error: error.message });
  }
});

/**
 * Setup action click listener
 */
chrome.action.onClicked.addListener(async (tab) => {
  try {
    if (!tab.url || !tab.url.startsWith('https://bitbucket.org')) {
      showNotification(
        'Laravel Code Analyzer',
        'This tool only works on Bitbucket pages. Please navigate to a Bitbucket repository.'
      );
      return;
    }

    // Inject content script if not already injected
    await ensureContentScriptInjected(tab.id);
    
    // Send analyze message
    await chrome.tabs.sendMessage(tab.id, { action: 'analyze' });
    
  } catch (error) {
    console.error('❌ Action click handling failed:', error);
    showNotification(
      'Analysis Failed',
      'Failed to start analysis. Please refresh the page and try again.'
    );
  }
});

/**
 * Ensure content script is injected
 * @param {number} tabId - Tab ID to inject script into
 */
async function ensureContentScriptInjected(tabId) {
  try {
    // Check if content script is already injected
    await chrome.tabs.sendMessage(tabId, { action: 'ping' });
  } catch (error) {
    // Content script not injected, inject it
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content.js']
    });
  }
}

/**
 * Get current tab information
 * @returns {Promise<Object>} Tab information
 */
async function getTabInfo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return {
      success: true,
      tab: {
        id: tab.id,
        url: tab.url,
        title: tab.title,
        isBitbucket: tab.url && tab.url.includes('bitbucket.org')
      }
    };
  } catch (error) {
    console.error('❌ Failed to get tab info:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Show notification
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 */
async function showNotification(title, message) {
  try {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: title,
        message: message
      });
    }
  } catch (error) {
    console.error('❌ Failed to show notification:', error);
  }
}

/**
 * Show welcome notification
 */
function showWelcomeNotification() {
  showNotification(
    'Laravel Code Analyzer Pro',
    'Welcome! Click the extension icon on any Bitbucket page to analyze your Laravel code.'
  );
}

/**
 * Handle tab updates
 * @param {number} tabId - Tab ID
 * @param {Object} changeInfo - Change information
 * @param {Object} tab - Tab object
 */
function handleTabUpdate(tabId, changeInfo, tab) {
  // Update extension icon based on whether it's a Bitbucket page
  if (changeInfo.status === 'complete' && tab.url) {
    const isBitbucket = tab.url.includes('bitbucket.org');
    
    chrome.action.setIcon({
      path: isBitbucket ? 'icons/icon48.png' : 'icons/icon48-disabled.png',
      tabId: tabId
    });
    
    chrome.action.setTitle({
      title: isBitbucket 
        ? 'Laravel Code Analyzer Pro - Click to analyze code'
        : 'Laravel Code Analyzer Pro - Only works on Bitbucket pages',
      tabId: tabId
    });
  }
}

// Setup tab update listener
chrome.tabs.onUpdated.addListener(handleTabUpdate);

console.log('✅ Laravel Code Analyzer Pro background script initialized successfully');
  


