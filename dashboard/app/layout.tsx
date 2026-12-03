import type { Metadata } from "next";
import "./style.css";
import AuthGuard from "./auth-guard";

export const metadata: Metadata = {
  title: "Suivi budgétaire 2026 – DP El Hajeb",
  description: "Application de suivi budgétaire",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <AuthGuard>{children}</AuthGuard>
      </body>
    </html>
  );
}
