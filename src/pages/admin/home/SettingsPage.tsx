import { useRef, useState, type ChangeEvent } from 'react';
import {
  useDeleteHeroImageMutation,
  useGetHomeSettingsQuery,
  useUploadHeroImageMutation,
} from '@/store/api/homeSettingsApi';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { resolveImageUrl } from '@/utils/imageUrl';

const ACCEPTED_MIME = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function HomeSettingsPage() {
  const { data, isLoading, error, refetch } = useGetHomeSettingsQuery();
  const [uploadHero, uploadMut] = useUploadHeroImageMutation();
  const [deleteHero, deleteMut] = useDeleteHeroImageMutation();
  const toast = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const heroImageUrl = data?.heroImageUrl ?? null;

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-picking the same file
    if (!file) return;
    if (!ACCEPTED_MIME.includes(file.type)) {
      toast('Unsupported file type — use PNG, JPG, or WebP.', 'err');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast('Image is over 5 MB.', 'err');
      return;
    }
    try {
      await uploadHero(file).unwrap();
      toast('Home page image updated.', 'ok');
    } catch {
      toast('Couldn’t upload image — try again.', 'err');
    }
  }

  async function handleRemove() {
    try {
      await deleteHero().unwrap();
      toast('Home page image removed.', 'ok');
    } catch {
      toast('Couldn’t remove image — try again.', 'err');
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Home page' }]}
        title="Home page"
        subtitle="The banner across the top of the storefront home page. One image is used at every screen size, so pick something that reads well wide and narrow."
      />

      {error ? (
        <ErrorBlock onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <div className="max-w-3xl">
          <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
            <div className="rounded-xl overflow-hidden bg-cream-100">
              {heroImageUrl ? (
                <img
                  src={resolveImageUrl(heroImageUrl)}
                  alt="Home page banner"
                  className="block w-full h-auto"
                />
              ) : (
                <div className="aspect-[16/7] grid place-items-center text-ink-400">
                  <div className="text-center">
                    <Icon name="grid" size={32} className="mx-auto mb-2" />
                    <div className="text-sm">No banner yet</div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 flex-wrap">
              <p className="text-xs text-ink-500">
                PNG, JPG, or WebP — up to 5 MB. Shown full-width, so a wide image works best.
              </p>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_MIME.join(',')}
                  onChange={handleFile}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="accent"
                  size="md"
                  onClick={() => fileInputRef.current?.click()}
                  loading={uploadMut.isLoading}
                >
                  {!uploadMut.isLoading && <Icon name="plus" size={16} />}
                  {uploadMut.isLoading
                    ? 'Uploading…'
                    : heroImageUrl
                      ? 'Replace image'
                      : 'Upload image'}
                </Button>
                {heroImageUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={() => setConfirmRemove(true)}
                    disabled={deleteMut.isLoading}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmRemove}
        title="Remove the home page banner?"
        body="The storefront home page will show no banner until a new image is uploaded."
        onClose={() => setConfirmRemove(false)}
        onConfirm={handleRemove}
      />
    </>
  );
}
