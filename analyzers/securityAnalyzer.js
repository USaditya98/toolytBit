/**
 * Security Analyzer
 * Detects security vulnerabilities and best practices violations
 */

export class SecurityAnalyzer {
  constructor() {
    this.issues = [];
  }

  /**
   * Analyze security aspects of the code
   * @param {string} codeContent - The code content to analyze
   * @returns {Array} Array of security analysis results
   */
  analyze(codeContent) {
    const codeLines = codeContent.split('\n');
    
    this.detectHardcodedSecrets(codeLines);
    this.detectHardcodedUrls(codeLines);
    this.detectUnescapedOutput(codeLines);
    this.detectOldHashingMethods(codeLines);
    this.detectSQLInjectionVulnerabilities(codeLines);
    this.detectXSSVulnerabilities(codeLines);
    this.detectDeprecatedFunctions(codeLines);
    
    return this.issues;
  }

  /**
   * Detect hardcoded secrets in the code
   * @param {Array} codeLines - Array of code lines
   */
  detectHardcodedSecrets(codeLines) {
    const secretPatterns = [
      { pattern: /['"`](sk-|pk-|key-|secret-|token-|password-|api-)[a-zA-Z0-9_-]*['"`]/gi, name: 'API Keys/Secrets' },
      { pattern: /['"`][a-zA-Z0-9]{32,}['"`]/g, name: 'Long Random Strings' },
      { pattern: /['"`](password|passwd|pwd)\s*[:=]\s*['"`][^'"]+['"`]/gi, name: 'Hardcoded Passwords' },
      { pattern: /['"`](admin|root|user)\s*[:=]\s*['"`][^'"]+['"`]/gi, name: 'Hardcoded Credentials' }
    ];

    let foundSecrets = [];
    
    codeLines.forEach((line, index) => {
      secretPatterns.forEach(({ pattern, name }) => {
        const matches = line.match(pattern);
        if (matches) {
          foundSecrets.push({
            line: index + 1,
            type: name,
            matches: matches.length
          });
        }
      });
    });

    if (foundSecrets.length > 0) {
      this.issues.push(
        '🔒 Security Alert: Hardcoded Secrets Detected\n\n' +
        '🚨 Critical Security Issue Found!\n\n' +
        'The following potential secrets were found in your code:\n\n'
      );

      foundSecrets.forEach(secret => {
        this.issues.push(
          `📍 Line ${secret.line}: ${secret.type} (${secret.matches} occurrence${secret.matches > 1 ? 's' : ''})\n`
        );
      });

      this.issues.push(
        '💡 Security Recommendations:\n' +
        '• Move all secrets to environment variables (.env file)\n' +
        '• Use Laravel\'s config() helper for configuration\n' +
        '• Never commit secrets to version control\n' +
        '• Consider using Laravel\'s built-in encryption features\n\n' +
        '🔧 Example:\n' +
        '// ❌ Bad\n' +
        '$apiKey = "sk-1234567890abcdef";\n\n' +
        '// ✅ Good\n' +
        '$apiKey = config("services.api.key");\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect hardcoded URLs in the code
   * @param {Array} codeLines - Array of code lines
   */
  detectHardcodedUrls(codeLines) {
    const urlPatterns = [
      { pattern: /['"`](https?:\/\/[^\s'"]+)['"`]/g, name: 'HTTP URLs' },
      { pattern: /['"`](www\.[^\s'"]+)['"`]/g, name: 'WWW URLs' },
      { pattern: /['"`](localhost:\d+)['"`]/g, name: 'Localhost URLs' }
    ];

    let foundUrls = [];
    
    codeLines.forEach((line, index) => {
      urlPatterns.forEach(({ pattern, name }) => {
        const matches = line.match(pattern);
        if (matches) {
          foundUrls.push({
            line: index + 1,
            type: name,
            urls: matches
          });
        }
      });
    });

    if (foundUrls.length > 0) {
      this.issues.push(
        '🌐 Hardcoded URLs Detected\n\n' +
        '⚠️ Configuration Issue Found!\n\n' +
        'The following hardcoded URLs were found:\n\n'
      );

      foundUrls.forEach(url => {
        this.issues.push(
          `📍 Line ${url.line}: ${url.type}\n` +
          `   URLs: ${url.urls.join(', ')}\n`
        );
      });

      this.issues.push(
        '💡 Recommendations:\n' +
        '• Use environment variables for URLs\n' +
        '• Leverage Laravel\'s config system\n' +
        '• Use relative URLs when possible\n\n' +
        '🔧 Example:\n' +
        '// ❌ Bad\n' +
        '$apiUrl = "https://api.example.com/v1";\n\n' +
        '// ✅ Good\n' +
        '$apiUrl = config("app.api_url");\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect unescaped output that could lead to XSS
   * @param {Array} codeLines - Array of code lines
   */
  detectUnescapedOutput(codeLines) {
    const unescapedPatterns = [
      { pattern: /echo\s+\$[a-zA-Z_][a-zA-Z0-9_]*\s*;/, name: 'Unescaped echo' },
      { pattern: /print\s+\$[a-zA-Z_][a-zA-Z0-9_]*\s*;/, name: 'Unescaped print' },
      { pattern: /\{\{\s*\$[a-zA-Z_][a-zA-Z0-9_]*\s*\}\}/, name: 'Unescaped Blade variable' }
    ];

    let foundUnescaped = [];
    
    codeLines.forEach((line, index) => {
      unescapedPatterns.forEach(({ pattern, name }) => {
        if (pattern.test(line)) {
          foundUnescaped.push({
            line: index + 1,
            type: name,
            content: line.trim()
          });
        }
      });
    });

    if (foundUnescaped.length > 0) {
      this.issues.push(
        '⚠️ Unescaped Output Detected\n\n' +
        '🚨 Potential XSS Vulnerability!\n\n' +
        'The following unescaped outputs were found:\n\n'
      );

      foundUnescaped.forEach(item => {
        this.issues.push(
          `📍 Line ${item.line}: ${item.type}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        '💡 Security Recommendations:\n' +
        '• Always escape user input before output\n' +
        '• Use Laravel\'s built-in escaping functions\n' +
        '• Consider using Blade\'s automatic escaping\n\n' +
        '🔧 Example:\n' +
        '// ❌ Bad\n' +
        'echo $userInput;\n\n' +
        '// ✅ Good\n' +
        'echo e($userInput);\n' +
        '// or in Blade\n' +
        '{{ $userInput }}\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect old/weak hashing methods
   * @param {Array} codeLines - Array of code lines
   */
  detectOldHashingMethods(codeLines) {
    const oldHashingPatterns = [
      { pattern: /md5\s*\(/, name: 'MD5', severity: 'High' },
      { pattern: /sha1\s*\(/, name: 'SHA1', severity: 'Medium' },
      { pattern: /crypt\s*\(/, name: 'Crypt', severity: 'Medium' }
    ];

    let foundOldHashing = [];
    
    codeLines.forEach((line, index) => {
      oldHashingPatterns.forEach(({ pattern, name, severity }) => {
        if (pattern.test(line)) {
          foundOldHashing.push({
            line: index + 1,
            method: name,
            severity: severity,
            content: line.trim()
          });
        }
      });
    });

    if (foundOldHashing.length > 0) {
      this.issues.push(
        '🔐 Weak Hashing Methods Detected\n\n' +
        '⚠️ Security Vulnerability Found!\n\n' +
        'The following weak hashing methods were found:\n\n'
      );

      foundOldHashing.forEach(item => {
        this.issues.push(
          `📍 Line ${item.line}: ${item.method} (${item.severity} Risk)\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        '💡 Security Recommendations:\n' +
        '• Use Laravel\'s Hash facade for password hashing\n' +
        '• Use bcrypt or Argon2 for passwords\n' +
        '• Avoid MD5 and SHA1 for security purposes\n\n' +
        '🔧 Example:\n' +
        '// ❌ Bad\n' +
        '$hash = md5($password);\n\n' +
        '// ✅ Good\n' +
        '$hash = Hash::make($password);\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect potential SQL injection vulnerabilities
   * @param {Array} codeLines - Array of code lines
   */
  detectSQLInjectionVulnerabilities(codeLines) {
    const sqlPatterns = [
      { pattern: /mysql_query\s*\(\s*['"`][^'"`]*\$[^'"`]*['"`]/, name: 'mysql_query with variables' },
      { pattern: /mysqli_query\s*\(\s*[^,]+,\s*['"`][^'"`]*\$[^'"`]*['"`]/, name: 'mysqli_query with variables' }
    ];

    let foundSQLInjection = [];
    
    codeLines.forEach((line, index) => {
      sqlPatterns.forEach(({ pattern, name }) => {
        if (pattern.test(line)) {
          foundSQLInjection.push({
            line: index + 1,
            type: name,
            content: line.trim()
          });
        }
      });
    });

    if (foundSQLInjection.length > 0) {
      this.issues.push(
        '💉 Potential SQL Injection Detected\n\n' +
        '🚨 Critical Security Vulnerability!\n\n' +
        'The following potential SQL injection patterns were found:\n\n'
      );

      foundSQLInjection.forEach(item => {
        this.issues.push(
          `📍 Line ${item.line}: ${item.type}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        '💡 Security Recommendations:\n' +
        '• Use Laravel\'s Eloquent ORM or Query Builder\n' +
        '• Always use parameterized queries\n' +
        '• Validate and sanitize all user input\n\n' +
        '🔧 Example:\n' +
        '// ❌ Bad\n' +
        'mysql_query("SELECT * FROM users WHERE id = " . $_GET["id"]);\n\n' +
        '// ✅ Good\n' +
        'User::findOrFail($request->id);\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect potential XSS vulnerabilities
   * @param {Array} codeLines - Array of code lines
   */
  detectXSSVulnerabilities(codeLines) {
    const xssPatterns = [
      { pattern: /innerHTML\s*=\s*\$[a-zA-Z_][a-zA-Z0-9_]*/, name: 'innerHTML assignment' },
      { pattern: /document\.write\s*\(\s*\$[a-zA-Z_][a-zA-Z0-9_]*/, name: 'document.write with variables' }
    ];

    let foundXSS = [];
    
    codeLines.forEach((line, index) => {
      xssPatterns.forEach(({ pattern, name }) => {
        if (pattern.test(line)) {
          foundXSS.push({
            line: index + 1,
            type: name,
            content: line.trim()
          });
        }
      });
    });

    if (foundXSS.length > 0) {
      this.issues.push(
        '🎯 Potential XSS Vulnerability Detected\n\n' +
        '🚨 Security Risk Found!\n\n' +
        'The following potential XSS patterns were found:\n\n'
      );

      foundXSS.forEach(item => {
        this.issues.push(
          `📍 Line ${item.line}: ${item.type}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        '💡 Security Recommendations:\n' +
        '• Always escape user input before rendering\n' +
        '• Use Content Security Policy (CSP)\n' +
        '• Validate input on both client and server side\n\n' +
        '🔧 Example:\n' +
        '// ❌ Bad\n' +
        'element.innerHTML = userInput;\n\n' +
        '// ✅ Good\n' +
        'element.textContent = userInput;\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect deprecated functions
   * @param {Array} codeLines - Array of code lines
   */
  detectDeprecatedFunctions(codeLines) {
    const deprecatedPatterns = [
      { pattern: /\bmysql_connect\s*\(/, name: 'mysql_connect', severity: 'High', alternative: 'PDO or mysqli' },
      { pattern: /\bmysql_query\s*\(/, name: 'mysql_query', severity: 'High', alternative: 'PDO or mysqli' },
      { pattern: /\bmysql_fetch_array\s*\(/, name: 'mysql_fetch_array', severity: 'High', alternative: 'PDO::fetch()' },
      { pattern: /\bmysql_fetch_assoc\s*\(/, name: 'mysql_fetch_assoc', severity: 'High', alternative: 'PDO::fetch(PDO::FETCH_ASSOC)' },
      { pattern: /\bmysql_fetch_object\s*\(/, name: 'mysql_fetch_object', severity: 'High', alternative: 'PDO::fetch(PDO::FETCH_OBJ)' },
      { pattern: /\bmysql_close\s*\(/, name: 'mysql_close', severity: 'High', alternative: 'PDO connection management' },
      { pattern: /\bereg\s*\(/, name: 'ereg', severity: 'High', alternative: 'preg_match' },
      { pattern: /\beregi\s*\(/, name: 'eregi', severity: 'High', alternative: 'preg_match with i flag' },
      { pattern: /\bereg_replace\s*\(/, name: 'ereg_replace', severity: 'High', alternative: 'preg_replace' },
      { pattern: /\beregi_replace\s*\(/, name: 'eregi_replace', severity: 'High', alternative: 'preg_replace with i flag' },
      { pattern: /\bsplit\s*\(/, name: 'split', severity: 'High', alternative: 'explode or preg_split' },
      { pattern: /\bmcrypt_encrypt\s*\(/, name: 'mcrypt_encrypt', severity: 'High', alternative: 'openssl_encrypt' },
      { pattern: /\bmcrypt_decrypt\s*\(/, name: 'mcrypt_decrypt', severity: 'High', alternative: 'openssl_decrypt' },
      { pattern: /\bmcrypt_create_iv\s*\(/, name: 'mcrypt_create_iv', severity: 'High', alternative: 'random_bytes' },
      { pattern: /\bcreate_function\s*\(/, name: 'create_function', severity: 'High', alternative: 'anonymous functions' },
      { pattern: /\beach\s*\(/, name: 'each', severity: 'Medium', alternative: 'foreach loops' },
      { pattern: /\blist\s*\(\s*each\s*\(/, name: 'list(each())', severity: 'Medium', alternative: 'foreach loops' },
      { pattern: /\bpos\s*\(/, name: 'pos', severity: 'Medium', alternative: 'current()' },
      { pattern: /\bkey\s*\(/, name: 'key', severity: 'Medium', alternative: 'array_key_first() or foreach' },
      { pattern: /\bnext\s*\(/, name: 'next', severity: 'Medium', alternative: 'foreach loops' },
      { pattern: /\bprev\s*\(/, name: 'prev', severity: 'Medium', alternative: 'foreach loops' },
      { pattern: /\breset\s*\(/, name: 'reset', severity: 'Medium', alternative: 'array_values() or foreach' },
      { pattern: /\bend\s*\(/, name: 'end', severity: 'Medium', alternative: 'array_key_last() or end()' },
      { pattern: /\bstrpos\s*\(\s*[^,]+,\s*[^,]+,\s*[^)]*\)/, name: 'strpos with offset', severity: 'Low', alternative: 'strpos() or str_contains() (PHP 8+)' },
      { pattern: /\bstrrpos\s*\(\s*[^,]+,\s*[^,]+,\s*[^)]*\)/, name: 'strrpos with offset', severity: 'Low', alternative: 'strrpos()' },
      { pattern: /\bstrripos\s*\(\s*[^,]+,\s*[^,]+,\s*[^)]*\)/, name: 'strripos with offset', severity: 'Low', alternative: 'strripos()' },
      { pattern: /\bstrstr\s*\(\s*[^,]+,\s*[^,]+,\s*[^)]*\)/, name: 'strstr with before_needle', severity: 'Low', alternative: 'strstr() or str_contains() (PHP 8+)' },
      { pattern: /\bstristr\s*\(\s*[^,]+,\s*[^,]+,\s*[^)]*\)/, name: 'stristr with before_needle', severity: 'Low', alternative: 'stristr() or stripos()' }
    ];

    let foundDeprecated = [];
    
    codeLines.forEach((line, index) => {
      deprecatedPatterns.forEach(({ pattern, name, severity, alternative }) => {
        if (pattern.test(line)) {
          foundDeprecated.push({
            line: index + 1,
            function: name,
            severity: severity,
            alternative: alternative,
            content: line.trim()
          });
        }
      });
    });

    if (foundDeprecated.length > 0) {
      this.issues.push(
        '⚠️ Deprecated Functions Detected\n\n' +
        '🚨 Code Modernization Required!\n\n' +
        'The following deprecated functions were found:\n\n'
      );

      foundDeprecated.forEach(item => {
        this.issues.push(
          `📍 Line ${item.line}: ${item.function} (${item.severity} Priority)\n` +
          `   Alternative: ${item.alternative}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        '💡 Modernization Recommendations:\n' +
        '• Replace deprecated functions with modern alternatives\n' +
        '• Update to use PDO for database operations\n' +
        '• Use modern PHP features (PHP 7.4+ recommended)\n' +
        '• Consider using Laravel\'s built-in helpers\n\n' +
        '🔧 Benefits of Modernization:\n' +
        '• Better performance and security\n' +
        '• Future-proof code\n' +
        '• Improved maintainability\n' +
        '• Better IDE support\n\n' +
        '==================================================================================\n\n'
      );
    }
  }
}
