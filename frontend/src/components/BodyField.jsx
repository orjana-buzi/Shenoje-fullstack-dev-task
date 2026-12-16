import { useRef, useState } from 'react';
import FieldError from './FieldError.jsx';
import FormatButtons from './FormatButtons.jsx';
import Markdown from './Markdown.jsx';

const tabClass = (isActive) =>
  `px-3 py-2 ${isActive ? 'border-b-2 border-brand-600 font-medium text-brand-700' : 'text-slate-500'}`;

export default function BodyField({ value, onChange, error }) {
  const [isPreview, setIsPreview] = useState(false);
  const textareaRef = useRef(null);

  return (
    <div>
      <div className="mb-3 flex border-b border-slate-200 text-xs">
        <button
          type="button"
          aria-pressed={!isPreview}
          onClick={() => setIsPreview(false)}
          className={tabClass(!isPreview)}
        >
          Shkruaj
        </button>
        <button
          type="button"
          aria-pressed={isPreview}
          onClick={() => setIsPreview(true)}
          className={tabClass(isPreview)}
        >
          Parapamje
        </button>
      </div>
      {isPreview ? (
        <Markdown>{value}</Markdown>
      ) : (
        <>
          <FormatButtons textareaRef={textareaRef} />
          <textarea
            ref={textareaRef}
            aria-label="Përmbajtja"
            aria-invalid={Boolean(error)}
            aria-describedby="body-error"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="block h-[60vh] w-full resize-none rounded-lg border border-slate-200 p-3 font-mono text-base pointer-fine:text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
          />
        </>
      )}
      <FieldError id="body-error" message={error} />
    </div>
  );
}
