export const metadata = {
  title: "QuickBites",
  description: "QuickBites application scaffold",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
