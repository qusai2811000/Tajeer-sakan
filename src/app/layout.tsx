import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: { default: "تأجير سكن | إيجار شهري في الأردن", template: "%s | تأجير سكن" },
  description: "اكتشف شققًا وبيوتًا للإيجار الشهري طويل الأمد في عمّان ومدن الأردن. سكنك القادم يبدأ من هنا.",
  applicationName: "تأجير سكن",
  openGraph: { locale: "ar_JO", type: "website", title: "تأجير سكن", description: "سكنك الشهري في الأردن" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body><SiteNav/>{children}<footer className="mt-20 border-t border-[#e8ede9] bg-[#fafbf9]"><div className="container flex flex-col gap-4 py-7 text-sm text-[#75817c] sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} تأجير سكن · منصتك للإيجار الشهري في الأردن</span><div className="flex gap-5"><Link href="/properties">تصفّح العقارات</Link><Link href="/dashboard">اعرض عقارك</Link></div></div></footer></body></html>;
}
