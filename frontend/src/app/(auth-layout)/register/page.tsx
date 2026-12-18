import type { Metadata } from 'next';
import Link from 'next/link';

import { routes } from '@/constants/routes';

import AuthColumn from '../_components/AuthColumn';
import AuthHeading from '../_components/AuthHeading';
import BrandPanel from '../_components/BrandPanel';

import RegisterBrandContent from './_components/RegisterBrandContent';
import RegisterForm from './_components/RegisterForm';

export const metadata: Metadata = {
  title: 'Create account',
};

export default function RegisterPage() {
  return (
    <>
      <BrandPanel>
        <RegisterBrandContent />
      </BrandPanel>
      <AuthColumn width="md">
        <AuthHeading title="Create your account">
          <span>{'Already a member? '}</span>
          <Link href={routes.login} className="font-semibold no-underline">
            Log in
          </Link>
        </AuthHeading>
        <RegisterForm />
      </AuthColumn>
    </>
  );
}
