import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-6xl font-extrabold text-border">404</p>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Page not found</h1>
      <p className="mt-1 text-sm text-muted-foreground">The page you’re looking for doesn’t exist or was moved.</p>
      <Link to="/" className="mt-6 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white">Back to home</Link>
    </div>
  );
}
