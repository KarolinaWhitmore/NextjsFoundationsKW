import Link from "next/link";

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <header className="mb-8 border-b py-4">
        <nav className="flex gap-4">
          <Link href="/" className="font-semibold">
            Home
          </Link>
          <Link href="/about" className="text-white hover:underline">
            About
          </Link>
          <Link href="/pricing" className="text-white hover:underline">
            Pricing
          </Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="mt-8 border-t py-4 text-sm text-white">
        © 2026 Next.js Foundations
      </footer>
    </div>
  );
}
