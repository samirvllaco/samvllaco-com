import Link from "next/link";

export const metadata = { title: "Page Not Found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap page stack">
      <h1>That page does not exist</h1>
      <p className="lede">The link may be old or mistyped. These pages are a good place to start.</p>
      <div className="btn-row">
        <Link prefetch={false} className="hero2-btn hero2-btn-primary" href="/">Go to home page</Link>
        <Link prefetch={false} className="hero2-btn hero2-btn-light" href="/work/">See my work</Link>
      </div>
      <p>Looking for something specific? <Link prefetch={false} href="/services/">Services</Link> · <Link prefetch={false} href="/pricing/">Pricing</Link> · <Link prefetch={false} href="/#faq">Questions and answers</Link> · <Link prefetch={false} href="/book/">Discuss your project</Link></p>
    </div>
  );
}
