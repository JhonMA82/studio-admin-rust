# Studio Admin Laravel Rust + Theme Engine

Scaffold oficial limpio (laravel new --rust) + mismo overlay frontend que Go + glue minimo de host en resources/js/admin/.

## Theme Engine (Etapa 2)

Motor portable @studio/theme-engine 0.1.0 copiado verbatim en la ruta de engine de esta app (ver manifiesto SHA256 en el repo central studio-design-system: docs/stage-02-engine-manifest.json). Identico en los 4 stacks: contratos de preferencias (7 claves upstream), presets, resolver, runtime, persistencia y bootstrap.
Los ficheros de preferencias/stores/theme-boot de esta app son shims finos sobre el engine; las pantallas y componentes no fueron reescritos.

## Ejecutar (desarrollo local)

La base local usa SQLite por .env no versionado (DATABASE_URL=sqlite://database/database.sqlite?mode=rwc, DB_CONNECTION=sqlite, feature database-sqlite; el .env.example oficial usa Postgres). APP_NAME debe ir entrecomillado en .env ("Studio Admin").

npm ci --ignore-scripts.
cargo build (binario en target/debug/studio-admin-rust)
./target/debug/studio-admin-rust migrate
npm run build (frontend, antes del binario en produccion)
./target/debug/studio-admin-rust

Rutas Inertia: / -> /dashboard/default, /dashboard/{default,crm,finance,users,profile}, /auth/v1/login. Sin auth real en Etapa 2 (share user=null, abilities={}).
