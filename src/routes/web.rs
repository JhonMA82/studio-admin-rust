use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

async fn dashboard_default() -> Page { inertia::render("Reference/dashboard/default", props! {}) }
async fn auth_login() -> Page { inertia::render("Reference/auth/v1/login", props! {}) }
async fn theme_studio() -> Page { inertia::render("Reference/dashboard/theme-studio", props! {}) }

pub fn routes(route: &mut Router) {
    route.get("/", async || Redirect::to("/dashboard/default"));
    route.get("/dashboard/default", dashboard_default);
    route.get("/auth/v1/login", auth_login);
    route.get("/dashboard/theme-studio", theme_studio);

    crate::http::handlers::customers::routes(route);
    route.fallback(async || laravel::abort(404));
}
