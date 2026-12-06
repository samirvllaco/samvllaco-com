"use client";
import { useId } from "react";

export default function RatingStars({ rating, className = "", showValue = true, decorative = false }) {
  const id = useId().replace(/:/g, "");
  if (rating == null || rating === "" || !Number.isFinite(Number(rating))) return null;
  const value = Math.max(0, Math.min(5, Number(rating)));
  const star = "m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z";
  return <span className={`proof-stars ${className}`.trim()} role={decorative ? undefined : "img"} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : `Rated ${rating} out of 5`}>
    {Array.from({length:5}, (_,i) => {
      const fraction = Math.max(0, Math.min(1, value - i));
      const clip = `${id}-rating-${i}`;
      return <svg key={i} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" data-fill={Math.round(fraction * 100)}>
        <defs><clipPath id={clip}><rect x="0" y="0" width={20 * fraction} height="20" /></clipPath></defs>
        <path fill="var(--gray-600)" d={star} />
        <path fill="currentColor" d={star} clipPath={`url(#${clip})`} />
      </svg>;
    })}
    {showValue && Number(rating) !== 5 ? <b>{rating}</b> : null}
  </span>;
}
