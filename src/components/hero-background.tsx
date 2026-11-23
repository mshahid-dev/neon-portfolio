import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";

const HeroScene = lazy(() => import("./hero-scene"));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? null : this.props.children; }
}

// Resolve the existing CSS palette to sRGB for Three.js without duplicating theme colors.
function themeColor(token: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return "";
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  context.fillRect(0, 0, 1, 1);
  const pixel = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
}

export default function HeroBackground() {
  const host = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState<{ mobile: boolean; reducedMotion: boolean; cyan: string; pink: string } | null>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSettings({ mobile: mobile.matches, reducedMotion: reduced.matches, cyan: themeColor("--primary"), pink: themeColor("--secondary") });
    // Let the hero copy paint before fetching the optional 3D chunk.
    const timer = window.setTimeout(update, 250);
    mobile.addEventListener("change", update);
    reduced.addEventListener("change", update);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false));
    if (host.current) observer.observe(host.current);
    return () => {
      window.clearTimeout(timer);
      mobile.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={host} aria-hidden="true" className="hero-scene pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2" data-scene-quality={settings?.mobile ? "mobile" : "desktop"} data-shape-count={settings ? (settings.mobile ? 2 : 3) : 0}>
      <SceneBoundary>
        <Suspense fallback={null}>
          {settings && <HeroScene {...settings} active={visible && tabVisible} host={host} />}
        </Suspense>
      </SceneBoundary>
    </div>
  );
}