# Task Manager

The Task Manager UI is a React application served by Laravel through Inertia. Laravel owns the page routes, API routes, controllers, resources, models, and database.

## Run locally

```powershell
composer install
npm install
php artisan key:generate
php artisan migrate
npm run dev
```

In another terminal, start Laravel:

```powershell
php artisan serve
```

Open the URL printed by `php artisan serve`. Vite serves the React assets during development; `npm run build` creates production assets in `public/build`.

The application uses MySQL. Configure the database connection in `.env` before running migrations.

## Application structure

- `resources/js` contains the Inertia React entry point and page components.
- `routes/web.php` maps browser pages to `PageController`.
- `routes/api.php` defines the JSON API used by the React pages.
- `app/Http/Controllers`, `app/Http/Resources`, `app/Models`, and `app/Services` contain the application logic.
