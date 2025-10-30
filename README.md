# Event Booking API (NestJS + Prisma + PostgreSQL)

Мини-API для бронирования мест на событие.  
Гарантирует:
- не более одной брони на пользователя для одного события;
- отсутствие овербукинга при гонках (транзакция + `SELECT ... FOR UPDATE`);
- понятные коды ответов (`201`, `404`, `409`, `422`);
- интерактивная документация Swagger на `/docs`.

---

## Стек
- NestJS (TypeScript)
- Prisma (ORM)
- PostgreSQL
- Swagger (OpenAPI)
- Docker (для БД или всего проекта — опционально)

---

## Требования
- Node.js 20+ (или 22)
- Docker Desktop (для БД)
- Git (опционально)

---

## Быстрый старт: API локально, БД в Docker (рекомендуемо)

1) Поднять БД:
```bash
docker compose up -d db
# БД: localhost:5433 (user/pass: postgres/postgres, DB: booking)
