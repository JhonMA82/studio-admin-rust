
import { Button } from "@/studio/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/studio/components/ui/native-select";

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  disabled?: boolean;
}

export function Pagination(props: PaginationProps) {
  const pageCount = Math.max(1, props.pageCount);
  const page = Math.min(Math.max(0, props.page), pageCount - 1);
  const sizes = props.pageSizeOptions || [10, 20, 50];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2" data-testid="pagination">
      <span className="text-muted-foreground text-sm" aria-live="polite">
        Page {page + 1} of {pageCount}
      </span>
      <div className="flex items-center gap-2">
        {props.onPageSizeChange && props.pageSize !== undefined ? (
          <NativeSelect aria-label="Rows per page" value={String(props.pageSize)} disabled={props.disabled} onChange={function (e) { props.onPageSizeChange && props.onPageSizeChange(Number(e.target.value)); }}>
            {sizes.map(function (size) { return <NativeSelectOption key={size} value={String(size)}>{size} / page</NativeSelectOption>; })}
          </NativeSelect>
        ) : null}
        <Button type="button" variant="outline" size="sm" disabled={props.disabled || page <= 0} onClick={function () { props.onPageChange(page - 1); }}>Previous</Button>
        <Button type="button" variant="outline" size="sm" disabled={props.disabled || page >= pageCount - 1} onClick={function () { props.onPageChange(page + 1); }}>Next</Button>
      </div>
    </div>
  );
}
