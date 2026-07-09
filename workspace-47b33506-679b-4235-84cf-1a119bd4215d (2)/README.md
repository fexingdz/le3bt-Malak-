# 🩰 رحلة الباليرينا — لعبة الشفاء من الفايبروميالجيا

لعبة تفاعلية بالعامية المصرية لصديقة تحلم ترقص، عشان تساعدها تتعامل مع الفايبروميالجيا خطوة خطوة.

## 🚀 الطريقة الأسهل: ارفع على Vercel (موصى بيه)

1. ارفع الكود على GitHub (شوف تحت)
2. روح على [vercel.com](https://vercel.com) وسجّل بحساب GitHub
3. "Add New Project" → اختار الريبو → "Deploy"
4. خلاص! اللعبة هتكون على `اسم-الريبو.vercel.app`

> ⚠️ لو هتستخدم Vercel، غيّر `output: "export"` في `next.config.ts` لـ `output: "standalone"` أو امسحها.

## 🌐 الطريقة التانية: GitHub Pages (مجاني)

### 1. ارفع الكود على GitHub

```bash
git init
git add .
git commit -m "🩰 رحلة الباليرينا"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO-NAME.git
git push -u origin main
```

### 2. ظبّط اسم الريبو

في `next.config.ts`، غيّر `REPO-NAME` لاسم الريبو الحقيقي بتاعك:

```ts
const repoName = "ballerina-game"; // ← اسم الريبو بتاعك
```

### 3. فعّل GitHub Pages

1. روح على الريبو على GitHub
2. **Settings** → **Pages**
3. تحت **Build and deployment** → Source: **GitHub Actions**
4. ملف `.github/workflows/deploy.yml` موجود، هيشتغل لوحده مع كل push

### 4. اللينك هيبقى

```
https://USERNAME.github.io/REPO-NAME/
```

## 🛠️ شغّل اللعبة محلياً

```bash
bun install
bun run dev
```

افتح `http://localhost:3000`

## 📦 بناء نسخة static يدوياً

```bash
bun run build:static
# الملفات هتطلع في فولدر out/
```

---

صُنع بـ ♥ لملك 🩰
