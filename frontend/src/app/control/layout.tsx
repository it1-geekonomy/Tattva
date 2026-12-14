import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Control Centre | Tattva",
    template: "%s | Tattva Control Centre",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function ControlLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-screen bg-[#f7f5f3]">{children}</div>;
}
