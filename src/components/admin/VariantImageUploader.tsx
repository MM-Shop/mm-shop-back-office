import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import {
  useDeleteProductImageMutation,
  useListProductImagesQuery,
  useReorderProductImagesMutation,
  useUploadProductImagesMutation,
  type ProductImage,
} from '@/store/api/productImagesApi';
import { resolveImageUrl } from '@/utils/imageUrl';
import { cn } from '@/utils/classNames';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 6;

export interface VariantImageUploaderProps {
  productId: string;
  /** Pass the product group id so uploads/deletes invalidate listing caches too. */
  groupId?: string;
}

export function VariantImageUploader({ productId, groupId }: VariantImageUploaderProps) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const imagesQ = useListProductImagesQuery(productId);
  const [uploadMut, uploadState] = useUploadProductImagesMutation();
  const [deleteMut] = useDeleteProductImageMutation();
  const [reorderMut] = useReorderProductImagesMutation();

  const images = imagesQ.data ?? [];
  const remaining = MAX_IMAGES - images.length;

  function validate(files: File[]): { ok: File[]; errors: string[] } {
    const ok: File[] = [];
    const errors: string[] = [];
    for (const f of files) {
      if (!ACCEPTED.includes(f.type)) {
        errors.push(`${f.name}: unsupported type`);
        continue;
      }
      if (f.size > MAX_BYTES) {
        errors.push(`${f.name}: over 5 MB`);
        continue;
      }
      ok.push(f);
    }
    return { ok, errors };
  }

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;
    if (remaining <= 0) {
      toast(`Max ${MAX_IMAGES} images per variant.`, 'err');
      return;
    }
    const { ok, errors } = validate(files);
    if (errors.length) toast(errors.join(' · '), 'err');
    if (ok.length === 0) return;
    const slice = ok.slice(0, remaining);
    if (slice.length < ok.length) {
      toast(`Only ${slice.length} of ${ok.length} added (limit ${MAX_IMAGES}).`, 'err');
    }
    try {
      await uploadMut({ productId, groupId, files: slice }).unwrap();
      toast(`Uploaded ${slice.length} image${slice.length === 1 ? '' : 's'}.`, 'ok');
    } catch (err) {
      const e = err as { data?: { error?: string } };
      toast(e.data?.error ?? 'Upload failed.', 'err');
    }
  }

  function onPickClick() {
    fileInputRef.current?.click();
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    void handleFiles(files);
    e.target.value = ''; // allow re-uploading the same file
  }

  function onDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(true);
  }
  function onDragLeave() {
    setDragActive(false);
  }
  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files ?? []);
    void handleFiles(files);
  }

  async function onDelete(image: ProductImage) {
    try {
      await deleteMut({ productId, groupId, imageId: image.id }).unwrap();
      toast('Image removed.', 'ok');
    } catch {
      toast('Couldn’t delete the image.', 'err');
    }
  }

  // Drag-and-drop reordering of existing images.
  function onTileDragStart(id: string) {
    setDraggingId(id);
  }
  function onTileDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }
  async function onTileDrop(e: DragEvent<HTMLDivElement>, targetId: string) {
    e.preventDefault();
    if (!draggingId || draggingId === targetId) return;
    const ids = images.map((i) => i.id);
    const fromIdx = ids.indexOf(draggingId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = ids.slice();
    next.splice(fromIdx, 1);
    next.splice(toIdx, 0, draggingId);
    setDraggingId(null);
    try {
      await reorderMut({ productId, groupId, ids: next }).unwrap();
    } catch {
      toast('Couldn’t reorder.', 'err');
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={onPickClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onPickClick();
        }}
        className={cn(
          'rounded-2xl border-2 border-dashed p-6 grid place-items-center text-center transition cursor-pointer',
          dragActive
            ? 'border-accent bg-accent-50'
            : 'border-cream-300 hover:border-cream-400 bg-cream-100/40',
          remaining <= 0 && 'opacity-60 cursor-not-allowed pointer-events-none',
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          multiple
          className="hidden"
          onChange={onInputChange}
        />
        <Icon name="plus" size={20} className="text-ink-500 mb-2" />
        <div className="text-sm font-medium text-ink-800">
          Drop images here or click to browse
        </div>
        <div className="text-xs text-ink-500 mt-1">
          PNG, JPEG, or WebP · up to 5 MB each · {remaining} of {MAX_IMAGES} slot
          {remaining === 1 ? '' : 's'} left
        </div>
      </div>

      {imagesQ.isLoading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-xl" />
          ))}
        </div>
      ) : images.length > 0 ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img, idx) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => onTileDragStart(img.id)}
              onDragOver={onTileDragOver}
              onDrop={(e) => onTileDrop(e, img.id)}
              className={cn(
                'group relative aspect-square rounded-xl overflow-hidden border bg-cream-100 cursor-grab active:cursor-grabbing',
                draggingId === img.id ? 'opacity-40' : 'opacity-100',
                idx === 0 ? 'border-accent' : 'border-cream-200',
              )}
              title={idx === 0 ? 'Primary image (drag to reorder)' : 'Drag to reorder'}
            >
              <img
                src={resolveImageUrl(img.url)}
                alt={img.alt ?? ''}
                className="absolute inset-0 h-full w-full object-cover pointer-events-none"
              />
              {idx === 0 && (
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-accent text-cream-50 text-[10px] uppercase tracking-wide">
                  Primary
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void onDelete(img);
                }}
                className="absolute top-1 right-1 h-7 w-7 grid place-items-center rounded-lg bg-cream-50/90 text-red-600 opacity-0 group-hover:opacity-100 transition"
                aria-label="Remove image"
              >
                <Icon name="trash" size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {uploadState.isLoading && (
        <div className="text-xs text-ink-500">Uploading…</div>
      )}
    </div>
  );
}
