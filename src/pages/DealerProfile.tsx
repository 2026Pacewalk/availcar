import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ToastProvider";
import CarCard from "@/components/CarCard";
import {
  MapPin, Phone, Mail, Clock, Shield, Star, Car, Calendar,
  MessageCircle, ArrowRight, CheckCircle, Store, Eye, Navigation,
  Map, User, Building2, Route, ExternalLink, X, Send, Share2,
  Copy, Check, XIcon, Facebook, Twitter, Linkedin, MailIcon
} from "lucide-react";

function maskPhone(phone: string): string {
  if (!phone || phone.length < 10) return "+91 XXXXXXXXXX";
  return `+91 ${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}`;
}

function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "h*****@*****.com";
  const [u, d] = email.split("@");
  return `${u[0]}*****@${d}`;
}

/* ─── Share Catalog Component ─── */
function ShareCatalog({ dealerName, city, slug, canonicalUrl, logo }: { dealerName: string; city: string; slug: string; canonicalUrl: string; logo?: string }) {
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const text = `Check out ${dealerName}'s car catalog in ${city} on Availcar!`;
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(canonicalUrl);

  const shareOptions = [
    { name: "WhatsApp", icon: MessageCircle, color: "bg-green-500 hover:bg-green-600", url: `https://wa.me/?text=${encodedText}%20${encodedUrl}` },
    { name: "Facebook", icon: Facebook, color: "bg-blue-600 hover:bg-blue-700", url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { name: "X", icon: Twitter, color: "bg-gray-900 hover:bg-black", url: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}` },
    { name: "Telegram", icon: Send, color: "bg-sky-500 hover:bg-sky-600", url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}` },
    { name: "LinkedIn", icon: Linkedin, color: "bg-blue-700 hover:bg-blue-800", url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
    { name: "Email", icon: MailIcon, color: "bg-red-500 hover:bg-red-600", url: `mailto:?subject=${encodeURIComponent(`${dealerName} - Used Car Catalog`)}&body=${encodedText}%0A%0A${encodedUrl}` },
    { name: "SMS", icon: MessageCircle, color: "bg-amber-500 hover:bg-amber-600", url: `sms:?body=${encodedText}%20${encodedUrl}` },
  ];

  const handleCopy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(canonicalUrl).then(() => {
        setCopied(true);
        showToast("Link copied!", "success");
        setTimeout(() => setCopied(false), 3000);
      }).catch(() => {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  };

  const fallbackCopy = () => {
    const ta = document.createElement("textarea");
    ta.value = canonicalUrl;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      setCopied(true);
      showToast("Link copied!", "success");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      showToast("Copy failed. Please copy manually.", "error");
    }
    document.body.removeChild(ta);
  };

  const handleOpenShare = () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: `${dealerName} - Car Catalog | Availcar`,
        text: text,
        url: canonicalUrl,
      }).catch(() => {
        setShowModal(true);
      });
    } else {
      setShowModal(true);
    }
  };

  return (
    <div>
      <button
        onClick={handleOpenShare}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-[#F97316] text-[#F97316] font-medium hover:bg-orange-50 transition-colors"
      >
        <Share2 className="w-4 h-4" />
        Share Catalog
      </button>

      {showModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <h3 className="text-lg font-bold text-gray-900 mb-4 pr-8">Share Catalog</h3>

            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center border border-gray-100">
                {logo ? (
                  <img src={logo} alt={dealerName} className="w-full h-full object-cover" />
                ) : (
                  <Store className="w-6 h-6 text-[#F97316]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{dealerName}</p>
                <p className="text-xs text-gray-500">{city}</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 mb-4">
              {shareOptions.map((opt) => (
                <a
                  key={opt.name}
                  href={opt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 group py-1"
                >
                  <div className={`w-11 h-11 ${opt.color} text-white rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm`}>
                    <opt.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] text-gray-600 font-medium">{opt.name}</span>
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-2 border border-gray-100">
              <input
                type="text"
                value={canonicalUrl}
                readOnly
                className="flex-1 bg-transparent text-xs text-gray-500 outline-none px-2 truncate"
              />
              <button
                onClick={handleCopy}
                className={`shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                  copied ? "bg-green-500 text-white" : "bg-[#F97316] text-white hover:bg-[#ea580c]"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DealerProfile() {
  const { city, slug, id } = useParams<{ city?: string; slug?: string; id?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [revealed, setRevealed] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadMobile, setLeadMobile] = useState("");
  const [leadCity, setLeadCity] = useState("");
  const [leadCarId, setLeadCarId] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const isNumericId = !!id && !isNaN(Number(id));
  const isSlugId = !!id && !isNumericId && !slug;

  const slugQuery = trpc.dealer.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug && slug.length > 0 }
  );
  const fallbackSlugQuery = trpc.dealer.getBySlug.useQuery(
    { slug: id || "" },
    { enabled: isSlugId }
  );
  const idQuery = trpc.dealer.getById.useQuery(
    { id: Number(id) },
    { enabled: isNumericId }
  );

  const dealer = slugQuery.data || fallbackSlugQuery.data || idQuery.data;
  const isLoading = slugQuery.isLoading || fallbackSlugQuery.isLoading || idQuery.isLoading;

  useEffect(() => {
    if (dealer && id && !isNaN(Number(id)) && dealer.slug && !slug) {
      navigate(`/dealer/${slugify(dealer.city)}/${dealer.slug}`, { replace: true });
    }
  }, [dealer, id, slug, navigate]);

  const contactVisibility = trpc.settings.getContactVisibility.useQuery();

  const submitLead = trpc.lead.create.useMutation({
    onSuccess: () => {
      showToast("Lead submitted! Contact details revealed.", "success");
      setRevealed(true);
      setShowLeadForm(false);
      setLeadSubmitting(false);
    },
    onError: (e) => { showToast(e.message, "error"); setLeadSubmitting(false); },
  });

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealer) return;
    if (!leadName.trim()) { showToast("Name is required", "warning"); return; }
    if (leadMobile.length !== 10) { showToast("Enter valid 10-digit mobile", "warning"); return; }
    setLeadSubmitting(true);
    submitLead.mutate({
      name: leadName, mobile: leadMobile,
      city: leadCity || undefined,
      carId: leadCarId ? Number(leadCarId) : undefined,
      dealerId: dealer.id,
      sellerType: "dealer",
      sellerName: dealer.dealerName,
      carTitle: leadCarId ? dealer.cars?.find((c: any) => c.id === Number(leadCarId))?.brand + " " + dealer.cars?.find((c: any) => c.id === Number(leadCarId))?.model : undefined,
      sourcePage: `/dealer/${slugify(dealer.city)}/${dealer.slug}`,
      leadType: "contact",
    });
  };

  const handleRevealContact = () => {
    const mode = contactVisibility.data || "after_lead";
    if (mode === "always" || revealed) { setRevealed(true); return; }
    if (mode === "never") { showToast("Contact details are hidden.", "info"); return; }
    setShowLeadForm(true);
  };

  if (isLoading) {
    return (<div className="min-h-screen bg-gray-50"><Navbar /><div className="pt-24 flex items-center justify-center min-h-[50vh]"><div className="w-8 h-8 border-3 border-[#F97316] border-t-transparent rounded-full animate-spin" /></div></div>);
  }

  if (!dealer) {
    return (<div className="min-h-screen bg-gray-50"><Navbar /><div className="pt-24 max-w-4xl mx-auto px-4 py-16 text-center"><Store className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h2 className="text-xl font-bold text-gray-900 mb-2">Dealer Not Found</h2><p className="text-gray-500 text-sm mb-6">This dealer does not exist or is not yet approved.</p></div><Footer /></div>);
  }

  const seoTitle = `${dealer.dealerName} - Used Car Dealer in ${dealer.city} | Availcar`;
  const seoDesc = `View used cars listed by ${dealer.dealerName} in ${dealer.city}. Check available cars, prices, photos, location, and send inquiry on Availcar.`;
  const canonicalUrl = `https://availcar.com/dealer/${slugify(dealer.city)}/${dealer.slug}`;
  const hasCoords = dealer.latitude && dealer.longitude;
  const hasMapLink = dealer.googleMapsLink;

  // Schema JSON
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: dealer.dealerName,
    description: seoDesc,
    url: canonicalUrl,
    telephone: revealed ? `+91${dealer.mobile}` : undefined,
    email: revealed ? dealer.email : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: dealer.address,
      addressLocality: dealer.city,
      addressRegion: dealer.state || dealer.city,
      addressCountry: "IN",
      postalCode: dealer.pincode,
    },
    image: dealer.logo || undefined,
    priceRange: "\u20b9\u20b9",
    areaServed: dealer.city,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://availcar.com/" },
      { "@type": "ListItem", position: 2, name: "Dealers", item: "https://availcar.com/dealers" },
      { "@type": "ListItem", position: 3, name: dealer.city, item: `https://availcar.com/dealers?city=${encodeURIComponent(dealer.city)}` },
      { "@type": "ListItem", position: 4, name: dealer.dealerName, item: canonicalUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <title>{seoTitle}</title>
      <meta name="description" content={seoDesc} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDesc} />
      <meta property="og:type" content="business.business" />
      <meta property="og:url" content={canonicalUrl} />
      {dealer.logo && <meta property="og:image" content={dealer.logo} />}
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>

      <Navbar />

      {/* Breadcrumb */}
      <nav className="pt-20 pb-2 max-w-6xl mx-auto px-4" aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
          <li><a href="/" className="hover:text-[#F97316]">Home</a></li>
          <li>/</li>
          <li><a href="/dealers" className="hover:text-[#F97316]">Dealers</a></li>
          <li>/</li>
          <li><a href={`/dealers?city=${dealer.city}`} className="hover:text-[#F97316]">{dealer.city}</a></li>
          <li>/</li>
          <li className="text-gray-900 font-medium truncate max-w-[200px]">{dealer.dealerName}</li>
        </ol>
      </nav>

      <div className="max-w-6xl mx-auto px-4">
        {/* ─── COVER IMAGE ─── */}
        <div className="relative rounded-2xl overflow-hidden bg-gray-200 h-48 md:h-72 mb-0">
          {dealer.coverImage ? (
            <img src={dealer.coverImage} alt={`${dealer.dealerName} showroom`} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-700 via-gray-600 to-gray-800 flex items-center justify-center">
              <div className="text-center">
                <Store className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-400 text-sm font-medium">{dealer.dealerName}</p>
                <p className="text-gray-500 text-xs">Showroom</p>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Dealer Info Overlay */}
          <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 flex items-end gap-4">
            {/* Logo */}
            <div className="w-18 h-18 md:w-22 md:h-22 rounded-2xl bg-white p-1.5 shadow-xl shrink-0">
              {dealer.logo ? (
                <img src={dealer.logo} alt={dealer.dealerName} className="w-16 h-16 md:w-20 md:h-20 object-contain rounded-xl" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-[#F97316]/10 flex items-center justify-center">
                  <Store className="w-8 h-8 md:w-10 md:h-10 text-[#F97316]" />
                </div>
              )}
            </div>
            <div className="pb-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl md:text-2xl font-bold text-white drop-shadow">{dealer.dealerName}</h1>
                {dealer.verified && <Shield className="w-5 h-5 text-blue-400 shrink-0" />}
              </div>
              <p className="text-white/80 text-sm flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {dealer.city}{dealer.state ? `, ${dealer.state}` : ""}</p>
              {dealer.plan && (
                <span className={`inline-block mt-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${
                  dealer.plan === "premium" ? "bg-[#F97316] text-white" :
                  dealer.plan === "featured" ? "bg-amber-500 text-white" :
                  "bg-gray-500/60 text-white"
                }`}>{dealer.plan}</span>
              )}
            </div>
          </div>

          {/* Featured badge top right */}
          {dealer.plan === "featured" && (
            <span className="absolute top-3 right-3 bg-[#F97316] text-white text-xs font-bold px-3 py-1 rounded-full shadow">Featured</span>
          )}
        </div>

        {/* ─── STATS ROW ─── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
          {[
            { label: "Active Listings", value: dealer.availableCount || 0, icon: Car },
            { label: "Cars Sold", value: dealer.soldCount || 0, icon: CheckCircle },
            { label: "Reserved", value: dealer.reservedCount || 0, icon: Star },
            { label: "Joined", value: new Date(dealer.createdAt).getFullYear(), icon: Calendar },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-3 flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center shrink-0"><s.icon className="w-5 h-5 text-[#F97316]" /></div>
              <div><p className="text-lg font-bold text-gray-900">{s.value}</p><p className="text-xs text-gray-500">{s.label}</p></div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-1 space-y-4">
            {/* Share Catalog */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Share2 className="w-4 h-4 text-[#F97316]" /> Share Catalog</h3>
              <ShareCatalog
                dealerName={dealer.dealerName}
                city={dealer.city}
                slug={dealer.slug}
                canonicalUrl={canonicalUrl}
                logo={dealer.logo}
              />
            </div>

            {/* About */}
            {dealer.about && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2"><Store className="w-4 h-4 text-[#F97316]" /> About Dealership</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{dealer.about}</p>
              </div>
            )}

            {/* Contact Info */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Phone className="w-4 h-4 text-[#F97316]" /> Contact Details</h3>

              {revealed ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-gray-400 shrink-0" /><div><p className="text-xs text-gray-500">Phone</p><p className="text-sm font-medium text-gray-900">+91 {dealer.mobile}</p></div></div>
                  {dealer.whatsappNumber && (
                    <div className="flex items-center gap-3"><MessageCircle className="w-4 h-4 text-green-500 shrink-0" /><div><p className="text-xs text-gray-500">WhatsApp</p><p className="text-sm font-medium text-gray-900">+91 {dealer.whatsappNumber}</p></div></div>
                  )}
                  <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-gray-400 shrink-0" /><div><p className="text-xs text-gray-500">Email</p><p className="text-sm font-medium text-gray-900">{dealer.email}</p></div></div>
                  {dealer.workingHours && (
                    <div className="flex items-center gap-3"><Clock className="w-4 h-4 text-gray-400 shrink-0" /><div><p className="text-xs text-gray-500">Working Hours</p><p className="text-sm font-medium text-gray-900">{dealer.workingHours}</p></div></div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-gray-400 shrink-0" /><p className="text-sm font-medium text-gray-700">{maskPhone(dealer.mobile)}</p></div>
                  <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-gray-400 shrink-0" /><p className="text-sm font-medium text-gray-700">{maskEmail(dealer.email)}</p></div>
                  <p className="text-xs text-gray-400 mt-2">Complete details will be shown after inquiry.</p>
                </div>
              )}

              <div className="space-y-2 mt-4">
                <Button onClick={handleRevealContact} className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white rounded-xl gap-2">
                  <Phone className="w-4 h-4" /> Contact Dealer
                </Button>
                {revealed && dealer.whatsappNumber && (
                  <a href={`https://wa.me/91${dealer.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="block">
                    <Button variant="outline" className="w-full border-green-500 text-green-600 hover:bg-green-50 rounded-xl gap-2">
                      <MessageCircle className="w-4 h-4" /> WhatsApp Dealer
                    </Button>
                  </a>
                )}
                {!revealed && (
                  <Button onClick={handleRevealContact} variant="outline" className="w-full border-green-500 text-green-600 hover:bg-green-50 rounded-xl gap-2">
                    <MessageCircle className="w-4 h-4" /> WhatsApp Dealer
                  </Button>
                )}
                <Button onClick={handleRevealContact} variant="outline" className="w-full border-gray-300 text-gray-600 hover:bg-gray-50 rounded-xl gap-2">
                  <Phone className="w-4 h-4" /> Request Call Back
                </Button>
              </div>
            </div>

            {/* Address */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2"><MapPin className="w-4 h-4 text-[#F97316]" /> Address</h3>
              <p className="text-sm text-gray-600">{dealer.address}</p>
              {dealer.pincode && <p className="text-sm text-gray-500 mt-1">PIN: {dealer.pincode}</p>}
            </div>

            {/* Google Map */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Map className="w-4 h-4 text-[#F97316]" /> Location</h3>
              {hasCoords ? (
                <>
                  <iframe src={`https://maps.google.com/maps?q=${dealer.latitude},${dealer.longitude}&z=15&output=embed`} className="w-full h-48 rounded-xl border-0" title="Dealer Location" loading="lazy" />
                  <div className="flex gap-2 mt-3">
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${dealer.latitude},${dealer.longitude}`} target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" className="w-full text-xs rounded-xl gap-1"><Navigation className="w-3.5 h-3.5" /> Get Directions</Button>
                    </a>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${dealer.latitude},${dealer.longitude}`} target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" className="w-full text-xs rounded-xl gap-1"><ExternalLink className="w-3.5 h-3.5" /> View on Maps</Button>
                    </a>
                  </div>
                </>
              ) : hasMapLink ? (
                <>
                  <div className="bg-gray-100 rounded-xl h-48 flex flex-col items-center justify-center gap-2">
                    <Map className="w-10 h-10 text-gray-300" />
                    <p className="text-sm text-gray-500">Map location available</p>
                  </div>
                  <a href={dealer.googleMapsLink} target="_blank" rel="noopener noreferrer" className="block mt-3">
                    <Button className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white rounded-xl gap-2"><ExternalLink className="w-4 h-4" /> View Location on Google Maps</Button>
                  </a>
                </>
              ) : (
                <div className="bg-gray-50 rounded-xl h-32 flex flex-col items-center justify-center gap-2">
                  <Map className="w-8 h-8 text-gray-300" />
                  <p className="text-sm text-gray-400">Location not updated by dealer.</p>
                </div>
              )}
            </div>

            {/* GST */}
            {dealer.gst && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">GST Number</p>
                <p className="text-sm font-mono text-gray-700">{dealer.gst}</p>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN — Cars */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Car className="w-5 h-5 text-[#F97316]" /> Available Cars <span className="text-sm font-normal text-gray-500">({dealer.availableCount || 0})</span></h2>
            </div>

            {dealer.cars && dealer.cars.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {dealer.cars.map((car: any) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No cars currently available.</p>
              </div>
            )}

            {/* Nearby Dealers */}
            {dealer.nearbyDealers && dealer.nearbyDealers.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Store className="w-5 h-5 text-[#F97316]" /> Similar Dealers in {dealer.city}</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {dealer.nearbyDealers.map((d: any) => (
                    <a key={d.id} href={`/dealer/${slugify(d.city)}/${d.slug}`} className="bg-white rounded-xl border border-gray-200 p-3 flex items-center gap-3 hover:shadow-md transition-all">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                        {d.logo ? (
                          <img src={d.logo} alt={d.dealerName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#F97316]/10 flex items-center justify-center">
                            <Store className="w-5 h-5 text-[#F97316]" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{d.dealerName}</p>
                        <p className="text-xs text-gray-500">{d.city}</p>
                      </div>
                      {d.verified && <Shield className="w-4 h-4 text-blue-500 shrink-0" />}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lead Form Modal */}
      {showLeadForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowLeadForm(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Contact {dealer.dealerName}</h3>
                <p className="text-xs text-gray-500">Fill details to reveal contact info</p>
              </div>
              <button onClick={() => setShowLeadForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <div><label className="text-xs text-gray-500 mb-1 block">Name *</label><Input value={leadName} onChange={e => setLeadName(e.target.value)} placeholder="Your full name" required className="rounded-xl" /></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Mobile *</label><Input value={leadMobile} onChange={e => setLeadMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10 digit mobile number" required className="rounded-xl" /></div>
              <div><label className="text-xs text-gray-500 mb-1 block">City</label><Input value={leadCity} onChange={e => setLeadCity(e.target.value)} placeholder="Your city" className="rounded-xl" /></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Interested in Car (optional)</label>
                <select value={leadCarId} onChange={e => setLeadCarId(e.target.value)} className="w-full border rounded-xl px-3 py-2.5 text-sm">
                  <option value="">Select a car</option>
                  {(dealer.cars || []).map((car: any) => (
                    <option key={car.id} value={car.id}>{car.brand} {car.model} {car.variant} ({car.year})</option>
                  ))}
                </select>
              </div>
              <Button type="submit" disabled={leadSubmitting} className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white rounded-xl gap-2">
                {leadSubmitting ? "Submitting..." : <><Send className="w-4 h-4" /> Submit Inquiry</>}
              </Button>
            </form>
          </div>
        </div>
      )}

      <div className="mt-12"><Footer /></div>
    </div>
  );
}

function slugify(text: string): string {
  if (!text) return "";
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
