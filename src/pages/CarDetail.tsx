import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import CarCard from "@/components/CarCard";
import LeadLockForm from "@/components/LeadLockForm";
import EMICalculator from "@/components/EMICalculator";
import BottomSheet from "@/components/BottomSheet";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CarInspectionChecklist from "@/components/CarInspectionChecklist";
import { useCompareCars } from "@/components/CompareBar";
import {
  generateCarSlug, generateSEOTitle, generateSEODescription, generateImageAlt,
  generateCanonicalUrl, formatPrice, calculateEMI, timeAgo
} from "@/lib/seo";
import {
  ChevronRight, ChevronLeft, ChevronDown, ChevronUp, Phone, Heart, Share2,
  Scale, Car, Calendar, Fuel, Settings2, User, MapPin, Shield, CheckCircle,
  Check, AlertTriangle, Clock, Bookmark, Flag, CreditCard, MessageCircle,
  Building2, Gauge, Paintbrush, Ruler, BadgeCheck, Eye, TrendingDown,
  Wallet, Zap, Star, X, Navigation, ExternalLink, Gauge as GaugeIcon
} from "lucide-react";

/* ─── Feature category map ─── */
const FEATURE_CATEGORIES: Record<string, string[]> = {
  "Comfort & Convenience": ["Power Steering", "Power Windows", "Central Locking", "Climate Control", "Rear AC Vents", "Cruise Control", "Keyless Entry", "Push Button Start", "Ventilated Seats", "Electric Mirrors"],
  "Interior": ["Leather Seats", "Sunroof", "Panoramic Sunroof", "Ambient Lighting", "Digital Display"],
  "Exterior": ["Alloy Wheels", "Fog Lamps", "LED Headlights", "Rear Spoiler", "Roof Rails", "Chrome Accents"],
  "Safety": ["ABS", "Airbags", "EBD", "ESC", "Hill Hold Assist", "Traction Control", "ISOFIX Mounts", "Reverse Camera", "Parking Sensors", "360 Camera", "ADAS"],
  "Infotainment": ["Music System", "Bluetooth", "Apple CarPlay", "Android Auto", "Navigation", "Wireless Charging"],
  "Smart Features": ["Wireless Charging", "Push Button Start", "Keyless Entry", "ADAS"],
};

function categorizeFeatures(features: string[]): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const used = new Set<string>();
  for (const [cat, items] of Object.entries(FEATURE_CATEGORIES)) {
    const matched = items.filter(f => features.some(gf => gf.toLowerCase().includes(f.toLowerCase()) || f.toLowerCase().includes(gf.toLowerCase())));
    if (matched.length) { result[cat] = matched; matched.forEach(m => used.add(m)); }
  }
  // Uncategorized
  const uncategorized = features.filter(f => ![...used].some(u => f.toLowerCase().includes(u.toLowerCase())));
  if (uncategorized.length) result["Other Features"] = uncategorized;
  return result;
}

/* ─── FAQ Data ─── */
function getFAQs(car: any) {
  const p = formatPrice(car.price);
  return [
    { q: `Is this ${car.brand} ${car.model} still available?`, a: `Yes, this ${car.year} ${car.brand} ${car.model} ${car.variant} is currently ${car.status === "available" ? "available for sale" : "marked as reserved/sold"}. We recommend contacting the ${car.sellerType === "individual" ? "seller" : "dealer"} to confirm availability.` },
    { q: `Can I get a loan for this used car?`, a: `Yes, you can apply for a used car loan. The estimated EMI starts at ${formatPrice(calculateEMI(Number(car.price)))}/month. Use our EMI calculator to check different loan tenure options.` },
    { q: `How many owners has this car had?`, a: `This ${car.brand} ${car.model} has had ${car.ownership} owner${Number(car.ownership) > 1 ? "s" : ""}. You can verify the ownership history by checking the Registration Certificate (RC).` },
    { q: `Is the insurance active?`, a: car.insuranceValidity ? `The insurance validity is mentioned as ${car.insuranceValidity}. We recommend verifying the current insurance status directly with the ${car.sellerType === "individual" ? "seller" : "dealer"}.` : `Insurance details are not specified. Please confirm with the ${car.sellerType === "individual" ? "seller" : "dealer"}.` },
    { q: `Can I negotiate the price?`, a: `Yes, you can negotiate the price with the ${car.sellerType === "individual" ? "seller" : "dealer"}. The listed price is ${p} but most sellers are open to reasonable offers.` },
    { q: `Can I inspect the car before purchase?`, a: `Absolutely! We strongly recommend inspecting the car physically before making any payment. Check the engine, bodywork, tyres, interiors, and take a test drive.` },
    { q: `Is the ${car.sellerType === "individual" ? "seller" : "dealer"} verified?`, a: `${car.dealerName || "This seller"} is ${car.dealerVerified ? "a verified" : "an"} ${car.sellerType === "individual" ? "individual seller" : "dealer"} on Availcar. ${car.dealerVerified ? "Verified dealers undergo document verification." : "Please verify documents before purchase."}` },
  ];
}

/* ─── Overview spec icons ─── */
function OverviewItem({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3 border border-gray-100 hover:shadow-sm hover:border-gray-200 transition-all">
      <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-[#F97316]" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-xs font-semibold text-gray-900 capitalize truncate">{value || "N/A"}</p>
      </div>
    </div>
  );
}

export default function CarDetail() {
  const { id, slug } = useParams<{ id?: string; slug?: string }>();
  const carId = id ? Number(id) : slug ? Number(slug.match(/_(\d+)$/)?.[1]) : 0;
  const [leadOpen, setLeadOpen] = useState(false);
  const [loanOpen, setLoanOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [saved, setSaved] = useState(false);
  const [revealedContact, setRevealedContact] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [expandedFeature, setExpandedFeature] = useState<string | null>(null);
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [showPriceAnalysis, setShowPriceAnalysis] = useState(true);
  const [viewSeller, setViewSeller] = useState(false);
  const [showFuelCalc, setShowFuelCalc] = useState(false);
  const [fuelKm, setFuelKm] = useState("");

  /* ─── Data Fetching ─── */
  const [car, setCar] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [carError, setCarError] = useState<string | null>(null);

  useEffect(() => {
    if (carId <= 0) { setIsLoading(false); return; }
    fetch(`/api/car-dbg/${carId}`).then(r => r.json())
      .then(data => { setCar(data.car || null); setIsLoading(false); })
      .catch(e => { setCarError(e.message); setIsLoading(false); });
  }, [carId]);

  const { data: similarCars } = trpc.car.list.useQuery({ status: "available", limit: 4, page: 1, brand: car?.brand, excludeId: carId }, { enabled: !!car });
  const { data: sameBudgetCars } = trpc.car.list.useQuery({ status: "available", limit: 4, page: 1, minPrice: car ? Number(car.price) * 0.7 : undefined, maxPrice: car ? Number(car.price) * 1.3 : undefined, excludeId: carId }, { enabled: !!car });
  const { add: addToCompare, remove: removeFromCompare, isInCompare } = useCompareCars();
  const [inCompare, setInCompare] = useState(carId ? isInCompare(carId) : false);

  /* ─── SEO ─── */
  useEffect(() => {
    if (car) { document.title = generateSEOTitle(car); const m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute("content", generateSEODescription(car)); }
    return () => { document.title = "Availcar - Used Cars Marketplace"; };
  }, [car]);

  useEffect(() => { if (car) { try { const v = JSON.parse(localStorage.getItem("recentlyViewed") || "[]") as number[]; localStorage.setItem("recentlyViewed", JSON.stringify([car.id, ...v.filter((x: number) => x !== car.id)].slice(0, 10))); } catch {} } }, [car]);

  /* ─── Handlers ─── */
  const handleShare = useCallback(async () => {
    if (!car) return; const url = `${window.location.origin}/buy-used-car-details/${generateCarSlug(car)}`;
    if (navigator.share) { try { await navigator.share({ title: document.title, url }); } catch {} }
    else { try { await navigator.clipboard.writeText(url); } catch {} }
  }, [car]);

  const handleCompareToggle = () => { if (inCompare) { removeFromCompare(carId); setInCompare(false); } else { const ok = addToCompare(carId); if (ok) setInCompare(true); } };
  const handleSaveToggle = () => setSaved(!saved);
  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => { const d = touchStart - e.changedTouches[0].clientX; if (Math.abs(d) > 50) { if (d > 0 && currentImage < images.length - 1) setCurrentImage(c => c + 1); else if (d < 0 && currentImage > 0) setCurrentImage(c => c - 1); } };

  if (isLoading) return (<div className="min-h-screen bg-white"><Navbar /><div className="pt-20 flex justify-center py-32"><div className="w-8 h-8 border-3 border-[#F97316] border-t-transparent rounded-full animate-spin" /></div></div>);
  if (!car) return (<div className="min-h-screen bg-white"><Navbar /><div className="pt-20 max-w-7xl mx-auto px-4 py-16 text-center"><Car className="w-16 h-16 text-gray-200 mx-auto mb-4" /><h2 className="text-xl font-bold text-gray-900 mb-2">Car Not Found</h2><p className="text-gray-500 text-sm">This listing may have been removed or sold.</p><Link to="/cars" className="mt-4 text-[#F97316] text-sm font-medium">Browse all cars</Link></div></div>);

  const price = formatPrice(car.price);
  const emi = calculateEMI(Number(car.price));
  const features: string[] = Array.isArray(car.features) ? car.features : [];
  const images: string[] = Array.isArray(car.images) ? car.images.filter(Boolean) : [];
  const seoSlug = generateCarSlug(car);
  const canonicalUrl = generateCanonicalUrl(car);
  const sellerLabel = car.sellerType === "individual" ? "Individual Seller" : "Dealer Listed";
  const sellerTitle = car.sellerType === "individual" ? "Contact Seller" : "Contact Dealer";
  const freshness = timeAgo(car.createdAt);
  const categorizedFeatures = categorizeFeatures(features);
  const faqs = getFAQs(car);

  // Price analysis (mock AI)
  const avgMarketPrice = Number(car.price) * 1.05;
  const priceDiff = ((Number(car.price) - avgMarketPrice) / avgMarketPrice * 100);
  const priceLabel = priceDiff < -5 ? { text: "Great Price", color: "text-green-600", bg: "bg-green-50" } : priceDiff < 5 ? { text: "Fair Price", color: "text-blue-600", bg: "bg-blue-50" } : { text: "Above Market", color: "text-amber-600", bg: "bg-amber-50" };

  // Ownership cost
  const yearlyFuelCost = Math.round((Number(car.price) / 10000) * 85 * 12);
  const yearlyInsurance = Math.round(Number(car.price) * 0.035);
  const yearlyMaintenance = Math.round(Number(car.price) * 0.02);

  // Schema
  const vehicleSchema = { "@context": "https://schema.org", "@type": "Vehicle", name: `${car.year} ${car.brand} ${car.model} ${car.variant}`, brand: { "@type": "Brand", name: car.brand }, model: car.model, vehicleConfiguration: car.variant, fuelType: car.fuelType, vehicleTransmission: car.transmission, mileageFromOdometer: { "@type": "QuantitativeValue", value: car.kmDriven, unitCode: "KMT" }, color: car.color, bodyType: car.bodyType, productionDate: String(car.year), offers: { "@type": "Offer", price: car.price, priceCurrency: "INR", availability: car.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }, seller: { "@type": "Organization", name: car.dealerName || "Availcar Seller" } };
  const breadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${window.location.origin}/` }, { "@type": "ListItem", position: 2, name: "Used Cars", item: `${window.location.origin}/cars` }, { "@type": "ListItem", position: 3, name: `${car.brand} ${car.model}`, item: `${window.location.origin}${canonicalUrl}` }] };
  const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };

  return (
    <div className="min-h-screen bg-white">
      <title>{document.title}</title>
      <meta name="description" content={generateSEODescription(car)} />
      <link rel="canonical" href={`${window.location.origin}${canonicalUrl}`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <Navbar />

      <div className="pt-16 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 py-3">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-4 overflow-x-auto scrollbar-hide" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-gray-900 shrink-0">Home</Link><ChevronRight className="w-3 h-3 shrink-0" />
            <Link to="/cars" className="hover:text-gray-900 shrink-0">Used Cars</Link><ChevronRight className="w-3 h-3 shrink-0" />
            <Link to={`/cars?brand=${car.brand}`} className="hover:text-gray-900 shrink-0">{car.brand}</Link><ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-gray-900 truncate">{car.model} {car.variant}</span>
          </nav>

          {/* Image Gallery */}
          <div className="relative rounded-2xl overflow-hidden bg-gray-100 aspect-[16/10] md:aspect-[16/9] mb-2" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            {images.length > 0 ? (
              <img src={images[currentImage]} alt={generateImageAlt(car, currentImage)} className="w-full h-full object-cover" loading="eager" />
            ) : <div className="w-full h-full flex items-center justify-center bg-gray-200"><Car className="w-20 h-20 text-gray-300" /></div>}

            {/* Badges */}
            <div className="absolute top-3 left-3 flex gap-2">
              {car.featured && <span className="bg-[#F97316] text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">Featured</span>}
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm ${car.sellerType === "individual" ? "bg-blue-500 text-white" : "bg-gray-900 text-white"}`}>{sellerLabel}</span>
            </div>
            <div className="absolute top-3 right-3 flex gap-2">
              <button onClick={handleCompareToggle} className={`p-2.5 rounded-full backdrop-blur-sm transition-colors ${inCompare ? "bg-[#F97316] text-white" : "bg-white/90 text-gray-700 shadow-sm"}`}><Scale className="w-4 h-4" /></button>
              <button onClick={handleSaveToggle} className={`p-2.5 rounded-full backdrop-blur-sm transition-colors ${saved ? "bg-red-500 text-white" : "bg-white/90 text-gray-700 shadow-sm"}`}><Heart className={`w-4 h-4 ${saved ? "fill-white" : ""}`} /></button>
              <button onClick={handleShare} className="p-2.5 rounded-full bg-white/90 text-gray-700 shadow-sm"><Share2 className="w-4 h-4" /></button>
            </div>
            {car.dealerVerified && (
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1.5 shadow-sm">
                <Shield className="w-3.5 h-3.5 text-green-500" /><span className="text-[10px] font-semibold text-gray-700">Verified</span>
              </div>
            )}
            {images.length > 1 && (
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[11px] px-3 py-1 rounded-full font-medium">{currentImage + 1} / {images.length}</div>
            )}
            {images.length > 1 && currentImage > 0 && (
              <button onClick={() => setCurrentImage(c => c - 1)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-md"><ChevronLeft className="w-5 h-5 text-gray-700" /></button>
            )}
            {images.length > 1 && currentImage < images.length - 1 && (
              <button onClick={() => setCurrentImage(c => c + 1)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-md"><ChevronRight className="w-5 h-5 text-gray-700" /></button>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-hide">
              {images.map((img, i) => (
                <button key={i} onClick={() => setCurrentImage(i)} className={`w-18 h-14 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${i === currentImage ? "border-[#F97316] shadow-md" : "border-gray-200 opacity-70 hover:opacity-100"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}

          {/* Desktop: 2-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* ─── LEFT COLUMN ─── */}
            <div className="lg:col-span-8 space-y-5">

              {/* Title Bar */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-snug">{car.year} {car.brand} {car.model} {car.variant}</h1>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-gray-500"><MapPin className="w-3.5 h-3.5" />{car.registrationCity || "India"}</span>
                      <span className="text-gray-300">|</span>
                      <span className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3.5 h-3.5" />{freshness}</span>
                      <span className="text-gray-300">|</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${car.status === "available" ? "bg-green-50 text-green-600" : car.status === "reserved" ? "bg-yellow-50 text-yellow-600" : "bg-red-50 text-red-500"}`}>{car.status === "available" ? "Available" : car.status === "reserved" ? "Reserved" : "Sold"}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-2xl md:text-3xl font-bold text-gray-900">{price}</p>
                    <p className="text-xs text-gray-500 mt-0.5">EMI from <span className="text-[#F97316] font-semibold">{formatPrice(emi)}</span>/mo</p>
                  </div>
                </div>

                {/* Price Analysis Banner */}
                {showPriceAnalysis && (
                  <div className={`mt-4 rounded-xl p-3 flex items-center gap-3 ${priceLabel.bg}`}>
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0"><TrendingDown className={`w-5 h-5 ${priceLabel.color}`} /></div>
                    <div className="flex-1">
                      <p className={`text-sm font-bold ${priceLabel.color}`}>{priceLabel.text}</p>
                      <p className="text-[11px] text-gray-500">This car is priced {Math.abs(Math.round(priceDiff))}% {priceDiff < 0 ? "below" : "above"} market average</p>
                    </div>
                    <button onClick={() => setShowPriceAnalysis(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                  </div>
                )}
              </div>

              {/* ─── CAR OVERVIEW ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><Eye className="w-4 h-4 text-[#F97316]" />Car Overview</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <OverviewItem icon={Calendar} label="Registration Year" value={String(car.year)} />
                  <OverviewItem icon={Fuel} label="Fuel Type" value={car.fuelType} />
                  <OverviewItem icon={Gauge} label="KM Driven" value={`${car.kmDriven?.toLocaleString()} km`} />
                  <OverviewItem icon={User} label="Ownership" value={`${car.ownership}${Number(car.ownership) === 1 ? "st" : Number(car.ownership) === 2 ? "nd" : Number(car.ownership) === 3 ? "rd" : "th"} Owner`} />
                  <OverviewItem icon={Settings2} label="Transmission" value={car.transmission} />
                  <OverviewItem icon={Bookmark} label="Insurance" value={car.insuranceValidity || "Not Specified"} />
                  <OverviewItem icon={Ruler} label="Seats" value={car.bodyType === "suv" || car.bodyType === "muv" ? "7" : "5"} />
                  <OverviewItem icon={MapPin} label="RTO" value={car.rto || car.registrationCity || "N/A"} />
                  <OverviewItem icon={Zap} label="Engine" value={car.engine || "N/A"} />
                  <OverviewItem icon={GaugeIcon} label="Mileage" value={car.mileage || "N/A"} />
                  <OverviewItem icon={Paintbrush} label="Color" value={car.color} />
                  <OverviewItem icon={Car} label="Body Type" value={car.bodyType} />
                  <OverviewItem icon={Building2} label="Seller Type" value={car.sellerType === "individual" ? "Individual" : "Dealer"} />
                  <OverviewItem icon={Calendar} label="Listed On" value={new Date(car.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
                </div>
              </div>

              {/* ─── FEATURES ─── */}
              {features.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#F97316]" />Key Features</h2>
                  <div className="space-y-2">
                    {Object.entries(categorizedFeatures).map(([category, items]) => (
                      <div key={category} className="border border-gray-100 rounded-xl overflow-hidden">
                        <button onClick={() => setExpandedFeature(expandedFeature === category ? null : category)} className="w-full flex items-center justify-between px-4 py-3 bg-gray-50/50 hover:bg-gray-50 transition-colors">
                          <span className="text-sm font-semibold text-gray-800">{category} <span className="text-xs font-normal text-gray-400 ml-1">({items.length})</span></span>
                          {expandedFeature === category ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                        </button>
                        <div className={`overflow-hidden transition-all ${expandedFeature === category ? "max-h-[600px]" : "max-h-0"}`}>
                          <div className="grid grid-cols-2 gap-2 p-4">
                            {items.map((f, i) => (
                              <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                                <Check className="w-4 h-4 text-green-500 shrink-0" /><span>{f}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ─── SELLER TRUST ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-[#F97316]" />Seller Details</h2>
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-100 to-orange-50 flex items-center justify-center shrink-0">
                    {car.sellerType === "individual" ? <User className="w-7 h-7 text-[#F97316]" /> : <Building2 className="w-7 h-7 text-[#F97316]" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900">{car.dealerName || (car.sellerType === "individual" ? "Individual Seller" : "Verified Dealer")}</p>
                      {car.dealerVerified && <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1"><BadgeCheck className="w-3 h-3" />Verified</span>}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5"><MapPin className="w-3 h-3" />{car.registrationCity || "India"}</p>
                    <p className="text-xs text-gray-400 mt-1">Member since {new Date(car.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
                    {car.sellerType === "dealer" && car.dealerId && (
                      <Link to={`/dealer/${car.dealerId}`} className="text-xs text-[#F97316] font-medium mt-2 inline-flex items-center gap-1 hover:underline">View Dealer Profile <ExternalLink className="w-3 h-3" /></Link>
                    )}
                  </div>
                </div>
              </div>

              {/* ─── EMI CALCULATOR ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <EMICalculator price={Number(car.price)} />
              </div>

              {/* ─── OWNERSHIP COST ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><Wallet className="w-4 h-4 text-[#F97316]" />Estimated Ownership Cost (per year)</h2>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Fuel", value: formatPrice(yearlyFuelCost), sub: "~10,000 km/yr" },
                    { label: "Insurance", value: formatPrice(yearlyInsurance), sub: "Comprehensive" },
                    { label: "Maintenance", value: formatPrice(yearlyMaintenance), sub: "Servicing + parts" },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                      <p className="text-lg font-bold text-gray-900">{item.value}</p>
                      <p className="text-xs font-medium text-gray-600">{item.label}</p>
                      <p className="text-[10px] text-gray-400">{item.sub}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">*Estimates based on average usage. Actual costs may vary.</p>
              </div>

              {/* ─── FUEL COST CALCULATOR ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><Fuel className="w-4 h-4 text-[#F97316]" />Fuel Cost Calculator</h2>
                <div className="flex gap-3 mb-4">
                  <input value={fuelKm} onChange={e => setFuelKm(e.target.value.replace(/\D/g, ""))} placeholder="Monthly km (e.g. 1000)" className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#F97316]" />
                </div>
                {fuelKm && (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-500">Estimated Monthly Fuel Cost</p>
                        <p className="text-xl font-bold text-gray-900">
                          {formatPrice(Math.round((Number(fuelKm) / (Number(car.mileage?.match(/\d+/)?.[0]) || 15)) * (car.fuelType === "diesel" ? 90 : car.fuelType === "cng" ? 75 : 105)))}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">@{car.mileage || "15 kmpl"} | {car.fuelType === "diesel" ? "₹90/L" : car.fuelType === "cng" ? "₹75/kg" : "₹105/L"}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ─── INSPECTION CHECKLIST ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <CarInspectionChecklist />
              </div>

              {/* ─── SAFETY TIPS ─── */}
              <div className="bg-amber-50 rounded-2xl border border-amber-100 p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-2">Before You Buy</h3>
                    <ul className="text-xs text-gray-600 space-y-2">
                      {["Inspect the car physically before payment", "Verify RC, Insurance, PUC, Service History", "Get a trusted mechanic inspection", "Check for accident history & outstanding loans", "Test drive on different road conditions", "Verify seller identity matches ownership docs"].map(tip => (
                        <li key={tip} className="flex items-start gap-2"><Check className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* ─── SEO CONTENT ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-3">About Used {car.brand} {car.model} in {car.registrationCity || "India"}</h2>
                <div className="text-sm text-gray-600 leading-relaxed space-y-3">
                  <p>Looking for a used {car.year} {car.brand} {car.model} {car.variant} in {car.registrationCity || "India"}? This {car.fuelType} {car.transmission} car with {car.kmDriven?.toLocaleString()} km is listed by a {car.sellerType === "individual" ? "verified individual seller" : "verified dealer"} at {price}.</p>
                  <p>Used {car.brand} {car.model} cars are popular for their reliability. This {car.bodyType || "car"} comes with {features.slice(0, 6).join(", ")} and more. EMI starts at {formatPrice(emi)}/month.</p>
                  <h3 className="font-semibold text-gray-800 mt-4">Why Consider This Car?</h3>
                  <p>This {car.year} model offers excellent value with {car.kmDriven?.toLocaleString()} km driven and {car.ownership}st ownership. The {car.fuelType} engine with {car.transmission} transmission is ideal for {car.registrationCity || "city"} conditions.</p>
                  <h3 className="font-semibold text-gray-800 mt-4">Used {car.brand} {car.model} Price in {car.registrationCity || "India"}</h3>
                  <p>The price of used {car.brand} {car.model} in {car.registrationCity || "India"} ranges based on year, condition, and variant. This listing at {price} is {priceLabel.text.toLowerCase()} compared to market average.</p>
                </div>
              </div>

              {/* ─── FAQ ─── */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2"><MessageCircle className="w-4 h-4 text-[#F97316]" />Frequently Asked Questions</h2>
                <div className="space-y-2">
                  {faqs.map((faq, i) => (
                    <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                      <button onClick={() => setExpandedFAQ(expandedFAQ === i ? null : i)} className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors">
                        <span className="text-sm font-medium text-gray-800 pr-4">{faq.q}</span>
                        {expandedFAQ === i ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
                      </button>
                      <div className={`overflow-hidden transition-all ${expandedFAQ === i ? "max-h-96" : "max-h-0"}`}>
                        <p className="px-4 pb-3 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SIMILAR CARS ─── */}
              {similarCars?.items && similarCars.items.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Similar {car.brand} {car.model} Cars</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{similarCars.items.map((c: any) => <CarCard key={c.id} car={c} compact />)}</div>
                </div>
              )}
              {sameBudgetCars?.items && sameBudgetCars.items.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Same Budget Range Cars</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{sameBudgetCars.items.map((c: any) => <CarCard key={c.id} car={c} compact />)}</div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="bg-orange-50/50 rounded-2xl border border-orange-100 p-5">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-[#F97316] flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-1">Disclaimer</h3>
                    <p className="text-xs text-gray-500 leading-relaxed">Vehicle details are provided by the listing {car.sellerType === "individual" ? "seller" : "dealer"}. Please verify documents, condition, price, and availability before purchase. Availcar is a listing platform only and does not own, inspect, sell, or guarantee this vehicle.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── RIGHT COLUMN: Sticky Pricing Card ─── */}
            <div className="hidden lg:block lg:col-span-4">
              <div className="lg:sticky lg:top-20 space-y-4">

                {/* Price Card */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <p className="text-3xl font-bold text-gray-900 mb-0.5">{price}</p>
                  <p className="text-xs text-gray-500 mb-5">EMI from <span className="text-[#F97316] font-semibold">{formatPrice(emi)}</span>/month</p>

                  {/* Seller mini */}
                  <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-100 to-orange-50 flex items-center justify-center">
                      {car.sellerType === "individual" ? <User className="w-5 h-5 text-[#F97316]" /> : <Building2 className="w-5 h-5 text-[#F97316]" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#F97316] font-semibold uppercase tracking-wider">{sellerLabel}</p>
                      <p className="font-semibold text-gray-900 text-sm truncate">{car.dealerName || (car.sellerType === "individual" ? "Individual Seller" : "Verified Dealer")}</p>
                    </div>
                    {car.dealerVerified && <Shield className="w-4 h-4 text-green-500 shrink-0 ml-auto" />}
                  </div>

                  {/* CTA Buttons */}
                  <button onClick={() => setLeadOpen(true)} className="w-full py-3.5 bg-[#F97316] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#ea580c] transition-colors text-sm mb-2.5 shadow-sm">
                    <Phone className="w-4 h-4" />{sellerTitle}
                  </button>
                  {car.dealerMobile && (
                    <button onClick={() => setLeadOpen(true)} className="w-full py-3.5 bg-green-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-green-600 transition-colors text-sm mb-2.5 shadow-sm">
                      <MessageCircle className="w-4 h-4" />Chat on WhatsApp
                    </button>
                  )}
                  <button onClick={() => setLoanOpen(true)} className="w-full py-3.5 bg-gray-50 text-gray-700 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors text-sm border border-gray-200">
                    <CreditCard className="w-4 h-4" />Apply for Loan
                  </button>

                  {/* View Seller (after lead) */}
                  {revealedContact && (
                    <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                      <p className="text-xs text-gray-500">Contact Details</p>
                      <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-gray-400" /><span className="font-medium text-gray-900">+91 {car.dealerMobile}</span></div>
                      <div className="flex items-center gap-2 text-sm"><MessageCircle className="w-4 h-4 text-green-500" /><span className="font-medium text-gray-900">+91 {car.whatsappNumber || car.dealerMobile}</span></div>
                    </div>
                  )}
                </div>

                {/* Price Drop Alert */}
                <div className="bg-blue-50 rounded-2xl border border-blue-100 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shrink-0"><TrendingDown className="w-5 h-5 text-blue-500" /></div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Price Drop Alert</p>
                      <p className="text-xs text-gray-500">Get notified if price drops</p>
                    </div>
                    <button onClick={() => { setSaved(true); showToast("Price alert set!", "success"); }} className="ml-auto text-xs bg-blue-500 text-white px-3 py-1.5 rounded-lg font-medium">Set Alert</button>
                  </div>
                </div>

                {/* Insurance Warning */}
                {!car.insuranceValidity && (
                  <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Insurance Status Unknown</p>
                      <p className="text-xs text-gray-500">Please confirm insurance validity with the seller.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MOBILE STICKY BOTTOM BAR ─── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 p-2 md:hidden">
        <div className="flex items-center gap-2">
          <button onClick={handleSaveToggle} className={`p-3 rounded-xl ${saved ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500"}`}><Heart className={`w-5 h-5 ${saved ? "fill-current" : ""}`} /></button>
          <button onClick={handleCompareToggle} className={`p-3 rounded-xl ${inCompare ? "bg-orange-50 text-[#F97316]" : "bg-gray-100 text-gray-500"}`}><Scale className="w-5 h-5" /></button>
          <button onClick={() => setLoanOpen(true)} className="py-3 px-3 bg-gray-100 text-gray-700 font-semibold rounded-xl text-xs flex items-center gap-1 border border-gray-200"><CreditCard className="w-4 h-4" />Loan</button>
          <button onClick={() => setLeadOpen(true)} className="flex-1 py-3.5 bg-[#F97316] text-white font-bold rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] text-sm"><Phone className="w-4 h-4" />{sellerTitle}</button>
        </div>
      </div>

      <Footer />

      {/* Lead Bottom Sheet */}
      <LeadLockForm open={leadOpen} onClose={() => setLeadOpen(false)} onSuccess={() => setRevealedContact(true)} carId={carId} carTitle={`${car.brand} ${car.model} ${car.variant}`} dealerId={car.dealerId || undefined} dealerName={car.dealerName || undefined} sellerType={car.sellerType || "dealer"} dealerMobile={car.dealerMobile || undefined} sourcePage={canonicalUrl} />

      {/* Loan Bottom Sheet */}
      <BottomSheet open={loanOpen} onClose={() => setLoanOpen(false)} title="Apply for Car Loan">
        <div className="space-y-4">
          <p className="text-xs text-gray-500">Submit your details and our finance partners will contact you with the best loan offers.</p>
          <EMICalculator price={Number(car.price)} />
          <Link to="/car-loan" onClick={() => setLoanOpen(false)} className="block w-full py-3 bg-[#F97316] text-white font-semibold rounded-xl text-center text-sm">Go to Car Loan Page</Link>
        </div>
      </BottomSheet>
    </div>
  );
}
