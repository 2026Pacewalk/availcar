export function generateCarSlug(car: {
  id: number; brand: string; model: string; variant: string;
  year: number; fuelType: string; transmission: string;
  registrationCity?: string | null; sellerType?: string;
}): string {
  const city = (car.registrationCity || "india").toLowerCase().replace(/\s+/g, "-");
  const brand = car.brand.toLowerCase().replace(/\s+/g, "-");
  const model = car.model.toLowerCase().replace(/\s+/g, "-");
  const variant = car.variant.toLowerCase().replace(/\s+/g, "-");
  const fuel = car.fuelType.toLowerCase();
  const trans = car.transmission.toLowerCase();
  return `used-${brand}-${model}-${variant}-${fuel}-${trans}-cars-${city}_${car.id}`;
}

export function generateSEOTitle(car: {
  brand: string; model: string; variant: string;
  year: number; fuelType: string; transmission: string;
  registrationCity?: string | null; price: string;
}): string {
  const city = car.registrationCity || "India";
  const price = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(car.price));
  return `Used ${car.year} ${car.brand} ${car.model} ${car.variant} ${car.fuelType} ${car.transmission} Car in ${city} at ${price} - Availcar`;
}

export function generateSEODescription(car: {
  brand: string; model: string; variant: string;
  year: number; fuelType: string; transmission: string;
  registrationCity?: string | null; kmDriven: number; sellerType?: string;
}): string {
  const city = car.registrationCity || "India";
  const sellerLabel = car.sellerType === "individual" ? "individual owner" : "dealer";
  return `Explore ${sellerLabel} listed used ${car.year} ${car.brand} ${car.model} ${car.variant} in ${city}. Check price, ${car.kmDriven.toLocaleString()} KM driven, ${car.fuelType} fuel type, ${car.transmission} transmission, images, EMI and contact seller on Availcar.`;
}

export function generateImageAlt(car: {
  brand: string; model: string; variant: string;
  year: number; registrationCity?: string | null;
}, index: number): string {
  const city = car.registrationCity || "India";
  return `Second hand ${car.year} ${car.brand} ${car.model} ${car.variant} image ${index + 1} for sale in ${city}`;
}

export function generateCanonicalUrl(car: {
  id: number; brand: string; model: string; variant: string;
  year: number; registrationCity?: string | null;
}): string {
  const city = (car.registrationCity || "india").toLowerCase().replace(/\s+/g, "-");
  const brand = car.brand.toLowerCase().replace(/\s+/g, "-");
  const model = car.model.toLowerCase().replace(/\s+/g, "-");
  const variant = car.variant.toLowerCase().replace(/\s+/g, "-");
  return `/used-cars/${city}/${brand}-${model}-${variant}-${car.year}-${car.id}`;
}

export function extractIdFromSlug(slug: string): number | null {
  const match = slug.match(/_(\d+)$/);
  return match ? Number(match[1]) : null;
}

export function formatPrice(price: string | number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(price));
}

export function calculateEMI(price: number, rate: number = 9.5, tenure: number = 5): number {
  const principal = price * 0.8; // 80% financed
  const monthlyRate = rate / 12 / 100;
  const months = tenure * 12;
  if (monthlyRate === 0) return principal / months;
  return Math.round(
    (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1)
  );
}

export function timeAgo(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Posted today";
  if (diffDays === 1) return "Posted yesterday";
  if (diffDays < 7) return `Posted ${diffDays} days ago`;
  if (diffDays < 30) return `Posted ${Math.floor(diffDays / 7)} weeks ago`;
  return `Posted ${Math.floor(diffDays / 30)} months ago`;
}
