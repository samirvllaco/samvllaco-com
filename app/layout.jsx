import ConversionEvents from "../components/ConversionEvents";
import LazyExtras from "../components/LazyExtras";
import "./globals.css";
import "./bento-chrome.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import BookBand from "../components/BookBand";
import { SITE } from "../lib/site";
import { share } from "../lib/seo";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Sam Vllaco: Product Designer for SaaS and AI Products",
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  alternates: { canonical: "/" },
  ...share({ title: "Sam Vllaco: App UI/UX Designer for SaaS and AI Products", description: SITE.description, url: SITE.url }),
  robots: { index: true, follow: true },
  verification: { google: "cTF2I8D5vrDc_uRlNMciCbaRGVuMYVJehzlbn4wBAqA", other: { "msvalidate.01": "248C11196A3C1BE249DB82263A6FCF0D" } },
  other: { "color-scheme": "dark light", "deployment-revision": process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || "local" },
};

const personSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: SITE.fullName,
      alternateName: [SITE.name, "Samir Vllaço"],
      url: SITE.url,
      givenName: "Samir",
      familyName: "Vllaco",
      jobTitle: "UI/UX and product designer",
      image: `${SITE.url}/og/default.jpg`,
      email: "mailto:sam@samvllaco.com",
      homeLocation: { "@type": "Place", name: "Tirana, Albania" },
      address: { "@type": "PostalAddress", addressLocality: "Tirana", addressCountry: "AL" },
      description: SITE.description,
      knowsAbout: ["Product design", "UI design", "UX design", "SaaS product design", "Dashboard design", "Mobile app design", "Design systems", "AI product UX", "Website design", "Figma", "AI-built app design", "Vibe-coded app design", "AI slop UI", "App UI/UX design", "Landing page design", "Accessibility", "HIPAA product design", "Payments UX", "Fintech UX design", "PCI card flows", "User testing", "Focus groups", "Design tokens", "UX writing", "Y Combinator startups"],
      sameAs: ["https://www.linkedin.com/in/samirvllaco/", SITE.links.x, SITE.links.medium, SITE.links.dribbble, "https://github.com/samirvllaco"],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE.url}/#service`,
      name: "Sam Vllaco, product design",
      url: SITE.url,
      image: `${SITE.url}/og/default.jpg`,
      description: "Product design for SaaS and AI teams: UI and UX for web and mobile apps, dashboards, design systems, websites and landing pages.",
      founder: { "@id": `${SITE.url}/#person` },
      email: "sam@samvllaco.com",
      address: { "@type": "PostalAddress", addressLocality: "Tirana", addressCountry: "AL" },
      areaServed: ["United States", "Europe", "Canada", "Australia", "United Arab Emirates"],
      sameAs: ["https://www.linkedin.com/in/samirvllaco/", SITE.links.x, SITE.links.medium, SITE.links.dribbble],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      alternateName: "samvllaco.com",
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#person` },
    },
  ],
};

// One theme only (owner, 22 Nov 2026): clears any theme saved by the old switch.
const THEME_BOOT = `document.documentElement.classList.add("js");try{localStorage.removeItem("sv:theme");sessionStorage.removeItem("sv:theme")}catch(e){}`;
// First homepage visit: reuse the header's Sam. chrome signature, then the existing
// ten-column upward reveal. CSS starts immediately; GSAP owns the exit when available.
const INTRO_BOOT = `(function(){
var h=document.documentElement;
try{var n=navigator.connection;if(location.pathname!=="/"||location.hash||n&&(n.saveData||/^(slow-2g|2g|3g)$/.test(n.effectiveType))||sessionStorage.getItem("sv:intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("no-intro");return}sessionStorage.setItem("sv:intro","1")}catch(e){h.classList.add("no-intro");return}
h.classList.add("intro-brand");
var done=false,tl=null,timer=0,hard=0;
function off(){if(done)return;done=true;clearTimeout(timer);clearTimeout(hard);window.removeEventListener("keydown",skip);window.removeEventListener("pointerdown",skip);h.classList.add("no-intro")}
function skip(){if(tl)tl.kill();off()}
window.addEventListener("keydown",skip,{once:true});window.addEventListener("pointerdown",skip,{once:true});
function exit(){if(done)return;var g=window.gsap,cols=document.querySelectorAll(".intro-col");if(g&&cols.length){h.classList.add("intro-gs");tl=g.timeline({onComplete:off});tl.to(".intro-logo",{opacity:0,duration:.2,ease:"power1.out"},0).to(cols,{yPercent:-100,duration:.6,ease:"expo.inOut",stagger:.035},.06)}else{h.classList.add("intro-css","intro-out");timer=setTimeout(off,1000)}}
if(!window.gsap&&!window.__svGsapLoad){window.__svGsapLoad=new Promise(function(resolve){var s=document.createElement("script");s.src="/vendor/gsap-3.15.1.min.js";s.async=true;s.onload=function(){resolve(window.gsap||null)};s.onerror=function(){resolve(null)};document.head.appendChild(s)})}
timer=setTimeout(exit,1400);hard=setTimeout(skip,2600)
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT + INTRO_BOOT }} />
        <div className="intro" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <i key={i} className="intro-col" style={{ "--c": i }} />)}
          <span className="intro-logo">Sam</span>
        </div>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <BookBand />
        <Footer />
        {/* Decorative viewport edges, below floating and sticky controls. */}
        <div className="edge-blur" aria-hidden="true"><i /><i /></div>
        <div className="edge-blur edge-top" aria-hidden="true"><i /><i /></div>
        <LazyExtras />
        <ConversionEvents />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </body>
    </html>
  );
}
