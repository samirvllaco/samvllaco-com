import Crumbs from "../../components/Crumbs";
import { EMAIL } from "../../lib/site";

export const metadata = { title: "Privacy and site data", description: "How contact requests, free reviews, site tools and aggregate conversion events are handled.", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return <div className="wrap page stack-lg privacy-page">
    <Crumbs items={[{ name: "Privacy", href: "/privacy/" }]} />
    <header className="case-head ph-std"><h1>Privacy and <span className="t2">site data</span></h1><p className="lede">What information this site uses when you contact me or use its tools.</p></header>
    <section className="stack"><h2 id="contact-data">Contact and free reviews</h2><p>If you submit a message or review request, the information you enter is used to respond to your request. The site can save a copy and send it by email. Please share only material you have permission to share, and do not submit passwords, payment details or confidential customer data.</p></section>
    <section className="stack"><h2>Booking and payments</h2><p>The booking calendar uses Cal.com. Paid products may use Whop or Stripe. Those services process the details you enter on their forms under their own privacy policies. Cloudflare provides hosting and automated-abuse protection.</p></section>
    <section className="stack"><h2>Tools and AI chat</h2><p>The contrast checker and DESIGN.md generator run in your browser. The Slop Score sends the address you provide to the scanning service and may store the input and resulting report. AI features send relevant inputs to an AI provider. Do not enter private URLs, credentials or sensitive information. If you request a report by email, the address is used for that request; use the opt-in and unsubscribe controls for follow-up emails.</p></section>
    <section className="stack"><h2>Aggregate website measurement</h2><p>The site can count page views, offer clicks, successful booking submissions in the embedded calendar and successful inquiry submissions. Each count records the event, the page address without its query string and, on the first page view of a visit, the name of the website that sent the visit. It never records form contents, full URLs, IP addresses or persistent visitor identifiers. Rate limits help prevent abuse. Conversion tracking honors browser Global Privacy Control and Do Not Track signals.</p></section>
    <section className="stack"><h2>Questions about your information</h2><p>For questions about your data, or to request access, correction or deletion, contact <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. Please do not include sensitive information in your request.</p></section>
  </div>;
}
