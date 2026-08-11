import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Directorate of Continuing Education | FCE(T) Bichi E-Learning Portal",
  description: "Directorate of Continuing Education, Federal College of Education (Technical) Bichi E-Learning Portal.",
  icons: { icon: '/logo.png', apple: '/logo.png' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">{children}</body>
    </html>
  );
}
