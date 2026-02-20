import "./globals.css";

export const metadata = {
  title: "Professional Grammar Assistant",
  description: "Proofread text for professional and academic writing."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
