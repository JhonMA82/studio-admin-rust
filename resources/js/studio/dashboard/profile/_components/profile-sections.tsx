import type { ReactNode } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/studio/components/ui/tabs';

type ProfileSection = { id: string; label: string; content: ReactNode };

export function ProfileSections({ sections }: { sections: [ProfileSection, ...ProfileSection[]] }) {
    return (
        <Tabs className="min-h-0 flex-1 gap-0" defaultValue={sections[0].id} data-studio-pattern="profile-sections">
            <div className="touch-pan-x scrollbar-none overflow-x-auto overscroll-x-contain border-y">
                <TabsList
                    className="w-max min-w-full justify-start gap-4 px-4 *:data-[slot=tabs-trigger]:flex-none"
                    variant="line"
                >
                    {sections.map(({ id, label }) => (
                        <TabsTrigger key={id} value={id}>
                            {label}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </div>
            <div className="px-4 md:px-6">
                {sections.map(({ id, content }, index) => (
                    <TabsContent key={id} value={id} className={index > 0 ? 'py-4' : undefined}>
                        {content}
                    </TabsContent>
                ))}
            </div>
        </Tabs>
    );
}
