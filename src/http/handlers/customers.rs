
use laravel::db::{self, AssertSqlSafe};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::InvalidInput;
use serde_json::{Map, Value, json};

const STATUSES: [&str; 3] = ["active", "trial", "churned"];

fn body(request: &Request) -> laravel::Result<Map<String, Value>> {
    let bytes = request.content().or_abort(400)?;
    if bytes.len() > 256_000 {
        return Err(laravel::abort(413));
    }
    serde_json::from_slice(bytes).map_err(|_| laravel::abort(400))
}

fn text_field(input: &Map<String, Value>, name: &str) -> String {
    input
        .get(name)
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .trim()
        .to_string()
}

async fn load_customers() -> laravel::Result<Vec<Value>> {
    let connection = db::default_connection()?;
    let sql = "SELECT id, name, email, company, status, CAST(created_at AS TEXT) AS created_at FROM customers ORDER BY name".to_string();
    let mut rows = Vec::new();
    for row in connection.query(AssertSqlSafe(sql)).select().await? {
        rows.push(json!({
            "id": row.try_get::<i64>("id")?,
            "name": row.try_get::<String>("name")?,
            "email": row.try_get::<String>("email")?,
            "company": row.try_get::<String>("company")?,
            "status": row.try_get::<String>("status")?,
            "created_at": row.try_get::<String>("created_at")?,
        }));
    }
    Ok(rows)
}

pub async fn index() -> Page {
    let customers = load_customers().await.unwrap_or_default();
    inertia::render("Reference/dashboard/customers", props! { customers => customers })
}

async fn save(request: &Request, id: Option<i64>) -> laravel::Result<Redirect> {
    let input = body(request)?;
    let name = text_field(&input, "name");
    let email = text_field(&input, "email");
    let company = text_field(&input, "company");
    let status = text_field(&input, "status");
    let mut errors = InvalidInput::new();
    if name.is_empty() {
        errors.add("name", "The name field is required.");
    } else if name.chars().count() > 100 {
        errors.add("name", "The name may not be greater than 100 characters.");
    }
    if email.is_empty() {
        errors.add("email", "The email field is required.");
    } else if !email.contains('@') || !email.rsplit('@').next().map(|d| d.contains('.')).unwrap_or(false) {
        errors.add("email", "The email must be a valid email address.");
    }
    if company.is_empty() {
        errors.add("company", "The company field is required.");
    }
    if !STATUSES.contains(&status.as_str()) {
        errors.add("status", "The selected status is invalid.");
    }
    if !errors.is_empty() {
        return Err(errors.into());
    }
    let connection = db::default_connection()?;
    let existing = match id {
        Some(id) => connection
            .query(AssertSqlSafe("SELECT id FROM customers WHERE email = $1 AND id <> $2".to_string()))
            .bind(email.clone())
            .bind(id)
            .select_one()
            .await?,
        None => connection
            .query(AssertSqlSafe("SELECT id FROM customers WHERE email = $1".to_string()))
            .bind(email.clone())
            .select_one()
            .await?,
    };
    if existing.is_some() {
        let mut errors = InvalidInput::new();
        errors.add("email", "A customer already uses this email.");
        return Err(errors.into());
    }
    let now = laravel::now();
    if let Some(id) = id {
        let sql = "UPDATE customers SET name = $1, email = $2, company = $3, status = $4, updated_at = $5 WHERE id = $6 RETURNING id".to_string();
        let row = connection
            .query(AssertSqlSafe(sql))
            .bind(name)
            .bind(email)
            .bind(company)
            .bind(status)
            .bind(now)
            .bind(id)
            .select_one()
            .await?;
        if row.is_none() {
            return Err(laravel::abort(404));
        }
    } else {
        let sql = "INSERT INTO customers (name, email, company, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id".to_string();
        connection
            .query(AssertSqlSafe(sql))
            .bind(name)
            .bind(email)
            .bind(company)
            .bind(status)
            .bind(now.clone())
            .bind(now)
            .select_one()
            .await?;
    }
    Ok(Redirect::to("/dashboard/customers"))
}

async fn destroy(id: i64) -> laravel::Result<Redirect> {
    let connection = db::default_connection()?;
    let affected = connection
        .query(AssertSqlSafe("DELETE FROM customers WHERE id = $1".to_string()))
        .bind(id)
        .delete()
        .await?;
    if affected != 1 {
        return Err(laravel::abort(404));
    }
    Ok(Redirect::to("/dashboard/customers"))
}

pub fn routes(route: &mut Router) {
    route.get("/dashboard/customers", move |_request: Request| async move { index().await });
    route.post("/dashboard/customers", move |request: Request| async move { save(&request, None).await });
    route.patch("/dashboard/customers/{id}", move |request: Request| async move {
        let id: i64 = request.route_as("id")?;
        save(&request, Some(id)).await
    });
    route.delete("/dashboard/customers/{id}", move |request: Request| async move {
        let id: i64 = request.route_as("id")?;
        destroy(id).await
    });
}
