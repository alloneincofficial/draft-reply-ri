import { createRootRoute, HeadContent, Outlet, Scripts, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { captureAttribution, GA_MEASUREMENT_ID } from "@/lib/analytics";
import appCss from "../styles.css?url";

const APP_NAME = "Draft Reply RI";

// Google Search Console verification.
// Slot for the upcoming GSC verification token: once Eden connects Search Console,
// paste the token content value here and the <meta name="google-site-verification">
// tag is emitted on every page. Leave empty to emit nothing.
const GSC_VERIFICATION: string = "";

// Standard GA4 gtag.js bootstrap. The initial page_view is sent once by
// gtag('config'); later page views (full loads and browser-history changes) are
// left to GA4 Enhanced Measurement, so nothing here sends page_view manually.
const GA_BOOTSTRAP = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`;

function AttributionCapture() {
  const router = useRouter();
  useEffect(() => {
    captureAttribution();
    // Re-capture after client-side navigations (e.g. /guides -> /?utm_...#start).
    return router.subscribe("onResolved", () => captureAttribution());
  }, [router]);
  return null;
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        name: "description",
        content:
          "AI-assisted overnight review replies for Rhode Island businesses. Thoughtful Google and Yelp drafts, ready for your review in the morning. $99–149 a month.",
      },
      { name: "theme-color", content: "#041438" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {GSC_VERIFICATION ? (
          <meta name="google-site-verification" content={GSC_VERIFICATION} />
        ) : null}
        {/* Google Analytics 4 (Draft Reply RI, G-2GLT4R69EV) */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: GA_BOOTSTRAP }} />
        <HeadContent />
      </head>
      <body>
        <AttributionCapture />
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

export { APP_NAME };
