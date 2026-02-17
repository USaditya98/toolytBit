/**
 * Laravel Code Analyzer Pro - Popup Script
 * Handles popup UI interactions and communication with content script
 */

class PopupManager {
  constructor() {
    this.currentTheme = 'light';
    this.quotes = [
      "Code is like humor. When you have to explain it, it's bad.",
      "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
      "First, solve the problem. Then, write the code.",
      "The best error message is the one that never shows up.",
      "It's not a bug – it's an undocumented feature.",
      "The only way to learn a new programming language is by writing programs in it.",
      "Sometimes it pays to stay in bed on Monday, rather than spending the rest of the week debugging Monday's code.",
      "Programming isn't about what you know; it's about what you can figure out.",
      "The most damaging phrase in the language is 'We've always done it this way.'",
      "Good code is its own best documentation."
    ];
    
      // Default settings
    this.settings = {
      // General
      laravelVersion: 10,
      security: true,
      performance: true,
      practices: true,
      style: true,
      // Thresholds
      methodLength: 50,
      classLength: 300,
      minCommentDensity: 5,
      // Display
      autoHide: 60
    };
  }

  /**
   * Initialize the popup
   */
  async init() {
    try {
      console.log('🚀 Initializing popup...');
      await this.loadTheme();
      await this.loadSettings();
      this.setupEventListeners();
      this.showRandomQuote();
      await this.checkCurrentTab();
      console.log('✅ Popup initialized successfully');
    } catch (error) {
      console.error('❌ Popup initialization failed:', error);
      this.showError('Failed to initialize popup: ' + error.message);
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    console.log('🔧 Setting up event listeners...');
    
    // Analyze button
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', () => this.handleAnalyze());
    }

    // Settings button
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => this.openSettings());
    }

    // Close Settings button
    const closeSettingsBtn = document.getElementById('closeSettings');
    if (closeSettingsBtn) {
      closeSettingsBtn.addEventListener('click', () => this.closeSettings());
    }

    // Save Settings button
    const saveSettingsBtn = document.getElementById('saveSettings');
    if (saveSettingsBtn) {
      saveSettingsBtn.addEventListener('click', () => this.saveSettings());
    }

    // Close modal when clicking outside
    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) {
      settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
          this.closeSettings();
        }
      });
    }

    // Settings Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
    });

    // Export button
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.handleExport());
    }

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }
  }

  /**
   * Switch settings tab
   */
  switchTab(tabId) {
    // Update buttons
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    // Update content
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
      content.classList.toggle('active', content.id === `tab-${tabId}`);
    });
  }

  /**
   * Check if current tab is a Bitbucket page
   */
  async checkCurrentTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url || !tab.url.includes('bitbucket.org')) {
        this.showNotSupportedMessage();
      }
    } catch (error) {
      console.error('❌ Failed to check current tab:', error);
    }
  }

  /**
   * Handle analyze button click
   */
  async handleAnalyze() {
    try {
      console.log('🔍 Starting analysis...');
      this.showLoadingState();
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url || !tab.url.includes('bitbucket.org')) {
        this.showError('This tool only works on Bitbucket pages');
        return;
      }

      // Inject content script if needed
      await this.ensureContentScript(tab.id);

      // Send analyze message with settings
      try {
        console.log('📤 Sending analyze message...', this.settings);
        await chrome.tabs.sendMessage(tab.id, { 
          action: 'analyze',
          settings: this.settings 
        });
        
        this.showSuccess('Analysis started! Check the floating button on the page.');
        
        setTimeout(() => {
          window.close();
        }, 1500);
      } catch (messageError) {
        console.error('❌ Failed to send analyze message:', messageError);
        this.showError('Failed to start analysis. Please refresh the page.');
      }

    } catch (error) {
      console.error('❌ Analysis failed:', error);
      this.showError('Failed to start analysis: ' + error.message);
    } finally {
      this.hideLoadingState();
    }
  }

  /**
   * Ensure content script is injected
   */
  async ensureContentScript(tabId) {
    try {
      // Try to ping
      const response = await chrome.tabs.sendMessage(tabId, { action: 'ping' }).catch(() => null);
      if (response && response.success) return;

      // Inject if ping failed
      console.log('📥 Injecting content script...');
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ['content.js']
      });
      
      // Wait for initialization
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('❌ Content script injection failed:', error);
      throw new Error('Failed to initialize analyzer script');
    }
  }

  /**
   * Settings Management
   */
  openSettings() {
    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) {
      // Update UI with current values
      
      // General
      const versionSelect = document.getElementById('laravelVersion');
      if (versionSelect) {
        versionSelect.value = this.settings.laravelVersion || 10;
      }

      document.getElementById('setting-security').checked = this.settings.security;
      document.getElementById('setting-performance').checked = this.settings.performance;
      document.getElementById('setting-practices').checked = this.settings.practices;
      document.getElementById('setting-style').checked = this.settings.style;
      
      // Thresholds
      document.getElementById('setting-method-length').value = this.settings.methodLength || 50;
      document.getElementById('setting-class-length').value = this.settings.classLength || 300;
      document.getElementById('setting-comment-density').value = this.settings.minCommentDensity || 5;

      // Display
      document.getElementById('setting-auto-hide').value = this.settings.autoHide !== undefined ? this.settings.autoHide : 60;

      settingsModal.classList.remove('hidden');
    }
  }

  closeSettings() {
    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) {
      settingsModal.classList.add('hidden');
    }
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['settings']);
      if (result.settings) {
        this.settings = { ...this.settings, ...result.settings };
      }
    } catch (error) {
      console.error('❌ Failed to load settings:', error);
    }
  }

  async saveSettings() {
    try {
      const newSettings = {
        // General
        laravelVersion: parseInt(document.getElementById('laravelVersion').value) || 10,
        security: document.getElementById('setting-security').checked,
        performance: document.getElementById('setting-performance').checked,
        practices: document.getElementById('setting-practices').checked,
        style: document.getElementById('setting-style').checked,
        
        // Thresholds
        methodLength: parseInt(document.getElementById('setting-method-length').value) || 50,
        classLength: parseInt(document.getElementById('setting-class-length').value) || 300,
        minCommentDensity: parseInt(document.getElementById('setting-comment-density').value) || 5,

        // Display
        autoHide: parseInt(document.getElementById('setting-auto-hide').value) || 0
      };

      this.settings = newSettings;
      await chrome.storage.sync.set({ settings: newSettings });
      
      this.showSuccess('Settings saved!');
      setTimeout(() => {
        this.closeSettings();
        // Reset view to initial state if it was showing success message
        const results = document.getElementById('results');
        if (results && results.innerHTML.includes('Settings saved')) {
             results.classList.add('hidden');
        }
      }, 1000);
    } catch (error) {
      console.error('❌ Failed to save settings:', error);
      this.showError('Failed to save settings');
    }
  }

  /**
   * Handle export button click
   */
  handleExport() {
    const resultsContent = document.getElementById('resultsContent');
    if (resultsContent && resultsContent.textContent.trim()) {
      const content = resultsContent.textContent;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laravel-analysis-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.showSuccess('Analysis results exported successfully! 📄');
    } else {
      this.showError('No analysis results to export. Please run an analysis first.');
    }
  }

  /**
   * Theme Management
   */
  async toggleTheme() {
    try {
      this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
      await this.saveTheme();
      this.applyTheme();
      this.updateThemeIcon();
    } catch (error) {
      console.error('❌ Theme toggle failed:', error);
    }
  }

  async loadTheme() {
    try {
      const result = await chrome.storage.sync.get(['theme']);
      this.currentTheme = result.theme || 'light';
      this.applyTheme();
      this.updateThemeIcon();
    } catch (error) {
      console.error('❌ Failed to load theme:', error);
      this.currentTheme = 'light';
    }
  }

  async saveTheme() {
    await chrome.storage.sync.set({ theme: this.currentTheme });
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.currentTheme);
  }

  updateThemeIcon() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        if (this.currentTheme === 'light') {
            themeToggle.innerHTML = '<svg class="icon-moon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>';
        } else {
            themeToggle.innerHTML = '<svg class="icon-sun" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>';
        }
    }
  }

  /**
   * UI Helpers
   */
  showRandomQuote() {
    const quoteElement = document.getElementById('quote');
    if (quoteElement) {
      const randomQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
      quoteElement.textContent = randomQuote;
      quoteElement.classList.add('fade-in');
    }
  }

  showLoadingState() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn) {
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<span>Analyzing...</span>';
    }
    const status = document.getElementById('status');
    if (status) status.classList.remove('hidden');
  }

  hideLoadingState() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn) {
      analyzeBtn.disabled = false;
      analyzeBtn.innerHTML = '<span>Analyze Code</span>';
    }
    const status = document.getElementById('status');
    if (status) status.classList.add('hidden');
  }

  showError(message) {
    this.showMessage(message, 'error');
  }

  showSuccess(message) {
    this.showMessage(message, 'success');
  }

  showMessage(message, type = 'info') {
    const results = document.getElementById('results');
    const resultsContent = document.getElementById('resultsContent');
    
    if (results && resultsContent) {
      const icon = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
      const textColor = type === 'error' ? 'var(--error-color)' : 
                       type === 'success' ? 'var(--success-color)' : 
                       'var(--text-primary)';
      
      resultsContent.innerHTML = `
        <div style="text-align: center; padding: 20px; color: ${textColor};">
          <div style="font-size: 32px; margin-bottom: 12px;">${icon}</div>
          <p style="margin: 0; font-size: 14px; color: var(--text-primary);">${message}</p>
        </div>
      `;
      
      results.classList.remove('hidden');
    }
  }

  showNotSupportedMessage() {
    const actionCard = document.querySelector('.action-card');
    if (actionCard) {
      actionCard.innerHTML = `
        <div style="text-align: center; color: var(--text-secondary);">
          <div style="font-size: 32px; margin-bottom: 12px;">🌐</div>
          <h3 style="margin: 0 0 8px 0; color: var(--text-primary); font-size: 16px;">Bitbucket Only</h3>
          <p style="margin: 0; font-size: 13px;">This tool works only on Bitbucket pages.</p>
        </div>
      `;
    }
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.popupManager = new PopupManager();
  window.popupManager.init();
});
