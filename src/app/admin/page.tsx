"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Archive, Check, Home, LoaderCircle, MapPin, ShieldCheck } from "lucide-react";
import { photoUrl, supabase } from "@/lib/supabase";
import { jod, type Property } from "@/lib/types";

const labels: Record<Property["status"], string> = {
  draft: "بانتظار المراجعة",
  published: "منشور",
  rented: "مؤجّر",
  archived: "مؤرشف",
};

export default function AdminPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [authorized, setAuthorized] = useState(false);

  const load = async () => {
    if (!supabase) {
      setError("تعذّر الاتصال بقاعدة البيانات.");
      setLoading(false);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      location.href = "/auth";
      return;
    }
    let activeUser = user;
    if (activeUser.app_metadata?.role !== "admin") {
      const { data } = await supabase.auth.refreshSession();
      if (data.user) activeUser = data.user;
    }
    if (activeUser.app_metadata?.role !== "admin") {
      setAuthorized(false);
      setLoading(false);
      return;
    }
    setAuthorized(true);
    const { data, error: queryError } = await supabase
      .from("properties")
      .select("*,property_images(id,storage_path,sort_order)")
      .order("created_at", { ascending: false });
    if (queryError) setError("تعذّر تحميل العقارات. حدّث جلسة الدخول وحاول مجددًا.");
    else setProperties((data ?? []) as Property[]);
    setLoading(false);
  };

  // Load the current account and use its server-managed app_metadata role.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, []);

  const setStatus = async (property: Property, status: Property["status"]) => {
    if (!supabase) return;
    setBusyId(property.id);
    setError("");
    setNotice("");
    const { data, error: updateError } = await supabase
      .from("properties")
      .update({ status })
      .eq("id", property.id)
      .select("id,status")
      .single();
    if (updateError || !data) {
      setError("تعذّر تحديث حالة العقار. تأكد من صلاحية الأدمن ثم أعد تسجيل الدخول.");
    } else {
      setProperties((current) => current.map((item) => item.id === property.id ? { ...item, status } : item));
      setNotice(status === "published" ? "تم نشر العقار." : "تمت أرشفة العقار.");
    }
    setBusyId(null);
  };

  const counts = {
    total: properties.length,
    review: properties.filter((item) => item.status === "draft").length,
    published: properties.filter((item) => item.status === "published").length,
    archived: properties.filter((item) => item.status === "archived").length,
  };

  if (!loading && !authorized) {
    return <main className="container grid min-h-[60vh] place-items-center py-12"><section className="max-w-md rounded-[22px] border border-[#e6ebe8] bg-white p-7 text-center"><ShieldCheck className="mx-auto mb-3 text-[#146b52]" size={32}/><h1 className="text-xl font-extrabold">هذه الصفحة للأدمن فقط</h1><p className="mt-2 text-sm leading-6 text-[#75817c]">تحتاج إلى دور إدارة محفوظ في بيانات حسابك لدى Supabase لفتح لوحة الإدارة.</p><Link className="btn-primary mt-5" href="/">العودة للرئيسية</Link></section></main>;
  }

  return <main className="container min-h-[65vh] py-9">
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><span className="flex items-center gap-2 text-xs font-bold text-[#4a8969]"><ShieldCheck size={15}/>إدارة المنصة</span><h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">لوحة الإدارة</h1><p className="mt-2 text-sm text-[#75817c]">راجع إعلانات السكن وتحكّم بحالة نشرها.</p></div><Link className="btn-quiet" href="/properties">معاينة المنصة</Link></div>

    {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {notice && <p role="status" className="mb-4 rounded-xl bg-[#eff6eb] p-3 text-sm text-[#32664a]">{notice}</p>}

    <section className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[ ["كل العقارات", counts.total], ["بانتظار المراجعة", counts.review], ["منشور", counts.published], ["مؤرشف", counts.archived] ].map(([label, count]) => <article key={String(label)} className="rounded-2xl border border-[#e6ebe8] bg-white p-4"><p className="text-xs text-[#75817c]">{label}</p><p className="mt-2 text-2xl font-extrabold text-[#173b2b]">{count}</p></article>)}
    </section>

    <section><h2 className="mb-4 text-lg font-extrabold">إعلانات العقارات</h2>
      {loading ? <p className="py-12 text-center text-sm text-[#75817c]"><LoaderCircle className="mx-auto mb-2 animate-spin" size={19}/>جارٍ تحميل العقارات…</p> : properties.length ? <div className="space-y-3">{properties.map((property) => {
        const nextStatus: Property["status"] = property.status === "published" ? "archived" : "published";
        return <article key={property.id} className="flex flex-wrap items-center gap-3 rounded-[17px] border border-[#e6ebe8] bg-white p-3 sm:p-4">
          <div className="photo-placeholder h-[76px] w-[92px] shrink-0 overflow-hidden rounded-xl">{property.property_images?.[0] && <img className="h-full w-full object-cover" src={photoUrl(property.property_images[0].storage_path) ?? ""} alt=""/>}</div>
          <div className="min-w-[170px] flex-1"><h3 className="font-bold">{property.title}</h3><p className="mt-1 flex items-center gap-1 text-xs text-[#75817c]"><MapPin size={13}/>{property.neighborhood}، {property.city} · {jod(property.monthly_rent)} / شهر</p><p className="mt-1 text-xs text-[#87928b]">الحالة: {labels[property.status]} · {property.property_images?.length ?? 0} صور</p></div>
          <div className="flex gap-2"><Link href={`/properties/${property.id}`} className="btn-quiet !px-3 !py-2 text-xs">عرض</Link><button disabled={busyId === property.id} className={nextStatus === "published" ? "btn-primary !px-3 !py-2 text-xs" : "btn-quiet !px-3 !py-2 text-xs"} onClick={() => setStatus(property, nextStatus)}>{busyId === property.id ? <LoaderCircle size={14} className="animate-spin"/> : nextStatus === "published" ? <Check size={14}/> : <Archive size={14}/>} {nextStatus === "published" ? "نشر" : "أرشفة"}</button></div>
        </article>;
      })}</div> : <div className="rounded-2xl border border-dashed border-[#d8e1da] bg-[#fafbf9] py-14 text-center"><Home className="mx-auto mb-2 text-[#146b52]"/><h3 className="font-bold">لا توجد عقارات في المنصة بعد</h3><p className="mt-2 text-sm text-[#75817c]">ستظهر الإعلانات هنا عند إضافتها من لوحة المؤجر.</p></div>}
    </section>
  </main>;
}
