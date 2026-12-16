import { Link } from 'react-router';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function NotFoundPage() {
  usePageTitle('Kjo faqe nuk ekziston');

  return (
    <div className="grid place-items-center gap-2 p-10 text-center">
      <h1 className="font-medium">Kjo faqe nuk ekziston</h1>
      <Link to="/notes" className="text-sm text-brand-700 hover:underline">
        Kthehu te shënimet e mia
      </Link>
    </div>
  );
}
