import { Component } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Scrolls without changing the URL, which would bypass the unsaved-changes warning.
const scrollToFootnote = (event) => {
  event.preventDefault();
  const id = event.currentTarget.hash.slice(1);
  document.getElementById(id)?.scrollIntoView({ block: 'center' });
};

// A new tab, so a click in the preview doesn't lose the edit. Footnotes stay on the page.
function NoteLink({ node, href, ...props }) {
  if (href?.startsWith('#')) return <a href={href} {...props} onClick={scrollToFootnote} />;
  return <a href={href} {...props} target="_blank" rel="noopener noreferrer" />;
}

// A wide table scrolls on its own instead of breaking words.
function NoteTable({ node, ...props }) {
  return (
    <div className="overflow-x-auto wrap-break-word">
      <table {...props} />
    </div>
  );
}

const components = { a: NoteLink, table: NoteTable };

// Thousands of nested marks crash the parser. Show the plain text instead of losing the page.
class PlainTextOnError extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    const { text, children } = this.props;
    return this.state.hasError ? <p className="text-sm whitespace-pre-wrap wrap-anywhere">{text}</p> : children;
  }
}

// react-markdown shows HTML as plain text and drops unsafe links.
export default function Markdown({ children }) {
  if (!children.trim()) return <p className="text-sm text-slate-500">Ky shënim është bosh.</p>;

  return (
    <PlainTextOnError key={children} text={children}>
      <div className="prose prose-sm max-w-none prose-slate wrap-anywhere [&_.contains-task-list]:list-none [&>.contains-task-list]:pl-0">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {children}
        </ReactMarkdown>
      </div>
    </PlainTextOnError>
  );
}
