import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "STAR Voting Organizer",
  description:
    "Set up a practice election, try fictional invitations and explore a STAR count.",
  robots: "noindex, nofollow",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
