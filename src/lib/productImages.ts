/**
 * Product photos uploaded from the admin panel.
 *
 * Each photo is shrunk in the browser and stored as one Firestore document
 * (productImages/{id}), so no paid Firebase Storage plan is needed. Products refer to it by
 * the path "/assets/uploads/{id}". Photos never change once stored, so browsers keep a copy.
 */
import { Bytes, deleteDoc, doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { UPLOADED_IMAGE_PREFIX, uploadedImageId } from '../data/catalog';

const MAX_SIDE = 1200;
const TARGET_BYTES = 250_000;
/** Must stay within the limit in firestore.rules (a Firestore document can hold 1 MiB). */
const MAX_BYTES = 900_000;
const MAX_SOURCE_BYTES = 30 * 1024 * 1024;
const CACHE_NAME = 'bikefast-product-images';

export class ImageError extends Error {
  constructor(public code: 'type' | 'size' | 'unreadable') {
    super(code);
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Shrinks a photo from a phone or computer to a small web image (WebP, or JPEG on Safari). */
export async function prepareImage(file: File): Promise<Blob> {
  if (file.type && !file.type.startsWith('image/')) throw new ImageError('type');
  if (file.size > MAX_SOURCE_BYTES) throw new ImageError('size');

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new ImageError('unreadable');
    });
    if (!img.naturalWidth || !img.naturalHeight) throw new ImageError('unreadable');

    let smallest: Blob | null = null;
    for (const side of [MAX_SIDE, 900, 640]) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new ImageError('unreadable');
      // Transparent photos get a white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.84, 0.72, 0.6]) {
        let blob = await toBlob(canvas, 'image/webp', quality);
        if (blob?.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality);
        if (!blob) continue;
        if (!smallest || blob.size < smallest.size) smallest = blob;
        if (blob.size <= TARGET_BYTES) return blob;
      }
    }
    if (!smallest) throw new ImageError('unreadable');
    if (smallest.size > MAX_BYTES) throw new ImageError('size');
    return smallest;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Stores a prepared photo and returns the path to save on the product. */
export async function uploadProductImage(blob: Blob): Promise<string> {
  const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await setDoc(doc(db, 'productImages', id), {
    contentType: blob.type,
    data: Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer())),
    createdAt: serverTimestamp(),
  });
  return `${UPLOADED_IMAGE_PREFIX}${id}`;
}

/** Removes an uploaded photo. Paths that are not uploads are ignored. */
export async function deleteProductImage(path: string): Promise<void> {
  const id = uploadedImageId(path);
  if (id) await deleteDoc(doc(db, 'productImages', id));
}

const loading = new Map<string, Promise<string>>();

async function fetchImage(id: string): Promise<string> {
  const key = `${window.location.origin}/__product-image/${id}`;
  const cache = 'caches' in window ? await caches.open(CACHE_NAME).catch(() => null) : null;
  const hit = await cache?.match(key).catch(() => undefined);
  if (hit) return URL.createObjectURL(await hit.blob());

  const snap = await getDocFromServer(doc(db, 'productImages', id));
  const data = snap.data();
  if (!data) throw new Error('Image not found');
  const blob = new Blob([(data.data as Bytes).toUint8Array() as BlobPart], { type: String(data.contentType) });
  await cache?.put(key, new Response(blob, { headers: { 'Content-Type': blob.type } })).catch(() => {});
  return URL.createObjectURL(blob);
}

/** Object URL for an uploaded photo; fetched once per visit and shared by every place showing it. */
export function loadProductImage(id: string): Promise<string> {
  let pending = loading.get(id);
  if (!pending) {
    pending = fetchImage(id);
    pending.catch(() => loading.delete(id));
    loading.set(id, pending);
  }
  return pending;
}
