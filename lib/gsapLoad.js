// Shared by the inline homepage intro and all client animation components.
// A single in-flight promise prevents duplicate script execution during hydration.
export function loadGsap() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.gsap) return Promise.resolve(window.gsap);
  if (!window.__svGsapLoad) {
    window.__svGsapLoad = new Promise((resolve) => {
      const sc = document.createElement("script");
      sc.src = "/vendor/gsap-3.15.1.min.js";
      sc.async = true;
      sc.onload = () => resolve(window.gsap || null);
      sc.onerror = () => resolve(null);
      document.head.appendChild(sc);
    });
  }
  return window.__svGsapLoad;
}
