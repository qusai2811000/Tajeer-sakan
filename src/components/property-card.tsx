"use client";

import Link from "next/link";
import { BedDouble, Heart, MapPin, ShowerHead } from "lucide-react";
import { useEffect, useState } from "react";
import type { Property } from "@/lib/types";
import { jod } from "@/lib/types";
import { photoUrl, supabase } from "@/lib/supabase";

export function PropertyCard({ property }: { property: Property }) {
  const [favorite, setFavorite] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const photo = photoUrl(property.property_images?.[0]?.storage_path);
  useEffect(()=>{const client=supabase;if(client)client.auth.getUser().then(async({data})=>{setUserId(data.user?.id??null);if(data.user){const {data:row}=await client.from("favorites").select("property_id").eq("user_id",data.user.id).eq("property_id",property.id).maybeSingle();setFavorite(!!row)}})},[property.id]);
  const toggle=async(e:React.MouseEvent)=>{e.preventDefault();e.stopPropagation();if(!supabase){location.href="/auth";return}if(!userId){location.href="/auth";return}setBusy(true);const result=favorite?await supabase.from("favorites").delete().eq("user_id",userId).eq("property_id",property.id):await supabase.from("favorites").insert({user_id:userId,property_id:property.id});if(!result.error)setFavorite(!favorite);setBusy(false)};
  return <article className="group overflow-hidden rounded-[18px] border border-[#e6ebe8] bg-white transition hover:-translate-y-0.5 hover:shadow-[0_12px_34px_#142a1d10]">
    <div className="photo-placeholder relative h-[210px] sm:h-[225px]">
      {photo?<img src={photo} alt={property.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"/>:<div className="grid h-full place-items-center text-[#718078]"><div className="text-center"><span className="text-4xl">⌂</span><p className="mt-2 text-xs">صور العقار ستظهر هنا</p></div></div>}
      <button onClick={toggle} disabled={busy} aria-label={favorite?"إزالة من المفضّلة":"إضافة للمفضّلة"} className={`absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/75 bg-white/90 backdrop-blur ${favorite?"text-rose-600":"text-[#42514b]"}`}><Heart size={17} fill={favorite?"currentColor":"none"}/></button>
      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#385045] backdrop-blur">إيجار شهري</span>
    </div>
    <Link href={`/properties/${property.id}`} className="block p-4">
      <div className="mb-2 flex items-start justify-between gap-2"><h2 className="line-clamp-1 font-bold">{property.title}</h2><span className="shrink-0 text-[13px] font-extrabold text-[#146b52]">{jod(property.monthly_rent)}<small className="font-normal text-[#75817c]"> / شهر</small></span></div>
      <p className="mb-3 flex items-center gap-1 text-[13px] text-[#75817c]"><MapPin size={14}/>{property.neighborhood}، {property.city}</p>
      <div className="flex items-center gap-4 border-t border-[#edf0ed] pt-3 text-[12px] text-[#5e6d65]"><span className="flex items-center gap-1"><BedDouble size={15}/>{property.bedrooms} غرف</span><span className="flex items-center gap-1"><ShowerHead size={15}/>{property.bathrooms} حمامات</span><span>{property.furnished?"مفروش":"غير مفروش"}</span></div>
    </Link>
  </article>;
}
