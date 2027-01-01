"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_IMAGES, checkOriginal, fitWithin, type MediaBucket, type MediaRow } from "@/lib/media/rules";
import { Button, cx } from "@/components/ui";

type Item = {
  uid: string;
  id?: number;
  src: string;
  name: string;
  status: "uploading" | "done" | "error";
  error?: string;
};

const thumb = (bucket: MediaBucket, row: MediaRow) => (bucket === "media" ? `/media/${row.key}` : `/media-private/${row.id}`);

async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("That file could not be read as an image.");
  const { w, h } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob || blob.type !== "image/webp") throw new Error("This browser could not convert the image. Try another browser.");
  return { blob, w, h };
}

function send(blob: Blob, bucket: MediaBucket, w: number, h: number, onProgress: (p: number) => void) {
  return new Promise<{ id: number; url: string }>((resolve, reject) => {
    const form = new FormData();
    form.set("file", blob, "image.webp");
    form.set("bucket", bucket);
    form.set("width", String(w));
    form.set("height", String(h));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onerror = () => reject(new Error("The upload failed. Check your connection and try again."));
    xhr.onload = () => {
      let body: { id?: number; url?: string; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.id && body.url) resolve({ id: body.id, url: body.url });
      else reject(new Error(body.error || "The image could not be saved. Try again."));
    };
    xhr.send(form);
  });
}

export function ImageDrop({
  name,
  bucket,
  max = MAX_IMAGES,
  initial = [],
  onChange
}: {
  name: string;
  bucket: MediaBucket;
  max?: number;
  initial?: MediaRow[];
  /** Called with the uploaded images, in order, whenever they change (for live previews). */
  onChange?: (images: { id: number; src: string }[]) => void;
}) {
  const [items, setItems] = useState<Item[]>(() =>
    initial.map((r) => ({ uid: `i${r.id}`, id: r.id, src: thumb(bucket, r), name: `Image ${r.id}`, status: "done" as const }))
  );
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [over, setOver] = useState(false);
  const [notice, setNotice] = useState("");
  const [dragUid, setDragUid] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onChange?.(items.filter((it) => it.status === "done" && it.id).map((it) => ({ id: it.id!, src: it.src })));
    // Only the items matter; callers needn't memoise onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const patch = (uid: string, p: Partial<Item>) => setItems((cur) => cur.map((it) => (it.uid === uid ? { ...it, ...p } : it)));

  async function add(files: File[]) {
    setNotice("");
    const room = max - items.length;
    if (room <= 0) return setNotice(`You can add up to ${max} images.`);
    if (files.length > room) setNotice(`Only the first ${room} image${room === 1 ? "" : "s"} were added. The limit is ${max}.`);
    for (const file of files.slice(0, room)) {
      const uid = crypto.randomUUID();
      const problem = checkOriginal(file);
      if (problem) {
        setItems((cur) => [...cur, { uid, src: "", name: file.name, status: "error", error: problem }]);
        continue;
      }
      setItems((cur) => [...cur, { uid, src: URL.createObjectURL(file), name: file.name, status: "uploading" }]);
      try {
        const { blob, w, h } = await shrink(file);
        const res = await send(blob, bucket, w, h, (p) => setProgress((cur) => ({ ...cur, [uid]: p })));
        patch(uid, { id: res.id, status: "done" });
      } catch (e) {
        patch(uid, { status: "error", error: (e as Error).message });
      }
    }
  }

  const move = (from: number, to: number) =>
    setItems((cur) => {
      if (to < 0 || to >= cur.length) return cur;
      const next = [...cur];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });
  const remove = (uid: string) => setItems((cur) => cur.filter((it) => it.uid !== uid));

  return (
    <div className="space-y-3">
      {items
        .filter((it) => it.status === "done" && it.id)
        .map((it) => (
          <input key={it.uid} type="hidden" name={name} value={it.id} />
        ))}
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setOver(false);
          void add([...e.dataTransfer.files]);
        }}
        className={cx(
          "flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm text-muted",
          over ? "border-sea bg-raised" : "border-line bg-surface"
        )}
      >
        <p>Drop images here, or</p>
        <Button type="button" size="sm" disabled={items.length >= max} onClick={() => input.current?.click()}>
          Choose images
        </Button>
        <p className="text-xs">
          PNG, JPEG, WebP or GIF, up to 10 MB each. {items.length} of {max} added.
        </p>
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="hidden"
          data-testid="image-drop-input"
          onChange={(e) => {
            void add([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
      </div>
      {notice && (
        <p role="status" className="text-sm text-alert">
          {notice}
        </p>
      )}
      {items.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <li
              key={it.uid}
              draggable={it.status === "done"}
              onDragStart={() => setDragUid(it.uid)}
              onDragOver={(e) => {
                if (dragUid) e.preventDefault();
              }}
              onDrop={(e) => {
                if (!dragUid) return;
                e.preventDefault();
                e.stopPropagation();
                const from = items.findIndex((x) => x.uid === dragUid);
                if (from >= 0) move(from, i);
                setDragUid(null);
              }}
              className="rounded-lg border border-line bg-surface p-2"
            >
              {it.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.src} alt={it.name} className="aspect-video w-full rounded object-cover" />
              ) : (
                <div className="aspect-video w-full rounded bg-raised" />
              )}
              <p className="mt-2 truncate text-xs text-muted">{it.name}</p>
              {it.status === "uploading" && (
                <progress className="mt-1 w-full" value={progress[it.uid] ?? 0} max={1} aria-label={`Uploading ${it.name}`} />
              )}
              {it.status === "error" && (
                <p role="alert" className="mt-1 text-xs text-alert">
                  {it.error}
                </p>
              )}
              <div className="mt-2 flex gap-1">
                <Button type="button" size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${it.name} up`}>
                  Up
                </Button>
                <Button type="button" size="sm" variant="ghost" disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${it.name} down`}>
                  Down
                </Button>
                <Button type="button" size="sm" variant="ghost" className="ml-auto" onClick={() => remove(it.uid)} aria-label={`Remove ${it.name}`}>
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
