import { Link } from 'react-router-dom';
import { useT } from '../i18n';

export function NotFound() {
  const tr = useT();
  return (
    <div className="card empty">
      <p>{tr('notFound')}</p>
      <Link to="/" className="chip accent">
        {tr('home')}
      </Link>
    </div>
  );
}
