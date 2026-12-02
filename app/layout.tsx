import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

export const metadata: Metadata = {
  title: "Nexo | Tecnología para tu día a día",
  description: "Tienda demostrativa independiente de productos Apple con analítica para comercio electrónico."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es">
    <body>
      {gtmId ? <Script id="gtm-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});` }} /> : null}
      {gtmId ? <Script id="gtm-loader" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`} /> : null}
      {children}
    </body>
  </html>;
}
