// Article bodies arrive in two shapes: legacy plain text typed into a
// textarea, and HTML from the rich text editor. One helper decides, so the
// admin form and the public reader always agree.

const looksLikeHtml = (s) => /<\/?[a-z][\s\S]*>/i.test(String(s || ''));

const escape = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

// Legacy plain text becomes paragraphs; blank lines are dropped.
export function toEditorHtml(content) {
  const raw = String(content || '');
  if (!raw.trim()) return '';
  if (looksLikeHtml(raw)) return raw;
  return raw
    .split(/\n{2,}/)
    .map((block) => `<p>${escape(block.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

// Content is authored only by a Super Admin, so this is defence in depth
// rather than the main control: drop script/style/iframe blocks and inline
// event handlers before the HTML reaches the reader.
export function sanitizeArticleHtml(content) {
  const raw = String(content || '');
  if (!looksLikeHtml(raw)) return escape(raw).replace(/\n/g, '<br>');
  return raw
    .replace(/<\s*(script|style|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son\w+\s*=\s*'[^']*'/gi, '')
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}
