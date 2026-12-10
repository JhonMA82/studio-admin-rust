
import { useEffect, useMemo, useRef, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/studio/components/ui/badge';
import { Button } from '@/studio/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/studio/components/ui/dialog';
import { Input } from '@/studio/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/studio/components/ui/native-select';
import Link from '@/studio/lib/link';
import {
    Breadcrumbs,
    ConfirmDialog,
    DataTable,
    FormField,
    InlineAlert,
    NotificationCenter,
    PageContainer,
    PageHeader,
    PermissionGate,
    ResourceForm,
    showToast,
    type NotificationItemData,
    type PatternsTableFeatures,
} from '@/studio-patterns/index';

interface Customer {
    id: number;
    name: string;
    email: string;
    company: string;
    status: string;
    created_at: string;
}

interface CustomersPageProps {
    [key: string]: unknown;
    customers: Customer[];
    flash?: { status?: string };
}

type CustomerFormValues = { name: string; email: string; company: string; status: string };

export default function Page() {
    const page = usePage<CustomersPageProps>();
    const customers = page.props.customers || [];
    const flashStatus = page.props.flash && page.props.flash.status ? page.props.flash.status : "";
    const lastFlash = useRef("");
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Customer | null>(null);
    const [detail, setDetail] = useState<Customer | null>(null);
    const [deleting, setDeleting] = useState<Customer | null>(null);
    const [notifications, setNotifications] = useState<NotificationItemData[]>([
        { id: "cn1", title: "Backend conectado", description: "Los cambios persisten en la base de datos (SQLite local).", read: false },
    ]);
    const form = useForm<CustomerFormValues>({ name: '', email: '', company: '', status: 'active' });

    useEffect(function () {
        if (flashStatus && flashStatus !== lastFlash.current) {
            lastFlash.current = flashStatus;
            showToast("success", flashStatus);
        }
    }, [flashStatus]);

    const columns = useMemo<ColumnDef<PatternsTableFeatures, Customer>[]>(function () {
        return [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'email', header: 'Email' },
            { accessorKey: 'company', header: 'Company' },
            {
                accessorKey: 'status',
                header: 'Status',
                cell: function ({ row }) {
                    if (row.original.status === 'active') return <Badge>Active</Badge>;
                    if (row.original.status === 'trial') return <Badge variant="secondary">Trial</Badge>;
                    return <Badge variant="outline" className="border-[var(--destructive)]/50 bg-[var(--destructive)]/10 text-foreground">Churned</Badge>;
                },
            },
            { accessorKey: 'created_at', header: 'Created' },
            {
                id: 'actions',
                header: 'Actions',
                enableSorting: false,
                cell: function ({ row }) {
                    const c = row.original;
                    return (
                        <div className="flex justify-end gap-1">
                            <Button type="button" size="sm" variant="ghost" aria-label={'View ' + c.name} onClick={function () { setDetail(c); }}>View</Button>
                            <Button type="button" size="sm" variant="ghost" aria-label={'Edit ' + c.name} onClick={function () { setEditing(c); form.setData({ name: c.name, email: c.email, company: c.company, status: c.status }); setFormOpen(true); }}>Edit</Button>
                            <Button type="button" size="sm" variant="ghost" aria-label={'Delete ' + c.name} onClick={function () { setDeleting(c); }}>Delete</Button>
                        </div>
                    );
                },
            },
        ];
    }, [form]);

    function openCreate() {
        setEditing(null);
        form.reset();
        form.setData('status', 'active');
        setFormOpen(true);
    }

    function submitForm() {
        if (editing) {
            form.patch('/dashboard/customers/' + editing.id, { preserveScroll: true, onSuccess: function () { setFormOpen(false); setEditing(null); } });
        } else {
            form.post('/dashboard/customers', { preserveScroll: true, onSuccess: function () { setFormOpen(false); } });
        }
    }

    function handleDelete() {
        if (!deleting) return;
        router.delete('/dashboard/customers/' + deleting.id, { preserveScroll: true, onSuccess: function () { setDeleting(null); } });
    }

    const errs = form.errors as Partial<Record<keyof CustomerFormValues, string>>;
    const summary = Object.keys(errs).map(function (k) { return errs[k as keyof CustomerFormValues] || ''; }).filter(Boolean);

    return (
        <PageContainer>
            <PageHeader
                title="Customers"
                description="Reference CRUD module with a real Laravel Go backend (SQLite local) validated server-side."
                breadcrumbs={<Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard/default' }, { label: 'Customers' }]} linkComponent={Link} />}
                actions={
                    <>
                        <NotificationCenter
                            notifications={notifications}
                            onMarkRead={function (id) { setNotifications(notifications.map(function (n) { return n.id === id ? { ...n, read: true } : n; })); }}
                            onMarkAllRead={function () { setNotifications(notifications.map(function (n) { return { ...n, read: true }; })); }}
                        />
                        <PermissionGate permissions={['customers.create']} userPermissions={['customers.create']}>
                            <Button type="button" data-testid="btn-new-customer" onClick={openCreate}>
                                <Plus className="size-4" aria-hidden="true" /> New customer
                            </Button>
                        </PermissionGate>
                    </>
                }
            />
            <DataTable columns={columns} data={customers} enableSelection exportFileName="customers.csv" searchPlaceholder="Search customers..." />
            <InlineAlert variant="info" description="Tip: use row actions View / Edit / Delete. Validation runs on the server (Laravel Go) and errors return per field." />

            <Dialog open={formOpen} onOpenChange={function (open) { setFormOpen(open); if (!open) setEditing(null); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit customer' : 'New customer'}</DialogTitle>
                        <DialogDescription>{editing ? 'Update the customer record.' : 'Create a new customer record.'}</DialogDescription>
                    </DialogHeader>
                    <ResourceForm submitLabel={editing ? 'Save changes' : 'Create customer'} loading={form.processing} errors={summary.length > 0 ? summary : undefined} onCancel={function () { setFormOpen(false); setEditing(null); }} onSubmit={submitForm}>
                        <FormField id="customer-name" label="Name" required error={errs.name}>
                            <Input id="customer-name" data-testid="customer-name-input" value={form.data.name} onChange={function (e) { form.setData('name', e.target.value); }} placeholder="Jane Cooper" />
                        </FormField>
                        <FormField id="customer-email" label="Email" required error={errs.email}>
                            <Input id="customer-email" data-testid="customer-email-input" type="email" value={form.data.email} onChange={function (e) { form.setData('email', e.target.value); }} placeholder="jane@company.test" />
                        </FormField>
                        <FormField id="customer-company" label="Company" required error={errs.company}>
                            <Input id="customer-company" data-testid="customer-company-input" value={form.data.company} onChange={function (e) { form.setData('company', e.target.value); }} placeholder="Acme Corp" />
                        </FormField>
                        <FormField id="customer-status" label="Status" required error={errs.status}>
                            <NativeSelect id="customer-status" data-testid="customer-status-select" value={form.data.status} onChange={function (e) { form.setData('status', e.target.value); }}>
                                <NativeSelectOption value="active">Active</NativeSelectOption>
                                <NativeSelectOption value="trial">Trial</NativeSelectOption>
                                <NativeSelectOption value="churned">Churned</NativeSelectOption>
                            </NativeSelect>
                        </FormField>
                    </ResourceForm>
                </DialogContent>
            </Dialog>

            <Dialog open={detail !== null} onOpenChange={function (open) { if (!open) setDetail(null); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{detail ? detail.name : 'Customer detail'}</DialogTitle>
                        <DialogDescription>Record detail</DialogDescription>
                    </DialogHeader>
                    {detail ? (
                        <div className="flex flex-col gap-3" data-testid="customer-detail">
                            <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Status</span>{detail.status === 'active' ? <Badge>Active</Badge> : detail.status === 'trial' ? <Badge variant="secondary">Trial</Badge> : <Badge variant="outline" className="border-[var(--destructive)]/50 bg-[var(--destructive)]/10 text-foreground">Churned</Badge>}</div>
                            <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Email</span><span>{detail.email}</span></div>
                            <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Company</span><span>{detail.company}</span></div>
                            <div className="flex items-center justify-between"><span className="text-muted-foreground text-sm">Created</span><span>{detail.created_at}</span></div>
                            <div className="flex justify-end">
                                <Button type="button" variant="outline" onClick={function () { setEditing(detail); form.setData({ name: detail.name, email: detail.email, company: detail.company, status: detail.status }); setDetail(null); setFormOpen(true); }}>Edit customer</Button>
                            </div>
                        </div>
                    ) : null}
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={function (open) { if (!open) setDeleting(null); }}
                title="Delete customer?"
                description={deleting ? 'This permanently deletes ' + deleting.name + ' (' + deleting.email + ').' : ''}
                confirmLabel="Delete customer"
                destructive
                onConfirm={handleDelete}
            />
        </PageContainer>
    );
}
