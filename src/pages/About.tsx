import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Car, ShieldCheck, Users, TrendingUp, Target, Award } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-white"><Navbar />
      <div className="pt-24 pb-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 font-space mb-4">About <span className="text-[#F97316]">Availcar</span></h1>
          <p className="text-gray-500 max-w-3xl mx-auto text-lg leading-relaxed">Availcar is India's trusted used car listing platform, connecting verified car dealers with genuine buyers. We help customers discover dealer-managed used cars and submit inquiries directly to dealers.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">{
          [{i:Car,v:"10,000+",l:"Dealer-Listed Cars"},{i:Users,v:"500+",l:"Verified Dealers"},{i:ShieldCheck,v:"50,000+",l:"Happy Buyers"},{i:TrendingUp,v:"25+",l:"Cities Covered"}].map(({i:Icon,v,l}) => (
            <div key={l} className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200 text-center"><div className="w-12 h-12 rounded-xl bg-[#F97316]/10 flex items-center justify-center mx-auto mb-3"><Icon className="w-6 h-6 text-[#F97316]" /></div><p className="text-2xl font-bold text-gray-900 font-space">{v}</p><p className="text-sm text-gray-500">{l}</p></div>
          ))}</div>
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-[#F9FAFB] rounded-2xl p-8 border border-gray-200"><div className="w-12 h-12 rounded-xl bg-[#F97316]/10 flex items-center justify-center mb-4"><Target className="w-6 h-6 text-[#F97316]" /></div><h3 className="text-xl font-bold text-gray-900 mb-3 font-space">Our Mission</h3><p className="text-gray-500 leading-relaxed">To create India's most trusted used car discovery platform. We connect verified dealers with genuine buyers, ensuring transparent dealer-managed listings and hassle-free inquiry tracking for every customer.</p></div>
          <div className="bg-[#F9FAFB] rounded-2xl p-8 border border-gray-200"><div className="w-12 h-12 rounded-xl bg-[#F97316]/10 flex items-center justify-center mb-4"><Award className="w-6 h-6 text-[#F97316]" /></div><h3 className="text-xl font-bold text-gray-900 mb-3 font-space">Our Vision</h3><p className="text-gray-500 leading-relaxed">To become India's go-to destination for discovering dealer-listed used cars. We envision a transparent marketplace where every listing comes from a verified dealer, and every buyer can connect with confidence.</p></div>
        </div>
        <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-8 mb-16">
          <h2 className="text-xl font-bold text-gray-900 mb-4 font-space">How It Works</h2>
          <div className="grid md:grid-cols-5 gap-6">
            {[
              {n:"1",t:"Dealer Registers",d:"Car dealers sign up and get verified"},
              {n:"2",t:"Admin Approves",d:"Super admin reviews and approves dealer"},
              {n:"3",t:"Dealer Lists Cars",d:"Dealer adds used car inventory"},
              {n:"4",t:"Buyers Discover",d:"Customers browse and submit inquiries"},
              {n:"5",t:"Dealer Connects",d:"Dealer follows up with interested buyers"},
            ].map(step => (
              <div key={step.n} className="text-center">
                <div className="w-10 h-10 rounded-full bg-[#F97316] text-white flex items-center justify-center mx-auto mb-3 font-bold">{step.n}</div>
                <p className="text-sm font-semibold text-gray-900 mb-1">{step.t}</p>
                <p className="text-xs text-gray-500">{step.d}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mb-16"><h2 className="text-2xl font-bold text-gray-900 text-center mb-8 font-space">Our <span className="text-[#F97316]">Leadership</span></h2><div className="grid md:grid-cols-3 gap-6">{
          [{n:"Rahul Sharma",r:"Founder & CEO",d:"Automotive industry veteran with 15+ years of experience"},{n:"Priya Gupta",r:"COO",d:"Operations expert driving dealer network expansion"},{n:"Amit Verma",r:"CTO",d:"Tech leader building the future of car commerce"}].map(({n,r,d}) => (
            <div key={n} className="bg-[#F9FAFB] rounded-2xl p-6 border border-gray-200 text-center"><div className="w-20 h-20 rounded-full bg-[#F97316]/20 flex items-center justify-center mx-auto mb-4"><span className="text-2xl font-bold text-[#F97316]">{n[0]}</span></div><h3 className="text-lg font-bold text-gray-900 font-space">{n}</h3><p className="text-sm text-[#F97316] font-medium mb-2">{r}</p><p className="text-sm text-gray-500">{d}</p></div>
          ))}</div></div>
      </div><Footer /></div>
  );
}
