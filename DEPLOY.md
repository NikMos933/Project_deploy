# D&D Platform Deployment Guide

## Быстрый старт

### 1. Убедитесь, что установлен Docker
```bash
docker --version
docker-compose --version
```

### 2. Клонируйте проект
```bash
git clone <repo-url>
cd dnd_app
```

### 3. Запустите одной командой
```bash
docker-compose up -d
```

### 4. Откройте в браузере
```
http://localhost
```

## Остановка
```bash
docker-compose down
```

## Пересборка (после изменений)
```bash
docker-compose up -d --build
```

## Просмотр логов
```bash
docker-compose logs -f
```

## Просмотр статуса контейнеров
```bash
docker-compose ps
```

## Структура сервисов

| Сервис | Порт | Описание |
|--------|------|----------|
| client | 80 | React приложение (nginx) |
| server | 5000 | Node.js API сервер |
| db | 5432 | PostgreSQL база данных |

## Важно!

- База данных сохраняется в volumes между перезапусками
- Данные хранятся в `./postgres_data` директории

## Кастомная настройка

Для изменения паролей БД отредактируйте `docker-compose.yml`:
```yaml
environment:
  POSTGRES_PASSWORD: ваш_пароль
```

Не забудьте同步нхронизировать с настройками сервера.