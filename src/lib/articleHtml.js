
const looksLikeHtml = (s) => /<\/?[a-z][\s\S]*>/i.test(String(s || ''));

const escape = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function toEditorHtml(content) {
  const raw = String(content || '');
  if (!raw.trim()) return '';
  if (looksLikeHtml(raw)) return raw;
  return raw
    .split(/\n{2,}/)
    .map((block) => `<p>${escape(block.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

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
