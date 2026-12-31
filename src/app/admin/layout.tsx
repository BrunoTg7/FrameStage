import "@fontsource-variable/inter";
import "@/app/globals.css";

export const metadata = { title: "Painel — FrameStage", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
