import type { ReactNode } from 'react';
import { cn } from 'cn';
import { Avatar, AvatarFallback } from '@/studio/components/ui/avatar';
import { Badge } from '@/studio/components/ui/badge';
import { getInitials } from '@/studio/lib/utils';
import type { UserStatus } from './data';

export const statusMeta: Record<UserStatus, { badgeClass: string; dotClass: string }> = {
    Active: {
        badgeClass: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        dotClass: 'bg-emerald-500',
    },
    'Pending invite': {
        badgeClass: 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400',
        dotClass: 'bg-amber-500',
    },
    Deactivated: {
        badgeClass: 'border-border bg-muted/50 text-muted-foreground',
        dotClass: 'bg-muted-foreground',
    },
    Locked: {
        badgeClass: 'border-destructive/20 bg-destructive/10 text-destructive',
        dotClass: 'bg-destructive',
    },
    Suspended: {
        badgeClass: 'border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400',
        dotClass: 'bg-orange-500',
    },
};

export function StatusBadge({ status }: { status: UserStatus }) {
    const meta = statusMeta[status];

    return (
        <Badge className={cn('gap-1.5 border px-2 py-1 font-medium', meta.badgeClass)} variant="outline">
            <span className={cn('size-1.5 rounded-full', meta.dotClass)} />
            {status}
        </Badge>
    );
}

function getAvatarTone(name: string) {
    const tones = [
        '[&_[data-slot=avatar-fallback]]:bg-amber-100 [&_[data-slot=avatar-fallback]]:text-amber-700 after:border-amber-200 dark:[&_[data-slot=avatar-fallback]]:bg-amber-500/15 dark:[&_[data-slot=avatar-fallback]]:text-amber-300 dark:after:border-amber-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-orange-100 [&_[data-slot=avatar-fallback]]:text-orange-700 after:border-orange-200 dark:[&_[data-slot=avatar-fallback]]:bg-orange-500/15 dark:[&_[data-slot=avatar-fallback]]:text-orange-300 dark:after:border-orange-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-rose-100 [&_[data-slot=avatar-fallback]]:text-rose-700 after:border-rose-200 dark:[&_[data-slot=avatar-fallback]]:bg-rose-500/15 dark:[&_[data-slot=avatar-fallback]]:text-rose-300 dark:after:border-rose-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-pink-100 [&_[data-slot=avatar-fallback]]:text-pink-700 after:border-pink-200 dark:[&_[data-slot=avatar-fallback]]:bg-pink-500/15 dark:[&_[data-slot=avatar-fallback]]:text-pink-300 dark:after:border-pink-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-fuchsia-100 [&_[data-slot=avatar-fallback]]:text-fuchsia-700 after:border-fuchsia-200 dark:[&_[data-slot=avatar-fallback]]:bg-fuchsia-500/15 dark:[&_[data-slot=avatar-fallback]]:text-fuchsia-300 dark:after:border-fuchsia-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-purple-100 [&_[data-slot=avatar-fallback]]:text-purple-700 after:border-purple-200 dark:[&_[data-slot=avatar-fallback]]:bg-purple-500/15 dark:[&_[data-slot=avatar-fallback]]:text-purple-300 dark:after:border-purple-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-violet-100 [&_[data-slot=avatar-fallback]]:text-violet-700 after:border-violet-200 dark:[&_[data-slot=avatar-fallback]]:bg-violet-500/15 dark:[&_[data-slot=avatar-fallback]]:text-violet-300 dark:after:border-violet-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-indigo-100 [&_[data-slot=avatar-fallback]]:text-indigo-700 after:border-indigo-200 dark:[&_[data-slot=avatar-fallback]]:bg-indigo-500/15 dark:[&_[data-slot=avatar-fallback]]:text-indigo-300 dark:after:border-indigo-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-sky-100 [&_[data-slot=avatar-fallback]]:text-sky-700 after:border-sky-200 dark:[&_[data-slot=avatar-fallback]]:bg-sky-500/15 dark:[&_[data-slot=avatar-fallback]]:text-sky-300 dark:after:border-sky-500/20',
        '[&_[data-slot=avatar-fallback]]:bg-emerald-100 [&_[data-slot=avatar-fallback]]:text-emerald-700 after:border-emerald-200 dark:[&_[data-slot=avatar-fallback]]:bg-emerald-500/15 dark:[&_[data-slot=avatar-fallback]]:text-emerald-300 dark:after:border-emerald-500/20',
    ];

    return tones[name.length % tones.length];
}

export function UserIdentity({ name, email, indicator }: { name: string; email: string; indicator?: ReactNode }) {
    return (
        <div className="flex items-center gap-3">
            <Avatar size="lg" className={cn('font-medium', getAvatarTone(name))}>
                <AvatarFallback>{getInitials(name)}</AvatarFallback>
                {indicator}
            </Avatar>
            <div className="min-w-0">
                <div className="text-foreground truncate text-sm font-medium">{name}</div>
                <div className="text-muted-foreground truncate text-xs">{email}</div>
            </div>
        </div>
    );
}
