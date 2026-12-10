import { siGithub } from 'simple-icons';

import { SimpleIcon } from '@/studio/components/simple-icon';
import { Button } from '@/studio/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/studio/components/ui/dropdown-menu';

export function StudioSourceMenu() {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button size="icon" aria-label="Open original Studio Admin design">
                    <SimpleIcon icon={siGithub} className="fill-primary-foreground" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Studio Admin</DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                        <a href="https://studio-admin.arhamkhnz.com" target="_blank" rel="noreferrer">
                            Original design
                        </a>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
