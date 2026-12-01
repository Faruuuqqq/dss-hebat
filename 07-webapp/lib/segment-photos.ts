export type SegmentPhoto = {
  id: string;
  image: Blob;
  thumbnail: Blob;
  caption: string;
  date: string;
  cover: boolean;
};

export async function photoTransaction(key: string, photos?: SegmentPhoto[]): Promise<SegmentPhoto[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("siprio-documentation", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("segments");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("segments", photos ? "readwrite" : "readonly");
      const store = transaction.objectStore("segments");
      const request = photos ? store.put(photos, key) : store.get(key);
      transaction.oncomplete = () => resolve(photos ?? request.result ?? []);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export async function preparePhoto(file: File): Promise<Pick<SegmentPhoto, "image" | "thumbnail">> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error("Pilih foto JPEG, PNG, atau WebP dengan ukuran maksimal 10 MB.");
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Foto tidak bisa dibuka. Pilih berkas lain.");
  });
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const thumbnail = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Pratinjau gagal dibuat.")), "image/webp");
    });
    return { image: file, thumbnail };
  } finally {
    bitmap.close();
  }
}

// Preset and segment geometry keep reused candidate IDs from sharing photos.
export function segmentPhotoKey(preset: string, segment: { id: string; lat: number | null; lng: number | null }, projectId?: string) {
  if (projectId) return JSON.stringify(["proyek", projectId, segment.id]);
  return JSON.stringify([preset, segment.id, segment.lat, segment.lng]);
}
