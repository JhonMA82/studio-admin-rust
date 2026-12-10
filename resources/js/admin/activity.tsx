
export type Activity = {
    id: number | string;
    description?: string;
    created_at?: string;
};

export function ActivityTable({ activity, preview }: { activity: Activity[]; preview?: boolean }) {
    if (!activity || activity.length === 0) {
        return <p className="text-muted-foreground text-sm">No recent activity.</p>;
    }
    return (
        <ul className="space-y-2 text-sm">
            {activity.slice(0, preview ? 5 : undefined).map(function (item) {
                return <li key={String(item.id)}>{item.description || String(item.id)}</li>;
            })}
        </ul>
    );
}
