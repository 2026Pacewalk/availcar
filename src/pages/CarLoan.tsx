import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CreditCard, CheckCircle, Percent, Clock, ShieldCheck, Wallet, User, Phone, MapPin, Briefcase, MessageSquare } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function CarLoan() {
  const [name, setName] = useState(""); const [mobile, setMobile] = useState(""); const [city, setCity] = useState("");
  const [loanAmount, setLoanAmount] = useState(""); const [employmentType, setEmploymentType] = useState(""); const [monthlyIncome, setMonthlyIncome] = useState(""); const [message, setMessage] = useState(""); const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();
  const createLoan = trpc.loan.create.useMutation({
    onSuccess: () => { setSubmitted(true); showToast("Loan application submitted! Our expert will contact you within 24 hours.", "success"); },
    onError: (err) => { showToast(err.message || "Failed to submit application. Try again.", "error"); }
  });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { showToast("Please enter your name", "warning"); return; }
    if (mobile.length !== 10) { showToast("Please enter a valid 10-digit mobile number", "warning"); return; }
    createLoan.mutate({ name: name.trim(), mobile, city: city.trim() || undefined, loanAmount: loanAmount ? Number(loanAmount) : undefined, employmentType: employmentType as any || undefined, monthlyIncome: monthlyIncome ? Number(monthlyIncome) : undefined, message: message.trim() || undefined });
  };
  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12"><h1 className="text-3xl md:text-5xl font-bold text-gray-900 font-space mb-4">Car <span className="text-[#F97316]">Loan</span></h1><p className="text-gray-500 max-w-2xl mx-auto">Get instant car loan approval at the lowest interest rates. Up to 100% on-road funding available.</p></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200"><h3 className="font-semibold text-gray-900 mb-4 font-space">Why Availcar Loans?</h3><div className="space-y-4">{
              [{i:Percent,l:"Lowest Interest Rates",d:"Starting from 8.5% p.a."},{i:Clock,l:"Quick Approval",d:"Get approved within 24 hours"},{i:ShieldCheck,l:"Zero Hidden Charges",d:"Complete transparency"},{i:Wallet,l:"Up to 100% Funding",d:"Full on-road price covered"}].map(({i:Icon,l,d}) => (
                <div key={l} className="flex items-start gap-3"><div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-[#F97316]" /></div><div><p className="text-sm font-medium text-gray-900">{l}</p><p className="text-xs text-gray-500">{d}</p></div></div>
              ))}</div></div>
            <div className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200"><h3 className="font-semibold text-gray-900 mb-4 font-space">EMI Calculator</h3><EMICalculator /></div>
          </div>
          <div className="lg:col-span-2">
            {submitted ? <div className="bg-[#F9FAFB] rounded-2xl p-8 border border-gray-200 text-center"><CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" /><h2 className="text-2xl font-bold text-gray-900 mb-2 font-space">Application Submitted!</h2><p className="text-gray-500 mb-6">Our loan expert will contact you within 24 hours.</p><Link to="/cars" className="inline-flex items-center gap-2 bg-[#F97316] text-white font-semibold py-3 px-6 rounded-xl">Browse Cars</Link></div> :
              <form onSubmit={handleSubmit} className="bg-[#F9FAFB] rounded-2xl p-6 md:p-8 border border-gray-200 space-y-5">
                <h3 className="font-semibold text-gray-900 font-space text-lg mb-2">Apply for Car Loan</h3>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5" />Full Name *</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="bg-gray-100 border-gray-200 text-gray-900" required /></div><div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />Mobile *</Label><Input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 digit number" className="bg-gray-100 border-gray-200 text-gray-900" required /></div></div>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />City</Label><Input value={city} onChange={e => setCity(e.target.value)} placeholder="Your city" className="bg-gray-100 border-gray-200 text-gray-900" /></div><div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" />Loan Amount</Label><Input type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} placeholder="Amount in INR" className="bg-gray-100 border-gray-200 text-gray-900" /></div></div>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5" />Employment Type</Label><select value={employmentType} onChange={e => setEmploymentType(e.target.value)} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 appearance-none focus:border-[#F97316] outline-none"><option value="" className="bg-[#F9FAFB]">Select</option><option value="salaried" className="bg-[#F9FAFB]">Salaried</option><option value="self_employed" className="bg-[#F9FAFB]">Self Employed</option><option value="business" className="bg-[#F9FAFB]">Business</option></select></div><div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" />Monthly Income</Label><Input type="number" value={monthlyIncome} onChange={e => setMonthlyIncome(e.target.value)} placeholder="Monthly income" className="bg-gray-100 border-gray-200 text-gray-900" /></div></div>
                <div className="space-y-2"><Label className="text-gray-500 flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" />Message (Optional)</Label><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Any specific requirements..." className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 min-h-[100px] resize-none focus:border-[#F97316] outline-none" /></div>
                <Button type="submit" disabled={createLoan.isPending} className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white py-3 rounded-xl font-semibold">{createLoan.isPending ? "Submitting..." : "Apply for Loan"}</Button>
              </form>}
          </div>
        </div>
      </div><Footer /></div>
  );
}

function EMICalculator() {
  const [amount, setAmount] = useState(500000); const [rate, setRate] = useState(8.5); const [tenure, setTenure] = useState(5);
  const r = rate / 12 / 100, n = tenure * 12;
  const emi = amount * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  return (
    <div className="space-y-4">
      <div><label className="text-xs text-gray-500 mb-1 block">Loan Amount: {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount)}</label><input type="range" min={100000} max={5000000} step={50000} value={amount} onChange={e => setAmount(Number(e.target.value))} className="w-full accent-[#F97316]" /></div>
      <div><label className="text-xs text-gray-500 mb-1 block">Interest Rate: {rate}%</label><input type="range" min={5} max={20} step={0.5} value={rate} onChange={e => setRate(Number(e.target.value))} className="w-full accent-[#F97316]" /></div>
      <div><label className="text-xs text-gray-500 mb-1 block">Tenure: {tenure} years</label><input type="range" min={1} max={7} step={1} value={tenure} onChange={e => setTenure(Number(e.target.value))} className="w-full accent-[#F97316]" /></div>
      <div className="bg-gray-100 rounded-xl p-4 text-center"><p className="text-xs text-gray-500 mb-1">Monthly EMI</p><p className="text-2xl font-bold text-[#F97316] font-space">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(emi)}</p></div>
    </div>
  );
}
