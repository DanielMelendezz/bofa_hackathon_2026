import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScholarAI – Find Your Perfect Scholarship",
  description:
    "Upload your resume and let AI match you to scholarships you actually qualify for.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 antialiased">
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <span className="font-semibold text-slate-900 text-lg tracking-tight">
                Scholar<span className="text-blue-600">AI</span>
              </span>
            </a>
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <span className="hidden sm:inline">Powered by</span>
              <span className="font-medium text-slate-700">Llama 3.3 · Groq</span>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
