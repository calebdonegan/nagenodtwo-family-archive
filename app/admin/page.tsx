import Script from "next/script";

export const metadata = {
  title: "Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div>
      <Script id="decap-config" strategy="beforeInteractive">
        {`window.CMS_CONFIG_URL = "/admin/config.yml";`}
      </Script>
      <Script
        src="https://unpkg.com/decap-cms@^3.6.0/dist/decap-cms.js"
        strategy="afterInteractive"
      />
    </div>
  );
}
