"use client";

import { useRef, useState } from "react";
import { ImagePlus, Star, X } from "lucide-react";
import { resizeImage } from "@/lib/resize-image";
import { MAX_IMAGES, PRODUCT_IMAGES_BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

export default function ProductImages({
  images,
  onChange,
  error,
}: {
  images: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // permet de choisir deux fois la même photo
    if (files.length === 0) return;

    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      setUploadError(`Maximum ${MAX_IMAGES} photos par produit.`);
      return;
    }

    const selected = files.slice(0, room);
    setUploading(true);
    setUploadError(null);

    const supabase = createClient();
    const uploaded: string[] = [];
    const failed: string[] = [];

    for (let i = 0; i < selected.length; i++) {
      const file = selected[i];
      setStatus(`Envoi de la photo ${i + 1} sur ${selected.length}…`);

      try {
        if (!file.type.startsWith("image/")) throw new Error("Pas une image");

        const blob = await resizeImage(file);
        const path = `products/${crypto.randomUUID()}.jpg`;

        const { error: uploadErr } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(path, blob, {
            contentType: "image/jpeg",
            cacheControl: "31536000",
          });
        if (uploadErr) throw uploadErr;

        uploaded.push(
          supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data
            .publicUrl,
        );
      } catch (err) {
        console.error("[photos] envoi impossible :", err);
        failed.push(file.name);
      }
    }

    if (uploaded.length > 0) onChange([...images, ...uploaded]);

    if (failed.length > 0) {
      setUploadError(
        `Impossible d'envoyer : ${failed.join(", ")}. Utilisez des photos JPG, PNG ou WebP. Si le problème continue, déconnectez-vous puis reconnectez-vous.`,
      );
    }
    if (files.length > selected.length) {
      setUploadError(
        (previous) =>
          previous ??
          `Seules ${selected.length} photo(s) ont été ajoutées : maximum ${MAX_IMAGES} par produit.`,
      );
    }

    setStatus(null);
    setUploading(false);
  };

  const makeMain = (index: number) => {
    onChange([images[index], ...images.filter((_, i) => i !== index)]);
  };

  const remove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {images.map((src, index) => (
          <div key={src} className="space-y-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand">
              <div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url('${src}')` }}
              />
              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-cocoa px-2.5 py-1 text-[10px] text-white">
                  Principale
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(index)}
                disabled={uploading}
                aria-label="Retirer cette photo"
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-ivory/95 text-ink transition hover:bg-white disabled:opacity-50"
              >
                <X size={15} />
              </button>
            </div>
            {index > 0 && (
              <button
                type="button"
                onClick={() => makeMain(index)}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 text-xs text-muted underline-offset-4 hover:text-cocoa hover:underline disabled:opacity-50"
              >
                <Star size={13} /> Mettre en premier
              </button>
            )}
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line px-3 text-center text-sm text-muted transition hover:border-cocoa hover:text-cocoa disabled:opacity-50"
          >
            <ImagePlus size={26} strokeWidth={1.4} />
            Ajouter des photos
          </button>
        )}
      </div>

      {/* Sans attribut name : ce champ n'est pas envoyé avec le formulaire */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />

      {status && (
        <p role="status" className="mt-3 text-sm text-muted">
          {status}
        </p>
      )}
      {uploadError && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {uploadError}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <p className="mt-3 text-xs leading-5 text-muted">
        La première photo est la photo principale. Les photos sont réduites
        automatiquement. N&apos;oubliez pas d&apos;enregistrer le produit
        après l&apos;envoi.
      </p>
    </div>
  );
}