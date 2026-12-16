const replaceSelection = (textarea, text) => {
  // Deprecated, but the only way to keep Ctrl+Z working.
  if (document.execCommand?.('insertText', false, text)) return;

  textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
};

const startLinesWith = (prefix) => (textarea) => {
  const { value, selectionStart, selectionEnd } = textarea;
  const lineStart = value.slice(0, selectionStart).lastIndexOf('\n') + 1;
  // Shift+Down also selects the line break, which belongs to the next line.
  const selected = value.slice(lineStart, selectionEnd).replace(/\n$/, '');
  const lines = selected.split('\n');
  const addPrefix = (line) => (line.trim() || lines.length === 1 ? prefix + line : line);

  textarea.setSelectionRange(lineStart, lineStart + selected.length);
  replaceSelection(textarea, lines.map(addPrefix).join('\n'));
};

// List, task, heading and quote marks stay outside the stars.
const LINE_MARKS = /^\s*(?:(?:[-*+]|\d+[.)]|#{1,6})\s+|>\s*)*(?:\[[ x]\]\s+)?/i;
const TABLE_CODE_OR_RULE = /^\s*(?:\||```|---)/;

const boldLine = (line) => {
  const [marks] = line.match(LINE_MARKS);
  const text = line.slice(marks.length).trimEnd();
  if (!text || TABLE_CODE_OR_RULE.test(line)) return line;

  const spaceAfter = line.slice(marks.length + text.length);
  const plainText = text.replace(/\*\*(.+?)\*\*/g, '$1');
  return `${marks}**${plainText}**${spaceAfter}`;
};

const makeBold = (textarea) => {
  const { value, selectionStart, selectionEnd } = textarea;
  const selected = value.slice(selectionStart, selectionEnd);

  if (selected) {
    replaceSelection(textarea, selected.split('\n').map(boldLine).join('\n'));
  } else {
    replaceSelection(textarea, '****');
    textarea.setSelectionRange(selectionStart + 2, selectionStart + 2);
  }
};

const FORMATS = [
  { label: 'Titull', apply: startLinesWith('## ') },
  { label: 'I trashë', apply: makeBold },
  { label: 'Listë', apply: startLinesWith('- ') },
  { label: 'Detyrë', apply: startLinesWith('- [ ] ') },
];

export default function FormatButtons({ textareaRef }) {
  const handleClick = (apply) => {
    textareaRef.current.focus();
    apply(textareaRef.current);
  };

  return (
    <div role="group" aria-label="Formatimi" className="mb-2 flex flex-wrap gap-2 text-xs">
      {FORMATS.map(({ label, apply }) => (
        <button
          key={label}
          type="button"
          onClick={() => handleClick(apply)}
          className="rounded-md border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
