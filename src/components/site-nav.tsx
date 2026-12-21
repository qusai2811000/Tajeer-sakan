"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Home, Menu, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function SiteNav() {
  const [user, setUser] = useState<{ id: string; isAdmin: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    const setUserFromAuth = (authUser: { id: string; app_metadata?: Record<string, unknown> } | null) => {
      setUser(authUser ? { id: authUser.id, isAdmin: authUser.app_metadata?.role === "admin" } : null);
    };
    supabase.auth.getUser().then(({ data }) => setUserFromAuth(data.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserFromAuth(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const close = () => setOpen(false);
  return <header className="sticky top-0 z-40 border-b border-[#e8ede9] bg-white/95 backdrop-blur">
    <div className="container flex h-[72px] items-center justify-between gap-5">
      <Link href="/" className="flex items-center gap-2.5" onClick={close}>
        <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#146b52] text-[#d9ee7b]"><Home size={20} strokeWidth={2.5}/></span>
        <span><b className="block text-[17px] leading-5">تأجير سكن</b><small className="text-[10px] tracking-wide text-[#75817c]">سكنك الشهري في الأردن</small></span>
      </Link>
      <nav className="hidden items-center gap-7 md:flex">
        <Link className="nav-link" href="/properties">تصفّح السكن</Link>
        {user && <><Link className="nav-link" href="/favorites">المفضّلة</Link><Link className="nav-link" href="/inquiries">طلباتي</Link><Link className="nav-link" href="/dashboard">لوحة المؤجر</Link>{user.isAdmin&&<Link className="nav-link" href="/admin">الإدارة</Link>}</>}
      </nav>
      <div className="hidden items-center gap-2 md:flex">
        {user ? <button className="btn-quiet !rounded-full !px-4 !py-2 text-sm" onClick={async()=>{await supabase?.auth.signOut();location.href="/"}}>تسجيل الخروج</button> : <><Link className="nav-link px-3 py-2" href="/auth">دخول</Link><Link className="btn-primary !rounded-full !px-4 !py-2 text-sm" href="/auth?mode=signup">ابدأ الآن</Link></>}
      </div>
      <button className="grid h-10 w-10 place-items-center rounded-xl border border-[#e6ebe8] md:hidden" aria-label="القائمة" onClick={()=>setOpen(!open)}>{open?<X size={19}/>:<Menu size={19}/>}</button>
    </div>
    {open&&<nav className="border-t border-[#e8ede9] bg-white px-5 py-3 md:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 py-2"><Link className="nav-link py-2" href="/properties" onClick={close}>تصفّح السكن</Link>{user&&<><Link className="nav-link py-2" href="/favorites" onClick={close}><Heart size={15} className="inline ml-1"/>المفضّلة</Link><Link className="nav-link py-2" href="/inquiries" onClick={close}>طلباتي</Link><Link className="nav-link py-2" href="/dashboard/inquiries" onClick={close}>طلبات عقاراتي</Link><Link className="nav-link py-2" href="/dashboard" onClick={close}>لوحة المؤجر</Link>{user.isAdmin&&<Link className="nav-link py-2" href="/admin" onClick={close}>لوحة الإدارة</Link>}</>}{user?<button className="btn-quiet" onClick={async()=>{await supabase?.auth.signOut();location.href="/"}}>تسجيل الخروج</button>:<Link className="btn-primary" href="/auth" onClick={close}>تسجيل الدخول أو إنشاء حساب</Link>}</div>
    </nav>}
  </header>;
}
