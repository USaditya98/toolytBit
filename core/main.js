// Main CodeAnalyzer class
class CodeAnalyzer {
  constructor() {
    this.analyzers = {
      quality: new CodeQualityAnalyzer(),
      security: new SecurityAnalyzer(),
      laravel: new LaravelAnalyzer()
    };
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
    // Check if listener is already set up to avoid duplicates? 
    // chrome.runtime.onMessage behavior wraps it, but good to be safe.
    // Actually, for content scripts re-running (if that happens), we might want to check.
    // But usually content script runs once per page load.
    console.log('📨 Setting up message listener...');
    
    // Remove existing listener if possible? No easy way in Chrome API without keeping reference.
    // Assuming init is called once. 
    
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('📨 Received message:', message);
      
      if (message.action === 'analyze') {
        console.log('🔍 Starting analysis from popup request...');
        this.analyzeCode();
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
    fab.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 10000;
      background: #2563eb;
      border-radius: 50%;
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
      cursor: pointer;
      transition: all 0.3s ease;
    `;

    fab.addEventListener('click', () => this.analyzeCode());
    document.body.appendChild(fab);

    // Create results container
    const resultsContainer = document.createElement('div');
    resultsContainer.id = 'laravel-analyzer-results';
    resultsContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      width: 500px;
      max-height: 95vh;
      background: #ffffff;
      color: #1e293b;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15), 0 8px 32px rgba(0, 0, 0, 0.1);
      z-index: 10001;
      display: none;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      border: 1px solid #e5e7eb;
      backdrop-filter: blur(10px);
    `;

    resultsContainer.innerHTML = 
      '<div style="padding: 20px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">' +
        '<div style="display: flex; align-items: center; gap: 12px;">' +
          '<div style="font-size: 24px;">🔍</div>' +
          '<div>' +
            '<h3 style="margin: 0; font-size: 18px; font-weight: 700;">Laravel Code Analysis</h3>' +
            '<p style="margin: 4px 0 0 0; font-size: 12px; opacity: 0.9;">Comprehensive code quality insights</p>' +
          '</div>' +
        '</div>' +
        '<button id="close-results" style="background: rgba(255,255,255,0.2); border: none; font-size: 18px; cursor: pointer; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">×</button>' +
      '</div>' +
      '<div id="results-content" style="padding: 20px; max-height: calc(85vh - 80px); overflow-y: auto; font-size: 14px; line-height: 1.6; color: #374151; background-color: #ffffff;"></div>';

    document.body.appendChild(resultsContainer);

    // Close button functionality
    const closeBtn = document.getElementById('close-results');
    closeBtn.addEventListener('click', () => {
      resultsContainer.style.display = 'none';
    });
    
    // Add hover effect for close button
    closeBtn.addEventListener('mouseenter', () => {
      closeBtn.style.background = 'rgba(255,255,255,0.3)';
      closeBtn.style.transform = 'scale(1.1)';
    });
    
    closeBtn.addEventListener('mouseleave', () => {
      closeBtn.style.background = 'rgba(255,255,255,0.2)';
      closeBtn.style.transform = 'scale(1)';
    });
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
   * Analyze the code using all analyzers
   */
  async analyzeCode() {
    if (this.isAnalyzing) {
      console.log('Analysis already in progress...');
      return;
    }

    this.isAnalyzing = true;
    this.showLoadingState();

    try {
      const codeContent = this.extractCodeContent();
      
      if (!codeContent.trim()) {
        this.showError('No code content found on this page. Please navigate to a file view.');
        return;
      }

      console.log('📝 Extracted code content:', codeContent.length, 'characters');

      // Run all analyzers
      const results = await this.runAnalyzers(codeContent);
      
      // Display results
      this.displayResults(results);

    } catch (error) {
      console.error('❌ Analysis failed:', error);
      this.showError('Analysis failed. Please try again.');
    } finally {
      this.isAnalyzing = false;
      this.hideLoadingState();
    }
  }

  /**
   * Run all analyzers on the code content
   * @param {string} codeContent - The code content to analyze
   * @returns {Array} Combined analysis results
   */
  async runAnalyzers(codeContent) {
    const results = [];

    // Run analyzers
    Object.entries(this.analyzers).forEach(([name, analyzer]) => {
      try {
        const analyzerResults = analyzer.analyze(codeContent);
        if (analyzerResults && analyzerResults.length > 0) {
          results.push(...analyzerResults);
        }
      } catch (error) {
        console.error(`❌ ${name} analyzer failed:`, error);
        results.push(`❌ ${name} analyzer encountered an error: ${error.message}`);
      }
    });

    return results;
  }

  /**
   * Display analysis results
   * @param {Array} results - Analysis results to display
   */
  displayResults(results) {
    const resultsContainer = document.getElementById('laravel-analyzer-results');
    const resultsContent = document.getElementById('results-content');

    if (results.length === 0) {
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
    }

    resultsContainer.style.display = 'block';
    
    // Auto-hide after 60 seconds (increased from 30)
    setTimeout(() => {
      if (resultsContainer.style.display === 'block') {
        resultsContainer.style.display = 'none';
      }
    }, 60000);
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
      deprecated: [],
      undefined: [],
      debug: [],
      comments: [],
      queries: []
    };

    const resultText = results.join('\n');
    
    // Categorize based on content patterns
    results.forEach(result => {
      if (result.includes('📌 Code Quality Overview')) {
        categories.overview.push(result);
      } else if (result.includes('🔒') || result.includes('🚨') || result.includes('Security')) {
        categories.security.push(result);
      } else if (result.includes('🔍 Query Complexity') || result.includes('🐌 N+1 Query')) {
        categories.queries.push(result);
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
    
    // Overview section
    if (categorizedResults.overview.length > 0) {
      html += this.createSection('📊 Overview', categorizedResults.overview, 'overview');
    }

    // Security issues (highest priority)
    if (categorizedResults.security.length > 0) {
      html += this.createSection('🔒 Security Issues', categorizedResults.security, 'security');
    }

    // Query complexity and performance
    if (categorizedResults.queries.length > 0) {
      html += this.createSection('🔍 Query Analysis', categorizedResults.queries, 'queries');
    }

    // Deprecated functions
    if (categorizedResults.deprecated.length > 0) {
      html += this.createSection('⚠️ Deprecated Functions', categorizedResults.deprecated, 'deprecated');
    }

    // Undefined variables
    if (categorizedResults.undefined.length > 0) {
      html += this.createSection('❓ Undefined Variables', categorizedResults.undefined, 'undefined');
    }

    // Debug code
    if (categorizedResults.debug.length > 0) {
      html += this.createSection('🐛 Debug Code', categorizedResults.debug, 'debug');
    }

    // Comment density
    if (categorizedResults.comments.length > 0) {
      html += this.createSection('📝 Comment Analysis', categorizedResults.comments, 'comments');
    }

    // Laravel best practices
    if (categorizedResults.laravel.length > 0) {
      html += this.createSection('📋 Laravel Best Practices', categorizedResults.laravel, 'laravel');
    }

    // General quality issues
    if (categorizedResults.quality.length > 0) {
      html += this.createSection('💡 Quality Recommendations', categorizedResults.quality, 'quality');
    }

    html += '</div>';

    // Add CSS styles
    this.addResultsStyles();

    return html;
  }

  /**
   * Create a styled section for results
   * @param {string} title - Section title
   * @param {Array} content - Section content
   * @param {string} type - Section type for styling
   * @returns {string} Styled section HTML
   */
  createSection(title, content, type) {
    const severityColors = {
      security: '#ef4444',
      deprecated: '#f59e0b',
      undefined: '#8b5cf6',
      debug: '#06b6d4',
      queries: '#10b981',
      comments: '#3b82f6',
      laravel: '#8b5cf6',
      quality: '#6b7280',
      overview: '#1f2937'
    };

    const color = severityColors[type] || '#6b7280';
    
    return `
      <div class="result-section ${type}-section" style="margin-bottom: 24px; border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb;">
        <div class="section-header" style="background: ${color}; color: white; padding: 12px 16px; font-weight: 600; font-size: 14px;">
          ${title}
        </div>
        <div class="section-content" style="background: white; padding: 16px; font-size: 13px; line-height: 1.6; color: #374151;">
          ${content.map(item => this.formatResultItem(item)).join('')}
        </div>
      </div>
    `;
  }

  /**
   * Format individual result items
   * @param {string} item - Result item text
   * @returns {string} Formatted HTML
   */
  formatResultItem(item) {
    // Convert plain text to styled HTML
    let formatted = item
      .replace(/\n/g, '<br>')
      .replace(/📍 Line (\d+):/g, '<span style="color: #8b5cf6; font-weight: 600;">📍 Line $1:</span>')
      .replace(/🚨/g, '<span style="color: #ef4444; font-size: 16px;">🚨</span>')
      .replace(/⚠️/g, '<span style="color: #f59e0b; font-size: 16px;">⚠️</span>')
      .replace(/💡/g, '<span style="color: #3b82f6; font-size: 16px;">💡</span>')
      .replace(/🔧/g, '<span style="color: #10b981; font-size: 16px;">🔧</span>')
      .replace(/📋/g, '<span style="color: #8b5cf6; font-size: 16px;">📋</span>')
      .replace(/🔒/g, '<span style="color: #ef4444; font-size: 16px;">🔒</span>')
      .replace(/🔍/g, '<span style="color: #10b981; font-size: 16px;">🔍</span>')
      .replace(/🐛/g, '<span style="color: #06b6d4; font-size: 16px;">🐛</span>')
      .replace(/❓/g, '<span style="color: #8b5cf6; font-size: 16px;">❓</span>')
      .replace(/📝/g, '<span style="color: #3b82f6; font-size: 16px;">📝</span>')
      .replace(/🐌/g, '<span style="color: #f59e0b; font-size: 16px;">🐌</span>')
      .replace(/📊/g, '<span style="color: #1f2937; font-size: 16px;">📊</span>')
      .replace(/📄/g, '<span style="color: #6b7280; font-size: 16px;">📄</span>')
      .replace(/💬/g, '<span style="color: #3b82f6; font-size: 16px;">💬</span>')
      .replace(/📈/g, '<span style="color: #10b981; font-size: 16px;">📈</span>')
      .replace(/🌐/g, '<span style="color: #06b6d4; font-size: 16px;">🌐</span>')
      .replace(/✨/g, '<span style="color: #f59e0b; font-size: 16px;">✨</span>')
      .replace(/🎉/g, '<span style="color: #10b981; font-size: 16px;">🎉</span>')
      .replace(/🎯/g, '<span style="color: #8b5cf6; font-size: 16px;">🎯</span>')
      .replace(/🧭/g, '<span style="color: #6b7280; font-size: 16px;">🧭</span>')
      .replace(/🧹/g, '<span style="color: #f59e0b; font-size: 16px;">🧹</span>')
      .replace(/✅/g, '<span style="color: #10b981; font-size: 16px;">✅</span>');

    return `<div style="margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid #f3f4f6;">${formatted}</div>`;
  }

  /**
   * Add CSS styles for results
   */
  addResultsStyles() {
    if (!document.getElementById('analyzer-results-styles')) {
      const style = document.createElement('style');
      style.id = 'analyzer-results-styles';
      style.textContent = `
        .analysis-results {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        
        .result-section {
          transition: all 0.2s ease;
        }
        
        .result-section:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
        
        .section-content::-webkit-scrollbar {
          width: 6px;
        }
        
        .section-content::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        
        .section-content::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        
        .section-content::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Show loading state
   */
  showLoadingState() {
    const fab = document.getElementById('analyzer-fab-btn');
    if (fab) {
      fab.innerHTML = '<div style="width: 20px; height: 20px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>';
      fab.style.pointerEvents = 'none';
    }

    // Add CSS animation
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

  /**
   * Hide loading state
   */
  hideLoadingState() {
    const fab = document.getElementById('analyzer-fab-btn');
    if (fab) {
      fab.innerHTML = '<span>🔍</span>';
      fab.style.pointerEvents = 'auto';
    }
  }

  /**
   * Show error message
   * @param {string} message - Error message to display
   */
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
} // Export for potential external use
window.LaravelCodeAnalyzer = CodeAnalyzer;
