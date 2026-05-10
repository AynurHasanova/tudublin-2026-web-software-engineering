import AppProviders from "@/components/AppProviders";

import "./globals.css";

export const metadata = {
  title: "QuickBites",
  description: "QuickBites sandwich ordering platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
