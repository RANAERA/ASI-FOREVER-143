import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { PasscodeGate } from "@/components/passcode-gate";
import { Shell } from "@/components/shell";
import { BookProvider } from "@/lib/book";
import appCss from "../styles.css?url";

const APP_NAME = "ASI FOREVER";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "ASI FOREVER — a private book of love notes, apologies, quotes, memories, and dates.",
      },
      { name: "theme-color", content: "#2a1544" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Outfit:wght@300;400;500;600&display=swap",
      },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <BookProvider>
            <PasscodeGate>
              <Shell>
                <Outlet />
              </Shell>
            </PasscodeGate>
          </BookProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl py-16">
      <p className="text-xs font-medium tracking-widest text-primary uppercase">Lost page</p>
      <h1 className="mt-3 font-display text-5xl text-fg">This page wandered off.</h1>
      <p className="mt-4 text-muted">The rest of the book is still here.</p>
      <a
        href="/"
        className="mt-6 inline-flex min-h-11 items-center text-primary underline decoration-primary/40 underline-offset-4"
      >
        Back to ASI FOREVER
      </a>
    </div>
  ),
});
