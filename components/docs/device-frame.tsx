/* eslint-disable @next/next/no-img-element -- static export has no image optimisation. */
import { withBase } from '@/lib/base-path.mjs';
import { cn } from '@/lib/cn';
import { devices, type Device } from '@/lib/doc-components';

type DeviceFrameProps = {
  /** "tv" (16:9) or "phone" (portrait). */
  device?: Device;
  /** The screenshot, such as "/screens/home.png" under public/. */
  src: string;
  /** What the screenshot shows. */
  alt: string;
  /** An optional line under the frame. */
  caption?: string;
  className?: string;
};

// A screenshot in a simple TV or phone frame. The frame is decoration; the
// image's alt text and the caption carry the meaning.
export function DeviceFrame({ device = 'tv', src, alt, caption, className }: DeviceFrameProps) {
  const { width, height } = devices[device];
  const tv = device === 'tv';

  return (
    <figure className={cn('not-prose my-6 flex flex-col items-center gap-3', className)}>
      <div className={cn('flex w-full flex-col items-center', tv ? 'max-w-2xl' : 'max-w-60')}>
        <div
          className={cn(
            'w-full border border-white/20 bg-[#08080a] shadow-[0_4px_12px_rgba(0,0,0,0.35),0_16px_40px_rgba(0,0,0,0.35)]',
            tv ? 'rounded-[10px] p-[0.8%]' : 'rounded-[2rem] p-2',
          )}
        >
          <img
            src={withBase(src)}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className={cn(
              'block h-auto w-full bg-fd-muted',
              tv ? 'aspect-video rounded-[2px]' : 'aspect-[9/20] rounded-[1.5rem]',
            )}
          />
        </div>
        {tv && (
          <div aria-hidden className="flex w-full flex-col items-center">
            <div className="h-[18px] w-[6%] bg-gradient-to-b from-[#14141a] to-[#2e2e33]" />
            <div className="h-2 w-[30%] rounded bg-gradient-to-b from-[#525259] to-[#1f1f24] shadow-[0_6px_12px_rgba(0,0,0,0.4)]" />
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="text-center text-sm text-fd-muted-foreground">{caption}</figcaption>
      )}
    </figure>
  );
}
