"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";

// Floating extras that are not needed for the first paint. Loaded in the browser after the page is up.
const ToTop = dynamic(() => import("./ToTop"), { ssr: false });
const ActiveNav = dynamic(() => import("./ActiveNav"), { ssr: false });
// VideoBubble is off until Sam records his intro video (owner, 27 Nov 2026). Bring it back here: dynamic(() => import("./VideoBubble"), { ssr: false }).
const Delight = dynamic(() => import("./Delight"), { ssr: false });
const SmoothScroll = dynamic(() => import("./SmoothScroll"), { ssr: false });
const DragScroll = dynamic(() => import("./DragScroll"), { ssr: false });
const AskSam = dynamic(() => import("./AskSam"), { ssr: false });
const WidgetLoops = dynamic(() => import("./WidgetLoops"), { ssr: false });
const HeadReveal = dynamic(() => import("./HeadReveal"), { ssr: false });
const CtaNudge = dynamic(() => import("./CtaNudge"), { ssr: false });
const GradHover = dynamic(() => import("./GradHover"), { ssr: false });
const FormFocus = dynamic(() => import("./FormFocus"), { ssr: false });
const ShotZoom = dynamic(() => import("./ShotZoom"), { ssr: false });
const FaqFit = dynamic(() => import("./FaqFit"), { ssr: false });
const HxPlay = dynamic(() => import("./HxPlay"), { ssr: false });
const IntentPrefetch = dynamic(() => import("./IntentPrefetch"), { ssr: false });

export default function LazyExtras() {
  // The service worker retries a page or file Cloudflare answers 5xx for, and shows the last good copy of a page that
  // still fails (public/sw.js; owner, 3 Dec 2026: "fix forever").
  useEffect(() => { if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return (<><SmoothScroll /><IntentPrefetch /><ActiveNav /><ToTop />{/* The ebook bubble is off on every page (owner, 28 Nov 2026: "hide completely from all pages") */}<Delight /><AskSam /><DragScroll /><WidgetLoops /><HeadReveal /><CtaNudge /><GradHover /><FormFocus /><ShotZoom /><FaqFit /><HxPlay /></>);
}
