interface PhkayStarMarkProps {
  className?: string;
  variant?: 'duotone' | 'night' | 'canvas';
}

/**
 * Phkay Routing Star logomark: two distinct paths forming one star,
 * representing the Khmer name "ផ្កាយ" (star) and routing across AI models.
 */
export function PhkayStarMark({
  className = 'w-7 h-7',
  variant = 'duotone',
}: PhkayStarMarkProps) {
  const upperFill =
    variant === 'duotone'
      ? '#FF925C'
      : variant === 'night'
        ? '#21182C'
        : '#F5F1EA';
  const lowerFill =
    variant === 'duotone'
      ? '#F2B6CD'
      : variant === 'night'
        ? '#21182C'
        : '#F5F1EA';

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M51 9C53 35 65 47 91 49L46.5 46.5Z"
        fill={upperFill}
      />
      <path
        d="M49 91C47 65 35 53 9 51L53.5 53.5Z"
        fill={lowerFill}
      />
    </svg>
  );
}
