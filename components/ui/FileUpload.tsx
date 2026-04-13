import * as React from "react"
import { cn } from "@/components/ui/utils"
import { UploadCloud } from "lucide-react"

export interface FileUploadProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export const FileUpload = React.forwardRef<HTMLInputElement, FileUploadProps>(
  ({ className, label = "Upload File", ...props }, ref) => {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadCloud className="w-8 h-8 text-slate-500 mb-2" />
            <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
          <input ref={ref} type="file" className="hidden" {...props} />
        </label>
      </div>
    )
  }
)
FileUpload.displayName = "FileUpload"
