import type { SVGProps } from 'react';

const MetricFlowLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    <rect x={2} y={2} width={20} height={20} rx={6} fill="currentColor" />
    <path
      d="M6.5 15.5V12l2.7-2.8L12 12l2.8-4.5 2.7 3.2"
      stroke="var(--zen-surface, white)"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default MetricFlowLogo;
