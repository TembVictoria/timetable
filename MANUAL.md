# Как поднять проект

Зависимости:

```bash
npm install
```

Создать базу:

```bash
mysql -h127.0.0.1 -uroot -p -e "CREATE DATABASE IF NOT EXISTS timetable CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Скопировать `.env.example` в `.env` и прописать подключение к MySQL. Пример:

```env
DATABASE_URL="mysql://USER:PASSWORD@127.0.0.1:3306/timetable"
```

Чтобы в интерфейсе не было пусто, нужен `db/migrations/seed-schedule.json`. Его делают из CSV в `db/migrations/`.

```bash
npm run build:seed-data
```

Схема в базу, свои хост порт логин пароль как в `DATABASE_URL`:

```bash
npm run db:migrate
```

Данные:

```bash
npm run db:seed
```

`migration.sql` это таблицы. `seed-schedule.json` только для сида. Повторный `db:seed` всё перетрёт.

Начать заново: вычистить базу или таблицы, снова миграция и seed. Если json старый или пропал, ещё раз `build:seed-data`.

Сайт:

```bash
npm run dev
```

Адрес в консоли, чаще всего localhost:3000.
