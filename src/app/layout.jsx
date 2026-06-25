import "./globals.css";

export const metadata = {
  title: "Web3 Auth Demo",
  description: "SIWE Authentication implementation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
