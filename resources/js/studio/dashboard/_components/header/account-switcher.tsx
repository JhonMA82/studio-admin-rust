import { Link } from '@inertiajs/react';
import { useState } from 'react';

import { cn } from 'cn';
import { BadgeCheck, Bell, Check, CreditCard, LogOut } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/studio/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/studio/components/ui/dropdown-menu';
import { getInitials } from '@/studio/lib/utils';

export function AccountSwitcher({
    users,
    current,
}: {
    readonly current?: { name: string; email: string };
    readonly users?: ReadonlyArray<{
        readonly id: string;
        readonly name: string;
        readonly email: string;
        readonly avatar: string;
        readonly role: string;
    }>;
}) {
    const [selected, setActiveUser] = useState(users?.[0]);
    const activeUser = current ? { ...current, avatar: '', id: current.email } : selected;

    if (!activeUser) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button type="button" className="rounded-lg" aria-label={`${getInitials(activeUser.name)} — Account menu for ${activeUser.name}`}>
                    <Avatar className="size-8 rounded-lg">
                        <AvatarImage src={activeUser.avatar || undefined} alt={activeUser.name} />
                        <AvatarFallback>{getInitials(activeUser.name)}</AvatarFallback>
                    </Avatar>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-56 space-y-1 rounded-lg" side="bottom" align="end" sideOffset={4}>
                {users?.map((user) => (
                    <DropdownMenuItem
                        key={user.email}
                        className={cn('p-0', user.id === activeUser.id && 'bg-accent/50')}
                        aria-current={user.id === activeUser.id ? 'true' : undefined}
                        onClick={() => setActiveUser(user)}
                    >
                        <div className="flex w-full items-center gap-2 px-1 py-1.5">
                            <Avatar className="size-9 rounded-lg">
                                <AvatarImage src={user.avatar || undefined} alt={user.name} />
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-semibold">{user.name}</span>
                                <span className="truncate text-xs capitalize">{user.role}</span>
                            </div>
                            <span
                                className={cn(
                                    'text-primary mr-1 flex size-5 items-center justify-center rounded-full opacity-0',
                                    user.id === activeUser.id && 'opacity-100',
                                )}
                            >
                                <Check aria-hidden="true" />
                            </span>
                        </div>
                    </DropdownMenuItem>
                ))}
                {current ? (
                    <>
                        <div className="px-2 py-1.5 text-sm">
                            <div className="truncate font-medium">{current.name}</div>
                            <div className="text-muted-foreground truncate text-xs">{current.email}</div>
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem asChild>
                                <Link href="/dashboard/profile">
                                    <BadgeCheck />
                                    Account
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/dashboard/notifications">
                                    <Bell />
                                    Notifications
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href="/logout" method="post" as="button">
                                <LogOut />
                                Log out
                            </Link>
                        </DropdownMenuItem>
                    </>
                ) : (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem>
                                <BadgeCheck />
                                Account
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <CreditCard />
                                Billing
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Bell />
                                Notifications
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                            <LogOut />
                            Log out
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
