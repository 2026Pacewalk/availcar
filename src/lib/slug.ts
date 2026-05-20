export function slugify(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function generateDealerUrl(name: string, city: string, id: number): string {
  return `/dealer/${slugify(city)}/${slugify(name)}-${id}`;
}
