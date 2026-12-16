import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// A new tab, so a click in the preview doesn't lose the edit. Footnotes stay on the page.
function NoteLink({ node, href, ...props }) {
  const newTab = href?.startsWith('#') ? {} : { target: '_blank', rel: 'noopener noreferrer' };
  return <a href={href} {...props} {...newTab} />;
}

const components = { a: NoteLink };

// react-markdown shows HTML as plain text and drops unsafe links.
export default function Markdown({ children }) {
  if (!children.trim()) return <p className="text-sm text-slate-500">Ky shënim është bosh.</p>;

  return (
    <div className="prose prose-sm max-w-none prose-slate wrap-anywhere [&_.contains-task-list]:list-none [&>.contains-task-list]:pl-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
