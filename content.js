/**
 * Laravel Code Analyzer Pro - Content Script
 * Analyzes PHP/Laravel code on Bitbucket pages via Web Worker
 */

class CodeAnalyzer {
  constructor() {
    this.worker = null;
    this.issues = [];
    this.isAnalyzing = false;
  }

  /**
   * Initialize the analyzer
   */
  init() {
    console.log('🚀 Laravel Code Analyzer Pro initialized');
    this.setupMessageListener();
    this.injectUI();
  }

  /**
   * Setup message listener for communication with popup
   */
  setupMessageListener() {
    console.log('📨 Setting up message listener...');
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('📨 Received message:', message);
      
      if (message.action === 'analyze') {
        console.log('🔍 Starting analysis from popup request...', message.settings);
        this.analyzeCode(message.settings);
        sendResponse({ success: true });
      } else if (message.action === 'ping') {
        console.log('🏓 Responding to ping...');
        sendResponse({ success: true, message: 'pong' });
      }
    });
    console.log('✅ Message listener setup complete');
  }

  /**
   * Inject UI elements into the page
   */
  injectUI() {
    // Prevent Duplicate Injection
    if (document.getElementById('laravel-analyzer-fab')) {
        console.log('Laravel Analyzer UI already injected.');
        return;
    }

    // Create floating action button
    const fab = document.createElement('div');
    fab.id = 'laravel-analyzer-fab';
    fab.innerHTML = `
      <button id="analyzer-fab-btn" title="Analyze Code">
        <span>🔍</span>
      </button>
    `;
    // Minimalist FAB: Compact size
    fab.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 10000;
      background: #0f172a;
      border-radius: 50%;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      color: white;
      font-size: 18px;
    `;

    fab.addEventListener('mouseenter', () => {
      fab.style.transform = 'translateY(-2px)';
      fab.style.boxShadow = '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)';
      fab.style.background = '#1e293b'; // Slate 800
    });
    
    fab.addEventListener('mouseleave', () => {
      fab.style.transform = 'translateY(0)';
      fab.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)';
      fab.style.background = '#0f172a'; // Slate 900
    });

    fab.addEventListener('click', () => this.analyzeCode());
    document.body.appendChild(fab);

    // Create results container
    const resultsContainer = document.createElement('div');
    resultsContainer.id = 'laravel-analyzer-results';
    // Minimalist Container: Compact width and spacing
    resultsContainer.style.cssText = `
      position: fixed;
      top: 24px;
      right: 24px;
      width: 420px;
      max-height: calc(100vh - 48px);
      background: #ffffff;
      color: #0f172a;
      border-radius: 10px;
      box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
      z-index: 10001;
      display: none;
      overflow: hidden;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      border: 1px solid #e2e8f0;
      opacity: 0;
      transform: translateY(10px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    `;

    // Minimalist Header: Compact padding
    resultsContainer.innerHTML = 
      '<div style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: #ffffff;">' +
        '<div style="display: flex; align-items: center; gap: 8px;">' +
          '<div style="font-size: 18px;">⚡</div>' +
          '<div>' +
            '<h3 style="margin: 0; font-size: 14px; font-weight: 600; color: #0f172a;">Analysis Results</h3>' +
            '<p style="margin: 1px 0 0 0; font-size: 11px; color: #64748b;">Code quality insights</p>' +
          '</div>' +
        '</div>' +
        '<div style="display: flex; gap: 8px;">' +
            '<button id="export-results" title="Export Results" style="background: #f1f5f9; border: none; cursor: pointer; color: #64748b; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 500; display: flex; align-items: center; gap: 4px; transition: all 0.2s ease;">' +
            '<span>📥</span> Export' +
            '</button>' +
            '<button id="close-results" style="background: transparent; border: none; cursor: pointer; color: #94a3b8; width: 28px; height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">' +
            '<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>' +
            '</button>' +
        '</div>' +
      '</div>' +
      '<div id="results-content" style="padding: 16px; max-height: calc(100vh - 120px); overflow-y: auto; background-color: #f8fafc;"></div>';

    document.body.appendChild(resultsContainer);

    // Close button functionality
    const closeBtn = document.getElementById('close-results');
    closeBtn.addEventListener('click', () => {
      resultsContainer.style.opacity = '0';
      resultsContainer.style.transform = 'translateY(10px)';
      setTimeout(() => {
        resultsContainer.style.display = 'none';
      }, 300);
    });
    
    closeBtn.addEventListener('mouseenter', () => {
      closeBtn.style.background = '#f1f5f9';
      closeBtn.style.color = '#0f172a';
    });
    
    closeBtn.addEventListener('mouseleave', () => {
      closeBtn.style.background = 'transparent';
      closeBtn.style.color = '#94a3b8';
    });
    // Export button functionality
    const exportBtn = document.getElementById('export-results');
    exportBtn.addEventListener('click', () => this.handleExport());
    
    exportBtn.addEventListener('mouseenter', () => {
      exportBtn.style.background = '#e2e8f0';
      exportBtn.style.color = '#334155';
    });
    
    exportBtn.addEventListener('mouseleave', () => {
      exportBtn.style.background = '#f1f5f9';
      exportBtn.style.color = '#64748b';
    });
  }

  /**
   * Handle export results
   */
  handleExport() {
    const resultsContent = document.getElementById('results-content');
    if (!resultsContent || !resultsContent.innerText.trim()) {
      alert('No results to export.');
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `laravel-analysis-${timestamp}.txt`;
    const text = resultsContent.innerText;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Extract code content from the page
   * @returns {string} Extracted code content
   */
  extractCodeContent() {
    const selectors = [
      'td.source .code-line',
      'pre',
      'code',
      'td.blob-code-inner',
      '.highlight',
      '.code-block'
    ];

    let codeBlocks = [];
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        codeBlocks.push(element.innerText || element.textContent);
      });
    });

    return codeBlocks.join('\n');
  }

  /**
   * Analyze the code using Web Worker
   * @param {Object} settings - Analysis settings
   */
  async analyzeCode(settings = null) {
    if (this.isAnalyzing) {
      console.log('Analysis already in progress...');
      return;
    }

    this.isAnalyzing = true;
    this.showLoadingState();

    try {
      // If no settings provided, try to load from storage
      if (!settings || Object.keys(settings).length === 0) {
        try {
            const storage = await chrome.storage.sync.get(['settings']);
            settings = storage.settings || null; // Use null to trigger defaults in worker if storage is empty
        } catch (e) {
            console.warn('Failed to load settings from storage, using defaults', e);
        }
      }

      const codeContent = this.extractCodeContent();
      
      if (!codeContent.trim()) {
        this.showError('No code content found on this page. Please navigate to a file view.');
        return;
      }

      console.log('📝 Extracted code content:', codeContent.length, 'characters');

      // Initialize worker if needed
      if (!this.worker) {
        // Use Blob loading to avoid DOMException/SecurityError with direct URL
        const workerUrl = chrome.runtime.getURL('analyzers/analyzers.worker.js');
        const response = await fetch(workerUrl);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        this.worker = new Worker(blobUrl);
      }

      // Run analysis via worker
      const results = await new Promise((resolve, reject) => {
        this.worker.onmessage = (e) => {
           if (e.data.type === 'complete') {
             resolve(e.data.results);
           } else if (e.data.type === 'error') {
             reject(new Error(e.data.error));
           }
        };
        this.worker.onerror = (err) => reject(err);
        this.worker.postMessage({ 
          type: 'analyze', 
          code: codeContent,
          settings: settings 
        });
      });
      
      // Display results
      this.displayResults(results, settings || {}); // Pass empty obj if null for display logic

    } catch (error) {
      console.error('❌ Analysis failed:', error);
      this.showError('Analysis failed. Please try again.');
    } finally {
      this.isAnalyzing = false;
      this.hideLoadingState();
    }
  }

  /**
   * Display analysis results
   * @param {Array} results - Analysis results to display
   * @param {Object} settings - Analysis settings
   */
  displayResults(results, settings = {}) {
    const resultsContainer = document.getElementById('laravel-analyzer-results');
    const resultsContent = document.getElementById('results-content');

    if (!results || results.length === 0) {
      resultsContent.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: #10b981;">
          <div style="font-size: 48px; margin-bottom: 16px;">✨</div>
          <h3 style="margin: 0 0 8px 0; color: #1f2937;">Great Job!</h3>
          <p style="margin: 0; font-size: 14px;">No issues found in your code. Keep up the excellent work!</p>
        </div>
      `;
    } else {
      // Process and categorize results
      const categorizedResults = this.categorizeResults(results);
      resultsContent.innerHTML = this.generateStyledResults(categorizedResults);
      
      // Setup interactions using event delegation on the container
      this.setupResultInteractions();
    }

    resultsContainer.style.display = 'block';
    // Trigger reflow
    resultsContainer.offsetHeight;
    resultsContainer.style.opacity = '1';
    resultsContainer.style.transform = 'translateY(0)';
    
    // Auto-hide based on settings
    const autoHideTime = settings && settings.autoHide !== undefined ? settings.autoHide : 60;
    
    if (autoHideTime > 0) {
        if (this.autoHideTimer) clearTimeout(this.autoHideTimer);
        this.autoHideTimer = setTimeout(() => {
          if (resultsContainer.style.display === 'block') {
            resultsContainer.style.opacity = '0';
            resultsContainer.style.transform = 'translateY(10px)';
            setTimeout(() => {
              resultsContainer.style.display = 'none';
            }, 300);
          }
        }, autoHideTime * 1000);
    }
  }

  setupResultInteractions() {
    const resultsContent = document.getElementById('results-content');
    if (!resultsContent) return;

    // enhancing readability and debugging
    console.log('🔧 Setting up result interactions via delegation');

    // Remove old listener if exists (to prevent duplicates if re-run)
    if (this._resultClickListener) {
        resultsContent.removeEventListener('click', this._resultClickListener);
    }

    this._resultClickListener = (e) => {
        // Handle Copy Button
        const copyBtn = e.target.closest('.btn-copy-issue');
        if (copyBtn) {
            e.stopPropagation();
            const item = copyBtn.closest('.result-item');
            if (item) {
                // Get clean text
                let text = item.innerText || item.textContent;
                // remove button text if any (buttons are absolutely positioned but still in DOM text flow if not handled carefully)
                // actually innerText handles this somewhat okay but let's be safe
                // clone checking
                const clone = item.cloneNode(true);
                clone.querySelectorAll('.item-actions').forEach(el => el.remove());
                text = clone.innerText || clone.textContent;

                navigator.clipboard.writeText(text.trim()).then(() => {
                    const originalHTML = copyBtn.innerHTML;
                    copyBtn.innerHTML = '✅';
                    setTimeout(() => copyBtn.innerHTML = originalHTML, 1500);
                }).catch(err => console.error('Failed to copy keys', err));
            }
            return;
        }

        // Handle Search Button
        const searchBtn = e.target.closest('.btn-search-issue');
        if (searchBtn) {
            e.stopPropagation();
            const item = searchBtn.closest('.result-item');
            if (item) {
                // Clean up text for search: remove emojis, line numbers, and extra whitespace
                let text = item.innerText || item.textContent;
                const clone = item.cloneNode(true);
                clone.querySelectorAll('.item-actions').forEach(el => el.remove());
                text = clone.innerText || clone.textContent;

                text = text.replace(/^[^\w]+/, '') // Remove leading emojis/symbols
                           .replace(/📍 Line \d+:/, '') // Remove line number
                           .replace(/\n/g, ' ') // Replace newlines with spaces
                           .trim();
                
                const query = encodeURIComponent(`Laravel ${text}`);
                window.open(`https://www.google.com/search?q=${query}`, '_blank');
            }
            return;
        }
    };

    resultsContent.addEventListener('click', this._resultClickListener);
  }

  /**
   * Categorize results by type
   * @param {Array} results - Raw analysis results
   * @returns {Object} Categorized results
   */
  categorizeResults(results) {
    const categories = {
      overview: [],
      security: [],
      quality: [],
      laravel: [],
      performance: [],
      architecture: [],
      deprecated: [],
      undefined: [],
      debug: [],
      comments: [],
      queries: []
    };
    
    // Categorize based on content patterns
    results.forEach(result => {
      if (typeof result !== 'string') return;
      
      if (result.includes('📌 Code Quality Overview')) {
        categories.overview.push(result);
      } else if (result.includes('🔒') || result.includes('🚨') || result.includes('Security')) {
        categories.security.push(result);
      } else if (result.includes('🔍 Query Complexity') || result.includes('🐌 N+1 Query')) {
        categories.queries.push(result);
      } else if (result.includes('🐌')) {
        categories.performance.push(result);
      } else if (result.includes('🏗️')) {
        categories.architecture.push(result);
      } else if (result.includes('⚠️ Deprecated Functions')) {
        categories.deprecated.push(result);
      } else if (result.includes('❓ Undefined Variables')) {
        categories.undefined.push(result);
      } else if (result.includes('🐛 Debug Code')) {
        categories.debug.push(result);
      } else if (result.includes('📝') || result.includes('Comment')) {
        categories.comments.push(result);
      } else if (result.includes('📋') || result.includes('Laravel')) {
        categories.laravel.push(result);
      } else if (result.includes('💡') || result.includes('Recommendations')) {
        categories.quality.push(result);
      } else {
        categories.quality.push(result);
      }
    });

    return categories;
  }

  /**
   * Generate styled HTML for results
   * @param {Object} categorizedResults - Categorized analysis results
   * @returns {string} Styled HTML
   */
  generateStyledResults(categorizedResults) {
    let html = '<div class="analysis-results">';
    
    // Ordered by priority
    if (categorizedResults.overview.length > 0) html += this.createSection('📊 Overview', categorizedResults.overview, 'overview');
    if (categorizedResults.security.length > 0) html += this.createSection('🔒 Security Issues', categorizedResults.security, 'security');
    if (categorizedResults.architecture.length > 0) html += this.createSection('🏗️ Architecture & Design', categorizedResults.architecture, 'architecture');
    if (categorizedResults.performance.length > 0) html += this.createSection('🐌 Performance Insights', categorizedResults.performance, 'performance');
    if (categorizedResults.queries.length > 0) html += this.createSection('🔍 Query Analysis', categorizedResults.queries, 'queries');
    if (categorizedResults.deprecated.length > 0) html += this.createSection('⚠️ Deprecated Functions', categorizedResults.deprecated, 'deprecated');
    if (categorizedResults.undefined.length > 0) html += this.createSection('❓ Undefined Variables', categorizedResults.undefined, 'undefined');
    if (categorizedResults.debug.length > 0) html += this.createSection('🐛 Debug Code', categorizedResults.debug, 'debug');
    if (categorizedResults.laravel.length > 0) html += this.createSection('📋 Laravel Best Practices', categorizedResults.laravel, 'laravel');
    if (categorizedResults.comments.length > 0) html += this.createSection('📝 Comment Analysis', categorizedResults.comments, 'comments');
    if (categorizedResults.quality.length > 0) html += this.createSection('💡 Quality Recommendations', categorizedResults.quality, 'quality');

    html += '</div>';

    this.addResultsStyles();
    return html;
  }

  /**
   * Create a styled section for results
   */
  createSection(title, content, type) {
    const severityColors = {
      security: '#ef4444',     // Red-500
      architecture: '#f97316', // Orange-500
      performance: '#eab308',  // Yellow-500
      deprecated: '#f59e0b',   // Amber-500
      undefined: '#8b5cf6',    // Violet-500
      debug: '#06b6d4',        // Cyan-500
      queries: '#10b981',      // Emerald-500
      comments: '#3b82f6',     // Blue-500
      laravel: '#6366f1',      // Indigo-500
      quality: '#64748b',      // Slate-500
      overview: '#0f172a'      // Slate-900
    };

    const color = severityColors[type] || '#64748b';
    const bgMap = {
      security: '#fef2f2',
      architecture: '#fff7ed',
      performance: '#fefce8',
      deprecated: '#fffbeb',
      undefined: '#f5f3ff',
      debug: '#ecfeff',
      queries: '#ecfdf5',
      comments: '#eff6ff',
      laravel: '#eef2ff',
      quality: '#f8fafc',
      overview: '#f8fafc'
    };
    const headerBg = bgMap[type] || '#f8fafc';
    
    return `
      <div class="result-section ${type}-section" style="margin-bottom: 12px; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; background: white;">
        <div class="section-header" style="background: ${headerBg}; padding: 8px 12px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #e2e8f0;">
          <div style="width: 3px; height: 12px; background-color: ${color}; border-radius: 1.5px;"></div>
          <div style="font-weight: 600; font-size: 12px; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em;">
            ${title}
          </div>
        </div>
        <div class="section-content" style="padding: 12px; font-size: 12px; line-height: 1.5; color: #334151;">
          ${content.map(item => this.formatResultItem(item)).join('')}
        </div>
      </div>
    `;
  }
 
   /**
   * Format individual result items
   */
  formatResultItem(item) {
    let formatted = item
      .replace(/\n/g, '<br>')
      .replace(/📍 Line (\d+):/g, '<span style="color: #8b5cf6; font-weight: 600; font-size: 11px;">📍 Line $1:</span>')
      .replace(/🚨/g, '<span style="color: #ef4444; font-size: 14px;">🚨</span>')
      .replace(/⚠️/g, '<span style="color: #f59e0b; font-size: 14px;">⚠️</span>')
      .replace(/💡/g, '<span style="color: #3b82f6; font-size: 14px;">💡</span>')
      .replace(/🔧/g, '<span style="color: #10b981; font-size: 14px;">🔧</span>')
      .replace(/📋/g, '<span style="color: #8b5cf6; font-size: 14px;">📋</span>')
      .replace(/🔒/g, '<span style="color: #ef4444; font-size: 14px;">🔒</span>')
      .replace(/🔍/g, '<span style="color: #10b981; font-size: 14px;">🔍</span>')
      .replace(/🐛/g, '<span style="color: #06b6d4; font-size: 14px;">🐛</span>')
      .replace(/❓/g, '<span style="color: #8b5cf6; font-size: 14px;">❓</span>')
      .replace(/📝/g, '<span style="color: #3b82f6; font-size: 14px;">📝</span>')
      .replace(/🐌/g, '<span style="color: #f59e0b; font-size: 14px;">🐌</span>')
      .replace(/📊/g, '<span style="color: #1f2937; font-size: 14px;">📊</span>')
      .replace(/📄/g, '<span style="color: #6b7280; font-size: 14px;">📄</span>')
      .replace(/💬/g, '<span style="color: #3b82f6; font-size: 14px;">💬</span>')
      .replace(/📈/g, '<span style="color: #10b981; font-size: 14px;">📈</span>')
      .replace(/🌐/g, '<span style="color: #06b6d4; font-size: 14px;">🌐</span>')
      .replace(/✨/g, '<span style="color: #f59e0b; font-size: 14px;">✨</span>')
      .replace(/🎉/g, '<span style="color: #10b981; font-size: 14px;">🎉</span>')
      .replace(/🎯/g, '<span style="color: #8b5cf6; font-size: 14px;">🎯</span>')
      .replace(/🧭/g, '<span style="color: #6b7280; font-size: 14px;">🧭</span>')
      .replace(/🧹/g, '<span style="color: #f59e0b; font-size: 14px;">🧹</span>')
      .replace(/🏗️/g, '<span style="color: #f97316; font-size: 14px;">🏗️</span>')
      .replace(/✅/g, '<span style="color: #10b981; font-size: 14px;">✅</span>');

    return `
      <div class="result-item" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #f3f4f6; position: relative; group">
        <div style="padding-right: 60px;">${formatted}</div>
        <div class="item-actions" style="position: absolute; right: 0; top: 0; display: flex; gap: 4px; opacity: 0; transition: opacity 0.2s;">
          <button class="btn-copy-issue" title="Copy Issue" style="background: transparent; border: none; cursor: pointer; opacity: 0.6; hover:opacity: 1; padding: 4px;">📋</button>
          <button class="btn-search-issue" title="Search Google" style="background: transparent; border: none; cursor: pointer; opacity: 0.6; hover:opacity: 1; padding: 4px;">🔍</button>
        </div>
      </div>
    `;
  }

  addResultsStyles() {
    if (!document.getElementById('analyzer-results-styles')) {
      const style = document.createElement('style');
      style.id = 'analyzer-results-styles';
      style.textContent = `
        .analysis-results {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }
        .result-section {
          transition: all 0.2s ease;
        }
        .result-section:hover {
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05);
          transform: translateY(-1px);
        }
        .result-item:hover .item-actions {
          opacity: 1 !important;
        }
        .section-header {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .section-content {
          max-height: 300px;
          overflow-y: auto;
        }
        
        /* Custom Scrollbar for Results Content and Section Content */
        #results-content::-webkit-scrollbar,
        .section-content::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        
        #results-content::-webkit-scrollbar-track,
        .section-content::-webkit-scrollbar-track {
          background: transparent;
        }
        
        #results-content::-webkit-scrollbar-thumb,
        .section-content::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
          transition: background 0.2s ease;
        }
        
        #results-content::-webkit-scrollbar-thumb:hover,
        .section-content::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        /* Firefox Support */
        #results-content,
        .section-content {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
      `;
      document.head.appendChild(style);
    }
  }

  showLoadingState() {
    const fab = document.getElementById('analyzer-fab-btn');
    if (fab) {
      fab.innerHTML = '<div style="width: 20px; height: 20px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>';
      fab.style.pointerEvents = 'none';
    }
    if (!document.getElementById('analyzer-spinner-css')) {
      const style = document.createElement('style');
      style.id = 'analyzer-spinner-css';
      style.textContent = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }
  }

  hideLoadingState() {
    const fab = document.getElementById('analyzer-fab-btn');
    if (fab) {
      fab.innerHTML = '<span>🔍</span>';
      fab.style.pointerEvents = 'auto';
    }
  }

  showError(message) {
    const resultsContainer = document.getElementById('laravel-analyzer-results');
    const resultsContent = document.getElementById('results-content');
    resultsContent.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #ef4444;">
        <div style="font-size: 48px; margin-bottom: 16px;">❌</div>
        <h3 style="margin: 0 0 8px 0; color: #1f2937;">Analysis Failed</h3>
        <p style="margin: 0; font-size: 14px;">${message}</p>
      </div>
    `;
    resultsContainer.style.display = 'block';
  }
}

// Initialize the analyzer when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM loaded, initializing Laravel Code Analyzer...');
    const analyzer = new CodeAnalyzer();
    analyzer.init();
  });
} else {
  console.log('⚡ DOM already loaded, initializing Laravel Code Analyzer immediately...');
  const analyzer = new CodeAnalyzer();
  analyzer.init();
}

window.LaravelCodeAnalyzer = CodeAnalyzer;
