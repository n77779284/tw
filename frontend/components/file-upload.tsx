"use client";

import { UploadDropzone } from "@/lib/uploadthing";

import "@uploadthing/react/styles.css";
import { FileIcon, X } from "lucide-react";

interface FileUploadProps {
  onChange: (url?: string) => void;
  value?: string | null;
  endpoint: "messageFile" | "serverImage" | "channelImage";
  variant?: "avatar" | "banner";
}

const FileUpload: React.FC<FileUploadProps> = ({
  endpoint,
  onChange,
  value,
  variant = "avatar",
}) => {
  const valueStr = value ?? "";
  const fileType = valueStr.split(".").pop() ?? "";

  if (valueStr && fileType !== "pdf") {
    const isBanner = variant === "banner";
    return (
      <div className={`relative shrink-0 ${isBanner ? "h-20 w-full min-w-[200px]" : "h-20 w-20"}`}>
        <img
          src={valueStr}
          alt="Uploaded"
          className={isBanner ? "h-20 w-full rounded-md object-cover" : "h-20 w-20 rounded-full object-cover"}
        />
        <button
          onClick={() => onChange("")}
          className="bg-rose-500 text-white p-1 rounded-full absolute top-0 right-0 shadow-sm"
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  if (valueStr && fileType === "pdf") {
    return (
      <div className="relative flex items-center p-2 mt-2 rounded-md bg-background/10">
        <FileIcon className="h-10 w-10 fill-indigo-200 stroke-indigo-400" />
        <a
          href={valueStr}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 text-sm ml-2 dark:text-indigo-300 hover:underline"
        >
          {value}
        </a>
        <button
          onClick={() => onChange("")}
          className="bg-rose-500 text-white p-1 rounded-full absolute -top-2 -right-2 shadow-sm"
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[120px] w-full" key={valueStr || "dropzone"}>
      <UploadDropzone
        endpoint={endpoint}
        onClientUploadComplete={(res) => {
          const files = Array.isArray(res) ? res : [res];
          const first = files[0];
          const url =
            first && typeof first === "object"
              ? String(
                  (first as { url?: string; ufsUrl?: string }).url ??
                    (first as { ufsUrl?: string }).ufsUrl ??
                    ""
                )
              : "";
          if (url) onChange(url);
        }}
        onUploadError={(error: Error) => {
          console.error("[FileUpload]", error);
        }}
      />
    </div>
  );
};

export default FileUpload;
