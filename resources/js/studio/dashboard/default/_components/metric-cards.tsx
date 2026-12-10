import { DollarSign, TrendingDown, TrendingUp, UserPlus, Users, Waves } from 'lucide-react';

import { Badge } from '@/studio/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/studio/components/ui/card';

export function MetricCards({ metrics }: { metrics?: number[] } = {}) {
    return (
        <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs xl:grid-cols-4">
            <Card>
                <CardHeader>
                    <CardTitle>
                        <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
                            <DollarSign className="size-4" />
                        </div>
                    </CardTitle>
                    <CardDescription>{metrics ? 'Total accounts' : 'Total Revenue'}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
                            {metrics ? metrics[0]?.toLocaleString() : '$1,250.00'}
                        </div>
                        {!metrics && (
                            <Badge>
                                <TrendingUp className="size-3" />
                                +12.5%
                            </Badge>
                        )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                        {metrics ? 'All registered accounts' : 'Visitors for the last 6 months'}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>
                        <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
                            <UserPlus className="size-4" />
                        </div>
                    </CardTitle>
                    <CardDescription>{metrics ? 'New accounts' : 'New Customers'}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
                            {metrics ? metrics[1]?.toLocaleString() : '1,234'}
                        </div>
                        {!metrics && (
                            <Badge variant="destructive">
                                <TrendingDown className="size-3" />
                                -20%
                            </Badge>
                        )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                        {metrics ? 'Created in the past 30 days' : 'Acquisition needs attention'}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>
                        <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
                            <Users className="size-4" />
                        </div>
                    </CardTitle>
                    <CardDescription>{metrics ? 'Active accounts' : 'Active Accounts'}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
                            {metrics ? metrics[2]?.toLocaleString() : '45,678'}
                        </div>
                        {!metrics && (
                            <Badge>
                                <TrendingUp className="size-3" />
                                +12.5%
                            </Badge>
                        )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                        {metrics ? 'Accounts with access enabled' : 'Engagement exceeds targets'}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>
                        <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
                            <Waves className="size-4" />
                        </div>
                    </CardTitle>
                    <CardDescription>{metrics ? 'Verified email addresses' : 'Growth Rate'}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
                            {metrics ? metrics[3]?.toLocaleString() : '4.5%'}
                        </div>
                        {!metrics && (
                            <Badge>
                                <TrendingUp className="size-3" />
                                +4.5%
                            </Badge>
                        )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                        {metrics ? 'Accounts that verified their email' : 'Meets growth projections'}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
