"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  CircleAlert,
  CircleCheck,
  ImagePlus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import {
  deletePropertyPhotoAction,
  movePropertyPhotoAction,
  replacePropertyPhotoAction,
  setPrimaryPropertyPhotoAction,
  uploadPropertyPhotosAction,
} from "@/modules/owner/actions/photo.actions";
import type { OwnerActionResult } from "@/modules/owner/actions/property.actions";

export type PropertyPhotoItem = {
  id: string;
  imageUrl: string;
  sortOrder: number;
};

type Preview = { file: File; url: string };

function PhotoCard({
  photo,
  index,
  isFirst,
  isLast,
}: {
  photo: PropertyPhotoItem;
  index: number;
  isFirst: boolean;
  isLast: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const replaceFormRef = useRef<HTMLFormElement>(null);
  const [replaceState, replaceAction, replacePending] = useActionState(
    replacePropertyPhotoAction,
    null,
  );

  const run = (action: () => Promise<OwnerActionResult>) => {
    startTransition(async () => {
      const result = await action();
      setFeedback(result.message);
      if (result.ok) router.refresh();
    });
  };

  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="relative aspect-[4/3] w-full bg-surface-muted">
        <Image
          src={photo.imageUrl}
          alt={`Foto properti nomor ${index + 1}`}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
          unoptimized={photo.imageUrl.endsWith(".svg")}
        />
        {isFirst ? (
          <Badge tone="primary" className="absolute top-2 left-2 shadow-sm">
            Foto utama
          </Badge>
        ) : null}
      </div>

      <figcaption className="space-y-2 p-3">
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<ArrowUp strokeWidth={1.5} aria-hidden="true" />}
            disabled={pending || isFirst}
            onClick={() => run(() => movePropertyPhotoAction(photo.id, "up"))}
          >
            Naik
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<ArrowDown strokeWidth={1.5} aria-hidden="true" />}
            disabled={pending || isLast}
            onClick={() => run(() => movePropertyPhotoAction(photo.id, "down"))}
          >
            Turun
          </Button>
          {!isFirst ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leadingIcon={<Star strokeWidth={1.5} aria-hidden="true" />}
              disabled={pending}
              onClick={() => run(() => setPrimaryPropertyPhotoAction(photo.id))}
            >
              Jadikan utama
            </Button>
          ) : null}
        </div>

        <form
          ref={replaceFormRef}
          action={replaceAction}
          className="flex flex-wrap items-center gap-1.5"
        >
          <input type="hidden" name="imageId" value={photo.id} />
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
            <ImagePlus strokeWidth={1.5} aria-hidden="true" className="size-4" />
            Ganti foto
            <input
              type="file"
              name="photos"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={() => replaceFormRef.current?.requestSubmit()}
            />
          </label>
          {replacePending ? (
            <span role="status" className="text-xs text-muted-foreground">
              Mengganti…
            </span>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leadingIcon={<Trash2 strokeWidth={1.5} aria-hidden="true" />}
            disabled={pending}
            onClick={() => {
              setFeedback(null);
              setConfirmOpen(true);
            }}
          >
            Hapus
          </Button>
        </form>

        {feedback ? (
          <p role="status" className="text-xs text-muted-foreground">
            {feedback}
          </p>
        ) : null}
        {replaceState && !replaceState.ok ? (
          <p role="alert" className="text-xs text-danger-foreground">
            {replaceState.message}
          </p>
        ) : null}
      </figcaption>

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!pending) setConfirmOpen(false);
        }}
        title="Hapus foto?"
        description="Foto ini akan dihapus permanen dari galeri properti."
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(false)}
              disabled={pending}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              isLoading={pending}
              loadingLabel="Menghapus"
              onClick={() =>
                run(async () => {
                  const result = await deletePropertyPhotoAction(photo.id);
                  if (result.ok) setConfirmOpen(false);
                  return result;
                })
              }
            >
              Hapus foto
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted-foreground">
          Pengunjung tidak akan lagi melihat foto ini di katalog maupun
          halaman detail.
        </p>
      </Modal>
    </figure>
  );
}

export function PropertyPhotoManager({
  propertyId,
  photos,
}: {
  propertyId: string;
  photos: PropertyPhotoItem[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    uploadPropertyPhotosAction,
    null,
  );
  const [previews, setPreviews] = useState<Preview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      for (const preview of previews) URL.revokeObjectURL(preview.url);
    };
    // Revoking on unmount only; removals revoke their own URL below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSelectFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const next = [...fileList].map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews((current) => [...current, ...next]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePreview = (url: string) => {
    URL.revokeObjectURL(url);
    setPreviews((current) => current.filter((preview) => preview.url !== url));
  };

  return (
    <section aria-labelledby="foto-properti" className="space-y-4">
      <div>
        <h2
          id="foto-properti"
          className="text-base font-semibold tracking-tight text-foreground"
        >
          Foto properti
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          JPG, PNG, atau WebP, maksimal 5 MB per foto. Foto pertama menjadi
          foto utama di katalog. Maksimal 20 foto.
        </p>
      </div>

      {state && !state.ok ? (
        <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
          {state.message}
        </Alert>
      ) : null}
      {state?.ok ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          {state.message}
        </Alert>
      ) : null}

      <form
        action={async (formData) => {
          await formAction(formData);
          setPreviews((current) => {
            for (const preview of current) URL.revokeObjectURL(preview.url);
            return [];
          });
          router.refresh();
        }}
        className="space-y-3 rounded-lg border border-border bg-surface p-4"
      >
        <input type="hidden" name="propertyId" value={propertyId} />

        <label
          htmlFor="property-photos-input"
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-dashed border-border-strong bg-surface px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
        >
          <ImagePlus strokeWidth={1.5} aria-hidden="true" className="size-4" />
          Pilih foto untuk diunggah
        </label>
        <input
          ref={fileInputRef}
          id="property-photos-input"
          type="file"
          name="photos"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => onSelectFiles(event.target.files)}
        />

        {previews.length > 0 ? (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {previews.map((preview) => (
              <li key={preview.url} className="space-y-1.5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-surface-muted">
                  {/* Local object URL preview; dimensions come from the box. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview.url}
                    alt={`Pratinjau ${preview.file.name}`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => removePreview(preview.url)}
                >
                  Batalkan
                </Button>
              </li>
            ))}
          </ul>
        ) : null}

        {/* Hidden inputs carrying the previewed File objects into the submit. */}
        {previews.map((preview) => (
          <input
            key={`sync-${preview.url}`}
            type="file"
            name="photos"
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
            readOnly
            ref={(node) => {
              if (!node) return;
              const transfer = new DataTransfer();
              transfer.items.add(preview.file);
              node.files = transfer.files;
            }}
          />
        ))}

        <div>
          <Button
            type="submit"
            leadingIcon={<Upload strokeWidth={1.5} aria-hidden="true" />}
            isLoading={pending}
            loadingLabel="Mengunggah"
          >
            Unggah {previews.length > 0 ? `${previews.length} foto` : "foto"}
          </Button>
        </div>
      </form>

      {photos.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <PhotoCard
                photo={photo}
                index={index}
                isFirst={index === 0}
                isLast={index === photos.length - 1}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          Belum ada foto. Unggah foto pertama agar properti tampil lebih
          menarik di katalog.
        </p>
      )}
    </section>
  );
}
