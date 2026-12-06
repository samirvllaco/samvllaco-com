// Real client reviews, quoted word for word from complete sentences of each review. No client names, budgets or rates.
export const LIVE = true;
export const TESTIMONIALS = [
  { quote: "He was responsive, professional, and delivered exactly what we needed for this specific scope of work.", project: "Funnel landing pages", rating: "5.0", when: "2026", tags: ["Committed to quality", "Solution oriented", "Clear communicator"] },
  { quote: "We worked with Samir during a critical moment when our business model shifted, and our original designs no longer fit our needs.", project: "Product redesign in Figma", rating: "5.0", when: "2025", tags: ["Clear communicator", "Reliable", "Collaborative"] },
  { quote: "Samir is an outstanding designer I've had the pleasure to work with in the past. I truly enjoy collaborating with him because of his creativity and great flexibility.", project: "Web and mobile UI/UX", rating: "5.0", when: "2025", tags: ["Committed to quality", "Collaborative"] },
  { quote: "Samir contributed excellent ideas and a keen eye for design to the landing page project. He was collaborative, communicative, and delivered the final product promptly.", project: "SaaS landing pages", rating: "5.0", when: "2025", tags: ["Collaborative", "Clear communicator", "Reliable"] },
  { quote: "Working with Samir on another project has been an absolute delight. He tackled every challenge with creativity and precision, delivering outstanding results.", project: "Design QA and project management", rating: "5.0", when: "2024 to 2025", tags: ["Collaborative", "Detail oriented", "Committed to quality"] },
  { quote: "I had the absolute pleasure of working with Samir on several projects, and I must say, WOW! He consistently delivers exceptional work.", project: "Landing page and web app", rating: "5.0", when: "2024", tags: ["Committed to quality", "Reliable", "Clear communicator"] },
  { quote: "Working with Samir on my UX/UI Consultation was an absolute pleasure! His expertise and attention to detail resulted in a design that not only met but exceeded my expectations.", project: "UI/UX design consultation", when: "2024", tags: ["Collaborative", "Clear communicator", "Detail oriented"] },
  { quote: "Samir is very talented and puts a lot of effort to see bring your vision to life.", project: "Landing page", when: "2022", tags: ["Committed to quality"] },
  { quote: "He was available to answer questions and was very detail oriented. Everything was perfect.", project: "Full website design", when: "2022", rating: "4.9", tags: ["Accountable for outcomes", "Clear communicator", "Detail oriented"] },
];

// Select evidence by the review's actual project category, never by array order.
// Unmapped services intentionally have no quote rather than imply unproven expertise.
const REVIEW_PROJECT = {
  "saas-product-design": "Product redesign in Figma",
  "mobile-app-design": "Web and mobile UI/UX",
  "ux-audit": "UI/UX design consultation",
  "website-design": "Full website design",
  "landing-pages": "SaaS landing pages",
  "landing-page-build": "Funnel landing pages",
};
export function reviewForService(id) {
  if (!Object.hasOwn(REVIEW_PROJECT, id)) return undefined;
  return TESTIMONIALS.find(item => item.project === REVIEW_PROJECT[id]);
}
