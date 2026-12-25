MathJax.Hub.Config({
  jax: ['input/TeX', 'output/NativeMML'],
  extensions: ['tex2jax.js', 'TeX/AMSmath.js', 'TeX/AMSsymbols.js'],
  TeX: {
    inlineMath: [['\\(', '\\)']],
    displayMath: [['\\[', '\\]']]
  },
  tex2jax: {
    inlineMath: [['\\(', '\\)']],
    displayMath: [['\\[', '\\]']],
    processEscapes: true
  },
  NativeMML: {
    matchFontHeight: false,
    scale: 100
  },
  displayAlign: 'center',
  displayIndent: '0',
  showMathMenu: false,
  messageStyle: 'none'
});
MathJax.Ajax.loadComplete('[MathJax]/config/local/waves.js');
