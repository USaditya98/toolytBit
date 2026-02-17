# Extension Icons

This directory should contain the following icon files for the Laravel Code Analyzer Pro extension:

## Required Icons

- `icon16.png` - 16x16 pixels (toolbar icon)
- `icon32.png` - 32x32 pixels (Windows taskbar)
- `icon48.png` - 48x48 pixels (extension management page)
- `icon128.png` - 128x128 pixels (Chrome Web Store)

## Optional Icons

- `icon48-disabled.png` - 48x48 pixels (disabled state for non-Bitbucket pages)

## Icon Design Guidelines

- **Style**: Modern, clean, and professional
- **Colors**: Use Laravel's signature colors (red/blue theme)
- **Format**: PNG with transparency
- **Design**: Should represent code analysis/quality
- **Accessibility**: High contrast for visibility

## Placeholder Icons

Until custom icons are created, you can use:
- Simple colored squares with the letter "L" for Laravel
- Or download free icons from sites like:
  - [Feather Icons](https://feathericons.com/)
  - [Heroicons](https://heroicons.com/)
  - [Material Icons](https://material.io/icons/)

## Implementation

The icons are referenced in:
- `manifest.json` - Extension configuration
- `background.js` - Dynamic icon switching
- `popup.html` - Popup interface

Make sure all referenced icons exist in this directory before loading the extension.
