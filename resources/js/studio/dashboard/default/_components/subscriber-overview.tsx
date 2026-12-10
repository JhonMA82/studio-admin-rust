import { ActivityTable, type Activity } from '@/admin/activity';
import { Download } from 'lucide-react';

import { Button } from '@/studio/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/studio/components/ui/card';

import type { RecentCustomerRow } from './recent-customers-table/schema';
import { RecentCustomersTable } from './recent-customers-table/table';

export function SubscriberOverview({
    activity,
    canAudit,
    customers,
}: {
    activity?: Activity[];
    canAudit?: boolean;
    customers?: RecentCustomerRow[];
}) {
    if (!customers) {
        return canAudit ? (
            <ActivityTable activity={activity ?? []} preview />
        ) : (
            <Card>
                <CardHeader>
                    <CardTitle>Recent administrative activity</CardTitle>
                    <CardDescription>Activity is available to users with audit access.</CardDescription>
                </CardHeader>
            </Card>
        );
    }
    return (
        <Card>
            <CardHeader>
                <CardTitle className="leading-none">18,426 Customers</CardTitle>
                <CardDescription>
                    Recent customer records with plan, billing, status, and signup activity.
                </CardDescription>
                <CardAction>
                    <Button variant="outline" size="sm">
                        <Download />
                        Export
                    </Button>
                </CardAction>
            </CardHeader>

            <CardContent className="pt-0">
                <RecentCustomersTable data={customers} />
            </CardContent>
        </Card>
    );
}
