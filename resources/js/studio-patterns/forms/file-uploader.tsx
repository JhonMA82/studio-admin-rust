
import { useRef, type DragEvent } from "react";
import { FileUp, X } from "lucide-react";
import { Button } from "@/studio/components/ui/button";
import { cn } from "cn";

export interface FileUploaderProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function FileUploader(props: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const maxFiles = props.maxFiles || 10;
  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    props.onFilesChange(props.files.concat(incoming).slice(0, maxFiles));
  }
  function onDrop(e: DragEvent) {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  }
  return (
    <div className={cn("flex flex-col gap-2", props.className)}>
      <button
        type="button"
        disabled={props.disabled}
        className="hover:bg-accent flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-6 text-sm disabled:opacity-50"
        onClick={function () { if (inputRef.current) inputRef.current.click(); }}
        onDragOver={function (e) { e.preventDefault(); }}
        onDrop={onDrop}
        data-testid="file-uploader-dropzone"
      >
        <FileUp className="size-5" aria-hidden="true" />
        {props.label || "Drag files here or click to browse"}
      </button>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={props.accept}
        multiple={props.multiple !== false}
        disabled={props.disabled}
        data-testid="file-uploader-input"
        onChange={function (e) { addFiles(e.target.files); e.target.value = ""; }}
      />
      {props.files.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {props.files.map(function (file, index) {
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: duplicate file names are possible, position disambiguates
              <li key={file.name + "-" + index} className="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-sm">
                <span className="truncate">{file.name} <span className="text-muted-foreground">({Math.max(1, Math.round(file.size / 1024))} KB)</span></span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={"Remove " + file.name}
                  onClick={function () { props.onFilesChange(props.files.filter(function (_, i) { return i !== index; })); }}
                >
                  <X className="size-3.5" />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
