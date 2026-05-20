import { Link } from "react-router";
import { Fuel, Gauge, Settings2, Calendar, MapPin, Eye, Phone, Scale, Check, Images } from "lucide-react";
import { useState } from "react";
import LeadForm from "./LeadForm";
import { useCompareCars } from "./CompareBar";
import { generateCarSlug } from "@/lib/seo";

interface Car {
  id: number; brand: string; model: string; variant: string; year: number;
  price: string; kmDriven: number; fuelType: string; transmission: string;
  ownership: number; registrationCity: string | null; images: string[] | null;
  status: string; dealerName?: string | null; dealerId?: number | null;
  featured?: boolean; bodyType?: string | null; sellerType?: string | null;
}

interface CarCardProps {
  car: Car;
  compact?: boolean;
}

export function CarImage({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  const [err, setErr] = useState(false);
  if (err || !src) {
    return (
      <div className={`${className || ""} bg-gray-100 flex items-center justify-center`}>
        <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h8m-8 5h4m-4 4h8M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
        </svg>
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setErr(true)} />;
}

export default function CarCard({ car, compact }: CarCardProps) {
  const [leadOpen, setLeadOpen] = useState(false);
  const { add, remove, isInCompare } = useCompareCars();
  const [inCompare, setInCompare] = useState(isInCompare(car.id));
  const [imgLoaded, setImgLoaded] = useState(false);
  const seoSlug = generateCarSlug(car);

  const images: string[] = car.images && Array.isArray(car.images) ? car.images.filter(Boolean) : [];
  const image = images.length > 0 ? images[0] : null;
  const price = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(car.price));

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) { remove(car.id); setInCompare(false); }
    else { const ok = add(car.id); if (ok) setInCompare(true); }
  };

  return (
    <>
      <div className="group bg-white rounded-[16px] overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 tap-scale">
        <Link to={`/buy-used-car-details/${seoSlug}`} className="relative block overflow-hidden">
          {/* Image container */}
          <div className={`${compact ? "aspect-[4/3]" : "aspect-[16/10]"} overflow-hidden bg-gray-100 relative`}>
            {/* Skeleton while loading */}
            {!imgLoaded && (
              <div className="absolute inset-0 skeleton z-10" />
            )}
            {image ? (
              <CarImage
                src={image}
                alt={`${car.brand} ${car.model}`}
                className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              />
            ) : (
              <CarImage src={null} alt="" className="w-full h-full" />
            )}
            {/* Preload helper */}
            {image && (
              <img
                src={image}
                className="sr-only"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgLoaded(true)}
                alt=""
              />
            )}

            {/* Badges */}
            {car.featured && (
              <span className="absolute top-2.5 left-2.5 bg-[#F97316] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm z-10">
                Featured
              </span>
            )}
            {car.status !== "available" && (
              <span className="absolute top-2.5 right-2.5 bg-gray-900/80 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize z-10">
                {car.status}
              </span>
            )}
            {car.sellerType === "individual" ? (
              <span className="absolute top-2.5 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm z-10">
                Individual Seller
              </span>
            ) : (
              <span className="absolute top-2.5 left-1/2 -translate-x-1/2 bg-[#F97316]/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm z-10">
                Dealer Listed
              </span>
            )}

            {/* Year badge */}
            <span className="absolute bottom-2.5 left-2.5 bg-white/90 backdrop-blur-sm text-gray-700 text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm z-10">
              <Calendar className="w-3 h-3 text-[#F97316]" />{car.year}
            </span>

            {/* Photo count */}
            {images.length > 1 && (
              <span className="absolute bottom-2.5 right-2.5 bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 z-10">
                <Images className="w-3 h-3" />
                {images.length}
              </span>
            )}

            {/* Compare button */}
            {!compact && car.status === "available" && (
              <button
                onClick={handleCompare}
                className={`absolute top-2.5 right-2.5 p-1.5 rounded-full backdrop-blur-sm transition-all z-10 ${
                  inCompare
                    ? "bg-[#F97316] text-white shadow-sm"
                    : "bg-white/80 text-gray-600 hover:bg-white shadow-sm"
                }`}
              >
                {inCompare ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </Link>

        {/* Card Content */}
        <div className="p-3">
          <Link to={`/buy-used-car-details/${seoSlug}`} className="block">
            <h3 className="font-semibold text-[13px] text-gray-900 leading-tight truncate">
              {car.brand} {car.model} <span className="text-gray-500 font-normal">{car.variant}</span>
            </h3>
          </Link>

          <p className="text-[15px] font-bold text-[#F97316] mt-1 mb-2.5">{price}</p>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mb-3">
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <Gauge className="w-3 h-3 text-gray-400 flex-shrink-0" />
              {car.kmDriven.toLocaleString()} km
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 capitalize">
              <Fuel className="w-3 h-3 text-gray-400 flex-shrink-0" />
              {car.fuelType}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 capitalize">
              <Settings2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
              {car.transmission}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
              {car.registrationCity || "N/A"}
            </div>
          </div>

          {/* Dealer + Ownership */}
          <div className="flex items-center justify-between border-t border-gray-50 pt-2 mb-3">
            <span className="text-[10px] text-gray-400 truncate max-w-[70%]">
              {car.sellerType === "individual"
                ? "Individual Seller"
                : car.dealerName ? `Listed by ${car.dealerName}` : "Verified Dealer"}
            </span>
            <span className="text-[10px] text-gray-400">{car.ownership}st Owner</span>
          </div>

          {/* Action Buttons */}
          {!compact && (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to={`/buy-used-car-details/${seoSlug}`}
                className="flex items-center justify-center gap-1 py-2 text-[11px] font-medium text-gray-700 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-100"
              >
                <Eye className="w-3.5 h-3.5" />
                Details
              </Link>
              <button
                onClick={() => setLeadOpen(true)}
                className="flex items-center justify-center gap-1 py-2 text-[11px] font-medium text-white bg-[#F97316] rounded-xl hover:bg-[#ea580c] transition-colors shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                Contact Dealer
              </button>
            </div>
          )}
        </div>
      </div>
      <LeadForm
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        carId={car.id}
        carTitle={`${car.brand} ${car.model} ${car.variant}`}
        dealerId={car.dealerId || undefined}
        dealerName={car.dealerName || undefined}
        sourcePage={`/car/${car.id}`}
      />
    </>
  );
}
