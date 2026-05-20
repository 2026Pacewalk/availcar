import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Shield, Zap, Building2, ArrowRight, Crown, Star } from "lucide-react";

export default function Pricing() {
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  const { data: plansList } = trpc.billing.getPlans.useQuery();

  const freePlan = plansList?.find(p => p.slug === "free");
  const paidPlans = plansList?.filter(p => p.slug !== "free").sort((a, b) => a.sortOrder - b.sortOrder) || [];

  const getYearlySavings = (monthly: number, yearly: number) => {
    if (monthly === 0) return 0;
    const monthlyTotal = monthly * 12;
    return Math.round(((monthlyTotal - yearly) / monthlyTotal) * 100);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-10 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#F97316]/10 text-[#F97316] px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" /> Simple, Transparent Pricing
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 font-space mb-4">
            Choose Your <span className="text-[#F97316]">Plan</span>
          </h1>
          <p className="text-gray-500 text-base md:text-lg max-w-xl mx-auto">
            Start free and scale as you grow. All plans include core listing features.
          </p>

          {/* Monthly/Yearly Toggle */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className={`text-sm font-medium ${cycle === "monthly" ? "text-gray-900" : "text-gray-400"}`}>Monthly</span>
            <button onClick={() => setCycle(c => c === "monthly" ? "yearly" : "monthly")}
              className="relative w-14 h-7 bg-gray-200 rounded-full transition-colors"
              style={{ backgroundColor: cycle === "yearly" ? "#F97316" : undefined }}>
              <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-all ${cycle === "yearly" ? "left-7" : "left-0.5"}`} />
            </button>
            <span className={`text-sm font-medium ${cycle === "yearly" ? "text-gray-900" : "text-gray-400"}`}>Yearly</span>
            {cycle === "yearly" && (
              <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">Save 20%</span>
            )}
          </div>
        </div>
      </section>

      {/* Plans Grid */}
      <section className="pb-12 px-4 max-w-7xl mx-auto">
        {/* Free Plan Banner */}
        {freePlan && (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 md:p-8 mb-8 border border-gray-200">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-gray-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{freePlan.name} Plan</h3>
                  <p className="text-sm text-gray-500">{freePlan.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {freePlan.features?.slice(0, 4).map((f: string) => (
                      <span key={f} className="text-xs bg-white px-2 py-0.5 rounded-full text-gray-600 border border-gray-200">{f}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <span className="text-3xl font-bold text-gray-900">₹0</span>
                  <span className="text-sm text-gray-400">/forever</span>
                </div>
                <Link to="/seller-login">
                  <Button className="bg-gray-900 hover:bg-gray-800 text-white px-6 rounded-xl">Start Free</Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Paid Plans */}
        <div className="grid md:grid-cols-3 gap-6">
          {paidPlans.map((plan: any) => {
            const price = cycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
            const isGold = plan.slug === "gold";
            const savings = getYearlySavings(plan.monthlyPrice, plan.yearlyPrice);

            return (
              <div key={plan.id} className={`relative rounded-2xl border-2 p-6 transition-all hover:shadow-xl ${isGold ? "border-[#F97316] bg-gradient-to-b from-orange-50/50 to-white" : "border-gray-200 bg-white"}`}>
                {isGold && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#F97316] text-white text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                    <Crown className="w-3 h-3" /> Most Popular
                  </div>
                )}
                {plan.badgeText && !isGold && (
                  <div className="absolute -top-3 right-4 text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: plan.badgeColor || "#7C3AED", color: "white" }}>
                    {plan.badgeText}
                  </div>
                )}

                <div className="mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: isGold ? "#F97316" : plan.slug === "platinum" ? "#7C3AED" : "#E5E7EB" }}>
                    {plan.slug === "silver" && <Shield className="w-5 h-5 text-gray-600" />}
                    {isGold && <Crown className="w-5 h-5 text-white" />}
                    {plan.slug === "platinum" && <Zap className="w-5 h-5 text-white" />}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
                </div>

                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-gray-900">₹{price.toLocaleString()}</span>
                    <span className="text-gray-400 text-sm">/{cycle === "yearly" ? "year" : "mo"}</span>
                  </div>
                  {cycle === "yearly" && savings > 0 && (
                    <p className="text-xs text-green-600 font-medium mt-1">Save {savings}% vs monthly</p>
                  )}
                  {price > 0 && (
                    <p className="text-xs text-gray-400 mt-1">+18% GST applicable</p>
                  )}
                </div>

                <div className="space-y-2 mb-6">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Key Features</p>
                  {plan.features?.slice(0, 6).map((feature: string) => (
                    <div key={feature} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                  {(plan.features?.length || 0) > 6 && (
                    <p className="text-xs text-gray-400 pl-6">+{plan.features.length - 6} more features</p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 p-2 bg-gray-50 rounded-lg">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Up to <strong className="text-gray-900">{plan.maxListings === 999 ? "Unlimited" : plan.maxListings}</strong> listings</span>
                  <span className="text-gray-300">|</span>
                  <span>Up to <strong className="text-gray-900">{plan.maxImages}</strong> images</span>
                </div>

                <Link to="/seller-login" className="block">
                  <Button className={`w-full rounded-xl font-semibold py-3 ${isGold ? "bg-[#F97316] hover:bg-[#ea580c] text-white" : "bg-gray-900 hover:bg-gray-800 text-white"}`}>
                    {plan.slug === "silver" ? "Upgrade to Silver" : plan.slug === "gold" ? "Get Gold" : "Go Platinum"}
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Individual Seller Boost */}
        <div className="mt-12 bg-gradient-to-r from-[#F97316]/5 to-[#ea580c]/5 rounded-2xl p-6 md:p-8 border border-[#F97316]/20">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Individual Seller? List for Free!</h3>
              <p className="text-sm text-gray-500">1 free listing. Boost your car visibility for as low as ₹99.</p>
              <div className="flex gap-3 mt-3">
                {[
                  { d: "3 Days", p: "₹99" },
                  { d: "7 Days", p: "₹199" },
                  { d: "15 Days", p: "₹399" },
                  { d: "30 Days", p: "₹699" },
                ].map(boost => (
                  <div key={boost.d} className="text-center bg-white rounded-lg px-3 py-2 border border-orange-200">
                    <p className="text-xs text-gray-500">{boost.d}</p>
                    <p className="text-sm font-bold text-[#F97316]">{boost.p}</p>
                  </div>
                ))}
              </div>
            </div>
            <Link to="/seller-login">
              <Button className="bg-[#F97316] hover:bg-[#ea580c] text-white rounded-xl px-6">List Your Car</Button>
            </Link>
          </div>
        </div>

        {/* Plan Comparison */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">Plan Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Feature</th>
                  {plansList?.filter(p => p.slug !== "free").sort((a, b) => a.sortOrder - b.sortOrder).map(p => (
                    <th key={p.id} className="text-center py-3 px-4 font-bold text-gray-900">{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Monthly Price", key: "monthlyPrice", format: (v: number) => `₹${v.toLocaleString()}` },
                  { label: "Yearly Price", key: "yearlyPrice", format: (v: number) => `₹${v.toLocaleString()}` },
                  { label: "Max Listings", key: "maxListings", format: (v: number) => v === 999 ? "Unlimited" : v },
                  { label: "Max Images", key: "maxImages", format: (v: number) => v },
                  { label: "Video Upload", key: "maxVideos", format: (v: number) => v > 0 ? `${v} videos` : "—" },
                ].map(row => (
                  <tr key={row.key} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-600">{row.label}</td>
                    {plansList?.filter(p => p.slug !== "free").sort((a, b) => a.sortOrder - b.sortOrder).map(p => (
                      <td key={p.id} className="text-center py-3 px-4 font-medium text-gray-900">{row.format(p[row.key as keyof typeof p] as number)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
