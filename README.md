# Studio Admin — Laravel Rust + Inertia (Clean Starter)

Aplicación administrativa limpia construida sobre **Studio Design System**: shell, navegación, layouts, runtime de apariencia, Theme Engine con presets, importación de Design Profiles y Theme Studio incluidos. Sin módulos demostrativos: los dashboards, apps canónicas y galería completa viven en **Studio Showcase** (repositorio `studio-design-system`, carpeta `apps/showcase/`).

## Capturas

Capturas reales del starter limpio común (tomadas de Next.js); el shell, los tokens y el Theme Studio son idénticos en los cuatro stacks.

| Panel | Clientes |
| --- | --- |
| <img src="media/dashboard.png" alt="Panel limpio" width="100%" /> | <img src="media/customers.png" alt="Clientes" width="100%" /> |
| **Theme Studio** | **Login** |
| <img src="media/theme-studio.png" alt="Theme Studio" width="100%" /> | <img src="media/login.png" alt="Login" width="100%" /> |

<details>
<summary>Modo oscuro</summary>

![Panel en modo oscuro](media/dashboard-dark.png)

</details>

---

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

## Créditos

El frontend y el sistema visual de este template se construyen sobre **Studio Admin**, el trabajo de **Mohammed Arham Khan** ([@arhamkhnz](https://github.com/arhamkhnz)), publicado bajo licencia MIT. El backend utiliza el framework Laravel Go/Rust correspondiente.

- Plantilla original Next.js: [next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard)
- Núcleo visual Base UI utilizado por este starter: [next-shadcn-admin-dashboard-baseui](https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui)

Copyright (c) Mohammed Arham Khan. La procedencia por commit y la atribución completa están en el repositorio central: [studio-design-system/docs/audit/upstream-provenance.md](https://github.com/JhonMA82/studio-design-system/blob/main/docs/audit/upstream-provenance.md). Este repositorio conserva su aviso de licencia MIT.


