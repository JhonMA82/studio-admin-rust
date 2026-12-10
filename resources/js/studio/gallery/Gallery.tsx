
"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DollarSign, ShoppingBag, Users } from "lucide-react";
import { Alert, AlertDescription } from "@/studio/components/ui/alert";
import { Badge } from "@/studio/components/ui/badge";
import { Button } from "@/studio/components/ui/button";
import { Input } from "@/studio/components/ui/input";
import { Label } from "@/studio/components/ui/label";
import {
  ActivityFeed,
  AppShell,
  ChartContainer,
  CommandPalette,
  ConfirmDialog,
  DashboardGrid,
  DataTable,
  DatePeriodSelector,
  DatePicker,
  DateRangePicker,
  EmptyState,
  ErrorState,
  FileUploader,
  FilterBar,
  FormField,
  FormSection,
  InlineAlert,
  LoadingState,
  MetricCard,
  MultiSelect,
  NotificationCenter,
  PageContainer,
  PageHeader,
  PermissionGate,
  ResourceForm,
  ResponsiveNavigation,
  SearchInput,
  SearchableSelect,
  Section,
  Skeleton,
  StatCard,
  Breadcrumbs,
  showToast,
  type CommandPaletteItem,
  type PatternsTableFeatures,
  type NotificationItemData,
} from "@/studio-patterns/index";

type DemoProduct = {
  id: string;
  name: string;
  price: number;
  status: string;
};

const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "p1", name: "Keyboard", price: 129, status: "active" },
  { id: "p2", name: "Monitor", price: 299, status: "active" },
  { id: "p3", name: "Chair", price: 189, status: "draft" },
  { id: "p4", name: "Desk lamp", price: 49, status: "active" },
  { id: "p5", name: "Notebook", price: 9, status: "archived" },
  { id: "p6", name: "Mouse", price: 59, status: "active" },
];

const COUNTRIES = [
  { value: "es", label: "Spain" },
  { value: "mx", label: "Mexico" },
  { value: "ar", label: "Argentina" },
  { value: "cl", label: "Chile" },
  { value: "us", label: "United States" },
];

const TAGS = [
  { value: "vip", label: "VIP" },
  { value: "trial", label: "Trial" },
  { value: "enterprise", label: "Enterprise" },
];

export function Gallery() {
  const [products, setProducts] = useState<DemoProduct[]>(DEMO_PRODUCTS);
  const [selected, setSelected] = useState<DemoProduct[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [period, setPeriod] = useState("30d");
  const [filterSearch, setFilterSearch] = useState("");
  const [navActive, setNavActive] = useState("overview");
  const [formName, setFormName] = useState("");
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [country, setCountry] = useState("es");
  const [tags, setTags] = useState<string[]>(["trial"]);
  const [date, setDate] = useState("2026-12-09");
  const [range, setRange] = useState({ from: "2026-12-01", to: "2026-12-09" });
  const [files, setFiles] = useState<File[]>([]);
  const [retryCount, setRetryCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItemData[]>([
    { id: "n1", title: "New customer created", description: "Acme Corp joined the workspace.", time: "2m", read: false },
    { id: "n2", title: "Export ready", description: "Monthly report is available.", time: "1h", read: false },
    { id: "n3", title: "Weekly digest", description: "Summary of parity checks.", time: "1d", read: true },
  ]);

  const productColumns: ColumnDef<PatternsTableFeatures, DemoProduct>[] = [
    { accessorKey: "name", header: "Product" },
    { accessorKey: "price", header: "Price", cell: function ({ row }) { return "$" + row.original.price; } },
    {
      accessorKey: "status",
      header: "Status",
      cell: function ({ row }) {
        return row.original.status === "active" ? <Badge>Active</Badge> : <Badge variant="outline">{row.original.status}</Badge>;
      },
    },
  ];

  function onPaletteSelect(item: CommandPaletteItem) {
    showToast("success", "Command selected: " + item.label);
  }

  const paletteItems: CommandPaletteItem[] = [
    { id: "new-customer", label: "New customer", group: "Actions" },
    { id: "open-studio", label: "Open Theme Studio", group: "Navigation" },
    { id: "view-gallery", label: "View component gallery", group: "Navigation" },
    { id: "export-data", label: "Export data", group: "Actions" },
  ];

  return (
    <div data-testid="gallery-root"><PageContainer>
      <PageHeader
        title="Component Gallery"
        description="Every pattern from packages/patterns rendered with live state. Switch themes, densities and layouts from Layout Controls to see them inherit."
        breadcrumbs={<Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard/default" }, { label: "Gallery" }]} />}
      />

      <Section title="Structure: AppShell + ResponsiveNavigation">
        <div className="overflow-hidden rounded-lg border">
          <AppShell
            sidebar={<div className="bg-accent/40 hidden w-40 shrink-0 flex-col gap-2 border-r p-3 text-sm md:flex"><span className="font-medium">Sidebar slot</span><span className="text-muted-foreground">NavMain lives here in the real dashboard layout.</span></div>}
            header={<div className="flex h-12 items-center border-b px-4 text-sm font-medium">Header slot</div>}
            secondary={<ResponsiveNavigation items={[{ id: "overview", label: "Overview", url: "#", active: navActive === "overview" }, { id: "reports", label: "Reports", url: "#", active: navActive === "reports" }, { id: "settings", label: "Settings", url: "#", active: navActive === "settings" }]} renderItem={function (item, cls) { return (<button type="button" className={cls} onClick={function () { setNavActive(item.id); }}>{item.label}</button>); }} className="border-b px-3 py-1.5" />}
          >
            <p className="text-sm">Children render inside the main slot. Active tab: {navActive}.</p>
          </AppShell>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={function () { setPaletteOpen(true); }}>Open command palette</Button>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} items={paletteItems} onSelect={onPaletteSelect} />
        </div>
      </Section>

      <Section title="Dashboards">
        <DashboardGrid columns={4}>
          <StatCard title="Revenue" value="$48,200" delta={12} description="vs last period" icon={<DollarSign className="text-muted-foreground size-4" aria-hidden="true" />} />
          <MetricCard title="Active users" value="1,284" change={8} spark={[4, 6, 5, 8, 7, 9]} />
          <StatCard title="Orders" value="312" delta={-3} description="vs last period" icon={<ShoppingBag className="text-muted-foreground size-4" aria-hidden="true" />} />
          <MetricCard title="Churn risk" value="2.4%" change={-1} spark={[9, 7, 8, 6, 5, 4]} />
        </DashboardGrid>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartContainer title="Weekly volume" description="Bars consume chart tokens" action={<DatePeriodSelector value={period} onChange={setPeriod} />}>
            <div className="flex h-36 items-end gap-2" role="img" aria-label="Example chart">
              <div className="flex-1 rounded-t" style={{ height: "40%", backgroundColor: "var(--chart-1)" }} />
              <div className="flex-1 rounded-t" style={{ height: "65%", backgroundColor: "var(--chart-2)" }} />
              <div className="flex-1 rounded-t" style={{ height: "50%", backgroundColor: "var(--chart-3)" }} />
              <div className="flex-1 rounded-t" style={{ height: "85%", backgroundColor: "var(--chart-4)" }} />
              <div className="flex-1 rounded-t" style={{ height: "70%", backgroundColor: "var(--chart-5)" }} />
            </div>
            <p className="text-muted-foreground pt-2 text-xs">Period: {period}</p>
          </ChartContainer>
          <ChartContainer title="Activity" description="ActivityFeed pattern">
            <ActivityFeed items={[{ id: "a1", title: "Invoice #1042 paid", description: "Acme Corp", time: "5m ago" }, { id: "a2", title: "New user invited", time: "1h ago" }, { id: "a3", title: "Report exported", time: "Yesterday" }]} />
          </ChartContainer>
        </div>
      </Section>

      <Section title="Data: DataTable + FilterBar">
        <FilterBar onReset={function () { setFilterSearch(""); setPeriod("30d"); }}>
          <SearchInput value={filterSearch} onChange={setFilterSearch} placeholder="Filter demo products..." testId="gallery-filter-search" />
          <DatePeriodSelector value={period} onChange={setPeriod} />
        </FilterBar>
        <DataTable
          columns={productColumns}
          data={products.filter(function (p) { return p.name.toLowerCase().indexOf(filterSearch.toLowerCase()) >= 0; })}
          enableSelection
          onSelectionChange={setSelected}
          exportFileName="gallery-products.csv"
          bulkActions={function (rows) {
            return <Button type="button" size="sm" variant="destructive" onClick={function () { setProducts(products.filter(function (p) { return !rows.some(function (r) { return r.id === p.id; }); })); showToast("success", "Deleted " + rows.length + " product(s)"); }}>Delete selected</Button>;
          }}
        />
        <p className="text-muted-foreground text-sm">Selected: {selected.length}</p>
      </Section>

      <Section title="Forms">
        <FormSection title="Resource form demo" description="ResourceForm + FormField + pickers">
          <ResourceForm
            submitLabel="Submit demo"
            errors={formErrors}
            onSubmit={function () {
              if (!formName) { setFormErrors(["Name is required."]); return; }
              setFormErrors([]);
              showToast("success", "Demo submitted", formName);
            }}
          >
            <FormField id="gallery-name" label="Name" required error={formErrors.length > 0 ? "Name is required." : undefined}>
              <Input id="gallery-name" data-testid="gallery-form-name" value={formName} onChange={function (e) { setFormName(e.target.value); }} placeholder="Jane Cooper" />
            </FormField>
            <div className="grid gap-4 md:grid-cols-2">
              <DatePicker id="gallery-date" label="Start date" value={date} onChange={setDate} />
              <SearchableSelect options={COUNTRIES} value={country} onChange={setCountry} placeholder="Country" testId="gallery-country" />
            </div>
            <DateRangePicker from={range.from} to={range.to} onChange={setRange} />
            <MultiSelect options={TAGS} values={tags} onChange={setTags} placeholder="Tags" testId="gallery-tags" />
            <FileUploader files={files} onFilesChange={setFiles} label="Attach demo files (local only)" />
            <p className="text-muted-foreground text-sm">Country: {country} · Tags: {tags.join(", ") || "none"} · Range: {range.from} → {range.to} · Files: {files.length}</p>
          </ResourceForm>
        </FormSection>
      </Section>

      <Section title="States & communication">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <EmptyState title="No customers yet" description="Create your first customer to get started." action={<Button type="button" size="sm">Create customer</Button>} />
            <LoadingState label="Loading demo rows" rows={2} />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="flex flex-col gap-3">
            <ErrorState description={"Demo failure (retry attempts: " + retryCount + ")"} onRetry={function () { setRetryCount(retryCount + 1); }} />
            <InlineAlert variant="success" title="Saved" description="InlineAlert success variant." />
            <InlineAlert variant="warning" title="Heads up" description="InlineAlert warning variant." />
            <InlineAlert variant="info" title="Note" description="InlineAlert info variant." />
            <div className="flex flex-wrap items-center gap-2">
              <PermissionGate permissions={["customers.create"]} userPermissions={["customers.create"]}>
                <Badge>Gate: allowed</Badge>
              </PermissionGate>
              <PermissionGate permissions={["admin.delete"]} userPermissions={[]} fallback={<Badge variant="outline">Gate: denied (fallback)</Badge>}>
                <Badge>Gate: allowed</Badge>
              </PermissionGate>
              <Button type="button" variant="outline" onClick={function () { setConfirmOpen(true); }}>Open confirm dialog</Button>
              <ConfirmDialog open={confirmOpen} onOpenChange={setConfirmOpen} title="Confirm demo action" description="This dialog is controlled (no trigger composition)." destructive confirmLabel="Confirm demo" onConfirm={function () { setConfirmOpen(false); showToast("info", "Demo confirmed"); }} />
            </div>
            <div className="flex items-center gap-3">
              <NotificationCenter
                notifications={notifications}
                onMarkRead={function (id) { setNotifications(notifications.map(function (n) { return n.id === id ? { ...n, read: true } : n; })); }}
                onMarkAllRead={function () { setNotifications(notifications.map(function (n) { return { ...n, read: true }; })); }}
              />
              <span className="text-muted-foreground text-sm">NotificationCenter (mark items read)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users className="text-muted-foreground size-4" aria-hidden="true" />
              <Label>Host Alert primitives:</Label>
              <Alert variant="success" className="w-auto px-3 py-1"><AlertDescription className="text-xs">success</AlertDescription></Alert>
              <Alert variant="warning" className="w-auto px-3 py-1"><AlertDescription className="text-xs">warning</AlertDescription></Alert>
            </div>
          </div>
        </div>
      </Section>
    </PageContainer></div>
  );
}
