import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import CarCard from "@/components/CarCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Search, ChevronRight, MapPin, Shield, Star, Zap, Users, Award,
  ArrowRight, ArrowLeft, Wallet, CarFront, Scale, Phone, CreditCard, Tag,
  Fuel, Settings2, Gauge, Calendar
} from "lucide-react";

const bodyTypes = [
  { key: "suv", label: "SUV", image: "/cats/cat-suv.jpg" },
  { key: "hatchback", label: "Hatchback", image: "/cats/cat-hatchback.jpg" },
  { key: "sedan", label: "Sedan", image: "/cats/cat-sedan.jpg" },
  { key: "luxury", label: "Luxury", image: "/cats/cat-luxury.jpg" },
  { key: "muv", label: "MUV", image: "/cats/cat-dealer.jpg" },
];

const cities = [
  { name: "Chandigarh", image: "/cities/chandigarh.jpg" },
  { name: "Mohali", image: "/cities/mohali.jpg" },
  { name: "Zirakpur", image: "/cities/zirakpur.jpg" },
  { name: "Panchkula", image: "/cities/panchkula.jpg" },
  { name: "Delhi", image: "/cities/delhi.jpg" },
  { name: "Ludhiana", image: "/cities/ludhiana.jpg" },
  { name: "Jalandhar", image: "/cities/jalandhar.jpg" },
  { name: "Amritsar", image: "/cities/amritsar.jpg" },
];

const budgets = [
  { label: "Under 3 Lakh", min: 0, max: 300000 },
  { label: "3 - 5 Lakh", min: 300000, max: 500000 },
  { label: "5 - 8 Lakh", min: 500000, max: 800000 },
  { label: "8 - 12 Lakh", min: 800000, max: 1200000 },
  { label: "12 - 20 Lakh", min: 1200000, max: 2000000 },
  { label: "Above 20 Lakh", min: 2000000, max: 999999999 },
];

const brandLogos: Record<string, string> = {
  Maruti: "/brands/maruti.png",
  Hyundai: "/brands/hyundai.png",
  Honda: "/brands/honda.png",
  Toyota: "/brands/toyota.png",
  BMW: "/brands/bmw.png",
  Audi: "/brands/audi.png",
  Mercedes: "/brands/mercedes.png",
  Tata: "/brands/tata.png",
  Kia: "/brands/kia.png",
  Mahindra: "/brands/mahindra.png",
  Volkswagen: "/brands/volkswagen.png",
  Ford: "/brands/ford.png",
  MG: "/brands/mg.png",
  Skoda: "/brands/skoda.png",
  Jeep: "/brands/jeep.png",
  Volvo: "/brands/volvo.png",
  Nissan: "/brands/nissan.png",
  Renault: "/brands/renault.png",
  BYD: "/brands/byd.png",
  Porsche: "/brands/porsche.png",
  "Land Rover": "/brands/landrover.png",
};

function SectionTitle({ title, subtitle, linkTo, linkText }: { title: string; subtitle?: string; linkTo?: string; linkText?: string }) {
  return (
    <div className="flex items-end justify-between mb-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="text-sm text-[#F97316] font-medium flex items-center gap-1 hover:gap-2 transition-all shrink-0 ml-4">
          {linkText || "View All"} <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

function ImageWithFallback({ src, alt, className }: { src?: string | null; alt: string; className: string }) {
  const [error, setError] = useState(false);
  if (error || !src) {
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center`}>
        <CarFront className="w-8 h-8 text-gray-300" />
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setError(true)} />;
}

function BrandLogoItem({ brand, onClick }: { brand: string; onClick: () => void }) {
  const [error, setError] = useState(false);
  const logoSrc = brandLogos[brand];
  return (
    <button onClick={onClick} className="bg-white border border-gray-200 rounded-xl p-3 flex flex-col items-center gap-2 hover:shadow-sm hover:border-gray-300 transition-all min-h-[90px]">
      <div className="w-10 h-10 flex items-center justify-center">
        {error || !logoSrc ? (
          <span className="text-[10px] font-bold text-[#F97316] uppercase">{brand.slice(0, 2)}</span>
        ) : (
          <img src={logoSrc} alt={brand} className="w-10 h-10 object-contain" loading="lazy" onError={() => setError(true)} />
        )}
      </div>
      <span className="text-xs font-medium text-gray-700 text-center leading-tight">{brand}</span>
    </button>
  );
}

function BrandCarousel({ brands, onBrandClick }: { brands: string[]; onBrandClick: (brand: string) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", checkScroll, { passive: true });
    checkScroll();
    return () => el.removeEventListener("scroll", checkScroll);
  }, [brands]);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.7;
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <div className="relative group">
      {/* Left Arrow */}
      {canScrollLeft && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:border-gray-300 transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </button>
      )}

      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-1"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {brands.map((brand) => (
          <button
            key={brand}
            onClick={() => onBrandClick(brand)}
            className="flex-shrink-0 w-[140px] sm:w-[160px] bg-white border border-gray-200 rounded-2xl p-4 flex flex-col items-center gap-3 hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:border-gray-300 transition-all duration-300 tap-scale"
            style={{ scrollSnapAlign: "start" }}
          >
            <BrandLogoImage brand={brand} />
            <span className="text-[13px] font-medium text-gray-800 text-center">{brand}</span>
          </button>
        ))}
      </div>

      {/* Right Arrow */}
      {canScrollRight && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:border-gray-300 transition-all"
        >
          <ArrowRight className="w-4 h-4 text-gray-600" />
        </button>
      )}

      {/* View All Link */}
      <div className="mt-4 flex items-center gap-1">
        <Link
          to="/cars"
          className="text-[13px] font-semibold text-[#F97316] flex items-center gap-1 hover:gap-2 transition-all"
        >
          View All Brands
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

function BrandLogoImage({ brand }: { brand: string }) {
  const [error, setError] = useState(false);
  const logoSrc = brandLogos[brand];

  if (error || !logoSrc) {
    return (
      <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center">
        <span className="text-lg font-bold text-[#F97316]">{brand.slice(0, 2)}</span>
      </div>
    );
  }

  return (
    <img
      src={logoSrc}
      alt={brand}
      className="w-16 h-16 object-contain"
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [heroSlide, setHeroSlide] = useState(0);
  const [searchTab, setSearchTab] = useState<"budget" | "brand">("budget");
  const [searchBrand, setSearchBrand] = useState("");
  const [searchBudget, setSearchBudget] = useState("");
  const exploreRef = useRef<HTMLDivElement>(null);

  const { data: featured } = trpc.car.list.useQuery({ featured: true, status: "available", limit: 8, page: 1 });
  const { data: recent } = trpc.car.list.useQuery({ status: "available", limit: 6, page: 1, sortBy: "newest" });
  const { data: brandList } = trpc.car.getBrands.useQuery();
  const { data: testimonials } = trpc.testimonial.list.useQuery({ active: true, limit: 6 });

  const heroImages = ["/cars/bmw-x1-front.jpg", "/cars/fortuner-side.png", "/cars/nexon-red-front.jpg"];
  const heroTitles = ["Find Your Perfect Car", "Premium SUVs Await", "Best Deals on Hatchbacks"];
  const heroSubs = ["Browse dealer-verified used cars", "Best prices on powerful SUVs from dealers", "Discover affordable cars listed by dealers"];

  useEffect(() => {
    const t = setInterval(() => setHeroSlide(p => (p + 1) % heroImages.length), 5000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = () => {
    const p = new URLSearchParams();
    if (searchTab === "brand" && searchBrand) p.set("brand", searchBrand);
    if (searchTab === "budget" && searchBudget) {
      const [min, max] = searchBudget.split("-");
      if (min) p.set("minPrice", min);
      if (max) p.set("maxPrice", max);
    }
    navigate(`/cars?${p.toString()}`);
  };

  const scrollContainer = (ref: React.RefObject<HTMLDivElement | null>, amount: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      {/* HERO */}
      <section className="pt-14">
        <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Search */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 md:p-6">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-5">Find your right car</h1>
                <div className="flex bg-gray-100 rounded-lg p-0.5 mb-4">
                  <button onClick={() => setSearchTab("budget")} className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${searchTab === "budget" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>By Budget</button>
                  <button onClick={() => setSearchTab("brand")} className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${searchTab === "brand" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>By Brand</button>
                </div>
                {searchTab === "budget" ? (
                  <>
                    <select value={searchBudget} onChange={e => setSearchBudget(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-3 outline-none focus:border-[#F97316]">
                      <option value="">Select Budget</option>
                      {budgets.map(b => <option key={b.label} value={`${b.min}-${b.max}`}>{b.label}</option>)}
                    </select>
                    <select className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4 outline-none focus:border-[#F97316]">
                      <option>All Vehicle Types</option>
                      <option>Hatchback</option><option>Sedan</option><option>SUV</option><option>MUV</option>
                    </select>
                  </>
                ) : (
                  <>
                    <select value={searchBrand} onChange={e => setSearchBrand(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-3 outline-none focus:border-[#F97316]">
                      <option value="">Select Brand</option>
                      {brandList?.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <select className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4 outline-none focus:border-[#F97316]">
                      <option>All Models</option>
                    </select>
                  </>
                )}
                <button onClick={handleSearch} className="w-full py-3 bg-[#F97316] hover:bg-[#ea580c] text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors text-sm">
                  <Search className="w-4 h-4" />Search
                </button>
              </div>
            </div>

            {/* Right: Slider */}
            <div className="lg:col-span-7">
              <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-gray-100">
                {heroImages.map((img, i) => (
                  <div key={i} className={`absolute inset-0 transition-opacity duration-700 ${i === heroSlide ? "opacity-100" : "opacity-0"}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <span className="inline-block bg-[#F97316] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-2">{i === 0 ? "VERIFIED" : i === 1 ? "PREMIUM" : "ELECTRIC"}</span>
                      <h2 className="text-xl md:text-2xl font-bold text-white mb-1">{heroTitles[i]}</h2>
                      <p className="text-white/70 text-sm mb-3">{heroSubs[i]}</p>
                      <button onClick={() => navigate("/cars")} className="px-4 py-2 bg-white text-gray-900 text-xs font-semibold rounded-lg hover:bg-gray-50">Explore Now</button>
                    </div>
                  </div>
                ))}
                <div className="absolute bottom-4 right-4 flex gap-1.5">
                  {heroImages.map((_, i) => (
                    <button key={i} onClick={() => setHeroSlide(i)} className={`h-1.5 rounded-full transition-all ${i === heroSlide ? "bg-white w-6" : "bg-white/40 w-1.5"}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className="border-y border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Shield, text: "Verified Dealer Listings" },
              { icon: Users, text: "10,000+ Happy Buyers" },
              { icon: Award, text: "Best Dealer Prices" },
              { icon: Zap, text: "Dealer-Managed Inventory" },
            ].map((b, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0">
                  <b.icon className="w-4.5 h-4.5 text-[#F97316]" />
                </div>
                <span className="text-sm font-medium text-gray-700">{b.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BODY TYPE */}
      <section className="py-10 max-w-7xl mx-auto px-4">
        <SectionTitle title="Browse by Body Type" linkTo="/cars" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {bodyTypes.map(bt => (
            <button key={bt.key} onClick={() => navigate(`/cars?bodyType=${bt.key}`)} className="group text-left rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-gray-300 transition-all">
              <div className="aspect-[16/10] overflow-hidden">
                <ImageWithFallback src={bt.image} alt={bt.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-gray-900">{bt.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">Explore cars</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED CARS */}
      <section className="py-10 max-w-7xl mx-auto px-4">
        <SectionTitle title="Dealer Featured Cars" subtitle="Verified dealer listings near you" linkTo="/cars" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured?.items?.map(car => <CarCard key={car.id} car={car} />)}
        </div>
      </section>

      {/* POPULAR BRANDS - Horizontal Scroll Carousel */}
      <section className="py-10 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Popular Brands</h2>
          </div>
          <BrandCarousel brands={brandList || []} onBrandClick={(brand) => navigate(`/cars?brand=${brand}`)} />
        </div>
      </section>

      {/* CITIES */}
      <section className="py-10 max-w-7xl mx-auto px-4">
        <SectionTitle title="Used Cars by City" linkTo="/cars" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {cities.map(city => (
            <button key={city.name} onClick={() => navigate(`/cars?city=${city.name}`)} className="group relative rounded-2xl overflow-hidden aspect-[4/3]">
              <img src={city.image} alt={city.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <p className="text-white font-semibold text-sm">{city.name}</p>
                <p className="text-white/70 text-xs">Used Cars</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* BUDGET */}
      <section className="py-10 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <SectionTitle title="Cars by Budget" linkTo="/cars" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {budgets.map((b, i) => (
              <button key={i} onClick={() => navigate(`/cars?minPrice=${b.min}&maxPrice=${b.max}`)} className="bg-white border border-gray-200 rounded-xl py-4 px-2 text-center hover:shadow-sm hover:border-gray-300 transition-all">
                <Wallet className="w-5 h-5 text-[#F97316] mx-auto mb-1.5" />
                <p className="text-sm font-semibold text-gray-900">{b.label}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORY LINKS - Horizontal scroll */}
      <section className="py-10 max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">Explore More</h2>
          <div className="flex gap-2">
            <button onClick={() => scrollContainer(exploreRef, -220)} className="w-9 h-9 rounded-full border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
            <button onClick={() => scrollContainer(exploreRef, 220)} className="w-9 h-9 rounded-full border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ArrowRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
        <div ref={exploreRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2" style={{ scrollBehavior: "smooth", scrollbarWidth: "none" }}>
          {[
            { icon: Fuel, label: "Petrol Cars", to: "/cars?fuelType=petrol", color: "bg-red-50", iconColor: "text-red-500" },
            { icon: Settings2, label: "Automatic Cars", to: "/cars?transmission=automatic", color: "bg-blue-50", iconColor: "text-blue-500" },
            { icon: Zap, label: "Electric Cars", to: "/cars?fuelType=electric", color: "bg-green-50", iconColor: "text-green-500" },
            { icon: CreditCard, label: "Car Loan", to: "/car-loan", color: "bg-purple-50", iconColor: "text-purple-500" },
            { icon: Tag, label: "List Inventory", to: "/sell-car", color: "bg-orange-50", iconColor: "text-orange-500" },
            { icon: Shield, label: "Verified Dealers", to: "/dealers", color: "bg-teal-50", iconColor: "text-teal-500" },
            { icon: Scale, label: "Compare Cars", to: "/compare", color: "bg-indigo-50", iconColor: "text-indigo-500" },
            { icon: Phone, label: "Contact Us", to: "/contact", color: "bg-pink-50", iconColor: "text-pink-500" },
          ].map((cat, i) => (
            <Link key={i} to={cat.to} className={`group ${cat.color} rounded-2xl p-4 flex flex-col items-center justify-center gap-2.5 hover:shadow-lg transition-all duration-300 border border-transparent hover:border-gray-200 flex-shrink-0 w-[140px] sm:w-[155px]`}>
              <div className={`${cat.iconColor} p-2.5 rounded-xl bg-white shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                <cat.icon className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <span className="text-gray-700 font-semibold text-xs text-center group-hover:text-gray-900 transition-colors leading-tight">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENTLY ADDED */}
      <section className="py-10 max-w-7xl mx-auto px-4">
        <SectionTitle title="Fresh Arrivals" subtitle="Newly listed from verified dealers" linkTo="/cars" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recent?.items?.map(car => <CarCard key={car.id} car={car} />)}
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials && testimonials.length > 0 && (
        <section className="py-10 bg-gray-50/50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">What buyers say</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map(t => (
                <div key={t.id} className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex gap-1 mb-3">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < t.rating ? "fill-[#F97316] text-[#F97316]" : "text-gray-200"}`} />)}</div>
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">{t.text}</p>
                  <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LOAN CTA */}
      <section className="py-10 max-w-7xl mx-auto px-4">
        <div className="rounded-2xl bg-gray-900 p-8 md:p-12 text-center">
          <h2 className="text-xl md:text-2xl font-bold text-white mb-2">Need a Car Loan?</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-md mx-auto">Submit your inquiry and get connected with top lenders for dealer-purchased cars.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/car-loan" className="px-6 py-3 bg-[#F97316] text-white text-sm font-semibold rounded-xl hover:bg-[#ea580c] transition-colors">Apply for Loan</Link>
            <Link to="/contact" className="px-6 py-3 bg-white/10 text-white text-sm font-semibold rounded-xl hover:bg-white/20 transition-colors">Talk to Expert</Link>
          </div>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="py-8 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-start gap-3 bg-white rounded-2xl border border-gray-200 p-5">
            <Shield className="w-5 h-5 text-[#F97316] flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Dealer Listing Platform</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Availcar is a used car listing and lead-generation platform. All vehicles are listed by verified dealers. Vehicle ownership, pricing, availability, documentation, inspection, warranty, and final transaction are managed directly between the customer and the listed dealer. Availcar does not own, sell, or guarantee any vehicle unless explicitly marked as verified.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
