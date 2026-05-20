import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { trpc } from "@/providers/trpc";
import { useToast } from "@/components/ToastProvider";
import { Phone, CheckCircle, User, MapPin, Car, Loader2 } from "lucide-react";

interface LeadFormProps {
  open: boolean; onClose: () => void; carId?: number; carTitle?: string;
  dealerId?: number; dealerName?: string; sourcePage?: string;
}

export default function LeadForm({ open, onClose, carId, carTitle, dealerId, dealerName, sourcePage }: LeadFormProps) {
  const [name, setName] = useState(""); const [mobile, setMobile] = useState(""); const [city, setCity] = useState(""); const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();
  const createLead = trpc.lead.create.useMutation({
    onSuccess: () => { setSubmitted(true); showToast("Inquiry submitted! Verified dealer will contact you shortly.", "success"); },
    onError: (err) => { showToast(err.message || "Failed to submit lead. Try again.", "error"); }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { showToast("Please enter your name", "warning"); return; }
    if (mobile.length !== 10) { showToast("Please enter a valid 10-digit mobile number", "warning"); return; }
    createLead.mutate({ name: name.trim(), mobile, city: city.trim() || undefined, carId, dealerId, sourcePage, leadType: "contact" });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-[#F9FAFB] border-gray-200 text-gray-900 max-w-md">
        <DialogHeader><DialogTitle className="text-xl font-bold font-space">{submitted ? "Lead Submitted!" : "Contact Dealer"}</DialogTitle></DialogHeader>
        {submitted ? (
          <div className="text-center py-6">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">Thank you, {name}!</p>
            <p className="text-sm text-gray-500 mb-6">Your inquiry has been submitted. The verified dealer will contact you shortly.</p>
            <div className="bg-gray-100 rounded-xl p-4 mb-4"><p className="text-sm text-gray-500 mb-1">Dealer Contact</p><p className="text-lg font-semibold text-[#F97316] flex items-center justify-center gap-2"><Phone className="w-5 h-5" />+91 98765 43210</p></div>
            <Button onClick={() => { setSubmitted(false); setName(""); setMobile(""); setCity(""); onClose(); }} className="bg-[#F97316] hover:bg-[#F97316]/90 text-white">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {carTitle && <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-3 text-sm"><Car className="w-4 h-4 text-[#F97316]" /><span className="text-gray-500">Interested in:</span><span className="text-gray-900 font-medium">{carTitle}</span></div>}
            {dealerName && <div className="flex items-center gap-2 text-sm text-gray-500"><span>Dealer: <span className="text-gray-900">{dealerName}</span></span></div>}
            <div className="space-y-2"><Label className="text-sm text-gray-500">Full Name *</Label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" className="bg-gray-100 border-gray-200 text-gray-900 pl-10 focus:border-[#F97316]" required /></div></div>
            <div className="space-y-2"><Label className="text-sm text-gray-500">Mobile Number *</Label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10 digit mobile number" className="bg-gray-100 border-gray-200 text-gray-900 pl-10 focus:border-[#F97316]" required maxLength={10} /></div></div>
            <div className="space-y-2"><Label className="text-sm text-gray-500">City</Label><div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Your city" className="bg-gray-100 border-gray-200 text-gray-900 pl-10 focus:border-[#F97316]" /></div></div>
            <Button type="submit" disabled={createLead.isPending || mobile.length !== 10} className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white font-semibold py-3 rounded-xl">{createLead.isPending ? "Submitting..." : "Submit & Get Dealer Contact"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
