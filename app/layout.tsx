import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

export const metadata: Metadata = {
  title: "Nexo | Tecnología seleccionada",
  description: "Explora en Nexo una selección de productos de tecnología, revisa sus características y conoce las opciones de atención y soporte.",
  keywords: ["productos de tecnología", "catálogo Apple", "Nexo", "soporte de tecnología"],
  openGraph: {
    title: "Nexo | Tecnología para tus ideas",
    description: "Una experiencia de e-business y analítica web para explorar productos de tecnología.",
    type: "website",
    locale: "es_PE"
  }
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
