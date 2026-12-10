
import { Download } from "lucide-react";
import { Button } from "@/studio/components/ui/button";

export interface DataExportColumn {
  key: string;
  label: string;
}

export interface DataExportActionProps {
  filename: string;
  rows: Array<Record<string, unknown>>;
  columns?: DataExportColumn[];
  label?: string;
}

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);
  const trimmed = text.trimStart();
  if (/^[=+@-]/.test(trimmed) || text.startsWith("\t") || text.startsWith("\r") || text.startsWith("\n")) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function buildCsv(rows: Array<Record<string, unknown>>, columns?: DataExportColumn[]): string {
  const cols = columns && columns.length > 0 ? columns : (rows.length > 0 ? Object.keys(rows[0]).map(function (k) { return { key: k, label: k }; }) : []);
  const lines: string[] = [];
  lines.push(cols.map(function (c) { return csvCell(c.label); }).join(","));
  for (const row of rows) lines.push(cols.map(function (c) { return csvCell(row[c.key]); }).join(","));
  return lines.join("\n") + "\n";
}

export function DataExportAction(props: DataExportActionProps) {
  function onExport() {
    const csv = buildCsv(props.rows, props.columns);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = props.filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Button type="button" variant="outline" size="sm" disabled={props.rows.length === 0} data-testid="data-export-action" onClick={onExport}>
      <Download className="size-3.5" aria-hidden="true" />
      {props.label || "Export CSV"}
    </Button>
  );
}
