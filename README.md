# تأجير سكن

منصة عربية RTL للإيجار الشهري طويل الأمد في الأردن، مبنية باستخدام Next.js وTypeScript وSupabase.

## التشغيل المحلي

1. انسخ `.env.example` إلى `.env.local` وضع عنوان Supabase ومفتاح Publishable في المتغيرين الموجودين.
2. شغّل `npm install` ثم `npm run dev`.
3. شغّل `npm run build` للتحقق من نسخة الإنتاج.

لا تضف `.env.local` أو أي أسرار إلى Git. يستخدم التطبيق مفتاح Supabase Publishable فقط، وتعتمد صلاحيات البيانات على RLS.

## Supabase

تستخدم الواجهة الجداول `profiles`, `properties`, `property_images`, `inquiries`, `messages`, و`favorites` ومخزن `property-photos` الموجودين في المشروع. يوجد تصحيح سياسة إنشاء طلبات المعاينة في `supabase/migrations/202612210001_fix_inquiry_owner_check.sql`، وقد طُبّق على المشروع المتصل.

### حساب الأدمن

يُقرأ دور الأدمن من `auth.users.raw_app_meta_data` (الذي يظهر في الجلسة باسم `app_metadata`) ولا يُقرأ من بيانات الملف القابلة لتعديل المستخدم. ترقية الحساب تتم يدويًا من Supabase SQL Editor بعد إنشاء حساب Supabase عادي، باستخدام معرّف المستخدم الصحيح:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where id = 'USER_UUID'::uuid;
```

للحصول على المعرّف، ابحث عن الحساب في `Authentication → Users`. بعد الترقية سجّل الخروج ثم الدخول مجددًا لتحديث رمز الجلسة. لإزالة الدور استخدم `raw_app_meta_data - 'role'` للحساب نفسه. لا تضف دور الأدمن إلى `user_metadata` ولا تنشئ كلمة مرور افتراضية مشتركة.

لوحة `/admin` تتيح مراجعة العقارات ونشرها أو أرشفتها. حساب دخول بلا بريد أو هاتف غير مدعوم من تسجيل الدخول الحالي؛ أنشئ حساب Supabase عاديًا ثم رقّه بالطريقة أعلاه.

## Netlify

يكتشف Netlify Next.js تلقائيًا. أمر البناء `npm run build` ومحدد في `netlify.toml`.
