import "./globals.css";
export const metadata = {
  title: "Little Doodle Studio · 小小画画课堂",
  description:
    "Draw one line at a time. Original drawing lessons in English and Chinese.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
