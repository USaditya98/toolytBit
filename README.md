# Laravel Code Analyzer Pro 🚀

A modern, elegant browser extension for analyzing Laravel PHP code on Bitbucket repositories. Built with love and modern JavaScript practices.

## ✨ Features

### 🔍 **Comprehensive Code Analysis**
- **Code Quality Metrics**: Line counts, comment density, and code structure analysis
- **Security Vulnerability Detection**: Hardcoded secrets, SQL injection, XSS vulnerabilities
- **Laravel Best Practices**: Framework-specific recommendations and best practices
- **Syntax Issue Detection**: Missing semicolons, unmatched brackets, and syntax problems

### 🛡️ **Security Analysis**
- **Hardcoded Secrets Detection**: API keys, passwords, and sensitive data
- **SQL Injection Prevention**: Identifies vulnerable database queries
- **XSS Vulnerability Scanning**: Detects unescaped output
- **Weak Hashing Methods**: Flags outdated security practices

### 🎯 **Laravel-Specific Insights**
- **Blade Template Analysis**: Template best practices and improvements
- **Unused Imports Detection**: Clean up unnecessary dependencies
- **Debugging Statement Removal**: Production-ready code recommendations
- **Framework Best Practices**: Eloquent ORM, routing, and Laravel conventions

### 🎨 **Modern User Experience**
- **Dark/Light Theme Toggle**: Beautiful, accessible interface
- **Real-time Analysis**: Instant feedback on code quality
- **Floating Action Button**: Easy access on any Bitbucket page
- **Export Functionality**: Save analysis results for review

## 🚀 Installation

### From Source
1. Clone this repository
2. Open Chrome/Edge and navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the extension directory
5. The extension is now ready to use!

### From Chrome Web Store
*Coming soon!*

## 📖 Usage

### Basic Usage
1. Navigate to any Bitbucket repository page
2. Click the extension icon in your browser toolbar
3. Click "Analyze Code" to start the analysis
4. Review the comprehensive results and recommendations

### Advanced Usage
- **Floating Button**: Use the floating action button on Bitbucket pages for quick access
- **Theme Toggle**: Switch between light and dark themes for comfortable viewing
- **Export Results**: Save analysis results for team review or documentation

## 🏗️ Architecture

### Modular Design
The extension uses a modern, modular architecture:

```
├── manifest.json          # Extension configuration
├── popup.html            # Popup interface
├── popup.js              # Popup logic and UI management
├── content.js            # Content script orchestrator
├── background.js         # Service worker and lifecycle management
├── styles.css            # Modern, responsive styling
├── analyzers/            # Analysis modules
│   ├── codeQualityAnalyzer.js
│   ├── securityAnalyzer.js
│   └── laravelAnalyzer.js
└── icons/                # Extension icons
```

### Key Components

#### **PopupManager** (`popup.js`)
- Handles popup UI interactions
- Manages theme persistence
- Communicates with content scripts
- Provides user feedback and error handling

#### **CodeAnalyzer** (`content.js`)
- Orchestrates all analysis modules
- Injects UI elements into Bitbucket pages
- Manages analysis state and results display
- Handles code extraction and processing

#### **BackgroundManager** (`background.js`)
- Manages extension lifecycle
- Handles cross-tab communication
- Provides notification system
- Manages permissions and security

#### **Analysis Modules** (`analyzers/`)
- **CodeQualityAnalyzer**: Basic metrics and statistics
- **SecurityAnalyzer**: Security vulnerability detection
- **LaravelAnalyzer**: Framework-specific analysis

## 🔧 Configuration

### Manifest Settings
The extension is configured for:
- **Manifest V3**: Latest Chrome extension standards
- **Bitbucket Integration**: Optimized for Bitbucket.org
- **Modern Permissions**: Minimal, secure permission model
- **Content Security Policy**: Secure execution environment

### Customization
You can customize the analysis by modifying the analyzer modules:
- Adjust detection patterns in analyzer classes
- Add new analysis categories
- Modify severity levels and recommendations
- Customize UI styling and themes

## 🛠️ Development

### Prerequisites
- Modern web browser (Chrome 88+, Edge 88+)
- Basic knowledge of JavaScript and browser extensions
- Git for version control

### Development Setup
1. Clone the repository
2. Make your changes
3. Load the extension in developer mode
4. Test on Bitbucket pages
5. Submit a pull request

### Code Style
- **ES6+ JavaScript**: Modern JavaScript features
- **Modular Architecture**: Clean separation of concerns
- **Comprehensive Documentation**: JSDoc comments
- **Error Handling**: Robust error management
- **Accessibility**: WCAG compliant design

## 📊 Analysis Categories

### Code Quality Metrics
- Total lines of code
- Effective lines (excluding blanks)
- Comment density and distribution
- Code structure analysis
- Readability recommendations

### Security Analysis
- **Hardcoded Secrets**: API keys, passwords, tokens
- **SQL Injection**: Vulnerable database queries
- **XSS Vulnerabilities**: Unescaped output
- **Weak Hashing**: MD5, SHA1, outdated methods
- **Configuration Issues**: Hardcoded URLs and settings

### Laravel Best Practices
- **Blade Templates**: Template optimization
- **Eloquent ORM**: Database query best practices
- **Routing**: Controller-based routing
- **Dependency Injection**: Modern Laravel patterns
- **Debugging**: Production-ready code

### Syntax and Structure
- Missing semicolons
- Unmatched parentheses and braces
- Import/export issues
- Variable usage analysis
- Code formatting recommendations

## 🎨 UI/UX Features

### Modern Design
- **CSS Variables**: Consistent theming system
- **Responsive Layout**: Works on all screen sizes
- **Smooth Animations**: Professional user experience
- **Accessibility**: WCAG 2.1 AA compliant

### Theme System
- **Light Theme**: Clean, professional appearance
- **Dark Theme**: Easy on the eyes
- **Persistent Settings**: Remembers user preferences
- **Smooth Transitions**: Elegant theme switching

### Interactive Elements
- **Floating Action Button**: Quick access on Bitbucket pages
- **Loading States**: Clear feedback during analysis
- **Error Handling**: User-friendly error messages
- **Export Options**: Save results for later review

## 🔒 Security & Privacy

### Data Handling
- **Local Analysis**: All analysis happens in your browser
- **No Data Collection**: No personal or code data is sent to servers
- **Secure Permissions**: Minimal required permissions
- **Content Security Policy**: Prevents code injection

### Privacy Features
- **No Tracking**: No analytics or tracking code
- **Local Storage**: Settings stored locally only
- **Secure Communication**: Encrypted extension messaging
- **Permission Transparency**: Clear permission requirements

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Add tests if applicable**
5. **Submit a pull request**

### Development Guidelines
- Follow existing code style
- Add comprehensive documentation
- Test on multiple Bitbucket pages
- Ensure accessibility compliance
- Update README if needed

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Laravel Community**: For the amazing framework
- **Bitbucket**: For providing the platform
- **Chrome Extensions Team**: For the excellent documentation
- **Open Source Contributors**: For inspiration and tools

## 📞 Support

- **Issues**: Report bugs on GitHub
- **Feature Requests**: Submit via GitHub issues
- **Documentation**: Check the README and code comments
- **Community**: Join our discussions

---

**Made with ❤️ for the Laravel community**

*"Great code isn't written, it's crafted — line by line, with love."*
