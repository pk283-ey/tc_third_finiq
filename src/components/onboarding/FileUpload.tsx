import { useCallback, useRef, useState } from "react";
import { CloudUpload, FileSpreadsheet, Pencil, X, Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { parseExcelFile, type ParsedFinancialData } from "@/lib/excelParser";

export interface UploadedFile {
  name: string;
  size: number;
  label: string;
  progress: number;
  rawFile: File;
  parsedData?: ParsedFinancialData;
}

const detectLabel = (name: string): string => {
  const n = name.toLowerCase();
  if (n.includes("p&l") || n.includes("pl") || n.includes("profit") || n.includes("income"))
    return "Profit & Loss Statement";
  if (n.includes("balance") || n.includes("bs"))
    return "Balance Sheet";
  if (n.includes("cash") || n.includes("cf"))
    return "Cash Flow Statement";
  if (n.includes("ratio"))
    return "Financial Ratios";
  return "Financial Data · Auto-detected";
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

interface Props {
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
}

const FileUpload = ({ files, onChange }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const addFiles = useCallback(
    (fileList: FileList) => {
      const newFiles: UploadedFile[] = Array.from(fileList)
        .filter((f) => /\.(xlsx|xls)$/i.test(f.name))
        .map((f) => ({
          name: f.name,
          size: f.size,
          label: detectLabel(f.name),
          progress: 0,
          rawFile: f,
        }));

      if (newFiles.length === 0) return;

      const updated = [...files, ...newFiles];
      onChange(updated);

      // Simulate progress then parse
      newFiles.forEach((newFile, i) => {
        const idx = files.length + i;
        let prog = 0;
        const interval = setInterval(() => {
          prog += Math.random() * 30 + 10;
          if (prog >= 100) {
            prog = 100;
            clearInterval(interval);
            // Parse the file once upload simulation completes
            parseExcelFile(newFile.rawFile).then((parsedData) => {
              updated[idx] = {
                ...updated[idx],
                progress: 100,
                parsedData,
                label: parsedData.periods.length > 0
                  ? `${detectLabel(newFile.name)} · ${parsedData.periods[0]} – ${parsedData.periods[parsedData.periods.length - 1]}`
                  : updated[idx].label,
              };
              onChange([...updated]);
            }).catch((err) => {
              console.error("Failed to parse Excel:", err);
              updated[idx] = { ...updated[idx], progress: 100 };
              onChange([...updated]);
            });
          } else {
            updated[idx] = { ...updated[idx], progress: Math.min(prog, 100) };
            onChange([...updated]);
          }
        }, 400);
      });
    },
    [files, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeFile = (idx: number) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  const startEdit = (idx: number) => {
    setEditingIndex(idx);
    setEditValue(files[idx].label);
  };

  const saveEdit = () => {
    if (editingIndex !== null) {
      const updated = [...files];
      updated[editingIndex] = { ...updated[editingIndex], label: editValue };
      onChange(updated);
      setEditingIndex(null);
    }
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed 
          py-12 px-6 cursor-pointer transition-all duration-300
          ${dragOver
            ? "border-gold bg-gold-light"
            : "border-border hover:border-gold hover:bg-gold-light/50 animate-border-pulse"
          }
        `}
      >
        <CloudUpload className="w-12 h-12 text-gold" />
        <p className="text-foreground font-medium">Drag & drop your files here</p>
        <p className="text-gold underline text-sm font-medium">or click to browse</p>
        <p className="text-muted-foreground text-xs mt-1">
          Supported formats: .xlsx, .xls — Max 50MB per file
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* File cards */}
      {files.length > 0 && (
        <div className="mt-4 flex flex-col gap-3">
          {files.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <FileSpreadsheet className="w-8 h-8 shrink-0" style={{ color: "hsl(145, 63%, 32%)" }} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm truncate">{file.name}</p>
                {file.progress < 100 ? (
                  <Progress value={file.progress} className="h-1.5 mt-2 [&>div]:bg-gold" />
                ) : (
                  <div className="flex items-center gap-2 mt-1.5">
                    {editingIndex === idx ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <input
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="flex-1 text-xs border border-gold rounded px-2 py-1 bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-gold"
                          onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                          autoFocus
                        />
                        <button onClick={saveEdit} className="text-gold hover:text-gold/80">
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Badge variant="outline" className="border-gold/40 text-gold bg-gold-light text-xs font-medium">
                          {file.label}
                        </Badge>
                        {file.parsedData && (
                          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 bg-emerald-50 text-[10px]">
                            {Object.keys(file.parsedData.lineItems).length} items parsed
                          </Badge>
                        )}
                        <button
                          onClick={(e) => { e.stopPropagation(); startEdit(idx); }}
                          className="text-muted-foreground hover:text-gold transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">{formatSize(file.size)}</span>
              <button
                onClick={() => removeFile(idx)}
                className="text-destructive hover:text-destructive/80 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
