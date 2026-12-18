import type { Metadata } from 'next';

import AuthColumn from '../_components/AuthColumn';
import AuthHeading from '../_components/AuthHeading';
import BrandPanel from '../_components/BrandPanel';

import LoginBrandContent from './_components/LoginBrandContent';
import LoginForm from './_components/LoginForm';

export const metadata: Metadata = {
  title: 'Log in',
};

export default function LoginPage() {
  return (
    <>
      <BrandPanel>
        <LoginBrandContent />
      </BrandPanel>
      <AuthColumn width="sm">
        <AuthHeading title="Log in">Choose your account type to continue.</AuthHeading>
        <LoginForm />
      </AuthColumn>
    </>
  );
}
