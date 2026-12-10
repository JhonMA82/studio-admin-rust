import { FileManagerLayout } from './_components/file-manager-layout';
import Link, { useStudioQuery } from '@/studio/lib/link';

import { FolderPlus, Grid2X2, List, Upload } from 'lucide-react';

import { Button } from '@/studio/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/studio/components/ui/toggle-group';

import { type FileManagerView, files, folders } from './_components/data';
import { FileGridView } from './_components/file-grid-view';
import { FileListView } from './_components/file-list-view';
import { FileManagerToolbar } from './_components/file-manager-toolbar';
import { FoldersSection } from './_components/folders-section';

export default function Page() {
    const view = useStudioQuery().get('view');
    const activeView: FileManagerView = view === 'list' ? 'list' : 'grid';

    return (
        <FileManagerLayout
            title="My files"
            description="Organize, share, and find workspace files."
            actions={
                <>
                    <Button variant="outline">
                        <FolderPlus data-icon="inline-start" />
                        New folder
                    </Button>
                    <Button>
                        <Upload data-icon="inline-start" />
                        Upload
                    </Button>
                </>
            }
        >
            <FileManagerToolbar />
            <FoldersSection folders={folders} />
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-lg font-medium">All files</h2>
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        size="sm"
                        spacing={0}
                        value={activeView}
                        aria-label="File view"
                    >
                        <ToggleGroupItem value="grid" asChild>
                            <Link href="?view=grid" prefetch={false} replace preserveScroll>
                                <Grid2X2 />
                                Grid View
                            </Link>
                        </ToggleGroupItem>
                        <ToggleGroupItem value="list" asChild>
                            <Link href="?view=list" prefetch={false} replace preserveScroll>
                                <List />
                                List View
                            </Link>
                        </ToggleGroupItem>
                    </ToggleGroup>
                </div>
                {activeView === 'list' ? <FileListView files={files} /> : <FileGridView files={files} />}
            </div>
        </FileManagerLayout>
    );
}
