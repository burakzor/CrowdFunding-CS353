import BrandHeadline from '../../_components/BrandHeadline';
import { BRAND_BENEFITS } from '../_lib/constants';

import FeaturedCampaignCard from './FeaturedCampaignCard';

/** Log in brand panel copy: headline, benefit checklist and a live campaign card. */
export default function LoginBrandContent() {
  return (
    <>
      <div className="flex max-w-115 flex-col gap-7">
        <BrandHeadline>Back ideas. Build campaigns. One account.</BrandHeadline>
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0 text-base text-ink-muted">
          {BRAND_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-center gap-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-amber">
                <path d="M5 12l5 5 9-10" />
              </svg>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>
      <FeaturedCampaignCard />
    </>
  );
}
