module.exports = {
  content: ['./src/webview.ts'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        radio: {
          canvas: 'var(--radio-canvas)',
          surface: 'var(--radio-surface)',
          dropdown: 'var(--radio-dropdown)',
          'dropdown-text': 'var(--radio-dropdown-text)',
          text: 'var(--radio-text)',
          muted: 'var(--radio-muted)',
          accent: 'var(--radio-accent)',
          'accent-foreground': 'var(--radio-accent-foreground)',
          border: 'var(--radio-border)',
          hover: 'var(--radio-hover)',
          selected: 'var(--radio-selected)',
          'selected-foreground': 'var(--radio-selected-foreground)',
        },
      },
      fontFamily: {
        sans: ['var(--vscode-font-family)', 'sans-serif'],
      },
    },
  },
};
