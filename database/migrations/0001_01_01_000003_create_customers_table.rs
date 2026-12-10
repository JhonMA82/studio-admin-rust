
use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("customers", |table| {
            table.id();
            table.string("name");
            table.string("email").unique();
            table.string("company");
            table.string("status");
            table.timestamps();
        })
        .await
}
