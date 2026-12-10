use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

async fn dashboard_default() -> Page { inertia::render("Reference/dashboard/default", props! {}) }
async fn dashboard_crm() -> Page { inertia::render("Reference/dashboard/crm", props! {}) }
async fn dashboard_finance() -> Page { inertia::render("Reference/dashboard/finance", props! {}) }
async fn dashboard_users() -> Page { inertia::render("Reference/dashboard/users", props! {}) }
async fn dashboard_profile() -> Page { inertia::render("Reference/dashboard/profile", props! {}) }
async fn auth_login() -> Page { inertia::render("Reference/auth/v1/login", props! {}) }
async fn theme_studio() -> Page { inertia::render("Reference/dashboard/theme-studio", props! {}) }
async fn gallery() -> Page { inertia::render("Reference/dashboard/gallery", props! {}) }

pub fn routes(route: &mut Router) {
    route.get("/", async || Redirect::to("/dashboard/default"));
    route.get("/dashboard/default", dashboard_default);
    route.get("/dashboard/crm", dashboard_crm);
    route.get("/dashboard/finance", dashboard_finance);
    route.get("/dashboard/users", dashboard_users);
    route.get("/dashboard/profile", dashboard_profile);
    route.get("/auth/v1/login", auth_login);
    route.get("/dashboard/theme-studio", theme_studio);
    route.get("/dashboard/gallery", gallery);

    crate::http::handlers::customers::routes(route);
    route.fallback(async || laravel::abort(404));
}
