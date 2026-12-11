use laravel::testing::prelude::*;

#[laravel::test]
async fn root_opens_studio_dashboard(app: Application) {
    app.get("/").await.assert_redirect_to("/dashboard/default");
    app.get("/dashboard/default").await.assert_ok();
}
