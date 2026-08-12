# MechaLab Demo RU Online

Это версия для настоящего публичного теста: Supabase Auth + облачные проекты + Founder.

## 1. Supabase
Создай новый проект Supabase.

Открой SQL Editor и выполни:
`supabase/schema.sql`

В Supabase открой Project Settings / API и возьми:
- Project URL
- Publishable key

Скопируй `.env.example` в `.env`:
```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

## 2. Локальный запуск
```bash
npm install
npm run dev
```

## 3. Founder
Пока в таблице `demo_settings` значение `founder_open = true`, каждый новый аккаунт получает Founder.

Когда демоверсия завершится, выполни в Supabase:
```sql
update public.demo_settings
set founder_open = false
where id = true;
```
Старые Founder останутся Founder. Новые аккаунты получат Member.

## 4. Vercel
Загрузи проект в GitHub и импортируй репозиторий в Vercel.

В Vercel добавь Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

После изменения переменных сделай redeploy.

## Что уже есть
- реальные email/password аккаунты Supabase;
- статус Founder;
- RLS;
- облачное сохранение проектов;
- список проектов;
- Three.js редактор;
- Move / Rotate / Scale;
- экспорт JSON;
- базовая симуляция.

## Что важно перед большим рекламным запуском
Проверь email confirmation и URL редиректа в настройках Supabase Auth.


## MechaAI
В правой панели появилась вкладка `🤖 MechaAI`.

Сейчас она уже работает в демо-режиме:
- проверяет базовый состав текущего проекта;
- предлагает недостающие детали;
- даёт заготовку Arduino-кода;
- объясняет Arduino / ESP32 / HC-SR04;
- видит список компонентов текущей сцены.

Файл `api/mecha-ai.js` — безопасная серверная точка для будущего подключения настоящей AI-модели. Ключ AI-провайдера нельзя хранить в `src/` или в `VITE_*` переменных, потому что Vite отдаёт их браузеру.


## v0.3
Добавлено:
- drag & drop компонентов из библиотеки прямо на 3D-сцену;
- цветные пины компонентов;
- соединение порт → порт проводом;
- базовая проверка типа соединения и напряжения;
- сохранение/загрузка проводов в облачных проектах;
- MechaAI теперь видит количество проводов и опасные соединения;
- MechaAI умеет базово проверять проект и выдавать Arduino-заготовку.


## v0.4
Добавлено:
- компонент `L298N Motor Driver`;
- моторные выходы драйвера и проверка подключения DC-моторов;
- предупреждение при прямом подключении мотора к GPIO;
- предупреждение при соединении двух выходов питания;
- проверка диапазона допустимого напряжения;
- проверка VCC/GND у датчиков и сервоприводов;
- проверка общей земли;
- подсказки с названием пина при наведении;
- удаление провода кликом;
- MechaAI использует новый электрический аудит проекта.


## v0.5
Добавлено:
- отдельный режим `🔌 Wiring`;
- в обычном режиме клик по пину выбирает компонент, а не начинает провод;
- кнопка `Автоподключить`;
- автоматическое подключение поддерживаемых цепей:
  - Battery → L298N;
  - Arduino/ESP32 → L298N control;
  - L298N → первый DC motor;
  - Arduino → HC-SR04;
  - Arduino → Servo;
- защита от повторного создания одинаковых проводов;
- кнопка MechaAI `Исправить ошибки`;
- после автоподключения MechaAI повторно запускает электрический аудит.


## v0.6
Добавлено:
- полноценный L298N с двумя моторными каналами OUT1/OUT2 и OUT3/OUT4;
- автоподключение двух DC-моторов;
- более строгая проверка: оба вывода каждого мотора должны идти через драйвер;
- проверка управляющих линий ENA/ENB/IN1/IN2/IN3/IN4;
- кнопка `🤖 Шаблон робота`;
- MechaAI-кнопка `Собрать робота`;
- автоматическая сборка сцены:
  - Arduino Uno;
  - L298N;
  - 2 × DC Motor;
  - HC-SR04;
  - Battery 12V;
  - Robot Chassis;
- автоматическая генерация стартового Arduino-кода для робота с объездом препятствий;
- после сборки запускается автоподключение и электрический аудит.

Важно: у упрощённой Arduino-модели демо пока только два цифровых пина (D9/D10), поэтому часть управляющих линий L298N специально остаётся неподключённой и отмечается аудитом.


## v0.7
Добавлено:
- Arduino Uno теперь имеет расширенную цифровую распиновку D2–D13;
- PWM-пины помечены `~`: D3, D5, D6, D9, D10, D11;
- отдельный тип порта `digital-pwm`;
- полное автоподключение L298N к Arduino:
  - ENA → D5~
  - IN1 → D4
  - IN2 → D7
  - ENB → D6~
  - IN3 → D8
  - IN4 → D12
- HC-SR04 остаётся на D9/D10;
- MechaAI теперь генерирует конкретную распиновку;
- код робота с объездом препятствий стал полноценнее: управление двумя моторами, остановка и поворот;
- аудит предупреждает, если ENA/ENB подключены не к PWM-пинам.


## v0.8
Добавлено:
- мини-симуляция робота с объездом препятствий;
- виртуальное препятствие на 3D-сцене;
- кнопка `🧱 Препятствие`;
- кнопка `↺ Сброс симуляции`;
- телеметрия:
  - расстояние HC-SR04;
  - текущее состояние робота;
- робот двигается вперёд во время симуляции;
- при расстоянии менее 25 см выполняется поворот;
- HC-SR04 учитывает направление датчика;
- MechaAI может объяснить, почему робот остановился или повернул;
- позиция препятствия сохраняется вместе с проектом;
- симуляция использует delta time, поэтому скорость меньше зависит от FPS.

Это упрощённая учебная физика, а не точная модель двигателя, массы, сцепления и инерции.


## v0.9
Добавлено:
- несколько препятствий на одной сцене;
- кнопка `Очистить препятствия`;
- HC-SR04 ищет ближайшее препятствие в направлении своего обзора;
- регулируемая скорость робота;
- регулируемый порог срабатывания HC-SR04;
- отображение траектории движения;
- возможность выключить/включить траекторию;
- параметры симуляции сохраняются в облачном проекте;
- MechaAI объясняет текущую скорость и порог датчика;
- MechaAI объясняет поворот с учётом текущего порога, а не фиксированных 25 см.


## v1.0
Добавлено:
- режим `🧪 Тест проекта`;
- чек-лист готовности проекта;
- оценка готовности в процентах;
- проверка:
  - контроллера;
  - L298N;
  - двух моторов;
  - HC-SR04;
  - питания;
  - шасси;
  - электрической схемы;
  - наличия препятствия;
- более реалистичное движение:
  - ускорение;
  - торможение;
  - постепенный переход к заданной скорости;
- робот тормозит перед манёвром;
- добавлена защита от прохождения сквозь препятствие;
- при столкновении симуляция останавливается;
- опасная электрическая ошибка блокирует запуск;
- MechaAI умеет объяснять результат теста и состояние столкновения.


## v1.1
MechaAI теперь умеет выполнять команды, а не только отвечать.

Примеры:
- `добавь два мотора`
- `добавь Arduino`
- `добавь HC-SR04`
- `добавь аккумулятор`
- `добавь L298N`
- `добавь 3 препятствия`
- `скорость 0.8`
- `порог 40`
- `автоподключи`
- `проверь проект`
- `собери робота с объездом препятствий`
- `очисти сцену`

Также:
- добавлена история AI-действий;
- кнопка `↶ Отменить AI-действие`;
- AI-действия сохраняют снимок проекта перед изменением;
- можно откатить последнее автоматическое изменение;
- текстовый чат теперь в первую очередь пытается распознать действие над проектом, а уже затем отвечает как помощник.


# Demo RC1
Финальная сборка перед публичной демоверсией.

Добавлено:
- быстрый onboarding;
- локальное автосохранение;
- восстановление черновика;
- импорт/экспорт `.mecha.json`;
- ограничение импорта 2 МБ;
- кнопка помощи;
- release badge;
- итоговый вердикт теста проекта;
- security headers для Vercel;
- `RELEASE_CHECKLIST.md`.

Важно: MechaAI пока не подключён к внешней LLM. В этой демоверсии он работает на локальных инженерных правилах и командах.


## Demo UI v1.0
Полная переработка интерфейса без изменения основного движка:
- новый экран регистрации/входа;
- единая визуальная система редактора;
- навигационная rail-панель;
- обновлённая библиотека компонентов с поиском;
- улучшенная верхняя панель проекта;
- новый Inspector и блок телеметрии;
- обновлённый MechaAI;
- страницы Roadmap, Новости, Founder и Профиль;
- меню аккаунта;
- улучшенные пустые состояния;
- адаптивная компоновка;
- новый визуальный стиль консоли и редактора кода.


## v1.2 FULL — referrals, MechaCoins, leaderboards, community, Academy

### Referral system
- Every profile gets an 8-character referral code.
- Link format: `https://YOUR-DOMAIN/?ref=CODE`
- The referrer is recorded at signup.
- Referral becomes `qualified` after the invited user creates their first project.
- 100 pending MC are added immediately to the inviter.
- Pending MC stay locked until the official release.

### Release pending MC after 12 December 2026
In Supabase SQL Editor run:
```sql
select public.release_pending_mechacoins();
```

### Give your own account developer status
Replace the email with your email:
```sql
update public.profiles p
set is_developer = true,
    is_creator = true,
    badge = 'Founder & Lead Developer'
from auth.users u
where p.id = u.id
  and u.email = 'YOUR_EMAIL@example.com';
```

### New database entities
- `referrals`
- `mecha_transactions`
- `community_projects`
- `project_likes`
- `academy_lessons`
- `academy_progress`
- `referral_leaderboard`
- `mecha_leaderboard`


## RC3/RC4 — implemented features
- Persistent favorites in the component library.
- Favorites-only component filter.
- Keyboard shortcuts: W/E/R, Space, F, Ctrl/Cmd+S, Delete, Escape.
- Presentation mode for recording videos.
- Compatible pin highlighting in Wiring mode.
- Center-of-mass calculation and yellow COM marker.
- Stability test based on chassis footprint.
- Total construction mass diagnostics.
- Mechanical checks in Project Test.
- Ground-plane clamping so components cannot be moved below the floor.
- Smoother acceleration and stronger braking.
- Improved collision distance based on robot/obstacle footprint.


## RC5 Community — implemented
- Publish a saved cloud project into Community.
- Secure server-side publish RPC validates project ownership.
- Public project feed.
- Project detail view.
- Atomic like/unlike RPC.
- Public comments with RLS.
- Founder/member author badges.
- Creator / Founder & Lead Developer badge support.

Run the updated `supabase/schema.sql` before using RC5 features.


## RC7 Public Release — implemented
- In-app Documentation / Quick Start / FAQ.
- Feedback page storing bug reports and ideas in Supabase.
- Profile settings: display name, bio, country, preferred language.
- Developer Console, visible only when `profiles.is_developer = true`.
- Developer dashboard statistics.
- Developer control to open/close Founder registration.
- Manual MechaCoins grant RPC with developer-only authorization.
- Latest feedback panel for the developer.
- SEO metadata, Open Graph metadata and favicon.
- Web manifest and static 404 page.
- Privacy and Terms draft files for later legal review.

### Enable Developer Console for your account
Run in Supabase SQL Editor after replacing the email:
```sql
update public.profiles p
set is_developer=true,
    is_creator=true,
    badge='Founder & Lead Developer'
from auth.users u
where p.id=u.id and u.email='YOUR_EMAIL@example.com';
```
