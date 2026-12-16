// Plain text preview for the cards, without the Markdown symbols.
export const toExcerpt = (markdown) =>
  markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links
    .replace(/^[|:\-\s]+$/gm, '') // table dividers
    .replace(/^\s*(?:>|#{1,6}|[-*+]|\d+\.)\s+(?:\[[ xX]\]\s+)?/gm, '') // quotes, headings, lists, tasks
    .replace(/[*`|]/g, '') // bold, code, table cells
    .replace(/(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, '') // _italic_, but not file_name
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' · ');
