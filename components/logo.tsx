/* eslint-disable @next/next/no-img-element -- a fixed-size SVG needs no image optimisation. */
import { withBase } from '@/lib/base-path.mjs';

type LogoProps = { className?: string };

// The mark beside the wordmark. "Saikou" follows the text colour and "Neo" the primary colour.
export function Logo({ className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <img
        src={withBase('/brand/logo.svg')}
        alt=""
        width={27}
        height={27}
        className="size-[27px]"
      />
      <span className="text-lg font-semibold tracking-tight">
        Saikou <span className="text-fd-primary">Neo</span>
      </span>
    </span>
  );
}
