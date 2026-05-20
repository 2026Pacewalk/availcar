import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useToast } from "@/components/ToastProvider";
import BottomSheet from "./BottomSheet";
import { Phone, User, MapPin, Car, ShieldCheck, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LeadLockFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  carId: number;
  carTitle: string;
  dealerId?: number;
  dealerName?: string;
  sellerType?: string;
  dealerMobile?: string;
  sourcePage?: string;
  triggerLabel?: string;
}

export default function LeadLockForm({ open, onClose, onSuccess, carId, carTitle, dealerId, dealerName, sellerType = "dealer", dealerMobile, sourcePage, triggerLabel }: LeadLockFormProps) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();
  const createLead = trpc.lead.create.useMutation({
    onSuccess: () => { setSubmitted(true); onSuccess(); showToast("Inquiry submitted! You can now contact the seller.", "success"); },
    onError: (err) => { showToast(err.message, "error"); }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { showToast("Enter your name", "warning"); return; }
    if (mobile.length !== 10) { showToast("Enter valid 10-digit mobile", "warning"); return; }
    createLead.mutate({
      name: name.trim(), mobile, city: city.trim() || undefined, carId,
      dealerId: dealerId || undefined, sourcePage: sourcePage || window.location.pathname,
      sellerType: sellerType as "dealer" | "individual",
      sellerName: dealerName || undefined, carTitle,
      leadType: "contact",
    });
  };

  const reset = () => { setSubmitted(false); setName(""); setMobile(""); setCity(""); onClose(); };

  return (
    <BottomSheet open={open} onClose={reset} title={submitted ? "Contact Details" : `Contact ${sellerType === "individual" ? "Seller" : "Dealer"}`}>
      {submitted ? (
        <div className="text-center py-4">
          <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-green-500" />
          </div>
          <h4 className="font-semibold text-gray-900 mb-1">Inquiry Submitted!</h4>
          <p className="text-xs text-gray-500 mb-4">Thank you. Here is the seller contact information:</p>
          {dealerMobile && (
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-3">
              <p className="text-xs text-gray-500 mb-1">{sellerType === "individual" ? "Seller" : "Dealer"} Contact</p>
              <p className="text-lg font-bold text-gray-900 flex items-center justify-center gap-2">
                <Phone className="w-4 h-4 text-[#F97316]" />
                <a href={`tel:${dealerMobile}`} className="text-[#F97316]">{dealerMobile}</a>
              </p>
            </div>
          )}
          <div className="flex gap-2">
            {dealerMobile && (
              <a href={`https://wa.me/${dealerMobile.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2.5 bg-green-500 text-white rounded-xl font-medium text-xs flex items-center justify-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            )}
            <button onClick={reset} className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium text-xs">Close</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 mb-1">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-[#F97316] shrink-0" />
              <p className="text-xs text-gray-600"><span className="font-medium">Interested in:</span> {carTitle}</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-500 flex items-center gap-1"><User className="w-3 h-3" />Full Name *</label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="bg-white border-gray-200 text-sm h-10" required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3" />Mobile Number *</label>
            <Input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10 digit number" className="bg-white border-gray-200 text-sm h-10" required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />City</label>
            <Input value={city} onChange={e => setCity(e.target.value)} placeholder="Your city" className="bg-white border-gray-200 text-sm h-10" />
          </div>
          <Button type="submit" disabled={createLead.isPending} className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white h-10 rounded-xl font-semibold text-sm">
            {createLead.isPending ? "Submitting..." : "Submit & Get Contact"}
          </Button>
          <p className="text-[10px] text-gray-400 text-center">Your details will be shared with the {sellerType === "individual" ? "seller" : "dealer"} only.</p>
        </form>
      )}
    </BottomSheet>
  );
}
