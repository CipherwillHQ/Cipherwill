// Provides the shared document shell, metadata, and application providers.
// Owns the production URL base and default canonical for each route.
// Leaves content-specific metadata and pagination to individual pages.
import { AuthProvider } from "../contexts/AuthContext";
import { ApolloContext } from "../contexts/ApolloContext";
import { Metadata, Viewport } from "next";
import Script from "next/script";
import { UserSetupProvider } from "../contexts/UserSetupContext";
import { gilroy, PlayfairDisplay } from "./font";
import { FULL_HOSTNAME, IS_PRODUCTION } from "@/common/constant";
import dynamic from "next/dynamic";
import DynamicToaster from "@/components/common/DynamicToaster";
import DeferredPageAnalytics from "@/components/common/DeferredPageAnalytics";

// This works with dynamic imports to lower LCP
const CSSImporter = dynamic(() => import("@/components/CSSImporter"));

const title = "Cipherwill - Dead Man's Switch for Digital Assets";
const description =
  "Secure your digital assets with Cipherwill's Dead Man's Switch. Ensure seamless transfer of critical information to your beneficiaries. Protect your legacy today!";
export const metadata: Metadata = {
  title,
  description,
  manifest: "/manifest.json",
  applicationName: "Cipherwill",
  openGraph: {
    type: "website",
    title,
    description,
    images: ["/og-img.png"],
    url: `${FULL_HOSTNAME}/`,
  },
  appleWebApp: {
    title: "Cipherwill",
  },
  robots: {
    index: IS_PRODUCTION,
  },
  alternates: {
    canonical: "./",
  },
  metadataBase: new URL("https://www.cipherwill.com"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#FBF9F1",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* <meta
        name="adopt-website-id"
        content="b339be64-92db-44ef-a97a-bb6470fbd9f5"
      /> */}
      {process.env.NEXT_PUBLIC_BUILD_ENV === "production" && (
        <>
          {/* globalThis is not defined polyfill */}
          <Script id="globalthis-polyfill" defer>
            {`!function(t) {
                function e() {
                    var e = this || self;
                    e.globalThis = e;
                    delete t.prototype._T_;
                }
                "object" != typeof globalThis && (this ? e() : (t.defineProperty(t.prototype, "_T_", {
                    configurable: true,
                    get: e
                }), _T_));
              }(Object);`}
          </Script>
          <Script id="google-analytics">
            {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          
            gtag('config', 'G-RZFF8FN4JG');
            gtag('config', 'AW-10979832873', { send_page_view: false });
            function GoogleConverted(){
              gtag('config', 'AW-10979832873');
              gtag('event', 'cipherwill-signup');
              gtag('event', 'conversion', {'send_to': 'AW-10979832873/s7WkCKDP-8IZEKnoy_Mo'});
            }
            window.GoogleConverted = GoogleConverted;  
  
        `}
          </Script>
          {/* AdOpt Cookie Manager */}
          {/* <Script
            id="cookie-manager"
            src="//tag.goadopt.io/injector.js?website_code=b339be64-92db-44ef-a97a-bb6470fbd9f5"
            className="adopt-injector"
            defer
          ></Script> */}
          {/* Microsoft Ads */}
          {/* <Script id="ms-ads" strategy="lazyOnload">
            {`
             (function(w,d,t,r,u)
              {
                  var f,n,i;
                  w[u]=w[u]||[],f=function()
                  {
                      var o={ti:"187137380", enableAutoSpaTracking: true};
                      o.q=w[u],w[u]=new UET(o),w[u].push("pageLoad")
                  },
                  n=d.createElement(t),n.src=r,n.async=1,n.onload=n.onreadystatechange=function()
                  {
                      var s=this.readyState;
                      s&&s!=="loaded"&&s!=="complete"||(f(),n.onload=n.onreadystatechange=null)
                  },
                  i=d.getElementsByTagName(t)[0],i.parentNode.insertBefore(n,i)
              })(window,document,"script","//bat.bing.com/bat.js","uetq");
            `}
          </Script> */}
        </>
      )}
      <link
        rel="alternate"
        type="application/rss+xml"
        title="Cipherwill Blog"
        href={`${FULL_HOSTNAME}/feed.xml`}
      />
      <body
        className={`${gilroy.className} ${gilroy.variable} ${PlayfairDisplay.variable} bg-cream text-forest customScrollbar`}
      >
        {process.env.NEXT_PUBLIC_BUILD_ENV !== "production" &&
          process.env.NEXT_PUBLIC_BUILD_ENV !== "development" && (
            <div className="bg-yellow-500/80 fixed top-6 -left-32 p-1 -rotate-45 z-9999 text-white text-xs uppercase w-80 text-center">
              {process.env.NEXT_PUBLIC_BUILD_ENV}
            </div>
          )}
        <DynamicToaster position="top-right" />
        {process.env.NEXT_PUBLIC_BUILD_ENV === "production" && (
          <DeferredPageAnalytics />
        )}
        <AuthProvider>
          <ApolloContext>
            <UserSetupProvider>
              {/* <StripeContext> */}
              {children}
              {/* </StripeContext> */}
            </UserSetupProvider>
          </ApolloContext>
        </AuthProvider>
      </body>
    </html>
  );
}
