"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Inquiry } from "@/lib/types";

type Message = { id: string; inquiry_id: string; sender_id: string; body: string; created_at: string };

export default function MessagesPage() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [active, setActive] = useState<Inquiry | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [userId, setUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const init = async () => {
      const client = supabase;
      if (!client) { setError("تعذّر الاتصال بقاعدة البيانات."); setLoading(false); return; }
      const { data: { user } } = await client.auth.getUser();
      if (!user) { location.href = "/auth"; return; }
      setUserId(user.id);
      const { data, error: inquiryError } = await client.from("inquiries").select("*,properties(id,title,city,neighborhood,monthly_rent)").or(`renter_id.eq.${user.id},owner_id.eq.${user.id}`).order("created_at", { ascending: false });
      if (inquiryError) setError("تعذّر تحميل المحادثات.");
      else {
        const list = (data ?? []) as Inquiry[];
        setItems(list);
        const selectedId = new URLSearchParams(location.search).get("inquiry");
        const selected = list.find((item) => item.id === selectedId) ?? list[0];
        if (selected) {
          setActive(selected);
          const { data: messagesData, error: messagesError } = await client.from("messages").select("*").eq("inquiry_id", selected.id).order("created_at");
          if (messagesError) setError("تعذّر تحميل الرسائل.");
          else setMessages((messagesData ?? []) as Message[]);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const select = async (inquiry: Inquiry) => {
    const client = supabase;
    if (!client) return;
    setActive(inquiry);
    setMessages([]);
    const { data, error: messagesError } = await client.from("messages").select("*").eq("inquiry_id", inquiry.id).order("created_at");
    if (messagesError) setError("تعذّر تحميل الرسائل.");
    else setMessages((data ?? []) as Message[]);
  };

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const client = supabase;
    if (!client || !active || !body.trim()) return;
    setBusy(true);
    const { data, error: sendError } = await client.from("messages").insert({ inquiry_id: active.id, sender_id: userId, body: body.trim() }).select("*").single();
    setBusy(false);
    if (sendError) setError("تعذّر إرسال الرسالة.");
    else { setMessages((previous) => [...previous, data as Message]); setBody(""); }
  };

  return <main className="container min-h-[70vh] py-9">
    <Link href="/inquiries" className="mb-4 inline-flex items-center gap-1 text-sm text-[#75817c]"><ArrowRight size={15}/>طلبات المعاينة</Link>
    <h1 className="mb-5 text-2xl font-extrabold">المحادثات</h1>
    {error && <p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <p className="py-16 text-center text-sm text-[#75817c]">جارٍ تحميل المحادثات…</p> : items.length ?
      <div className="grid min-h-[530px] overflow-hidden rounded-[20px] border border-[#e6ebe8] md:grid-cols-[310px_1fr]">
        <aside className="border-b border-[#e6ebe8] p-3 md:border-b-0 md:border-l"><h2 className="px-2 py-2 text-sm font-bold">طلبات مرتبطة بمحادثات</h2>
          {items.map((item) => <button key={item.id} onClick={() => select(item)} className={`mb-1 w-full rounded-xl p-3 text-right ${active?.id === item.id ? "bg-[#eef5e6]" : "hover:bg-[#f7f8f6]"}`}><span className="block truncate text-sm font-bold">{item.properties?.title ?? "عقار"}</span><small className="mt-1 block text-xs text-[#75817c]">{item.properties?.neighborhood}، {item.properties?.city}</small></button>)}
        </aside>
        {active ? <section className="flex min-h-[460px] flex-col"><div className="border-b border-[#e6ebe8] p-4"><h2 className="font-bold">{active.properties?.title}</h2><p className="mt-1 text-xs text-[#75817c]">{active.properties?.neighborhood}، {active.properties?.city}</p></div>
          <div className="flex-1 space-y-3 overflow-auto bg-[#fafbf9] p-4">{messages.length ? messages.map((message) => <div key={message.id} className={`max-w-[85%] rounded-2xl p-3 text-sm leading-6 ${message.sender_id === userId ? "mr-auto bg-[#e8f2e8]" : "ml-auto bg-white"}`}><p>{message.body}</p><small className="mt-1 block text-[10px] text-[#85918a]">{new Date(message.created_at).toLocaleString("ar-JO", { dateStyle: "short", timeStyle: "short" })}</small></div>) : <p className="py-16 text-center text-sm text-[#8a958e]">ابدأ المحادثة برسالة للمؤجر.</p>}</div>
          <form className="flex gap-2 border-t border-[#e6ebe8] p-3" onSubmit={send}><input className="field" maxLength={5000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="اكتب رسالتك…"/><button disabled={busy || !body.trim()} className="btn-primary !px-4" aria-label="إرسال"><Send size={17}/></button></form>
        </section> : <div className="grid place-items-center text-sm text-[#75817c]">اختر محادثة لعرضها</div>}
      </div> : <div className="rounded-2xl border border-dashed border-[#d8e1da] py-16 text-center"><MessageCircle className="mx-auto mb-3 text-[#146b52]"/><h2 className="font-bold">لا توجد محادثات بعد</h2><p className="mt-2 text-sm text-[#75817c]">ابدأ من صفحة عقار وأرسل طلب معاينة.</p><Link className="btn-primary mt-5" href="/properties">تصفّح السكن</Link></div>}
  </main>;
}
