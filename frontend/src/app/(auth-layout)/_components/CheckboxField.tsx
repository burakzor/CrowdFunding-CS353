import { cn } from '@/lib/cn';

interface CheckboxFieldProps {
  label: string;
  name: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  /** `center` for one-line labels; `start` aligns the box with the first line of a long label. */
  align?: 'center' | 'start';
}

/** Evergreen checkbox with an inline label ("Keep me logged in", terms consent). */
export default function CheckboxField({ label, name, checked, onChange, align = 'center' }: CheckboxFieldProps) {
  return (
    <label
      className={cn(
        'flex cursor-pointer gap-2.5 text-sm text-body',
        align === 'center' ? 'items-center' : 'items-start leading-normal',
      )}
    >
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange ? (event) => onChange(event.target.checked) : undefined}
        className={cn('m-0 size-4.5 flex-none accent-primary', align === 'start' && 'mt-0.5')}
      />
      <span>{label}</span>
    </label>
  );
}
