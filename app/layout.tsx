import "./globals.css";

export const metadata = {
  title: "Segundo cerebro",
  description: "Obsidian x Linear document viewer",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
