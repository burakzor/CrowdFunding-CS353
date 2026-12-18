/**
 * Split-screen frame for the signed-out auth pages (Log in, Register).
 * Each page renders its own `<BrandPanel>` (copy differs per screen) and `<AuthColumn>`.
 */
export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return <div className="flex min-h-screen flex-1 bg-mist text-ink">{children}</div>;
}
