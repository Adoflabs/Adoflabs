import { forwardRef, type VideoHTMLAttributes } from "react";

/** A short looping clip, served as WebM (VP9) with an MP4 (H.264) fallback. `base` has no extension. */
export const Clip = forwardRef<HTMLVideoElement, { base: string } & VideoHTMLAttributes<HTMLVideoElement>>(function Clip({ base, ...rest }, ref) {
  return (
    <video ref={ref} muted loop playsInline preload="metadata" {...rest}>
      <source src={`${base}.webm`} type="video/webm" />
      <source src={`${base}.mp4`} type="video/mp4" />
    </video>
  );
});
