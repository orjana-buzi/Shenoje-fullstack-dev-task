import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="grid place-items-center gap-2 p-10 text-center">
      <h1 className="font-medium">Kjo faqe nuk ekziston</h1>
      <Link to="/notes" className="text-sm text-brand-700 hover:underline">
        Kthehu te shënimet e mia
      </Link>
    </div>
  );
}
