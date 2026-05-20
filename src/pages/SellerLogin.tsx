import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { User, Phone, Lock, Store, Car, CheckCircle, ArrowRight, MapPin, Mail, Building2, Eye, EyeOff, FileText } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function SellerLogin() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [sellerType, setSellerType] = useState<"individual" | "dealer">("individual");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [gst, setGst] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const loginMutation = trpc.seller.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("sellerToken", data.token);
      showToast("Login successful!", "success");
      setTimeout(() => window.location.href = "/seller-dashboard", 500);
    },
    onError: (err) => {
      showToast(err.message, "error");
      setLoading(false);
    },
  });

  const registerMutation = trpc.seller.register.useMutation({
    onSuccess: (data) => {
      showToast("Registration submitted! Admin will review.", "success");
      setMode("login");
      setName(""); setEmail(""); setCity(""); setMobile(""); setPassword(""); setConfirmPassword(""); setAddress(""); setGst(""); setOwnerName("");
      setLoading(false);
    },
    onError: (err) => {
      showToast(err.message, "error");
      setLoading(false);
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobile.length !== 10) { showToast("Enter valid 10-digit mobile", "warning"); return; }
    if (!password) { showToast("Enter password", "warning"); return; }
    setLoading(true);
    loginMutation.mutate({ mobile, password });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    // Validation
    if (!name.trim()) { showToast("Name is required", "warning"); return; }
    if (sellerType === "dealer" && !ownerName.trim()) { showToast("Owner name is required", "warning"); return; }
    if (mobile.length !== 10) { showToast("Enter valid 10-digit mobile", "warning"); return; }
    if (email && !email.includes("@")) { showToast("Enter valid email", "warning"); return; }
    if (password.length < 6) { showToast("Password must be at least 6 characters", "warning"); return; }
    if (password !== confirmPassword) { showToast("Passwords do not match", "warning"); return; }
    if (!address.trim()) { showToast("Address is required", "warning"); return; }
    if (!termsAccepted) { showToast("Please accept Terms & Conditions", "warning"); return; }

    setLoading(true);
    registerMutation.mutate({
      name,
      mobile,
      password,
      email: email || undefined,
      city: city || undefined,
      address: address || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left side - Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-space mb-3">
                {mode === "login" ? "Welcome" : "Become a"} <span className="text-[#F97316]">Seller</span>
              </h1>
              <p className="text-gray-500">{mode === "login" ? "Login to manage your listings and view buyer inquiries." : "List your used car and connect with genuine buyers across India."}</p>
            </div>
            <div className="space-y-4">
              {[{i:Car,l:"List Your Car",d:"Add your used car with photos and details"},{i:Store,l:"Reach Buyers",d:"Connect with thousands of active car buyers"},{i:CheckCircle,l:"Manage Inquiries",d:"Track and respond to buyer leads easily"}].map(({i:Icon,l,d}) => (
                <div key={l} className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-10 h-10 rounded-lg bg-[#F97316]/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-[#F97316]" /></div>
                  <div><p className="font-medium text-gray-900 text-sm">{l}</p><p className="text-xs text-gray-500">{d}</p></div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400">Availcar is a listing platform. All transactions are directly between you and the buyer.</p>
          </div>

          {/* Right side - Form */}
          <div className="bg-gray-50 rounded-2xl p-6 md:p-8 border border-gray-200">
            <div className="flex gap-2 mb-6 p-1 bg-gray-200 rounded-xl">
              <button onClick={() => setMode("login")} className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "login" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>Login</button>
              <button onClick={() => setMode("register")} className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "register" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>Register</button>
            </div>

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-500 flex items-center gap-1"><Phone className="w-3.5 h-3.5" />Mobile Number</Label>
                  <Input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 digit mobile" className="bg-white border-gray-200" required />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-500 flex items-center gap-1"><Lock className="w-3.5 h-3.5" />Password</Label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" className="bg-white border-gray-200 pr-10" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white py-3 rounded-xl font-semibold">
                  {loading ? "Logging in..." : "Login as Seller"}
                </Button>
                <p className="text-xs text-gray-500 text-center">Are you a car dealer? <Link to="/dealer-login" className="text-[#F97316] font-medium">Login as Dealer</Link></p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                {/* Seller Type */}
                <div className="flex gap-2 p-1 bg-gray-200 rounded-lg">
                  <button type="button" onClick={() => setSellerType("individual")} className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${sellerType === "individual" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>Individual</button>
                  <button type="button" onClick={() => setSellerType("dealer")} className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${sellerType === "dealer" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>Dealer</button>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-500 flex items-center gap-1"><User className="w-3.5 h-3.5" />{sellerType === "dealer" ? "Dealer Name *" : "Full Name *"}</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder={sellerType === "dealer" ? "Your dealership name" : "Your full name"} className="bg-white border-gray-200" required />
                </div>

                {sellerType === "dealer" && (
                  <div className="space-y-2">
                    <Label className="text-gray-500 flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />Owner Name *</Label>
                    <Input value={ownerName} onChange={e => setOwnerName(e.target.value)} placeholder="Owner full name" className="bg-white border-gray-200" required />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-500 flex items-center gap-1"><Phone className="w-3.5 h-3.5" />Mobile *</Label>
                    <Input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 digits" className="bg-white border-gray-200" required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-500 flex items-center gap-1"><Mail className="w-3.5 h-3.5" />Email</Label>
                    <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Optional" className="bg-white border-gray-200" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />City</Label>
                    <Input value={city} onChange={e => setCity(e.target.value)} placeholder="Your city" className="bg-white border-gray-200" />
                  </div>
                  {sellerType === "dealer" && (
                    <div className="space-y-2">
                      <Label className="text-gray-500 flex items-center gap-1"><FileText className="w-3.5 h-3.5" />GST</Label>
                      <Input value={gst} onChange={e => setGst(e.target.value)} placeholder="Optional" className="bg-white border-gray-200" />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Full Address *</Label>
                  <textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Complete address" className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 min-h-[60px] resize-none focus:border-[#F97316] outline-none" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-500 flex items-center gap-1"><Lock className="w-3.5 h-3.5" />Password *</Label>
                    <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 chars" className="bg-white border-gray-200" required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-500 flex items-center gap-1"><Lock className="w-3.5 h-3.5" />Confirm *</Label>
                    <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat password" className="bg-white border-gray-200" required />
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(v) => setTermsAccepted(v === true)} />
                  <label htmlFor="terms" className="text-xs text-gray-500 leading-tight cursor-pointer">
                    I accept the <Link to="/terms" className="text-[#F97316]">Terms & Conditions</Link> and confirm all details are accurate.
                  </label>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
                  {loading ? "Submitting..." : <>Register <ArrowRight className="w-4 h-4" /></>}
                </Button>
                <p className="text-xs text-gray-500 text-center">Your registration will be reviewed by our admin team before approval.</p>
              </form>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
