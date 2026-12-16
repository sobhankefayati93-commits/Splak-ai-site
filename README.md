# Splak AI

وب‌سایت خانواده محصولات هوش مصنوعی اسپلک؛ شامل Falcon، Syntra، Pixora و GMI. این پروژه با HTML، CSS و JavaScript ساخته شده و روی Cloudflare Pages اجرا می‌شود.

## محصولات
- **Splak Falcon** — دستیار هوش مصنوعی عمومی؛ رابط در `falcon.html`.
- **Splak Syntra** — دستیار برنامه‌نویسی برای نوشتن و اصلاح کد، ساخت پروژه و آماده‌سازی فایل‌های قابل پیش‌نمایش و دانلود؛ رابط در `syntra.html`.
- **Splak Pixora** — محصول ساخت تصویر.
- **Splak GMI** — محصول ساخت ویدئو.

## مسیرهای سرور
- `functions/api/chat.js` — API گفت‌وگوی Falcon.
- `functions/api/syntra.js` — API برنامه‌نویسی و تولید فایل Syntra.
- رابط Syntra از مسیر `/api/syntra` درخواست می‌فرستد.

## اتصال امن هوش مصنوعی
در Cloudflare Pages از مسیر **Settings → Variables and Secrets**، کلید Groq را به‌صورت Secret با نام `GROQ_API_KEY` ثبت کن. اگر کلید قبلاً با نام `grogapi` ثبت شده باشد، توابع سرور آن نام را هم می‌پذیرند.

کلید API فقط در سمت سرور استفاده می‌شود و نباید در فایل‌های HTML یا JavaScript مرورگر قرار بگیرد. Falcon و Syntra از اتصال امن سمت سرور استفاده می‌کنند.

## انتشار
پس از Push شدن تغییرات به شاخه اصلی GitHub، Cloudflare Pages باید نسخه جدید را Deploy کند. صفحه‌های محصول:
- `/falcon.html`
- `/syntra.html`

سازنده: سبحان کفایتی
