import { redirect } from 'next/navigation';

import { routes } from '@/constants/routes';

/** `/admin` has no page of its own; campaign review is the admin landing page. */
export default function AdminIndexPage() {
  redirect(routes.adminReview);
}
