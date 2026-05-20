import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CheckCircle, Car, ShieldCheck, Users, Wallet, User, Phone, MapPin, Calendar, Gauge, MessageSquare, ArrowRight } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function SellCar() {
  const [name, setName] = useState(""); const [mobile, setMobile] = useState(""); const [city, setCity] = useState("");
  const [brand, setBrand] = useState(""); const [model, setModel] = useState(""); const [year, setYear] = useState(""); const [kmDriven, setKmDriven] = useState(""); const [expectedPrice, setExpectedPrice] = useState(""); const [message, setMessage] = useState(""); const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();
  const createSellLead = trpc.sellCar.create.useMutation({
    onSuccess: () => { setSubmitted(true); showToast("Request submitted! Our team will contact you soon.", "success"); },
    onError: (err) => { showToast(err.message || "Failed to submit. Try again.", "error"); }
  });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { showToast("Please enter your name", "warning"); return; }
    if (mobile.length !== 10) { showToast("Please enter a valid 10-digit mobile number", "warning"); return; }
    createSellLead.mutate({ name: name.trim(), mobile, city: city.trim() || undefined, brand: brand.trim() || undefined, model: model.trim() || undefined, year: year ? Number(year) : undefined, kmDriven: kmDriven ? Number(kmDriven) : undefined, expectedPrice: expectedPrice ? Number(expectedPrice) : undefined, message: message.trim() || undefined });
  };
  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 font-space mb-4">List Your <span className="text-[#F97316]">Inventory</span></h1>
          <p className="text-gray-500 max-w-2xl mx-auto">List your used cars on Availcar and connect with thousands of potential buyers. Dealer registration required for full access.</p>
          <Link to="/dealer-login" className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-[#F97316] text-white font-semibold rounded-xl hover:bg-[#ea580c] transition-colors">
            <Car className="w-4 h-4" /> Register as a Dealer <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4 font-space">Why List on Availcar?</h3>
              <div className="space-y-4">{
                [{i:Wallet,l:"Verified Leads",d:"Only genuine buyer inquiries"},{i:ShieldCheck,l:"Trusted Platform",d:"India's trusted dealer listing site"},{i:Users,l:"Wide Reach",d:"Connect with 10,000+ active buyers"},{i:Car,l:"Easy Listing",d:"Simple process to add your inventory"}].map(({i:Icon,l,d}) => (
                  <div key={l} className="flex items-start gap-3"><div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-[#F97316]" /></div><div><p className="text-sm font-medium text-gray-900">{l}</p><p className="text-xs text-gray-500">{d}</p></div></div>
                ))}</div>
            </div>
            <div className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3 font-space">Already a Dealer?</h3>
              <p className="text-sm text-gray-500 mb-4">Login to your dealer dashboard to add and manage your car listings.</p>
              <Link to="/dealer-login" className="flex items-center justify-center gap-2 w-full py-3 bg-[#F97316] text-white font-semibold rounded-xl hover:bg-[#ea580c] transition-colors">
                <User className="w-4 h-4" /> Dealer Login
              </Link>
            </div>
          </div>
          <div className="lg:col-span-2">
            {submitted ? <div className="bg-[#F9FAFB] rounded-2xl p-8 border border-gray-200 text-center"><CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" /><h2 className="text-2xl font-bold text-gray-900 mb-2 font-space">Request Submitted!</h2><p className="text-gray-500 mb-6">Our team will contact you for dealer onboarding.</p><Link to="/" className="inline-flex items-center gap-2 bg-[#F97316] text-white font-semibold py-3 px-6 rounded-xl">Go Home</Link></div> :
              <form onSubmit={handleSubmit} className="bg-[#F9FAFB] rounded-2xl p-6 md:p-8 border border-gray-200 space-y-5">
                <h3 className="font-semibold text-gray-900 font-space text-lg mb-2">Submit Your Car Details</h3>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500"><User className="w-3.5 h-3.5 inline mr-1" />Full Name *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="bg-gray-100 border-gray-200 text-gray-900" required /></div><div className="space-y-2"><Label className="text-gray-500"><Phone className="w-3.5 h-3.5 inline mr-1" />Mobile *</Label><Input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 digit number" className="bg-gray-100 border-gray-200 text-gray-900" required /></div></div>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500"><MapPin className="w-3.5 h-3.5 inline mr-1" />City</Label><Input value={city} onChange={e => setCity(e.target.value)} placeholder="Your city" className="bg-gray-100 border-gray-200 text-gray-900" /></div><div className="space-y-2"><Label className="text-gray-500"><Car className="w-3.5 h-3.5 inline mr-1" />Brand</Label><Input value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g. Maruti Suzuki" className="bg-gray-100 border-gray-200 text-gray-900" /></div></div>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500"><Car className="w-3.5 h-3.5 inline mr-1" />Model</Label><Input value={model} onChange={e => setModel(e.target.value)} placeholder="e.g. Swift" className="bg-gray-100 border-gray-200 text-gray-900" /></div><div className="space-y-2"><Label className="text-gray-500"><Calendar className="w-3.5 h-3.5 inline mr-1" />Year</Label><Input type="number" value={year} onChange={e => setYear(e.target.value)} placeholder="e.g. 2020" className="bg-gray-100 border-gray-200 text-gray-900" /></div></div>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500"><Gauge className="w-3.5 h-3.5 inline mr-1" />KM Driven</Label><Input type="number" value={kmDriven} onChange={e => setKmDriven(e.target.value)} placeholder="e.g. 30000" className="bg-gray-100 border-gray-200 text-gray-900" /></div><div className="space-y-2"><Label className="text-gray-500"><Wallet className="w-3.5 h-3.5 inline mr-1" />Expected Price</Label><Input type="number" value={expectedPrice} onChange={e => setExpectedPrice(e.target.value)} placeholder="e.g. 500000" className="bg-gray-100 border-gray-200 text-gray-900" /></div></div>
                <div className="space-y-2"><Label className="text-gray-500"><MessageSquare className="w-3.5 h-3.5 inline mr-1" />Message</Label><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Additional details..." className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 min-h-[80px] resize-none focus:border-[#F97316] outline-none" /></div>
                <Button type="submit" disabled={createSellLead.isPending} className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white py-3 rounded-xl font-semibold">{createSellLead.isPending ? "Submitting..." : "Submit Inquiry"}</Button>
              </form>}
          </div>
        </div>
      </div><Footer /></div>
  );
}
