import Link from 'next/link';

import type { Pledge } from '@/app/(member-layout)/_lib/schemas';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { formatCurrencyCents, formatDate } from '@/lib/format';

import { STATUS_TAG } from '../_lib/constants';
import { pledgeNote, safeDownloadUrl } from '../_lib/utils';

interface PledgeOverviewProps {
  pledge: Pledge;
}

/** Selected pledge: title, status, reward, region, date, amount, a status note and digital downloads. */
export default function PledgeOverview({ pledge }: PledgeOverviewProps) {
  const tag = STATUS_TAG[pledge.status];
  const facts = [
    { label: 'Reward', value: pledge.tierTitle },
    { label: 'Shipping to', value: pledge.regionName },
    { label: 'Pledged on', value: formatDate(pledge.pledgeDate) },
    { label: 'Amount', value: formatCurrencyCents(pledge.amount) },
  ];

  return (
    <Card as="section" padding="none" className="flex flex-col gap-2.5 px-6 py-5.5">
      <div className="flex flex-wrap justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">
          <Link href={routes.campaign(pledge.campaignId)} className="text-ink no-underline hover:text-primary">
            {pledge.campaignTitle}
          </Link>
        </h2>
        <Badge tone={tag.tone} size="md">
          {tag.label}
        </Badge>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-slate">{fact.label}</dt>
            <dd className="m-0 mt-0.5 font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 text-sm leading-normal text-body">{pledgeNote(pledge)}</p>
      {pledge.referrerName ? (
        <span className="text-meta text-slate">{`Referred by ${pledge.referrerName}`}</span>
      ) : null}
      {pledge.downloads.length > 0 ? (
        <div className="flex flex-col gap-1.5 border-t border-line pt-3">
          <strong className="text-sm">Digital rewards</strong>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {pledge.downloads.map((download) => {
              const href = safeDownloadUrl(download.link);
              return (
                <li key={`${download.name}-${download.link}`}>
                  {href ? (
                    <a
                      key="link"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-lg bg-mist px-2.5 py-1.5 text-meta font-semibold no-underline"
                    >
                      {`${download.name} ↗`}
                    </a>
                  ) : (
                    <span key="unsafe" className="inline-flex rounded-lg bg-mist px-2.5 py-1.5 text-meta text-slate">
                      {`${download.name} · link unavailable`}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </Card>
  );
}
