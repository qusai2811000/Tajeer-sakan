import type { Metadata } from "next";
import { PropertyBrowser } from "@/components/property-browser";
export const metadata: Metadata = { title: "تصفّح العقارات" };
export default async function PropertiesPage({searchParams}:{searchParams:Promise<{city?:string;search?:string}>}) { const params=await searchParams;return <main className="container min-h-[65vh] py-10"><div className="mb-7"><span className="text-xs font-bold text-[#4a8969]">بيوت وشقق للإيجار الشهري</span><h1 className="mt-2 text-3xl font-extrabold">تصفّح السكن</h1><p className="mt-2 text-sm text-[#75817c]">عقارات منشورة من مؤجّرين في الأردن</p></div><PropertyBrowser initialCity={params.city??""} initialSearch={params.search??""}/></main> }
