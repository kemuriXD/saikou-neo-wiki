import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { withBase } from '@/lib/base-path.mjs';
import { cn } from '@/lib/cn';
import { devices, type Device } from '@/lib/doc-components';

type DeviceFrameProps = {
  /** "tv" (16:9) or "phone" (portrait, 9:19.5). */
  device?: Device;
  /** The screenshot, such as "/screens/home.png" under public/. */
  src: string;
  /** What the screenshot shows. */
  alt: string;
  /** An optional line under the frame. */
  caption?: string;
  className?: string;
};

// The hardware stays dark in both themes, like a real TV or phone.
const bezel = 'border border-fd-border bg-[#1a1a20]';

// A screenshot in a simple TV or phone frame, with an optional caption. The
// screenshot opens larger on click. The frame is decoration; the alt text and
// the caption carry the meaning.
export function DeviceFrame({ device = 'tv', src, alt, caption, className }: DeviceFrameProps) {
  const { width, height } = devices[device];
  const tv = device === 'tv';

  return (
    <figure className={cn('not-prose my-6 flex flex-col items-center gap-3', className)}>
      <div
        className={cn(
          bezel,
          tv
            ? 'w-full max-w-[640px] rounded-[14px] p-2.5'
            : 'w-[252px] max-w-full rounded-[30px] p-2',
        )}
      >
        <div
          className={cn(
            'relative overflow-hidden bg-[#0b0b10]',
            tv ? 'aspect-video rounded-[4px]' : 'aspect-[236/511] rounded-[22px]',
          )}
        >
          <ImageZoom
            src={withBase(src)}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            className="block size-full object-cover"
          />
          {/* An Android phone's punch-hole camera, since the phone shots are all from Android. */}
          {!tv && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-2 left-1/2 size-3 -translate-x-1/2 rounded-full bg-black"
            />
          )}
        </div>
      </div>
      {tv && <span aria-hidden className={cn(bezel, 'h-1.5 w-[140px] rounded-[3px] border-0')} />}
      {caption && (
        <figcaption className="text-center text-sm leading-[21px] text-fd-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
