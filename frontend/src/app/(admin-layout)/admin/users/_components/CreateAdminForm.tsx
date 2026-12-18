import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';

/**
 * Create-administrator form. Visual only for now: there is no backend endpoint yet,
 * so the button does not submit anywhere.
 */
export default function CreateAdminForm() {
  return (
    <Card as="section" className="flex min-w-0 grow basis-105 flex-col gap-3.5">
      <h2 className="m-0 font-display text-xl font-bold">Create an administrator</h2>
      <p className="m-0 text-sm text-slate">
        Administrator accounts can’t self-register — only an existing administrator can create one.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-name">Full name</Label>
          <Input id="admin-name" name="name" autoComplete="off" placeholder="e.g. Ayşe Demir" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-username">User name</Label>
          <Input id="admin-username" name="username" autoComplete="off" placeholder="e.g. aysed" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="admin-email">Email</Label>
        <Input id="admin-email" name="email" type="email" autoComplete="off" placeholder="name@seedline.app" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="admin-password">Temporary password</Label>
        <Input id="admin-password" name="password" type="password" autoComplete="new-password" placeholder="••••••••••" />
      </div>
      <Button className="self-start">Create administrator</Button>
    </Card>
  );
}
