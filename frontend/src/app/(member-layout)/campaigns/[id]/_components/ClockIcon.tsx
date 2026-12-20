interface ClockIconProps {
  className?: string;
}

/** Alarm-clock icon used by the deadline reminder controls. */
export default function ClockIcon({ className }: ClockIconProps) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2M5 3 2 6M19 3l3 3" />
    </svg>
  );
}
