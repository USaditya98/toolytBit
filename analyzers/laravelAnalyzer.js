/**
 * Laravel Analyzer
 * Detects Laravel-specific best practices and common issues
 */

export class LaravelAnalyzer {
  constructor() {
    this.issues = [];
  }

  /**
   * Analyze Laravel-specific aspects of the code
   * @param {string} codeContent - The code content to analyze
   * @returns {Array} Array of Laravel analysis results
   */
  analyze(codeContent) {
    const codeLines = codeContent.split('\n');
    
    this.detectMissingBladeDirectives(codeLines);
    this.detectUnusedImports(codeContent);
    this.detectUnusedVariables(codeContent);
    this.detectDebuggingStatements(codeLines);
    this.detectLaravelBestPractices(codeLines);
    this.detectSyntaxIssues(codeLines);
    this.analyzeQueryComplexity(codeLines);
    this.detectNPlusOneQueries(codeLines);
    this.detectMassAssignment(codeContent);
    
    return this.issues;
  }

  /**
   * Detect missing Blade directives with code
   * @param {Array} codeLines - Array of code lines
   */
  detectMissingBladeDirectives(codeLines) {
    const bladePatterns = [
      { pattern: /\{\{\s*\$[a-zA-Z_][a-zA-Z0-9_]*\s*\}\}/, name: 'Unescaped Blade variable' },
      { pattern: /\{\{\s*[^}]*\?\s*:\s*[^}]*\}\}/, name: 'Ternary operator in Blade' },
      { pattern: /\{\{\s*[^}]*\|\s*[^}]*\}\}/, name: 'Pipe operator in Blade' }
    ];

    let foundBladeIssues = [];
    
    codeLines.forEach((line, index) => {
      bladePatterns.forEach(({ pattern, name }) => {
        if (pattern.test(line)) {
          foundBladeIssues.push({
            line: index + 1,
            type: name,
            content: line.trim()
          });
        }
      });
    });

    if (foundBladeIssues.length > 0) {
      this.issues.push(
        'üîß Blade Template Issues Detected\n\n' +
        '‚ö†Ô∏è Potential Blade Template Issues Found!\n\n' +
        'The following Blade template issues were found:\n\n'
      );

      foundBladeIssues.forEach(item => {
        this.issues.push(
          `üìç Line ${item.line}: ${item.type}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        'üí° Blade Best Practices:\n' +
        '‚Ä¢ Use @if, @else, @endif instead of ternary operators\n' +
        '‚Ä¢ Use @foreach instead of complex loops in Blade\n' +
        '‚Ä¢ Keep Blade templates simple and readable\n' +
        '‚Ä¢ Use Blade components for reusable UI elements\n\n' +
        'üîß Example:\n' +
        '// ‚ùå Bad\n' +
        '{{ $user ? $user->name : "Guest" }}\n\n' +
        '// ‚úÖ Good\n' +
        '@if($user)\n' +
        '    {{ $user->name }}\n' +
        '@else\n' +
        '    Guest\n' +
        '@endif\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect unused imports
   * @param {string} codeContent - The code content
   */
  detectUnusedImports(codeContent) {
    const importPattern = /use\s+([a-zA-Z0-9_\\]+);/g;
    const imports = [];
    let match;

    // Extract all import paths
    while ((match = importPattern.exec(codeContent)) !== null) {
      imports.push(match[1]);
    }

    if (imports.length === 0) {
      return;
    }

    // Remove all commented-out lines
    const codeWithoutComments = codeContent
      .replace(/\/\/.*$/gm, '')
      .replace(/#.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//gm, '');

    let unusedImports = [];

    // Check usage of each class
    imports.forEach(importedPath => {
      const className = importedPath.split('\\').pop();
      const usagePattern = new RegExp(`\\b${className}\\b`, 'g');
      const matches = codeWithoutComments.match(usagePattern);
      
      if (!matches || matches.length <= 1) { // 1 because the import itself counts
        unusedImports.push(importedPath);
      }
    });

    if (unusedImports.length > 0) {
      this.issues.push(
        'üì¶ Unused Imports Detected\n\n' +
        'üßπ Code Cleanup Opportunity!\n\n' +
        'The following imports appear to be unused:\n\n'
      );

      unusedImports.forEach(importPath => {
        this.issues.push(`üìç ${importPath}\n`);
      });

      this.issues.push(
        'üí° Recommendations:\n' +
        '‚Ä¢ Remove unused imports to improve code clarity\n' +
        '‚Ä¢ Use IDE tools to automatically manage imports\n' +
        '‚Ä¢ Consider using Laravel\'s auto-discovery features\n\n' +
        'üîß Benefits:\n' +
        '‚Ä¢ Faster autoloading\n' +
        '‚Ä¢ Cleaner codebase\n' +
        '‚Ä¢ Better IDE performance\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect unused variables
   * @param {string} codeContent - The code content
   */
  detectUnusedVariables(codeContent) {
    const variablePatterns = [
      { pattern: /\$([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*/, name: 'Assigned variables' },
      { pattern: /function\s*\([^)]*\$([a-zA-Z_][a-zA-Z0-9_]*)[^)]*\)/, name: 'Function parameters' }
    ];

    const declaredVariables = new Set();
    const usedVariables = new Set();

    // Extract declared variables
    variablePatterns.forEach(({ pattern }) => {
      const matches = codeContent.match(new RegExp(pattern, 'g'));
      if (matches) {
        matches.forEach(match => {
          const varMatch = match.match(/\$([a-zA-Z_][a-zA-Z0-9_]*)/);
          if (varMatch) {
            declaredVariables.add(varMatch[1]);
          }
        });
      }
    });

    // Find used variables (excluding declarations)
    const usagePattern = /\$([a-zA-Z_][a-zA-Z0-9_]*)/g;
    let usageMatch;
    while ((usageMatch = usagePattern.exec(codeContent)) !== null) {
      const varName = usageMatch[1];
      if (declaredVariables.has(varName)) {
        usedVariables.add(varName);
      }
    }

    const unusedVariables = Array.from(declaredVariables).filter(
      varName => !usedVariables.has(varName)
    );

    if (unusedVariables.length > 0) {
      this.issues.push(
        'üìù Unused Variables Detected\n\n' +
        'üßπ Code Cleanup Opportunity!\n\n' +
        'The following variables appear to be unused:\n\n'
      );

      unusedVariables.forEach(varName => {
        this.issues.push(`üìç $${varName}\n`);
      });

      this.issues.push(
        'üí° Recommendations:\n' +
        '‚Ä¢ Remove unused variables to improve code clarity\n' +
        '‚Ä¢ Use IDE tools to detect unused variables\n' +
        '‚Ä¢ Consider if variables are needed for future use\n\n' +
        'üîß Benefits:\n' +
        '‚Ä¢ Reduced memory usage\n' +
        '‚Ä¢ Cleaner code\n' +
        '‚Ä¢ Better maintainability\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect debugging statements
   * @param {Array} codeLines - Array of code lines
   */
  detectDebuggingStatements(codeLines) {
    const debugPatterns = [
      { pattern: /\bvar_dump\s*\(/, name: 'var_dump', severity: 'High' },
      { pattern: /\bprint_r\s*\(/, name: 'print_r', severity: 'Medium' },
      { pattern: /\bdd\s*\(/, name: 'dd (Laravel)', severity: 'High' },
      { pattern: /\bdump\s*\(/, name: 'dump (Laravel)', severity: 'Medium' },
      { pattern: /\bdie\s*\(/, name: 'die', severity: 'High' },
      { pattern: /\bexit\s*\(/, name: 'exit', severity: 'High' }
    ];

    let foundDebugStatements = [];
    
    codeLines.forEach((line, index) => {
      debugPatterns.forEach(({ pattern, name, severity }) => {
        if (pattern.test(line)) {
          foundDebugStatements.push({
            line: index + 1,
            method: name,
            severity: severity,
            content: line.trim()
          });
        }
      });
    });

    if (foundDebugStatements.length > 0) {
      this.issues.push(
        'üêõ Debugging Statements Detected\n\n' +
        '‚ö†Ô∏è Development Code Found in Production!\n\n' +
        'The following debugging statements were found:\n\n'
      );

      foundDebugStatements.forEach(item => {
        this.issues.push(
          `üìç Line ${item.line}: ${item.method} (${item.severity} Priority)\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        'üí° Recommendations:\n' +
        '‚Ä¢ Remove all debugging statements before production\n' +
        '‚Ä¢ Use Laravel\'s logging system instead\n' +
        '‚Ä¢ Consider using environment-based debugging\n\n' +
        'üîß Example:\n' +
        '// ‚ùå Bad\n' +
        'dd($user);\n\n' +
        '// ‚úÖ Good\n' +
        'Log::info("User data", ["user" => $user]);\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect Laravel best practices violations
   * @param {Array} codeLines - Array of code lines
   */
  detectLaravelBestPractices(codeLines) {
    const bestPracticePatterns = [
      { pattern: /DB::table\s*\([^)]*\)->get\s*\(\)/, name: 'Raw DB queries instead of Eloquent' },
      { pattern: /Route::get\s*\([^,]+,\s*function\s*\(/, name: 'Closure routes instead of controllers' },
      { pattern: /new\s+Request\s*\(/, name: 'Manual Request instantiation' }
    ];

    let foundViolations = [];
    
    codeLines.forEach((line, index) => {
      bestPracticePatterns.forEach(({ pattern, name }) => {
        if (pattern.test(line)) {
          foundViolations.push({
            line: index + 1,
            type: name,
            content: line.trim()
          });
        }
      });
    });

    if (foundViolations.length > 0) {
      this.issues.push(
        'üéØ Laravel Best Practices Violations\n\n' +
        'üìö Learning Opportunity!\n\n' +
        'The following Laravel best practices violations were found:\n\n'
      );

      foundViolations.forEach(item => {
        this.issues.push(
          `üìç Line ${item.line}: ${item.type}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        'üí° Laravel Best Practices:\n' +
        '‚Ä¢ Use Eloquent models instead of raw DB queries\n' +
        '‚Ä¢ Use controller methods instead of closure routes\n' +
        '‚Ä¢ Use dependency injection for Request objects\n' +
        '‚Ä¢ Follow Laravel naming conventions\n\n' +
        'üîß Example:\n' +
        '// ‚ùå Bad\n' +
        'Route::get("/users", function() { return DB::table("users")->get(); });\n\n' +
        '// ‚úÖ Good\n' +
        'Route::get("/users", [UserController::class, "index"]);\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Detect syntax issues
   * @param {Array} codeLines - Array of code lines
   */
  detectSyntaxIssues(codeLines) {
    const syntaxPatterns = [
      { pattern: /[^;]\s*$/, name: 'Missing semicolon', check: line => line.trim() && !line.trim().endsWith(';') && !line.trim().endsWith('{') && !line.trim().endsWith('}') && !line.trim().startsWith('//') && !line.trim().startsWith('/*') && !line.trim().startsWith('*') && !line.trim().startsWith('*/') },
      { pattern: /\(\s*[^)]*$/, name: 'Unmatched parentheses', check: line => this.countChar(line, '(') !== this.countChar(line, ')') },
      { pattern: /\{\s*[^}]*$/, name: 'Unmatched braces', check: line => this.countChar(line, '{') !== this.countChar(line, '}') }
    ];

    let foundSyntaxIssues = [];
    
    codeLines.forEach((line, index) => {
      syntaxPatterns.forEach(({ name, check }) => {
        if (check && check(line)) {
          foundSyntaxIssues.push({
            line: index + 1,
            type: name,
            content: line.trim()
          });
        }
      });
    });

    if (foundSyntaxIssues.length > 0) {
      this.issues.push(
        'üîç Syntax Issues Detected\n\n' +
        '‚ö†Ô∏è Potential Syntax Problems!\n\n' +
        'The following syntax issues were found:\n\n'
      );

      foundSyntaxIssues.forEach(item => {
        this.issues.push(
          `üìç Line ${item.line}: ${item.type}\n` +
          `   Content: ${item.content}\n`
        );
      });

      this.issues.push(
        'üí° Recommendations:\n' +
        '‚Ä¢ Check for missing semicolons\n' +
        '‚Ä¢ Verify all parentheses and braces are matched\n' +
        '‚Ä¢ Use a code formatter like PHP CS Fixer\n' +
        '‚Ä¢ Enable syntax highlighting in your editor\n\n' +
        'üîß Tools:\n' +
        '‚Ä¢ PHP CS Fixer for code formatting\n' +
        '‚Ä¢ PHPStan for static analysis\n' +
        '‚Ä¢ IDE syntax checking\n\n' +
        '==================================================================================\n\n'
      );
    }
  }

  /**
   * Count occurrences of a character in a string
   * @param {string} str - The string to check
   * @param {string} char - The character to count
   * @returns {number} Count of occurrences
   */
  countChar(str, char) {
    return (str.match(new RegExp(`\\${char}`, 'g')) || []).length;
  }
}
 
     / * *  
       *   D e t e c t   m a s s   a s s i g n m e n t   v u l n e r a b i l i t i e s   ( m i s s i n g   $ f i l l a b l e   o r   $ g u a r d e d )  
       *   @ p a r a m   { s t r i n g }   c o d e C o n t e n t   -   T h e   c o d e   c o n t e n t  
       * /  
     d e t e c t M a s s A s s i g n m e n t ( c o d e C o n t e n t )   {  
         / /   C h e c k   i f   c l a s s   e x t e n d s   M o d e l  
         c o n s t   c l a s s M a t c h   =   c o d e C o n t e n t . m a t c h ( / c l a s s \ s + ( \ w + ) \ s + e x t e n d s \ s + M o d e l / ) ;  
         i f   ( c l a s s M a t c h )   {  
             i f   ( ! c o d e C o n t e n t . i n c l u d e s ( ' $ f i l l a b l e ' )   & &   ! c o d e C o n t e n t . i n c l u d e s ( ' $ g u a r d e d ' ) )   {  
                 t h i s . i s s u e s . p u s h (  
                         '  x: ° Ô ∏ è   M a s s   A s s i g n m e n t   V u l n e r a b i l i t y   R i s k \ n \ n '   +  
                         ' ‚ a† Ô ∏ è   M o d e l   C o n f i g u r a t i o n   I s s u e ! \ n \ n '   +  
                         ` T h e   m o d e l   $ { c l a s s M a t c h [ 1 ] }   a p p e a r s   t o   b e   m i s s i n g   $ f i l l a b l e   o r   $ g u a r d e d   p r o p e r t i e s . \ n `   +  
                         ' E n s u r e   y o u   a r e   p r o t e c t i n g   a g a i n s t   m a s s   a s s i g n m e n t   v u l n e r a b i l i t i e s . \ n \ n '   +    
                         '  x °   R e c o m m e n d a t i o n :   A d d   p r o t e c t e d   $ f i l l a b l e   =   [ . . . ]   o r   p r o t e c t e d   $ g u a r d e d   =   [ . . . ] ; '  
                 ) ;  
             }  
         }  
     }  
  
     / * *  
       *   A n a l y z e   q u e r y   c o m p l e x i t y  
       *   @ p a r a m   { A r r a y }   c o d e L i n e s   -   A r r a y   o f   c o d e   l i n e s  
       * /  
     a n a l y z e Q u e r y C o m p l e x i t y ( c o d e L i n e s )   {  
         c o n s t   q u e r y P a t t e r n s   =   [  
             / /   E l o q u e n t   q u e r i e s  
             {   p a t t e r n :   / : : w h e r e \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' w h e r e   c l a u s e '   } ,  
             {   p a t t e r n :   / : : w h e r e I n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' w h e r e I n   c l a u s e '   } ,  
             {   p a t t e r n :   / : : w h e r e B e t w e e n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' w h e r e B e t w e e n   c l a u s e '   } ,  
             {   p a t t e r n :   / : : o r W h e r e \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' o r W h e r e   c l a u s e '   } ,  
             {   p a t t e r n :   / : : j o i n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' j o i n   c l a u s e '   } ,  
             {   p a t t e r n :   / : : l e f t J o i n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' l e f t J o i n   c l a u s e '   } ,  
             {   p a t t e r n :   / : : r i g h t J o i n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' r i g h t J o i n   c l a u s e '   } ,  
             {   p a t t e r n :   / : : w i t h \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' e a g e r   l o a d i n g '   } ,  
             {   p a t t e r n :   / : : w i t h C o u n t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' w i t h C o u n t   c l a u s e '   } ,  
             {   p a t t e r n :   / : : h a v i n g \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' h a v i n g   c l a u s e '   } ,  
             {   p a t t e r n :   / : : g r o u p B y \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' g r o u p B y   c l a u s e '   } ,  
             {   p a t t e r n :   / : : o r d e r B y \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' o r d e r B y   c l a u s e '   } ,  
             {   p a t t e r n :   / : : l i m i t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' l i m i t   c l a u s e '   } ,  
             {   p a t t e r n :   / : : o f f s e t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' o f f s e t   c l a u s e '   } ,  
             {   p a t t e r n :   / : : d i s t i n c t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' d i s t i n c t   c l a u s e '   } ,  
             {   p a t t e r n :   / : : s e l e c t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' s e l e c t   c l a u s e '   } ,  
             {   p a t t e r n :   / : : a d d S e l e c t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' a d d S e l e c t   c l a u s e '   } ,  
             {   p a t t e r n :   / : : f r o m \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' f r o m   c l a u s e '   } ,  
             {   p a t t e r n :   / : : u n i o n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   4 ,   t y p e :   ' u n i o n   c l a u s e '   } ,  
             {   p a t t e r n :   / : : u n i o n A l l \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   4 ,   t y p e :   ' u n i o n A l l   c l a u s e '   } ,  
             {   p a t t e r n :   / : : s u b Q u e r y \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   5 ,   t y p e :   ' s u b q u e r y '   } ,  
             {   p a t t e r n :   / : : w h e r e R a w \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' r a w   w h e r e   c l a u s e '   } ,  
             {   p a t t e r n :   / : : h a v i n g R a w \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' r a w   h a v i n g   c l a u s e '   } ,  
             {   p a t t e r n :   / : : o r d e r B y R a w \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' r a w   o r d e r B y   c l a u s e '   } ,  
             {   p a t t e r n :   / : : g r o u p B y R a w \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' r a w   g r o u p B y   c l a u s e '   } ,  
              
             / /   Q u e r y   B u i l d e r   p a t t e r n s  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > w h e r e \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   1 ,   t y p e :   ' D B   w h e r e   c l a u s e '   } ,  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > j o i n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' D B   j o i n   c l a u s e '   } ,  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > l e f t J o i n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' D B   l e f t J o i n   c l a u s e '   } ,  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > r i g h t J o i n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' D B   r i g h t J o i n   c l a u s e '   } ,  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > u n i o n \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   4 ,   t y p e :   ' D B   u n i o n   c l a u s e '   } ,  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > g r o u p B y \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' D B   g r o u p B y   c l a u s e '   } ,  
             {   p a t t e r n :   / D B : : t a b l e \ ( [ ^ ) ] * \ ) - > h a v i n g \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' D B   h a v i n g   c l a u s e '   } ,  
              
             / /   R a w   S Q L   p a t t e r n s  
             {   p a t t e r n :   / D B : : r a w \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   3 ,   t y p e :   ' r a w   S Q L '   } ,  
             {   p a t t e r n :   / D B : : s e l e c t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   2 ,   t y p e :   ' r a w   s e l e c t '   } ,  
             {   p a t t e r n :   / D B : : s t a t e m e n t \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   4 ,   t y p e :   ' r a w   s t a t e m e n t '   } ,  
             {   p a t t e r n :   / D B : : u n p r e p a r e d \ ( [ ^ ) ] * \ ) / ,   c o m p l e x i t y :   5 ,   t y p e :   ' u n p r e p a r e d   s t a t e m e n t '   }  
         ] ;  
  
         l e t   c o m p l e x Q u e r i e s   =   [ ] ;  
         l e t   t o t a l C o m p l e x i t y   =   0 ;  
          
         c o d e L i n e s . f o r E a c h ( ( l i n e ,   i n d e x )   = >   {  
             l e t   l i n e C o m p l e x i t y   =   0 ;  
             l e t   q u e r y T y p e s   =   [ ] ;  
              
             q u e r y P a t t e r n s . f o r E a c h ( ( {   p a t t e r n ,   c o m p l e x i t y ,   t y p e   } )   = >   {  
                 i f   ( p a t t e r n . t e s t ( l i n e ) )   {  
                     l i n e C o m p l e x i t y   + =   c o m p l e x i t y ;  
                     q u e r y T y p e s . p u s h ( t y p e ) ;  
                 }  
             } ) ;  
              
             i f   ( l i n e C o m p l e x i t y   >   0 )   {  
                 t o t a l C o m p l e x i t y   + =   l i n e C o m p l e x i t y ;  
                 c o m p l e x Q u e r i e s . p u s h ( {  
                     l i n e :   i n d e x   +   1 ,  
                     c o m p l e x i t y :   l i n e C o m p l e x i t y ,  
                     t y p e s :   q u e r y T y p e s ,  
                     c o n t e n t :   l i n e . t r i m ( )  
                 } ) ;  
             }  
         } ) ;  
  
         / /   A n a l y z e   q u e r y   c o m p l e x i t y  
         i f   ( t o t a l C o m p l e x i t y   >   1 0 )   {  
             t h i s . i s s u e s . p u s h (  
                 '  x ç   Q u e r y   C o m p l e x i t y   A n a l y s i s \ n \ n '   +  
                 ' ‚ a† Ô ∏ è   C o m p l e x   D a t a b a s e   Q u e r i e s   D e t e c t e d ! \ n \ n '   +  
                 ` T o t a l   Q u e r y   C o m p l e x i t y   S c o r e :   $ { t o t a l C o m p l e x i t y } \ n \ n `  
             ) ;  
  
             i f   ( t o t a l C o m p l e x i t y   >   2 0 )   {  
                 t h i s . i s s u e s . p u s h (  
                     '  xa®   H i g h   C o m p l e x i t y   A l e r t : \ n '   +  
                     ' Y o u r   q u e r i e s   a r e   v e r y   c o m p l e x   a n d   m a y   i m p a c t   p e r f o r m a n c e . \ n \ n '  
                 ) ;  
             }   e l s e   i f   ( t o t a l C o m p l e x i t y   >   1 5 )   {  
                 t h i s . i s s u e s . p u s h (  
                     ' ‚ a† Ô ∏ è   M e d i u m   C o m p l e x i t y   A l e r t : \ n '   +  
                     ' Y o u r   q u e r i e s   a r e   m o d e r a t e l y   c o m p l e x .   C o n s i d e r   o p t i m i z a t i o n . \ n \ n '  
                 ) ;  
             }   e l s e   {  
                 t h i s . i s s u e s . p u s h (  
                     '  x °   C o m p l e x i t y   N o t i c e : \ n '   +  
                     ' Y o u r   q u e r i e s   h a v e   s o m e   c o m p l e x i t y .   M o n i t o r   p e r f o r m a n c e . \ n \ n '  
                 ) ;  
             }  
  
             / /   S h o w   s p e c i f i c   c o m p l e x   q u e r i e s  
             c o n s t   h i g h C o m p l e x i t y Q u e r i e s   =   c o m p l e x Q u e r i e s . f i l t e r ( q   = >   q . c o m p l e x i t y   > =   3 ) ;  
             i f   ( h i g h C o m p l e x i t y Q u e r i e s . l e n g t h   >   0 )   {  
                 t h i s . i s s u e s . p u s h ( ' M o s t   C o m p l e x   Q u e r i e s : \ n ' ) ;  
                 h i g h C o m p l e x i t y Q u e r i e s . s l i c e ( 0 ,   5 ) . f o r E a c h ( q u e r y   = >   {  
                     t h i s . i s s u e s . p u s h (  
                         `  x ç   L i n e   $ { q u e r y . l i n e } :   C o m p l e x i t y   $ { q u e r y . c o m p l e x i t y } \ n `   +  
                         `       T y p e s :   $ { q u e r y . t y p e s . j o i n ( ' ,   ' ) } \ n `   +  
                         `       C o n t e n t :   $ { q u e r y . c o n t e n t } \ n `  
                     ) ;  
                 } ) ;  
             }  
  
             t h i s . i s s u e s . p u s h (  
                 '  x °   Q u e r y   O p t i m i z a t i o n   R e c o m m e n d a t i o n s : \ n '   +  
                 ' ‚ ¨ ¢   U s e   d a t a b a s e   i n d e x e s   f o r   f r e q u e n t l y   q u e r i e d   c o l u m n s \ n '   +  
                 ' ‚ ¨ ¢   C o n s i d e r   p a g i n a t i o n   f o r   l a r g e   r e s u l t   s e t s \ n '   +  
                 ' ‚ ¨ ¢   U s e   e a g e r   l o a d i n g   t o   a v o i d   N + 1   q u e r i e s \ n '   +  
                 ' ‚ ¨ ¢   O p t i m i z e   j o i n s   a n d   a v o i d   u n n e c e s s a r y   o n e s \ n '   +  
                 ' ‚ ¨ ¢   U s e   q u e r y   c a c h i n g   f o r   e x p e n s i v e   o p e r a t i o n s \ n '   +  
                 ' ‚ ¨ ¢   C o n s i d e r   u s i n g   d a t a b a s e   v i e w s   f o r   c o m p l e x   q u e r i e s \ n \ n '  
             ) ;  
         }  
     }  
  
     / * *  
       *   D e t e c t   N + 1   q u e r i e s  
       *   @ p a r a m   { A r r a y }   c o d e L i n e s   -   A r r a y   o f   c o d e   l i n e s  
       * /  
     d e t e c t N P l u s O n e Q u e r i e s ( c o d e L i n e s )   {  
         c o n s t   n P l u s O n e P a t t e r n s   =   [  
             / /   C o m m o n   N + 1   p a t t e r n s  
             {   p a t t e r n :   / f o r e a c h \ s * \ ( [ ^ ) ] * \ ) \ s * \ { [ ^ } ] * - > f i n d \ ( [ ^ } ] * \ ) / ,   d e s c r i p t i o n :   ' L o o p   w i t h   f i n d ( )   c a l l s '   } ,  
             {   p a t t e r n :   / f o r e a c h \ s * \ ( [ ^ ) ] * \ ) \ s * \ { [ ^ } ] * - > f i r s t \ ( [ ^ } ] * \ ) / ,   d e s c r i p t i o n :   ' L o o p   w i t h   f i r s t ( )   c a l l s '   } ,  
             {   p a t t e r n :   / f o r e a c h \ s * \ ( [ ^ ) ] * \ ) \ s * \ { [ ^ } ] * - > g e t \ ( [ ^ } ] * \ ) / ,   d e s c r i p t i o n :   ' L o o p   w i t h   g e t ( )   c a l l s '   } ,  
             {   p a t t e r n :   / f o r e a c h \ s * \ ( [ ^ ) ] * \ ) \ s * \ { [ ^ } ] * - > w h e r e \ ( [ ^ } ] * \ ) / ,   d e s c r i p t i o n :   ' L o o p   w i t h   w h e r e ( )   c a l l s '   } ,  
             {   p a t t e r n :   / m a p \ s * \ ( [ ^ ) ] * \ ) \ s * = > \ s * [ ^ } ] * - > f i n d \ ( [ ^ } ] * \ ) / ,   d e s c r i p t i o n :   ' M a p   w i t h   f i n d ( )   c a l l s '   } ,  
             {   p a t t e r n :   / m a p \ s * \ ( [ ^ ) ] * \ ) \ s * = > \ s * [ ^ } ] * - > f i r s t \ ( [ ^ } ] * \ ) / ,   d e s c r i p t i o n :   ' M a p   w i t h   f i r s t ( )   c a l l s '   }  
         ] ;  
  
         l e t   n P l u s O n e Q u e r i e s   =   [ ] ;  
          
         c o d e L i n e s . f o r E a c h ( ( l i n e ,   i n d e x )   = >   {  
             n P l u s O n e P a t t e r n s . f o r E a c h ( ( {   p a t t e r n ,   d e s c r i p t i o n   } )   = >   {  
                 i f   ( p a t t e r n . t e s t ( l i n e ) )   {  
                     n P l u s O n e Q u e r i e s . p u s h ( {  
                         l i n e :   i n d e x   +   1 ,  
                         d e s c r i p t i o n :   d e s c r i p t i o n ,  
                         c o n t e n t :   l i n e . t r i m ( )  
                     } ) ;  
                 }  
             } ) ;  
         } ) ;  
  
         i f   ( n P l u s O n e Q u e r i e s . l e n g t h   >   0 )   {  
             t h i s . i s s u e s . p u s h (  
                 '  xê R  N + 1   Q u e r y   P r o b l e m   D e t e c t e d \ n \ n '   +  
                 '  xa®   P e r f o r m a n c e   I s s u e   F o u n d ! \ n \ n '   +  
                 ' T h e   f o l l o w i n g   p a t t e r n s   m a y   c a u s e   N + 1   q u e r y   p r o b l e m s : \ n \ n '  
             ) ;  
  
             n P l u s O n e Q u e r i e s . f o r E a c h ( q u e r y   = >   {  
                 t h i s . i s s u e s . p u s h (  
                     `  x ç   L i n e   $ { q u e r y . l i n e } :   $ { q u e r y . d e s c r i p t i o n } \ n `   +  
                     `       C o n t e n t :   $ { q u e r y . c o n t e n t } \ n `  
                 ) ;  
             } ) ;  
  
             t h i s . i s s u e s . p u s h (  
                 '  x °   N + 1   Q u e r y   S o l u t i o n s : \ n '   +  
                 ' ‚ ¨ ¢   U s e   e a g e r   l o a d i n g   w i t h   w i t h ( )   m e t h o d \ n '   +  
                 ' ‚ ¨ ¢   U s e   l o a d ( )   f o r   c o n d i t i o n a l   r e l a t i o n s h i p s \ n '   +  
                 ' ‚ ¨ ¢   C o n s i d e r   u s i n g   l o a d M i s s i n g ( )   f o r   m i s s i n g   r e l a t i o n s h i p s \ n '   +  
                 ' ‚ ¨ ¢   U s e   l o a d C o u n t ( )   f o r   r e l a t i o n s h i p   c o u n t s \ n \ n '  
             ) ;  
         }  
     }  
 