/**
 * Code Quality Analyzer
 * Analyzes basic code metrics and statistics
 */

export class CodeQualityAnalyzer {
  constructor() {
    this.issues = [];
  }

  /**
   * Analyze code quality metrics
   * @param {string} codeContent - The code content to analyze
   * @returns {Array} Array of analysis results
   */
  analyze(codeContent) {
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

  /**
   * Get non-empty lines from code
   * @param {Array} codeLines - Array of code lines
   * @returns {Array} Non-empty lines
   */
  getNonEmptyLines(codeLines) {
    return codeLines.filter(line => line.trim().length > 0);
  }

  /**
   * Get total lines count
   * @param {Array} codeLines - Array of code lines
   * @returns {number} Total lines count
   */
  getTotalLines(codeLines) {
    return codeLines.length;
  }

  /**
   * Count comment lines
   * @param {Array} lines - Array of code lines
   * @returns {number} Comment count
   */
  countCommentLines(lines) {
    let commentCount = 0;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Single-line comments
      if (trimmedLine.startsWith('//') || trimmedLine.startsWith('#')) {
        commentCount++;
        continue;
      }
      
      // PHP docblock comments
      if (trimmedLine.startsWith('/**') || trimmedLine.startsWith(' *')) {
        commentCount++;
        continue;
      }
      
      // Inline comments (but not code with // in strings)
      if (trimmedLine.includes('//') && !this.isInString(trimmedLine, '//')) {
        commentCount++;
      }
    }
    
    return commentCount;
  }

  /**
   * Count debug lines
   * @param {Array} lines - Array of code lines
   * @returns {number} Debug lines count
   */
  countDebugLines(lines) {
    const debugPatterns = [
      /\bvar_dump\s*\(/,
      /\bprint_r\s*\(/,
      /\bdd\s*\(/,
      /\bdump\s*\(/,
      /\bdie\s*\(/,
      /\bexit\s*\(/,
      /\bdebug\s*\(/,
      /\blog\s*\(/,
      /\bconsole\.log\s*\(/,
      /\bconsole\.error\s*\(/,
      /\bconsole\.warn\s*\(/,
      /\bconsole\.info\s*\(/
    ];

    let debugCount = 0;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Skip comment lines
      if (trimmedLine.startsWith('//') || trimmedLine.startsWith('#')) {
        continue;
      }
      
      // Check for debug patterns
      for (const pattern of debugPatterns) {
        if (pattern.test(trimmedLine)) {
          debugCount++;
          break;
        }
      }
    }
    
    return debugCount;
  }

  /**
   * Detect undefined variables
   * @param {string} codeContent - The code content
   * @returns {Array} Array of undefined variables
   */
  detectUndefinedVariables(codeContent) {
    const variablePattern = /\$([a-zA-Z_][a-zA-Z0-9_]*)/g;
    const declaredVariables = new Set();
    const usedVariables = new Set();
    const undefinedVariables = [];

    // Extract all variable declarations
    const declarationPatterns = [
      /\$([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g,  // Assignment
      /function\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/g,  // Function parameters
      /foreach\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/g,  // Foreach variables
      /catch\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/g,  // Catch variables
      /use\s*\(\s*\$([a-zA-Z_][a-zA-Z0-9_]*)\s*\)/g,  // Use statements
      /global\s+\$([a-zA-Z_][a-zA-Z0-9_]*)/g,  // Global variables
      /static\s+\$([a-zA-Z_][a-zA-Z0-9_]*)/g   // Static variables
    ];

    // Find declared variables
    declarationPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(codeContent)) !== null) {
        declaredVariables.add(match[1]);
      }
    });

    // Find all variable usage
    let match;
    while ((match = variablePattern.exec(codeContent)) !== null) {
      const varName = match[1];
      usedVariables.add(varName);
    }

    // Find undefined variables (used but not declared)
    usedVariables.forEach(varName => {
      if (!declaredVariables.has(varName) && 
          !this.isBuiltInVariable(varName) && 
          !this.isLaravelVariable(varName)) {
        undefinedVariables.push(varName);
      }
    });

    return [...new Set(undefinedVariables)]; // Remove duplicates
  }

  /**
   * Check if variable is a built-in PHP variable
   * @param {string} varName - Variable name
   * @returns {boolean} True if built-in
   */
  isBuiltInVariable(varName) {
    const builtInVars = [
      'GLOBALS', '_SERVER', '_GET', '_POST', '_FILES', '_REQUEST', '_SESSION',
      '_ENV', '_COOKIE', 'php_errormsg', 'HTTP_RAW_POST_DATA', 'http_response_header',
      'argc', 'argv', 'this', 'super', 'parent', 'self', 'static'
    ];
    return builtInVars.includes(varName);
  }

  /**
   * Check if variable is a Laravel-specific variable
   * @param {string} varName - Variable name
   * @returns {boolean} True if Laravel variable
   */
  isLaravelVariable(varName) {
    const laravelVars = [
      'app', 'request', 'response', 'view', 'route', 'url', 'redirect',
      'validator', 'auth', 'config', 'env', 'session', 'cache', 'db',
      'log', 'mail', 'queue', 'storage', 'artisan', 'blade', 'event',
      'gate', 'hash', 'http', 'lang', 'password', 'schema', 'trans',
      'validator', 'vite', 'vite_assets', 'vite_manifest'
    ];
    return laravelVars.includes(varName);
  }

  /**
   * Check if a character is inside a string
   * @param {string} line - The line to check
   * @param {string} char - The character to find
   * @returns {boolean} True if character is in string
   */
  isInString(line, char) {
    const charIndex = line.indexOf(char);
    if (charIndex === -1) return false;
    
    const beforeChar = line.substring(0, charIndex);
    const singleQuotes = (beforeChar.match(/'/g) || []).length;
    const doubleQuotes = (beforeChar.match(/"/g) || []).length;
    
    return (singleQuotes % 2 === 1) || (doubleQuotes % 2 === 1);
  }

  /**
   * Calculate comment percentage
   * @param {number} commentCount - Number of comment lines
   * @param {number} totalLines - Total number of lines
   * @returns {string} Formatted percentage
   */
  calculateCommentPercentage(commentCount, totalLines) {
    const percentage = (commentCount / totalLines) * 100;
    return percentage.toFixed(2) + '%';
  }

  /**
   * Add overview metrics to issues
   * @param {number} totalLines - Total lines
   * @param {number} effectiveLines - Effective lines
   * @param {number} commentCount - Comment count
   * @param {string} commentPercentage - Comment percentage
   * @param {number} debugLines - Debug lines count
   */
  addOverviewMetrics(totalLines, effectiveLines, commentCount, commentPercentage, debugLines) {
    this.issues.push(
      '==================================================================================\n' +
      '📌 Code Quality Overview:\n' +
      `- 📄 Total Lines: ${totalLines}\n` +
      `- 📄 Effective Lines (excluding blanks): ${effectiveLines}\n` +
      `- 💬 Commented Lines: ${commentCount}\n` +
      `- 📊 Comment Density: ${commentPercentage}\n` +
      `- 🐛 Debug Lines: ${debugLines}\n` +
      `- 📈 Code-to-Comment Ratio: ${((effectiveLines - commentCount) / commentCount).toFixed(2)}:1\n\n` +
      '🧭 A balanced use of comments enhances readability, but excessive commenting can obscure intent. ' +
      'Let\'s aim for clarity over clutter.\n'
    );
  }

  /**
   * Analyze comment density and provide recommendations
   * @param {string} commentPercentage - Comment percentage
   */
  analyzeCommentDensity(commentPercentage) {
    const percentageValue = parseFloat(commentPercentage);
    
    if (percentageValue < 5) {
      this.issues.push(
        '📝 Low Comment Density Alert:\n\n' +
        'Your comment density is quite low at ' + commentPercentage + '.\n\n' +
        '💡 Recommendations:\n' +
        '• Add comments to explain complex logic\n' +
        '• Document function purposes and parameters\n' +
        '• Include PHPDoc blocks for classes and methods\n' +
        '• Explain business logic and edge cases\n\n' +
        '🎯 Target: Aim for 10-15% comment density for optimal readability.\n\n'
      );
    } else if (percentageValue > 25) {
      this.issues.push(
        '⚠️ High Comment Density Alert:\n\n' +
        'Your comment density is quite high at ' + commentPercentage + '.\n\n' +
        '🧹 Comment Hygiene Alert:\n' +
        'We\'ve spotted a high volume of comments. While documentation is vital, ' +
        'over-commenting can dilute the elegance of your code.\n\n' +
        '💡 Tip: The best comments explain *why*, not *what*. Clean, concise, and ' +
        'purposeful comments elevate the codebase and the coder. ✨\n\n' +
        '🔧 Consider reviewing and pruning outdated notes to keep your code fresh and intentional.\n\n'
      );
    } else {
      this.issues.push(
        '✅ Excellent Comment Density:\n\n' +
        'Your comment density of ' + commentPercentage + ' is well-balanced!\n\n' +
        '🎉 Keep up the great work with meaningful documentation.\n\n'
      );
    }
  }

  /**
   * Analyze debug lines and provide recommendations
   * @param {number} debugLines - Number of debug lines
   * @param {number} totalLines - Total number of lines
   */
  analyzeDebugLines(debugLines, totalLines) {
    const debugPercentage = ((debugLines / totalLines) * 100).toFixed(2);
    
    if (debugLines > 0) {
      this.issues.push(
        '🐛 Debug Code Detected:\n\n' +
        `Found ${debugLines} debug statements (${debugPercentage}% of code).\n\n` +
        '⚠️ Production Readiness Alert:\n' +
        '• Remove all debug statements before production deployment\n' +
        '• Use proper logging instead of debug functions\n' +
        '• Consider using environment-based debugging\n\n' +
        '🔧 Recommendations:\n' +
        '• Replace var_dump() with Log::debug()\n' +
        '• Use Laravel\'s built-in logging system\n' +
        '• Implement proper error handling\n\n'
      );
    }
  }

  /**
   * Analyze undefined variables and provide recommendations
   * @param {Array} undefinedVariables - Array of undefined variables
   */
  analyzeUndefinedVariables(undefinedVariables) {
    if (undefinedVariables.length > 0) {
      this.issues.push(
        '❓ Undefined Variables Detected:\n\n' +
        'The following variables appear to be used but not declared:\n\n'
      );

      undefinedVariables.forEach(varName => {
        this.issues.push(`📍 $${varName}\n`);
      });

      this.issues.push(
        '💡 Recommendations:\n' +
        '• Declare all variables before use\n' +
        '• Use proper variable scoping\n' +
        '• Check for typos in variable names\n' +
        '• Consider using strict typing with declare(strict_types=1);\n\n' +
        '🔧 Best Practices:\n' +
        '• Always initialize variables\n' +
        '• Use meaningful variable names\n' +
        '• Follow PHP naming conventions\n\n'
      );
    }
  }
}
