import katex from 'katex';

export function renderLatexToHtml(expression: string, displayMode = true): string {
  try {
    return katex.renderToString(expression || '\\text{Enter LaTeX}', {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return `<span class="font-mono text-xs text-[#dc2626]">${expression.replace(/</g, '&lt;')}</span>`;
  }
}
