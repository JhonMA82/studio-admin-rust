import type { ReactNode } from 'react';
import { BadgeCheck, Ellipsis, Eye, Mail, Pencil, UserRoundX } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/studio/components/ui/avatar';
import { Badge } from '@/studio/components/ui/badge';
import { Button } from '@/studio/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/studio/components/ui/dropdown-menu';

import type { ProfileRecord } from './profile-data';

interface ProfileHeaderProps {
    profile: ProfileRecord;
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
    return (
        <ProfileIdentity
            name={profile.name}
            initials={profile.initials}
            avatar={profile.avatar}
            subtitle={`${profile.workEmail} · ${profile.jobTitle}`}
            completion={92}
            verified
            labels={
                <>
                    {[profile.employmentType, profile.workplace, profile.timeZone].map((label) => (
                        <Badge key={label} className="rounded-sm" variant="outline">
                            {label}
                        </Badge>
                    ))}
                </>
            }
            actions={
                <div className="flex items-center gap-2">
                    <Button size="sm" asChild variant="outline">
                        <a href={`mailto:${profile.workEmail}`}>
                            <Mail data-icon="inline-start" />
                            Email
                        </a>
                    </Button>
                    <Button size="sm">
                        <Pencil data-icon="inline-start" />
                        Edit profile
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button aria-label="More profile actions" size="icon-sm" variant="outline">
                                <Ellipsis />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuGroup>
                                <DropdownMenuItem>
                                    <Eye />
                                    View as employee
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem variant="destructive">
                                    <UserRoundX />
                                    Deactivate profile
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            }
        />
    );
}

export function ProfileIdentity({
    name,
    initials,
    avatar,
    subtitle,
    completion,
    verified,
    labels,
    actions,
}: {
    name: string;
    initials: string;
    avatar?: string;
    subtitle: string;
    completion?: number;
    verified: boolean;
    labels?: ReactNode;
    actions?: ReactNode;
}) {
    return (
        <div
            className="flex flex-col gap-5 px-4 lg:flex-row lg:items-end lg:justify-between"
            data-studio-pattern="profile-header"
        >
            <div className="flex min-w-0 items-center gap-4">
                <div className="grid size-18 shrink-0 place-items-center sm:size-23">
                    {completion !== undefined && <span className="sr-only">Profile {completion}% complete</span>}
                    {(verified || completion !== undefined) && (
                        <svg
                            aria-hidden="true"
                            className="col-start-1 row-start-1 size-full -rotate-90"
                            viewBox="0 0 100 100"
                        >
                            <circle
                                className="fill-none stroke-green-500 dark:stroke-green-600"
                                cx="50"
                                cy="50"
                                pathLength="100"
                                r="46"
                                strokeDasharray={`${completion ?? 100} 100`}
                                strokeLinecap="round"
                                strokeWidth="2.5"
                            />
                        </svg>
                    )}
                    <Avatar className="col-start-1 row-start-1 size-16 after:border-0 sm:size-20">
                        <AvatarImage alt={name} src={avatar} />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                </div>

                <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex flex-col gap-0.5">
                        <h1 className="font-heading truncate text-xl leading-6 font-semibold tracking-tight sm:text-2xl sm:leading-7">
                            {name}
                        </h1>
                        <p className="text-muted-foreground truncate text-sm leading-5">{subtitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {completion !== undefined && (
                            <Badge
                                className="rounded-sm border-amber-600/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                                variant="secondary"
                            >
                                {completion}% Complete
                            </Badge>
                        )}
                        {verified && (
                            <Badge className="rounded-sm bg-green-600 text-white" variant="default">
                                <BadgeCheck data-icon="inline-start" />
                                Verified
                            </Badge>
                        )}
                        {labels}
                    </div>
                </div>
            </div>

            {actions}
        </div>
    );
}
