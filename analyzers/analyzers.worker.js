// ==========================================
// Analyzer Classes
// ==========================================

class CodeQualityAnalyzer {
  constructor() {
    this.issues = [];
    this.thresholds = {
      minCommentDensity: 5
    };
  }

  setThresholds(thresholds) {
    if (thresholds) {
      if (thresholds.minCommentDensity !== undefined) this.thresholds.minCommentDensity = thresholds.minCommentDensity;
    }
  }

  analyze(codeContent) {
    this.issues = []; // Reset issues
    const codeLines = codeContent.split('\n');
    const nonEmptyLines = this.getNonEmptyLines(codeLines);
    const totalLines = this.getTotalLines(codeLines);
    const commentCount = this.countCommentLines(nonEmptyLines);
    const commentPercentage = this.calculateCommentPercentage(commentCount, totalLines);
    const debugLines = this.countDebugLines(codeLines);
    const undefinedVariables = this.detectUndefinedVariables(codeContent);

    this.addOverviewMetrics(totalLines, nonEmptyLines.length, commentCount, commentPercentage, debugLines);
    this.analyzeCommentDensity(commentPercentage);
    this.analyzeDebugLines(debugLines, totalLines);
    this.analyzeUndefinedVariables(undefinedVariables);
    
    return this.issues;
  }

  // ... (helper methods like getNonEmptyLines, getTotalLines, countCommentLines, countDebugLines, detectUndefinedVariables, isBuiltInVariable, isLaravelVariable, isInString, calculateCommentPercentage remain unchanged)
  // Re-implementing helpers to be safe, or just keeping the analyze flow correct.
  // Ideally we only touch the methods that use thresholds.

  getNonEmptyLines(codeLines) {
    return codeLines.filter(line => line.trim().length > 0);
  }

  getTotalLines(codeLines) {
    return codeLines.length;
  }

  countCommentLines(lines) {
    let commentCount = 0;
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('//') || trimmedLine.startsWith('#') || trimmedLine.startsWith('/**') || trimmedLine.startsWith(' *')) {
        commentCount++;
        continue;
      }
      if (trimmedLine.includes('//') && !this.isInString(trimmedLine, '//')) {
        commentCount++;
      }
    }
    return commentCount;
  }

  countDebugLines(lines) {
    const debugPatterns = [
      /\bvar_dump\s*\(/, /\bprint_r\s*\(/, /\bdd\s*\(/, /\bdump\s*\(/,
      /\bdie\s*\(/, /\bexit\s*\(/, /\bdebug\s*\(/, /\blog\s*\(/,
      /\bconsole\.log\s*\(/, /\bconsole\.error\s*\(/, /\bconsole\.warn\s*\(/, /\bconsole\.info\s*\(/
    ];
    let debugCount = 0;
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('//') || trimmedLine.startsWith('#')) continue;
      for (const pattern of debugPatterns) {
        if (pattern.test(trimmedLine)) {
          debugCount++;
          break;
        }
      }
    }
    return debugCount;
  }

  detectUndefinedVariables(codeContent) {
    // simplified detection logic from original
    const variablePattern = /\$([a-zA-Z_][a-zA-Z0-9_]*)/g;
    const declaredVariables = new Set();
    const usedVariables = new Set();
    const undefinedVariables = [];

    const declarationPatterns = [
      /\$([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g,
      /function\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/g,
      /foreach\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/g,
      /catch\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/g,
      /use\s*\(\s*\$([a-zA-Z_][a-zA-Z0-9_]*)\s*\)/g,
      /global\s+\$([a-zA-Z_][a-zA-Z0-9_]*)/g,
      /static\s+\$([a-zA-Z_][a-zA-Z0-9_]*)/g
    ];

    declarationPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(codeContent)) !== null) {
        declaredVariables.add(match[1]);
      }
    });

    let match;
    while ((match = variablePattern.exec(codeContent)) !== null) {
      usedVariables.add(match[1]);
    }

    usedVariables.forEach(varName => {
      if (!declaredVariables.has(varName) && !this.isBuiltInVariable(varName) && !this.isLaravelVariable(varName)) {
        undefinedVariables.push(varName);
      }
    });

    return [...new Set(undefinedVariables)];
  }

  isBuiltInVariable(varName) {
    return ['GLOBALS', '_SERVER', '_GET', '_POST', '_FILES', '_REQUEST', '_SESSION', '_ENV', '_COOKIE', 'php_errormsg', 'this', 'super', 'parent', 'self', 'static'].includes(varName);
  }

  isLaravelVariable(varName) {
    return ['app', 'request', 'response', 'view', 'route', 'url', 'redirect', 'validator', 'auth', 'config', 'env', 'session', 'cache', 'db', 'log', 'mail', 'queue', 'storage', 'artisan', 'blade', 'event', 'gate', 'hash', 'http', 'lang', 'password', 'schema', 'trans', 'vite'].includes(varName);
  }

  isInString(line, char) {
    const charIndex = line.indexOf(char);
    if (charIndex === -1) return false;
    const beforeChar = line.substring(0, charIndex);
    const singleQuotes = (beforeChar.match(/'/g) || []).length;
    const doubleQuotes = (beforeChar.match(/"/g) || []).length;
    return (singleQuotes % 2 === 1) || (doubleQuotes % 2 === 1);
  }

  calculateCommentPercentage(commentCount, totalLines) {
    return ((commentCount / (totalLines || 1)) * 100).toFixed(2) + '%';
  }

  addOverviewMetrics(totalLines, effectiveLines, commentCount, commentPercentage, debugLines) {
    this.issues.push(
      '==================================================================================\n' +
      '📌 Code Quality Overview:\n' +
      `- 📄 Total Lines: ${totalLines}\n` +
      `- 📄 Effective Lines: ${effectiveLines}\n` +
      `- 💬 Commented Lines: ${commentCount}\n` +
      `- 📊 Comment Density: ${commentPercentage}\n` +
      `- 🐛 Debug Lines: ${debugLines}\n\n`
    );
  }

  analyzeCommentDensity(commentPercentage) {
    const percentage = parseFloat(commentPercentage);
    const minThreshold = this.thresholds.minCommentDensity;
    
    if (percentage < minThreshold) {
      this.issues.push(`📝 Low Comment Density Alert (${percentage}% < ${minThreshold}%): Code might be hard to understand.\n`);
    } else if (percentage > 25) {
      this.issues.push('⚠️ High Comment Density Alert: Ensure comments explain "why", not "what".\n');
    } else {
      this.issues.push('✅ Good Comment Density.\n');
    }
  }

  analyzeDebugLines(debugLines) {
    if (debugLines > 0) {
      this.issues.push(`🐛 Debug Code Detected: Found ${debugLines} debug statements. Remove before production.\n`);
    }
  }

  analyzeUndefinedVariables(vars) {
    if (vars.length > 0) {
      this.issues.push(`❓ Undefined Variables Detected: ${vars.map(v => '$' + v).join(', ')}\n`);
    }
  }
}

class SecurityAnalyzer {
  constructor() {
    this.issues = [];
  }
  // define setThresholds for interface consistency
  setThresholds(thresholds) {}

  analyze(code) {
    this.issues = [];
    const codeLines = code.split('\n');
    
    this.detectSQLInjection(code);
    this.detectXSS(code);
    this.detectFileInclusion(code);
    this.detectHardcodedSecrets(codeLines);
    this.detectHardcodedUrls(codeLines);
    this.detectOldHashing(codeLines);
    
    return this.issues;
  }

  detectSQLInjection(code) {
    const patterns = [
      /\$_GET\[.*?\]\s*\.\s*\$/, /\$_POST\[.*?\]\s*\.\s*\$/, /\$_REQUEST\[.*?\]\s*\.\s*\$/
    ];
    if (patterns.some(p => p.test(code))) {
      this.issues.push('🚨 Potential SQL Injection: User input concatenated directly into strings.\n');
    }
  }

  detectXSS(code) {
    const patterns = [
      /echo\s+\$_GET/, /echo\s+\$_POST/, /print\s+\$_GET/, /print\s+\$_POST/,
      /\{\{\s*\$[a-zA-Z_][a-zA-Z0-9_]*\s*\}\}/ // Unescaped blade (actually blade escapes {{ }}, {!! !!} is unescaped. Fixing regex for unescaped)
    ];
    if (code.match(/\{\!\!\s*\$.*?\s*\!\!\}/)) {
       this.issues.push('🚨 Potential XSS: Unescaped Blade output {!! !!} detected.\n');
    }
  }

  detectFileInclusion(code) {
    if ((code.includes('include') || code.includes('require')) && (code.includes('$_GET') || code.includes('$_POST'))) {
      this.issues.push('🚨 Dangerous File Inclusion: potential LFI/RFI vulnerability.\n');
    }
  }

  detectHardcodedSecrets(lines) {
    const patterns = [
      { r: /['"`](sk-|pk-|api-|secret-)[a-zA-Z0-9_-]*['"`]/i, name: 'API Key' },
      { r: /['"`](password|passwd|pwd)\s*[:=]\s*['"`][^'"]+['"`]/i, name: 'Password' }
    ];
    lines.forEach((line, i) => {
      patterns.forEach(p => {
        if (p.r.test(line)) this.issues.push(`🔒 Hardcoded ${p.name} at line ${i+1}\n`);
      });
    });
  }

  detectHardcodedUrls(lines) {
    lines.forEach((line, i) => {
      if (line.match(/['"`]https?:\/\//) && !line.includes('w3.org')) { // ignore namespaces
         this.issues.push(`🌐 Hardcoded URL at line ${i+1}. Use config/env variables.\n`);
      }
    });
  }

  detectOldHashing(lines) {
    lines.forEach((line, i) => {
      if (line.match(/\b(md5|sha1|crypt)\s*\(/)) {
        this.issues.push(`🔐 Weak Hashing (MD5/SHA1) detected at line ${i+1}. Use Hash::make().\n`);
      }
    });
  }
}

class LaravelAnalyzer {
  constructor() {
    this.issues = [];
  }
    // define setThresholds for interface consistency
    setThresholds(thresholds) {}

  analyze(code) {
    this.issues = [];
    const codeLines = code.split('\n');
    
    if (code.includes('DB::query') || code.includes('DB::raw')) {
      this.issues.push('💡 Consider using Eloquent/Query Builder instead of raw DB queries.\n');
    }
    if (code.includes('try') && !code.includes('catch')) {
      this.issues.push('⚠️ Try block without catch.\n');
    }
    if ((code.includes('$_POST') || code.includes('$_GET')) && !code.includes('validate')) {
      this.issues.push('🔒 Use Laravel Validation instead of raw $_POST/$_GET access.\n');
    }
    
    // N+1 moved to PerformanceAnalyzer, but keeping here as legacy if needed or removing.
    // Let's keep strict Laravel best practices here.
    
    return this.issues;
  }
}

class ArchitectureAnalyzer {
  constructor() {
    this.issues = [];
    this.thresholds = {
      methodLength: 50,
      classLength: 300
    };
  }

  setThresholds(thresholds) {
    if (thresholds) {
      if (thresholds.methodLength !== undefined) this.thresholds.methodLength = thresholds.methodLength;
      if (thresholds.classLength !== undefined) this.thresholds.classLength = thresholds.classLength;
    }
  }

  analyze(code) {
    this.issues = [];
    const lines = code.split('\n');
    
    // Fat Controller Check
    if (code.includes('extends Controller') && lines.length > this.thresholds.classLength) {
      this.issues.push(`🏗️ Fat Controller Alert: This controller has ${lines.length} lines (> ${this.thresholds.classLength}). Consider using Services, Actions, or Traits to reduce size.\n`);
    }

    // Logic in Views
    if (code.includes('@php') || code.includes('<?php')) {
        // Simple heuristic for view logic
        if (/@extends|@section/.test(code)) {
             this.issues.push('🏗️ Logic in View detected: Avoid using @php blocks in Blade templates. Move logic to View Composers or Components.\n');
        }
    }
    
    // Method complexity (simple check for long methods)
    let currentMethodLength = 0;
    let inMethod = false;
    lines.forEach(line => {
        if (/function\s+\w+/.test(line)) {
            currentMethodLength = 0;
            inMethod = true;
        }
        if (inMethod) {
            currentMethodLength++;
            if (line.trim() === '}') inMethod = false; // brittle but works for rough check
        }
        if (currentMethodLength > this.thresholds.methodLength) {
            this.issues.push(`🏗️ Large Method detected (> ${this.thresholds.methodLength} lines). Consider breaking it down.\n`);
            currentMethodLength = 0; // reset to avoid spam
            inMethod = false;
        }
    });

    return this.issues;
  }
}

class PerformanceAnalyzer {
  constructor() {
    this.issues = [];
  }
    // define setThresholds for interface consistency
    setThresholds(thresholds) {}

  analyze(code) {
    this.issues = [];
    
    // N+1 Query Detection
    const nPlusOnePatterns = [
      /foreach\s*\(.*?\)\s*\{[\s\S]*?->find\(/,
      /foreach\s*\(.*?\)\s*\{[\s\S]*?->first\(/,
      /foreach\s*\(.*?\)\s*\{[\s\S]*?->get\(/,
      /foreach\s*\(.*?\)\s*\{[\s\S]*?::where/
    ];
    
    // Note: Multiline regex in JS is tricky with dotAll. using [\s\S]
    if (nPlusOnePatterns.some(p => p.test(code))) {
        this.issues.push('🐌 Potential N+1 Query detected inside a loop. Use Eager Loading (Type: `with()`).\n');
    }

    // Env usage outside config
    if (/env\s*\(/.test(code) && !/config\s*\(/.test(code)) {
        this.issues.push('🐌 `env()` call detected. `env()` should only be used in config files. Use `config()` instead for better caching support.\n');
    }

    // Unoptimized Count
    if (/count\s*\(\$.*?\)\s*>\s*0/.test(code)) {
        this.issues.push('🐌 Optimization: Use `->isNotEmpty()` instead of `count() > 0` for Collections/Eloquent, as it can be more efficient.\n');
    }

    return this.issues;
  }
}


class DeprecationAnalyzer {
  constructor() {
    this.issues = [];
    this.version = 10; // Default to 10
    this.deprecations = {
      11: {
        'dispatchNow': 'dispatchSync',
        'Mailable::build': 'Mailable::content',
        'Model::date': 'Model::casts',
        'Bus::dispatchNow': 'Bus::dispatchSync'
      },
      10: {
        'dispatchNow': 'dispatchSync',
        'assertTimesSent': 'assertSent',
        'dates': 'casts'
      },
      9: {
        'swift': 'symfony/mailer',
        'faker_locale': 'faker.locale',
        'assertDeleted': 'assertModelMissing'
      },
      8: {
        'retryAfter': 'backoff',
        'timeoutAt': 'retryUntil',
        'allOnQueue': 'allOnQueue' // Example placeholder
      }
    };
  }

  setVersion(version) {
    this.version = parseInt(version) || 10;
  }
  
  // define setThresholds for interface consistency
  setThresholds(thresholds) {}

  analyze(code) {
    this.issues = [];
    const checkVersion = this.version;
    const rules = this.deprecations[checkVersion] || {};

    Object.entries(rules).forEach(([deprecated, replacement]) => {
      // Simple regex to find function calls or property usages
      // Escaping regex special characters in 'deprecated' string
      const escaped = deprecated.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`\\b${escaped}\\b`);
      
      if (pattern.test(code)) {
        this.issues.push(`⚠️ Deprecated in Laravel ${checkVersion}.x: '${deprecated}'. Use '${replacement}' instead.\n`);
      }
    });

    // Generic checks based on version
    // Check for $dates property in Laravel 10+
    if (checkVersion >= 10 && /protected\s+\$dates\s*=\s*\[/.test(code)) {
        this.issues.push(`⚠️ Deprecated in Laravel 10.x+: '$dates' property. Use 'protected $casts' with 'datetime' instead.\n`);
    }

    return this.issues;
  }
}

// ==========================================
// Worker Handling
// ==========================================

const analyzers = {
  quality: new CodeQualityAnalyzer(),
  security: new SecurityAnalyzer(),
  laravel: new LaravelAnalyzer(),
  architecture: new ArchitectureAnalyzer(),
  performance: new PerformanceAnalyzer(),
  deprecation: new DeprecationAnalyzer()
};

self.onmessage = function(e) {
  const { code, type, settings } = e.data;
  
  if (type === 'analyze') {
    let allResults = [];
    
    // Default settings if undefined or empty
    const defaults = {
      security: true,
      performance: true,
      practices: true,
      style: true
    };
    
    // Merge provided settings with defaults
    const config = Object.assign({}, defaults, settings);

    // Apply thresholds if present
    if (config.methodLength || config.classLength || config.minCommentDensity) {
        const thresholds = {
            methodLength: config.methodLength,
            classLength: config.classLength,
            minCommentDensity: config.minCommentDensity
        };
        Object.values(analyzers).forEach(analyzer => {
            if (typeof analyzer.setThresholds === 'function') {
                analyzer.setThresholds(thresholds);
            }
        });
    }

    // Set Laravel Version
    if (analyzers.deprecation && config.laravelVersion) {
        analyzers.deprecation.setVersion(config.laravelVersion);
    }

    try {
        // Run configured analyzers
        if (config.style) {
            runAnalyzer(analyzers.quality, code, allResults);
        }
        
        if (config.security) {
            runAnalyzer(analyzers.security, code, allResults);
        }
        
        if (config.practices) {
            runAnalyzer(analyzers.laravel, code, allResults);
            runAnalyzer(analyzers.architecture, code, allResults);
            // Run deprecation check as part of practices/laravel category
            runAnalyzer(analyzers.deprecation, code, allResults);
        }
        
        if (config.performance) {
            runAnalyzer(analyzers.performance, code, allResults);
        }
        
        self.postMessage({ type: 'complete', results: allResults });
    } catch (err) {
        self.postMessage({ type: 'error', error: err.message });
    }
  }
};

function runAnalyzer(analyzer, code, resultsArray) {
    const results = analyzer.analyze(code);
    if (results && results.length) {
        resultsArray.push(...results);
    }
}
