# Splack AI Site

وب‌سایت معرفی Splack و صفحه گفتگوی Splack Falcon؛ نسخه استاتیک HTML/CSS/JavaScript برای انتشار روی Cloudflare Pages.

## فایل‌ها
- `index.html`: صفحه اصلی معرفی Splack
- `falcon.html`: رابط گفتگوی فارسی و انگلیسی Falcon
- `functions/api/chat.js`: API امن گفتگوی Falcon در Cloudflare Pages Functions
- `assets/splack-core.svg`: هویت تصویری اصلی Splack

## راه‌اندازی اتصال هوش مصنوعی Falcon
در تنظیمات پروژه Cloudflare Pages، بخش **Settings → Variables and Secrets**، کلید Groq را به‌صورت Secret اضافه کن:
- نام پیشنهادی: `GROQ_API_KEY`
- مقدار: کلید خصوصی Groq خودت

برای انتخاب مدل، می‌توانی متغیر `GROQ_MODEL` را هم اضافه کنی. مقدار پیش‌فرض فعلی `llama-3.3-70b-versatile` است. کلید API فقط در سمت سرور استفاده می‌شود و نباید داخل HTML یا JavaScript مرورگر قرار بگیرد.

سپس پروژه را دوباره Deploy کن. صفحه چت: `/falcon.html` و مسیر API: `/api/chat`.

اگر قبلاً Secret را با نام `grogapi` ساخته‌ای، تابع سرور آن نام را هم می‌پذیرد.

سازنده: سبحان کفایتی
