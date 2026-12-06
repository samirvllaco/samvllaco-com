import RatingStars from "./RatingStars";
import { PUBLIC_PROOF } from "../lib/stats";

export default function HeroReviews({ className = "", services = false }) {
  return (
    <a href="/#reviews" className={`hr-rev ${className}`.trim()} aria-label={`${PUBLIC_PROOF.rating} ${PUBLIC_PROOF.reviewCount} reviews ${services ? "of my design services" : "worldwide"}. Read selected client reviews.`}>
      <span className="hr-top"><RatingStars rating={PUBLIC_PROOF.rating} className="hr-stars" showValue={false} /><b>{PUBLIC_PROOF.rating}</b></span>
      <span className="hr-txt"><b>{PUBLIC_PROOF.reviewCount} reviews</b> <span className="t2">{services ? "of my design services" : "worldwide"}</span></span>
    </a>
  );
}
