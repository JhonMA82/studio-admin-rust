import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { format, parseISO } from 'date-fns';
import { Area, CartesianGrid, ComposedChart, Line, XAxis } from 'recharts';

import { Button } from '@/studio/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/studio/components/ui/card';
import {
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/studio/components/ui/chart';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/studio/components/ui/select';

const chartConfig = {
    newCustomers: {
        label: 'New Customers',
        color: 'var(--chart-1)',
    },
    activeAccounts: {
        label: 'Active Accounts',
        color: 'var(--chart-2)',
    },
    returningUsers: {
        label: 'Returning Users',
        color: 'var(--chart-3)',
    },
} satisfies ChartConfig;

export type ActivityPoint = { date: string; newCustomers: number; activeAccounts: number; returningUsers: number };
export function PerformanceOverview({
    timeline,
    canAudit,
    reference,
}: {
    timeline: ActivityPoint[];
    canAudit?: boolean;
    reference?: boolean;
}) {
    const [period, setPeriod] = useState('6');
    const [series, setSeries] = useState('all');
    const periodLabel = reference ? '3 months' : period + ' months';
    const data = reference ? timeline : timeline.slice(-Number(period));
    const showAccounts = reference || series !== 'audit';
    const showAudit = reference || (canAudit && series !== 'accounts');
    const config = !reference
        ? {
              newCustomers: { ...chartConfig.newCustomers, label: 'New accounts' },
              activeAccounts: { ...chartConfig.activeAccounts, label: 'Verified addresses' },
              returningUsers: { ...chartConfig.returningUsers, label: 'Administrative changes' },
          }
        : chartConfig;
    return (
        <Card className="@container/card" data-studio-pattern="performance-overview">
            <CardHeader>
                <CardTitle className="leading-none">{!reference ? 'Account activity' : 'Customer Activity'}</CardTitle>
                <CardDescription>
                    <span className="hidden @[540px]/card:block">
                        {!reference
                            ? `Account activity over the last ${periodLabel}`
                            : 'Customer activity for the last 3 months'}
                    </span>
                    <span className="@[540px]/card:hidden">Last {periodLabel}</span>
                </CardDescription>
                {reference ? (
                    <CardAction className="flex items-center gap-2">
                        <Select defaultValue="quarter">
                            <SelectTrigger size="sm" aria-label="Performance period" className="w-28">
                                <SelectValue placeholder="3 months" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Period</SelectLabel>
                                    <SelectItem value="quarter">3 months</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <Select defaultValue="all">
                            <SelectTrigger size="sm" aria-label="Customer segment" className="w-32">
                                <SelectValue placeholder="All segments" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Segments</SelectLabel>
                                    <SelectItem value="all">All segments</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="organic">Organic</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <Button variant="outline" size="sm">
                            View report
                        </Button>
                    </CardAction>
                ) : (
                    <CardAction className="flex flex-wrap items-center justify-end gap-2">
                        <Select value={period} onValueChange={setPeriod}>
                            <SelectTrigger size="sm" aria-label="Activity period" className="w-28">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="6">6 months</SelectItem>
                                <SelectItem value="3">3 months</SelectItem>
                            </SelectContent>
                        </Select>
                        {canAudit && (
                            <>
                                <Select value={series} onValueChange={setSeries}>
                                    <SelectTrigger size="sm" aria-label="Activity series">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All activity</SelectItem>
                                        <SelectItem value="accounts">Accounts</SelectItem>
                                        <SelectItem value="audit">Administration</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href="/dashboard/audit">View report</Link>
                                </Button>
                            </>
                        )}
                    </CardAction>
                )}
            </CardHeader>

            <CardContent>
                <ChartContainer config={config} className="aspect-auto h-80 w-full">
                    <ComposedChart data={data} margin={{ top: 0 }}>
                        <defs>
                            <linearGradient id="fillNewCustomers" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-newCustomers)" stopOpacity={0.36} />
                                <stop offset="95%" stopColor="var(--color-newCustomers)" stopOpacity={0.04} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} strokeOpacity={0.5} />

                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            minTickGap={48}
                            tickFormatter={(value) =>
                                parseISO(value).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                })
                            }
                        />

                        <ChartTooltip
                            cursor={false}
                            content={
                                <ChartTooltipContent
                                    className="w-50"
                                    indicator="line"
                                    labelFormatter={(value) => format(parseISO(value), 'd MMMM yyyy')}
                                />
                            }
                        />
                        <ChartLegend
                            verticalAlign="top"
                            content={<ChartLegendContent className="mb-5 justify-end" />}
                        />

                        {showAccounts && (
                            <>
                                <Area
                                    isAnimationActive={reference === true}
                                    dataKey="newCustomers"
                                    type={reference ? 'natural' : 'linear'}
                                    fill="url(#fillNewCustomers)"
                                    stroke="var(--color-newCustomers)"
                                    strokeWidth={1.25}
                                    dot={false}
                                    fillOpacity={1}
                                />
                                <Line
                                    isAnimationActive={reference === true}
                                    dataKey="activeAccounts"
                                    type={reference ? 'natural' : 'linear'}
                                    stroke="var(--color-activeAccounts)"
                                    strokeWidth={1.4}
                                    dot={false}
                                />
                            </>
                        )}
                        {showAudit && (
                            <Line
                                isAnimationActive={reference === true}
                                dataKey="returningUsers"
                                type={reference ? 'natural' : 'linear'}
                                stroke="var(--color-returningUsers)"
                                strokeWidth={1.2}
                                dot={false}
                            />
                        )}
                    </ComposedChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
