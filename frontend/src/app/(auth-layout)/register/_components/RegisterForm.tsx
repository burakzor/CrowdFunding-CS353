import Button from '@/components/ui/Button';
import { routes } from '@/constants/routes';

import AuthForm from '../../_components/AuthForm';
import CheckboxField from '../../_components/CheckboxField';

import PasswordStrengthField from './PasswordStrengthField';
import TextField from './TextField';
import UsernameField from './UsernameField';

/** Sign-up form. Submitting navigates to Explore until the backend exists. */
export default function RegisterForm() {
  return (
    <AuthForm redirectTo={routes.explore} className="gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="reg-name" name="fullName" label="Full name" autoComplete="name" placeholder="Talha Berktan Baş" />
        <UsernameField defaultValue="talhab" />
      </div>
      <TextField id="reg-email" name="email" type="email" label="Email" autoComplete="email" placeholder="you@example.com" />
      <TextField
        id="reg-phone"
        name="phone"
        type="tel"
        label="Phone number"
        labelHint="(optional)"
        autoComplete="tel"
        placeholder="+90 5XX XXX XX XX"
      />
      <PasswordStrengthField />
      <TextField
        id="reg-pass2"
        name="confirmPassword"
        type="password"
        label="Confirm password"
        autoComplete="new-password"
        placeholder="Repeat your password"
      />
      <CheckboxField
        name="terms"
        align="start"
        label="I agree to the Terms of Use and understand that all payments on Seedline are simulated."
      />
      <Button type="submit" size="xl" className="mt-1">
        Create account
      </Button>
      <p className="m-0 text-center text-meta text-slate">Administrator accounts can’t be self-registered.</p>
    </AuthForm>
  );
}
