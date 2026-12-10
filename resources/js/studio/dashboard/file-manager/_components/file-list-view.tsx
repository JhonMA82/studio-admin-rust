import { useState, type ReactNode } from 'react';

import { cn } from 'cn';
import { Star } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/studio/components/ui/avatar';
import { Badge } from '@/studio/components/ui/badge';
import { Button } from '@/studio/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/studio/components/ui/table';

import { type FileKind, type FileManagerFile, fileIcons } from './data';
import { FileActions } from './file-actions';

interface FileListViewProps {
    files: FileManagerFile[];
}

export function FileListView({ files }: FileListViewProps) {
    const [listFiles, setListFiles] = useState(files);

    function toggleStar(fileId: string) {
        setListFiles((current) =>
            current.map((file) => (file.id === fileId ? { ...file, starred: !file.starred } : file)),
        );
    }

    return (
        <FileListTable showOwner>
            {listFiles.map((file) => {
                return (
                    <TableRow key={file.id}>
                        <TableCell className="pl-0">
                            <FileName kind={file.kind}>
                                <Button variant="link" size="sm" className="h-auto max-w-72 justify-start px-0">
                                    <span className="truncate">{file.name}</span>
                                </Button>
                                {file.shared && (
                                    <Badge variant="outline" className="hidden xl:inline-flex">
                                        Shared
                                    </Badge>
                                )}
                            </FileName>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                            <div className="flex items-center gap-2">
                                <Avatar size="sm">
                                    <AvatarFallback>{file.ownerInitials}</AvatarFallback>
                                </Avatar>
                                <span>{file.owner}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground hidden lg:table-cell">{file.modifiedAt}</TableCell>
                        <TableCell className="text-muted-foreground hidden sm:table-cell">{file.size}</TableCell>
                        <TableCell>
                            <div className="flex items-center justify-end">
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={file.starred ? `Unstar ${file.name}` : `Star ${file.name}`}
                                    onClick={() => toggleStar(file.id)}
                                >
                                    <Star className={cn(file.starred && 'fill-current')} />
                                </Button>
                                <FileActions file={file} onToggleStar={() => toggleStar(file.id)} />
                            </div>
                        </TableCell>
                    </TableRow>
                );
            })}
        </FileListTable>
    );
}

export function FileListTable({ children, showOwner = false }: { children: ReactNode; showOwner?: boolean }) {
    return (
        <Table data-studio-pattern="file-list">
            <TableHeader>
                <TableRow>
                    <TableHead className="pl-0">Name</TableHead>
                    {showOwner && <TableHead className="hidden md:table-cell">Owner</TableHead>}
                    <TableHead className="hidden lg:table-cell">Modified</TableHead>
                    <TableHead className="hidden sm:table-cell">Size</TableHead>
                    <TableHead className="w-20">
                        <span className="sr-only">Actions</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>{children}</TableBody>
        </Table>
    );
}

export function FileName({ kind, children }: { kind: FileKind; children: ReactNode }) {
    const Icon = fileIcons[kind];
    return (
        <div className="flex min-w-0 items-center gap-3">
            <Icon className="text-muted-foreground size-5 shrink-0" />
            {children}
        </div>
    );
}
