# MechaLab — публичный запуск

## 1. Supabase
1. Создай Supabase project.
2. Открой SQL Editor.
3. Выполни целиком `supabase/schema.sql`.
4. В Project Settings → API возьми Project URL и Publishable key.
5. В Auth настрой Site URL на будущий домен Vercel.
6. Для теста можно временно отключить обязательное email confirmation или оставить его включённым.

## 2. Environment
Скопируй `.env.example` в `.env`:
```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

## 3. Проверка на ноутбуке
```bash
npm install
npm run dev
```

Протестируй:
- регистрация;
- Founder;
- создание проекта;
- облачное сохранение;
- реферальная ссылка;
- новый аккаунт по `?ref=CODE`;
- первый проект приглашённого;
- рост pending MC у пригласившего.

## 4. Vercel
1. Загрузи проект в GitHub.
2. Import Project в Vercel.
3. Добавь Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy.
5. Полученный домен укажи как Site URL / Redirect URL в Supabase Auth.

## 5. После 12 декабря 2026
Когда будешь готов открыть накопленные MC:
```sql
select public.release_pending_mechacoins();
```

## Важно
MechaCoins — внутренняя игровая валюта платформы, не деньги и не криптовалюта.
