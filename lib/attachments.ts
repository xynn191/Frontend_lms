export type MaterialAttachment = {
  url: string;
  filename: string;
  file_type?: "image" | "document" | "other";
  size?: number;
};

/**
 * Safely parse attachment raw string from DB.
 * Handles both JSON array of MaterialAttachment and legacy single-URL string.
 */
export function parseAttachments(raw?: string): MaterialAttachment[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  try {
    if (trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => {
            if (typeof item === "string") {
              const filename = item.split("/").pop() || "Lampiran";
              const isImg = /\.(png|jpe?g|webp|gif|svg)$/i.test(filename);
              return {
                url: item,
                filename,
                file_type: isImg ? ("image" as const) : ("document" as const),
              };
            }
            const url = item.url || "";
            const filename = item.filename || url.split("/").pop() || "Lampiran";
            const isImg =
              item.file_type === "image" ||
              /\.(png|jpe?g|webp|gif|svg)$/i.test(filename) ||
              /\.(png|jpe?g|webp|gif|svg)$/i.test(url);
            return {
              url,
              filename,
              file_type: isImg ? ("image" as const) : ("document" as const),
              size: item.size,
            };
          })
          .filter((it) => !!it.url);
      }
    }
  } catch {
    // Fallback if JSON.parse fails
  }

  const filename = trimmed.split("/").pop() || "Lampiran";
  const isImg = /\.(png|jpe?g|webp|gif|svg)$/i.test(filename);
  return [
    {
      url: trimmed,
      filename,
      file_type: isImg ? "image" : "document",
    },
  ];
}

/**
 * Serializes attachment list to string for DB storage.
 */
export function serializeAttachments(items: MaterialAttachment[]): string {
  if (!items || items.length === 0) return "";
  return JSON.stringify(items);
}
