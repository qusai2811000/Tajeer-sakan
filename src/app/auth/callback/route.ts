import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const origin = url.origin;
  if (!code) return NextResponse.redirect(`${origin}/auth`);
  const response = NextResponse.redirect(`${origin}/dashboard`);
  const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!supabaseUrl||!supabaseKey)return NextResponse.redirect(`${origin}/auth?error=configuration`);
  const supabase=createServerClient(supabaseUrl,supabaseKey,{cookies:{getAll(){return request.headers.get("cookie")?.split("; ").map((v)=>{const [name,...rest]=v.split("=");return{name,value:rest.join("=")}})??[]},setAll(cookies){cookies.forEach(({name,value,options})=>response.cookies.set(name,value,options))}}});
  const {error}=await supabase.auth.exchangeCodeForSession(code);
  return error?NextResponse.redirect(`${origin}/auth?error=confirmation`):response;
}
