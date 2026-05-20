import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Car, User, Phone, Mail, Lock, MapPin, FileText, Building2, Eye, EyeOff } from "lucide-react";

export default function DealerLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") === "register" ? "register" : "login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(""); const [success, setSuccess] = useState("");

  const [loginMobile, setLoginMobile] = useState(""); const [loginPassword, setLoginPassword] = useState("");
  const [dealerName, setDealerName] = useState(""); const [ownerName, setOwnerName] = useState(""); const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [city, setCity] = useState("");
  const [address, setAddress] = useState(""); const [gst, setGst] = useState("");

  const loginMutation = trpc.dealer.login.useMutation({
    onSuccess: (data) => { localStorage.setItem("dealer_token", data.token); setSuccess("Login successful! Redirecting..."); setTimeout(() => navigate("/dealer-dashboard"), 1000); },
    onError: (err) => setError(err.message),
  });
  const registerMutation = trpc.dealer.register.useMutation({
    onSuccess: (data) => { setSuccess(data.message); setTab("login"); setError(""); },
    onError: (err) => setError(err.message),
  });

  const handleLogin = (e: React.FormEvent) => { e.preventDefault(); setError(""); setSuccess(""); if (loginMobile.length !== 10) { setError("Valid 10-digit mobile required"); return; } loginMutation.mutate({ mobile: loginMobile, password: loginPassword }); };
  const handleRegister = (e: React.FormEvent) => { e.preventDefault(); setError(""); setSuccess(""); if (mobile.length !== 10) { setError("Valid 10-digit mobile required"); return; } if (password.length < 6) { setError("Password must be at least 6 characters"); return; } registerMutation.mutate({ dealerName, ownerName, mobile, email, password, city, address, gst: gst || undefined }); };

  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-lg mx-auto">
        <div className="text-center mb-8"><div className="w-16 h-16 rounded-2xl bg-[#F97316]/20 flex items-center justify-center mx-auto mb-4"><Car className="w-8 h-8 text-[#F97316]" /></div><h1 className="text-3xl font-bold text-gray-900 font-space">Dealer Portal</h1><p className="text-gray-500 mt-2">Manage your inventory and leads</p></div>
        <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
          <Tabs value={tab} onValueChange={v => { setTab(v); setError(""); setSuccess(""); }}>
            <TabsList className="w-full grid grid-cols-2 bg-white p-1 rounded-none"><TabsTrigger value="login" className="rounded-xl data-[state=active]:bg-[#F97316] data-[state=active]:text-white text-gray-500">Login</TabsTrigger><TabsTrigger value="register" className="rounded-xl data-[state=active]:bg-[#F97316] data-[state=active]:text-white text-gray-500">Register</TabsTrigger></TabsList>
            <TabsContent value="login" className="p-6 m-0">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2"><Label className="text-gray-500">Mobile Number</Label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={loginMobile} onChange={e => setLoginMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10 digit mobile number" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Password</Label><div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input type={showPassword ? "text" : "password"} value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Enter your password" className="bg-gray-100 border-gray-200 text-gray-900 pl-10 pr-10" required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
                <Button type="submit" disabled={loginMutation.isPending} className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white">{loginMutation.isPending ? "Logging in..." : "Login"}</Button>
              </form>
            </TabsContent>
            <TabsContent value="register" className="p-6 m-0">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2"><Label className="text-gray-500">Dealer Name *</Label><div className="relative"><Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={dealerName} onChange={e => setDealerName(e.target.value)} placeholder="Your dealership name" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Owner Name *</Label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={ownerName} onChange={e => setOwnerName(e.target.value)} placeholder="Owner full name" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Mobile *</Label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10 digit mobile number" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Email *</Label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Password *</Label><div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">City *</Label><div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={city} onChange={e => setCity(e.target.value)} placeholder="Your city" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Address *</Label><textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Complete address" className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 min-h-[80px] resize-none focus:border-[#F97316] outline-none" required /></div>
                <div className="space-y-2"><Label className="text-gray-500">GST (Optional)</Label><div className="relative"><FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={gst} onChange={e => setGst(e.target.value)} placeholder="GST Number" className="bg-gray-100 border-gray-200 text-gray-900 pl-10" /></div></div>
                <Button type="submit" disabled={registerMutation.isPending} className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white">{registerMutation.isPending ? "Registering..." : "Register"}</Button>
              </form>
            </TabsContent>
          </Tabs>
          {error && <div className="px-6 pb-4"><p className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded-lg">{error}</p></div>}
          {success && <div className="px-6 pb-4"><p className="text-green-400 text-sm text-center bg-green-500/10 py-2 rounded-lg">{success}</p></div>}
        </div>
      </div><Footer /></div>
  );
}
