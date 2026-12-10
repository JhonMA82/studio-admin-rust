import { MetricCards } from './_components/metric-cards';
import { PerformanceOverview } from './_components/performance-overview';
import customers from './_components/data.json';
import { chartData } from './_components/reference-chart-data';
import type { RecentCustomerRow } from './_components/recent-customers-table/schema';
import { SubscriberOverview } from './_components/subscriber-overview';

export default function Page() {
    return (
        <div className="@container/main flex flex-col gap-4 md:gap-6">
            <MetricCards />
            <PerformanceOverview timeline={chartData} reference />
            <SubscriberOverview customers={customers as RecentCustomerRow[]} />
        </div>
    );
}
