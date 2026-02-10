"use client";

import { useCallback, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useModal } from "@/hooks/use-modal-store";
import { uploadReel, getBackendToken } from "@/lib/backend-api";
import { uploadFiles } from "@/lib/uploadthing";
import { generateVideoThumbnail, dataUrlToFile } from "@/lib/video-thumbnail";
import { Upload, Film, Loader2 } from "lucide-react";

const ACCEPT_VIDEO = "video/mp4,video/webm,video/quicktime,video/x-msvideo";

function getFileUrl(file: { url?: string; ufsUrl?: string }): string {
  return file?.url ?? file?.ufsUrl ?? "";
}

export function UploadReelModal() {
  const { isOpen, onClose, type } = useModal();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isModalOpen = isOpen && type === "uploadReel";

  const resetForm = useCallback(() => {
    setVideoFile(null);
    setCaption("");
    setLocation("");
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("video/")) {
      setVideoFile(file);
      setError(null);
    } else if (file) {
      setError("Выберите видео (MP4, WebM или MOV)");
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith("video/")) {
        setVideoFile(file);
        setError(null);
      } else {
        setError("Перетащите видео (MP4, WebM или MOV)");
      }
    },
    []
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!videoFile) {
      setError("Выберите или перетащите видео");
      return;
    }

    const token = getBackendToken();
    if (!token) {
      setError("Нужна авторизация");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      // 1) Превью из видео
      const thumbnailDataUrl = await generateVideoThumbnail(videoFile);
      const thumbnailFile = dataUrlToFile(thumbnailDataUrl, "thumbnail.png", "image/png");

      // 2) Загрузка в UploadThing (превью и видео)
      const [thumbResult, videoResult] = await Promise.all([
        uploadFiles("reelThumbnail", { files: [thumbnailFile] }),
        uploadFiles("reelVideo", { files: [videoFile] }),
      ]);

      const thumbUrl = thumbResult[0] && getFileUrl(thumbResult[0]);
      const videoUrl = videoResult[0] && getFileUrl(videoResult[0]);

      if (!thumbUrl || !videoUrl) {
        throw new Error("Не удалось получить ссылки после загрузки");
      }

      // 3) Создание рила на бэкенде (URL от UploadThing)
      await uploadReel(
        {
          social_type: "reel",
          social_desc: caption.trim(),
          location: location.trim(),
          file_media_1: thumbUrl,
          file_media_2: videoUrl,
        },
        token
      );

      handleClose();
      window.dispatchEvent(new CustomEvent("reels-refresh"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setIsSubmitting(false);
    }
  }, [videoFile, caption, location, handleClose]);

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="bg-background text-foreground max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Добавить шортс</DialogTitle>
          <DialogDescription>
            Загрузите короткое видео. Медиа сохраняются через UploadThing.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Видео</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT_VIDEO}
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Выберите видео"
            />
            <div
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`
                border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-2
                min-h-[140px] cursor-pointer transition-colors
                ${isDragging ? "border-primary bg-primary/10" : "border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/50"}
              `}
            >
              {videoFile ? (
                <>
                  <Film className="h-10 w-10 text-primary" />
                  <p className="text-sm font-medium truncate max-w-full px-2">{videoFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Нажмите или перетащите другой файл
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <p className="text-sm font-medium">Нажмите, чтобы выбрать видео</p>
                  <p className="text-xs text-muted-foreground">или перетащите файл сюда</p>
                  <p className="text-xs text-muted-foreground">MP4, WebM, MOV (до 128 МБ)</p>
                </>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reel-caption">Подпись</Label>
            <textarea
              id="reel-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Добавьте описание..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y"
              maxLength={500}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reel-location">Место (необязательно)</Label>
            <Input
              id="reel-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Город или место"
              className="bg-background"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Отмена
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!videoFile || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Загрузка…
              </>
            ) : (
              "Опубликовать"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
