import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

// Phone photos are routinely 4–12MB and sometimes HEIC/`image/jpg`, which the
// upload endpoint rightly rejects. Normalise every picked file to a reasonably
// sized JPEG before it leaves the browser so a normal camera roll photo works.
const MAX_INPUT_BYTES = 20 * 1024 * 1024;
// Leave room for base64 and JSON within Vercel's 4.5 MB request body limit.
const MAX_OUTPUT_BYTES = 3 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.9;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This picture could not be read. Try a JPG, PNG or WEBP file."));
    };
    image.src = url;
  });
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(blob);
  });
}

async function prepareImage(file: File): Promise<{ dataBase64: string; contentType: string }> {
  // Small animated GIFs stay untouched so the animation survives.
  if (file.type === "image/gif" && file.size <= 2 * 1024 * 1024) {
    return { dataBase64: await blobToBase64(file), contentType: "image/gif" };
  }

  const image = await loadImage(file);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw new Error("This picture could not be read. Try a JPG, PNG or WEBP file.");

  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare this picture. Try another file.");
  // Product photos are shown on light cards; flatten any transparency to white.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, targetWidth, targetHeight);
  context.drawImage(image, 0, 0, targetWidth, targetHeight);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
  );
  if (!blob) throw new Error("Could not prepare this picture. Try another file.");
  if (blob.size > MAX_OUTPUT_BYTES) {
    throw new Error("This picture is too large even after resizing. Try a smaller image.");
  }

  return { dataBase64: await blobToBase64(blob), contentType: "image/jpeg" };
}

/**
 * Product image field: paste an image URL or pick a picture from the device
 * (resized in the browser, uploaded to Supabase Storage, URL filled in
 * automatically).
 */
export function ImagePicker({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const upload = trpc.products.uploadImage.useMutation({
    onSuccess: (data) => {
      onChange(data.url);
      toast.success("Image uploaded.");
    },
    onError: (error) => toast.error(error.message || "Upload failed."),
    onSettled: () => setUploading(false),
  });

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      toast.error("Image must be smaller than 20MB.");
      return;
    }
    setUploading(true);
    try {
      const { dataBase64, contentType } = await prepareImage(file);
      const filename = file.name.replace(/\.[^.]+$/, "") + (contentType === "image/gif" ? ".gif" : ".jpg");
      upload.mutate({ filename, contentType, dataBase64 });
    } catch (error) {
      setUploading(false);
      toast.error(error instanceof Error ? error.message : "Could not read the file.");
    }
  };

  const showPreview = value.trim().startsWith("http") || value.trim().startsWith("data:image");

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a39b90]" />
          <input
            className="w-full rounded-lg border border-black/15 bg-white py-2.5 pl-9 pr-3 text-sm font-normal normal-case tracking-normal outline-none placeholder:text-[#a39b90] focus:border-[#a4824e]"
            autoComplete="off"
            placeholder="https:// or upload from device →"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            pickFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading || upload.isPending}
          title="Select from device"
          className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-lg bg-[#1a1a18] text-white transition-colors hover:bg-[#322f29] disabled:opacity-50"
        >
          {uploading || upload.isPending ? <Loader2 size={17} className="animate-spin" /> : <ImagePlus size={17} />}
        </button>
      </div>
      {showPreview ? (
        <div className="relative mt-3 inline-block">
          <img src={value} alt="Product preview" className="h-24 w-20 rounded-xl border border-black/10 object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove image"
            className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-[#151515] text-white"
          >
            <X size={12} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
