# Studio Admin — Laravel Rust + Inertia (Clean Starter)

Aplicación administrativa limpia construida sobre **Studio Design System**: shell, navegación, layouts, runtime de apariencia, Theme Engine con presets, importación de Design Profiles y Theme Studio incluidos. Sin módulos demostrativos: los dashboards, apps canónicas y galería completa viven en **Studio Showcase** (repositorio `studio-design-system`, carpeta `apps/showcase/`).

## Stack

- Laravel Rust + Inertia React 3 + TypeScript (Vite)
- Base UI + Tailwind CSS 4 (primitives en `resources/js/studio/components/ui`)
- Backend con CRUD de clientes persistido (SQLite en desarrollo) y validación en servidor

## Incluye

- App Shell con navegación lateral, header y layouts (Inertia + React)
- Autenticación y páginas de estado
- Panel limpio sin estadísticas inventadas + recurso funcional de clientes con persistencia real (tabla server-side, formularios validados en servidor, detalle)
- Theme Studio (`/dashboard/theme-studio`): presets inmutables, temas personalizados con herencia, importación/exportación JSON/CSS y Design Profiles
- Núcleo visual portable en `resources/js/studio-theme-engine`, `resources/js/studio-theme-editor` y `resources/js/studio-patterns` (copias verbatim del engine central)

## Desarrollo

```bash
npm ci
cargo build
DATABASE_URL=sqlite://database/studio.sqlite?mode=rwc cargo run -- migrate --force
npm run dev
```

## Sistema de diseño

Una sola fuente de verdad: https://github.com/JhonMA82/studio-design-system
(contrato de tokens, Theme Engine, patrones, registry `@studio`, skills de agente y Reference Matrix generada). Las capacidades bajo demanda —calendario, kanban, chat, correo, file manager, gráficas especializadas— se instalan desde el registry o se construyen como dominio; no vienen preinstaladas.

Este repositorio es un GitHub Template: úsalo para crear aplicaciones nuevas y concentra tu trabajo en el dominio.
