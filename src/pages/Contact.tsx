import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Phone, Mail, MapPin, Clock, MessageSquare, Send, CheckCircle } from "lucide-react";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12"><h1 className="text-3xl md:text-5xl font-bold text-gray-900 font-space mb-4">Contact <span className="text-[#F97316]">Us</span></h1><p className="text-gray-500 max-w-2xl mx-auto">Have questions about a dealer listing or need help? Reach out to us.</p></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200"><h3 className="font-semibold text-gray-900 mb-4 font-space">Get in Touch</h3><div className="space-y-4">{
              [{i:Phone,l:"Phone",v:"+91 98765 43210",a:"tel:+919876543210"},{i:Mail,l:"Email",v:"support@availcar.com",a:"mailto:support@availcar.com"},{i:MapPin,l:"Address",v:"SCO 123, Sector 17-C, Chandigarh, India"},{i:Clock,l:"Working Hours",v:"Mon - Sat: 9:00 AM - 7:00 PM"}].map(({i:Icon,l,v,a}) => (
                a ? <a key={l} href={a} className="flex items-start gap-3 p-3 bg-gray-100 rounded-xl hover:bg-gray-100 transition-colors"><div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-[#F97316]" /></div><div><p className="text-sm font-medium text-gray-900">{l}</p><p className="text-xs text-gray-500">{v}</p></div></a>
                : <div key={l} className="flex items-start gap-3 p-3 bg-gray-100 rounded-xl"><div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-[#F97316]" /></div><div><p className="text-sm font-medium text-gray-900">{l}</p><p className="text-xs text-gray-500">{v}</p></div></div>
              ))}</div></div>
          </div>
          <div className="lg:col-span-2">
            {submitted ? <div className="bg-[#F9FAFB] rounded-2xl p-8 border border-gray-200 text-center"><CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" /><h2 className="text-2xl font-bold text-gray-900 mb-2 font-space">Message Sent!</h2><p className="text-gray-500">We will get back to you within 24 hours.</p></div> :
              <form onSubmit={e => { e.preventDefault(); setSubmitted(true); }} className="bg-[#F9FAFB] rounded-2xl p-6 md:p-8 border border-gray-200 space-y-5">
                <h3 className="font-semibold text-gray-900 font-space text-lg mb-2">Send us a Message</h3>
                <div className="grid md:grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-gray-500">Full Name *</Label><Input placeholder="Your name" className="bg-gray-100 border-gray-200 text-gray-900" required /></div><div className="space-y-2"><Label className="text-gray-500">Email *</Label><Input type="email" placeholder="your@email.com" className="bg-gray-100 border-gray-200 text-gray-900" required /></div></div>
                <div className="space-y-2"><Label className="text-gray-500">Mobile Number</Label><Input placeholder="10 digit number" className="bg-gray-100 border-gray-200 text-gray-900" /></div>
                <div className="space-y-2"><Label className="text-gray-500">Message *</Label><textarea placeholder="How can we help you?" className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 min-h-[120px] resize-none focus:border-[#F97316] outline-none" required /></div>
                <Button type="submit" className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"><Send className="w-4 h-4" />Send Message</Button>
              </form>}
          </div>
        </div>
        <div className="mt-12 bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden h-64 md:h-80 flex items-center justify-center"><div className="text-center"><MapPin className="w-12 h-12 text-[#F97316] mx-auto mb-3" /><p className="text-gray-900 font-medium">Availcar Office</p><p className="text-sm text-gray-500">SCO 123, Sector 17-C, Chandigarh</p></div></div>
      </div><Footer /></div>
  );
}
