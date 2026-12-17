# موقع خطة أعمال تقنية المعلومات 2027

## الملفات
- `noc-site/src.html` — الكود الأصلي للموقع (هنا تتم كل التعديلات).
- `noc-site/assets/` — الشعارات والخطوط.
- `noc-site/build.cjs` — يدمج الشعارات والخطوط ويُخرج `noc-site/index.html`.
- `public-site/index.html` — النسخة المنشورة على Netlify.

## طريقة العمل
1. قبل البدء: اسحب آخر التحديثات
   ```
   git pull
   ```
2. عدّل `noc-site/src.html` (أو اطلب من Claude Code التعديل).
3. ابنِ الموقع وانسخه للنشر:
   ```
   node noc-site/build.cjs
   copy noc-site\index.html public-site\index.html
   ```
4. احفظ وارفع:
   ```
   git add -A
   git commit -m "وصف التعديل"
   git push
   ```

## تنبيه
- لا تعدّلا نفس الجزء في نفس الوقت؛ اسحبا التحديثات قبل كل جلسة عمل.
- بيانات «وضع التعديل» (حالات المشاريع، موظف الشهر…) محفوظة في نسخة Claude وليست في هذا الكود.
