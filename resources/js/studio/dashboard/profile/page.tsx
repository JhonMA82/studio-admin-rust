import { LockKeyhole } from 'lucide-react';

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/studio/components/ui/breadcrumb';
import { Separator } from '@/studio/components/ui/separator';
import { ProfileSections } from './_components/profile-sections';

import { profile } from './_components/profile-data';
import { ProfileDocuments } from './_components/profile-documents';
import { EmploymentDetails } from './_components/profile-employment-details';
import { ProfileHeader } from './_components/profile-header';
import { ProfileOverview } from './_components/profile-overview';
import { PersonalDetails } from './_components/profile-personal-details';
import { ProfileStatusSidebar } from './_components/profile-status-sidebar';
import { TimeOffDetails } from './_components/profile-time-off-details';

export default function Page() {
    return (
        <div className="flex flex-col gap-4 py-4" data-content-padding="false">
            <Breadcrumb className="px-4">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <span>Dashboard</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <span>People</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <span>Employee directory</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <span>{profile.name}</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Profile details</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <ProfileHeader profile={profile} />

            <ProfileSections
                sections={[
                    {
                        id: 'overview',
                        label: 'Overview',
                        content: (
                            <>
                                {' '}
                                <div className="grid lg:grid-cols-[minmax(0,1fr)_auto_18rem]">
                                    <div className="py-4 lg:pr-6">
                                        <ProfileOverview profile={profile} />
                                    </div>
                                    <Separator className="hidden lg:block" orientation="vertical" />
                                    <div className="py-4 lg:pl-6">
                                        <ProfileStatusSidebar profile={profile} />
                                    </div>
                                </div>{' '}
                            </>
                        ),
                    },
                    {
                        id: 'personal',
                        label: 'Personal',
                        content: (
                            <>
                                {' '}
                                <PersonalDetails profile={profile} />{' '}
                            </>
                        ),
                    },
                    {
                        id: 'employment',
                        label: 'Employment',
                        content: (
                            <>
                                {' '}
                                <EmploymentDetails profile={profile} />{' '}
                            </>
                        ),
                    },
                    {
                        id: 'compensation',
                        label: 'Compensation',
                        content: (
                            <>
                                {' '}
                                <div className="flex items-start gap-3">
                                    <LockKeyhole aria-hidden="true" className="text-muted-foreground size-4" />
                                    <div>
                                        <p className="text-sm font-medium">Restricted information</p>
                                        <p className="text-muted-foreground mt-0.5 text-sm">
                                            Visible to people administrators and authorized finance roles.
                                        </p>
                                    </div>
                                </div>{' '}
                            </>
                        ),
                    },
                    {
                        id: 'time-off',
                        label: 'Time off',
                        content: (
                            <>
                                {' '}
                                <TimeOffDetails profile={profile} />{' '}
                            </>
                        ),
                    },
                    {
                        id: 'documents',
                        label: 'Documents',
                        content: (
                            <>
                                {' '}
                                <ProfileDocuments documents={profile.documents} />{' '}
                            </>
                        ),
                    },
                ]}
            />
        </div>
    );
}
