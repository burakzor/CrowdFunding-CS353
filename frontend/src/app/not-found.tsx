import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-reading flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="m-0 font-display text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="m-0 text-base text-slate">The page you’re looking for doesn’t exist or has moved.</p>
      <ButtonLink href={routes.explore}>Explore campaigns</ButtonLink>
    </main>
  );
}
