# تأجير سكن

منصة عربية RTL للإيجار الشهري طويل الأمد في الأردن، مبنية باستخدام Next.js وTypeScript وSupabase.

## التشغيل المحلي

1. انسخ `.env.example` إلى `.env.local` وضع عنوان Supabase ومفتاح Publishable في المتغيرين الموجودين.
2. شغّل `npm install` ثم `npm run dev`.
3. شغّل `npm run build` للتحقق من نسخة الإنتاج.

لا تضف `.env.local` أو أي أسرار إلى Git. يستخدم التطبيق مفتاح Supabase Publishable فقط، وتعتمد صلاحيات البيانات على RLS.

## Supabase

تستخدم الواجهة الجداول `profiles`, `properties`, `property_images`, `inquiries`, `messages`, و`favorites` ومخزن `property-photos` الموجودين في المشروع. يوجد تصحيح سياسة إنشاء طلبات المعاينة في `supabase/migrations/202612210001_fix_inquiry_owner_check.sql`، وقد طُبّق على المشروع المتصل.

## Netlify

يكتشف Netlify Next.js تلقائيًا. أمر البناء `npm run build` ومحدد في `netlify.toml`.
