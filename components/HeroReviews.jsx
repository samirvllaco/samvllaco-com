import RatingStars from "./RatingStars";
import { PUBLIC_PROOF } from "../lib/stats";

export default function HeroReviews({ className = "", services = false }) {
  return (
    <a href="/#reviews" className={`hr-rev ${className}`.trim()}>
      <span className="hr-top"><RatingStars rating={PUBLIC_PROOF.rating} className="hr-stars" showValue={false} decorative /><b>{PUBLIC_PROOF.rating}<span className="sr-only"> out of 5</span></b></span>{" "}
      <span className="hr-txt"><b>{PUBLIC_PROOF.reviewCount} reviews</b> <span className="t2">{services ? "of my design services" : "worldwide"}</span></span><span className="sr-only">. Read selected client reviews.</span>
    </a>
  );
}
