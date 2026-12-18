import Link from 'next/link';

import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';

import { CREATORS_HREF, HOW_IT_WORKS_HREF, type PublicNavItem } from '../_lib/constants';

interface FooterGroup {
  title: string;
  links: PublicNavItem[];
}

const FOOTER_GROUPS: FooterGroup[] = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore', href: routes.explore },
      { label: 'How it works', href: HOW_IT_WORKS_HREF },
      { label: 'Start a campaign', href: CREATORS_HREF },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', href: routes.login },
      { label: 'Sign up', href: routes.register },
      { label: 'Wallet', href: routes.wallet },
    ],
  },
];

/** Site footer: brand blurb, link columns and the simulated-payments notice. */
export default function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface px-6 pt-12 pb-10">
      <div className="mx-auto flex max-w-page flex-col gap-8">
        <div className="flex flex-wrap justify-between gap-8">
          <div className="flex max-w-80 flex-col gap-3">
            <span className="flex items-center gap-2.5 font-display text-xl font-bold">
              <LogoMark className="size-6.5" />
              <span>Seedline</span>
            </span>
            <p className="m-0 text-sm leading-relaxed text-slate">
              A reward-based crowdfunding platform for creators and the people who back them.
            </p>
          </div>
          <div className="flex flex-wrap gap-14">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-2.5 text-sm">
                <strong className="text-meta tracking-wider text-slate uppercase">{group.title}</strong>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href} className="text-ink no-underline hover:text-primary">
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-meta text-slate">
          <span>© 2026 Seedline · CS353 Group 8</span>
          <span>Simulated payments only — no real money is transferred.</span>
        </div>
      </div>
    </footer>
  );
}
