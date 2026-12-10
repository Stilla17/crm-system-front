import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Providers from "src/providers/QueryProvider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Book.uz CRM",
  description: "Book.uz boshqaruv paneli",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className="h-full antialiased">
      <body className="min-h-full">
        <Providers>
          {/* useSearchParams() ishlatuvchi client komponentlar build (prerender)
              paytida Suspense ichida bo'lishi shart */}
          <Suspense fallback={null}>{children}</Suspense>
          <Toaster position="top-center" richColors />
        </Providers>
      </body>
    </html>
  );
}
