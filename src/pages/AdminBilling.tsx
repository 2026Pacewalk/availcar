import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ToastProvider";
import {
  DollarSign, TrendingUp, Users, CreditCard, Plus, Search,
  ToggleLeft, ToggleRight, Trash2, Edit2, ArrowLeft, ArrowRight,
  CheckCircle, XCircle, Clock, Receipt, Percent, Tag, Gift, BarChart3
} from "lucide-react";

export default function AdminBilling() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"overview" | "plans" | "subscriptions" | "coupons" | "transactions">("overview");
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [search, setSearch] = useState("");

  // Queries
  const plansQuery = trpc.billing.getPlans.useQuery();
  const subsQuery = trpc.billing.getAllSubscriptions.useQuery();
  const revenueQuery = trpc.billing.getRevenueStats.useQuery();
  const couponsQuery = trpc.coupon.list.useQuery();
  const utils = trpc.useUtils();

  // Mutations
  const createPlan = trpc.billing.createPlan.useMutation({
    onSuccess: () => { utils.billing.getPlans.invalidate(); showToast("Plan created", "success"); setShowPlanForm(false); },
    onError: (e) => showToast(e.message, "error"),
  });
  const updatePlan = trpc.billing.updatePlan.useMutation({
    onSuccess: () => { utils.billing.getPlans.invalidate(); showToast("Plan updated", "success"); },
    onError: (e) => showToast(e.message, "error"),
  });
  const createCoupon = trpc.coupon.create.useMutation({
    onSuccess: () => { utils.coupon.list.invalidate(); showToast("Coupon created", "success"); setShowCouponForm(false); },
    onError: (e) => showToast(e.message, "error"),
  });
  const updateCoupon = trpc.coupon.update.useMutation({
    onSuccess: () => { utils.coupon.list.invalidate(); showToast("Coupon updated", "success"); },
    onError: (e) => showToast(e.message, "error"),
  });
  const deleteCoupon = trpc.coupon.delete.useMutation({
    onSuccess: () => { utils.coupon.list.invalidate(); showToast("Coupon deleted", "success"); },
    onError: (e) => showToast(e.message, "error"),
  });

  const stats = revenueQuery.data;
  const plansList = plansQuery.data || [];
  const subsList = subsQuery.data || [];
  const couponList = couponsQuery.data || [];

  const handleCreatePlan = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createPlan.mutate({
      name: fd.get("name") as string, slug: fd.get("slug") as string,
      description: fd.get("description") as string || undefined,
      monthlyPrice: Number(fd.get("monthlyPrice")), yearlyPrice: Number(fd.get("yearlyPrice")),
      maxListings: Number(fd.get("maxListings")), maxImages: Number(fd.get("maxImages")),
      maxVideos: Number(fd.get("maxVideos") || 0),
      features: (fd.get("features") as string).split(",").map(f => f.trim()).filter(Boolean),
      badgeText: (fd.get("badgeText") as string) || undefined,
      badgeColor: (fd.get("badgeColor") as string) || undefined,
      sortOrder: Number(fd.get("sortOrder") || 0),
    });
  };

  const handleCreateCoupon = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const applicablePlans = (fd.get("applicablePlans") as string).split(",").map(Number).filter(Boolean);
    const applicableCycles = (fd.get("applicableCycles") as string).split(",").map(s => s.trim()).filter(Boolean);
    createCoupon.mutate({
      code: fd.get("code") as string,
      description: fd.get("description") as string || undefined,
      type: fd.get("type") as "percentage" | "fixed",
      value: Number(fd.get("value")),
      minOrderAmount: Number(fd.get("minOrderAmount") || 0),
      maxDiscountAmount: fd.get("maxDiscountAmount") ? Number(fd.get("maxDiscountAmount")) : undefined,
      applicablePlans: applicablePlans.length ? applicablePlans : undefined,
      applicableCycles: applicableCycles.length ? applicableCycles : undefined,
      targetType: (fd.get("targetType") as any) || "all",
      maxUses: fd.get("maxUses") ? Number(fd.get("maxUses")) : undefined,
      startDate: (fd.get("startDate") as string) || undefined,
      endDate: (fd.get("endDate") as string) || undefined,
    });
  };

  const filteredSubs = subsList.filter((s: any) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (s.dealerName && s.dealerName.toLowerCase().includes(q)) ||
           (s.planName && s.planName.toLowerCase().includes(q)) ||
           s.status.includes(q);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-[#F97316]" /> Billing & Subscriptions
          </h2>
          <p className="text-sm text-gray-500">Manage plans, subscriptions, coupons, and revenue</p>
        </div>
      </div>

      {/* Overview Cards */}
      {tab === "overview" && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Revenue", value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
            { label: "Active Subs", value: stats.activeSubscriptions || 0, icon: CheckCircle, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Total Subs", value: stats.totalSubscriptions || 0, icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
            { label: "Expired", value: stats.expiredSubscriptions || 0, icon: Clock, color: "text-red-500", bg: "bg-red-50" },
          ].map(card => (
            <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className={`w-8 h-8 ${card.bg} rounded-lg flex items-center justify-center mb-2`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-500">{card.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 bg-gray-100 rounded-xl">
        {[
          { key: "overview", label: "Overview", icon: BarChart3 },
          { key: "plans", label: "Plans", icon: Tag },
          { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
          { key: "coupons", label: "Coupons", icon: Gift },
          { key: "transactions", label: "Transactions", icon: Receipt },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${tab === t.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Recent Subscriptions</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Dealer</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Plan</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Amount</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Status</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Date</th>
                </tr></thead>
                <tbody>
                  {subsList.slice(0, 10).map((s: any) => (
                    <tr key={s.id} className="border-b border-gray-100">
                      <td className="px-3 py-2 text-gray-900 font-medium">{s.dealerName || `Dealer #${s.dealerId}`}</td>
                      <td className="px-3 py-2"><span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{s.planName}</span></td>
                      <td className="px-3 py-2">₹{s.amount?.toLocaleString()}</td>
                      <td className="px-3 py-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === "active" ? "bg-green-50 text-green-600" : s.status === "expired" ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500"}`}>{s.status}</span>
                      </td>
                      <td className="px-3 py-2 text-gray-500 text-xs">{new Date(s.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {subsList.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-gray-400">No subscriptions yet</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Plans Tab */}
      {tab === "plans" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-900">Subscription Plans</h3>
            <Button onClick={() => setShowPlanForm(!showPlanForm)} className="bg-[#F97316] hover:bg-[#ea580c] text-white gap-1 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Plan
            </Button>
          </div>

          {showPlanForm && (
            <form onSubmit={handleCreatePlan} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              <div><Label className="text-xs">Name *</Label><Input name="name" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Slug *</Label><Input name="slug" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Description</Label><Input name="description" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Monthly Price *</Label><Input name="monthlyPrice" type="number" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Yearly Price *</Label><Input name="yearlyPrice" type="number" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Max Listings *</Label><Input name="maxListings" type="number" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Max Images *</Label><Input name="maxImages" type="number" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Max Videos</Label><Input name="maxVideos" type="number" defaultValue="0" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Badge Text</Label><Input name="badgeText" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Badge Color</Label><Input name="badgeColor" className="h-8 text-sm" /></div>
              <div className="col-span-2"><Label className="text-xs">Features (comma-separated)</Label><Input name="features" placeholder="Feature 1, Feature 2, ..." className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Sort Order</Label><Input name="sortOrder" type="number" defaultValue="0" className="h-8 text-sm" /></div>
              <div className="col-span-3 flex gap-2">
                <Button type="submit" size="sm" className="bg-[#F97316] hover:bg-[#ea580c] text-white">Create Plan</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setShowPlanForm(false)}>Cancel</Button>
              </div>
            </form>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {plansList.map((plan: any) => (
              <div key={plan.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-900">{plan.name}</h4>
                      {plan.badgeText && <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: plan.badgeColor }}>{plan.badgeText}</span>}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{plan.description}</p>
                  </div>
                  <button onClick={() => updatePlan.mutate({ id: plan.id, active: !plan.active })}
                    className={`p-1 rounded ${plan.active ? "text-green-500" : "text-gray-400"}`}>
                    {plan.active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                  </button>
                </div>
                <div className="flex gap-4 mt-3 text-sm">
                  <span className="text-gray-600">₹{plan.monthlyPrice?.toLocaleString()}/mo</span>
                  <span className="text-gray-300">|</span>
                  <span className="text-gray-600">₹{plan.yearlyPrice?.toLocaleString()}/yr</span>
                  <span className="text-gray-300">|</span>
                  <span className="text-gray-600">{plan.maxListings} listings</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {plan.features?.slice(0, 4).map((f: string) => (
                    <span key={f} className="text-[10px] bg-gray-50 px-1.5 py-0.5 rounded text-gray-500">{f}</span>
                  ))}
                  {(plan.features?.length || 0) > 4 && <span className="text-[10px] text-gray-400">+{plan.features.length - 4} more</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subscriptions Tab */}
      {tab === "subscriptions" && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by dealer, plan, or status..." className="pl-9" />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Dealer</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Plan</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Cycle</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Amount</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">End Date</th>
                </tr></thead>
                <tbody>
                  {filteredSubs.map((s: any) => (
                    <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500">#{s.id}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{s.dealerName || `#${s.dealerId}`}</td>
                      <td className="px-4 py-3"><span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{s.planName}</span></td>
                      <td className="px-4 py-3 text-gray-500 capitalize">{s.billingCycle}</td>
                      <td className="px-4 py-3 font-medium">₹{s.amount?.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === "active" ? "bg-green-50 text-green-600" : s.status === "expired" ? "bg-red-50 text-red-500" : s.status === "grace" ? "bg-yellow-50 text-yellow-600" : "bg-gray-100 text-gray-500"}`}>{s.status}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{s.endDate ? new Date(s.endDate).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                  {filteredSubs.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No subscriptions found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Coupons Tab */}
      {tab === "coupons" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-900">Coupon Management</h3>
            <Button onClick={() => setShowCouponForm(!showCouponForm)} className="bg-[#F97316] hover:bg-[#ea580c] text-white gap-1 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Coupon
            </Button>
          </div>

          {showCouponForm && (
            <form onSubmit={handleCreateCoupon} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              <div><Label className="text-xs">Code *</Label><Input name="code" placeholder="WELCOME50" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Description</Label><Input name="description" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Type *</Label>
                <select name="type" className="w-full border rounded-lg h-8 px-2 text-sm" required>
                  <option value="percentage">Percentage</option><option value="fixed">Fixed Amount</option>
                </select>
              </div>
              <div><Label className="text-xs">Value *</Label><Input name="value" type="number" required className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Min Order</Label><Input name="minOrderAmount" type="number" defaultValue="0" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Max Discount</Label><Input name="maxDiscountAmount" type="number" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Target</Label>
                <select name="targetType" className="w-full border rounded-lg h-8 px-2 text-sm">
                  <option value="all">All</option><option value="dealer">Dealers</option><option value="individual">Individuals</option>
                  <option value="first_time">First Time</option><option value="referral">Referral</option>
                </select>
              </div>
              <div><Label className="text-xs">Max Uses</Label><Input name="maxUses" type="number" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Start Date</Label><Input name="startDate" type="date" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">End Date</Label><Input name="endDate" type="date" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Applicable Plans (IDs)</Label><Input name="applicablePlans" placeholder="1,2,3" className="h-8 text-sm" /></div>
              <div><Label className="text-xs">Applicable Cycles</Label><Input name="applicableCycles" placeholder="monthly,yearly" className="h-8 text-sm" /></div>
              <div className="col-span-3 flex gap-2">
                <Button type="submit" size="sm" className="bg-[#F97316] hover:bg-[#ea580c] text-white">Create Coupon</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setShowCouponForm(false)}>Cancel</Button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Code</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Value</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Uses</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Target</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Actions</th>
                </tr></thead>
                <tbody>
                  {couponList.map((c: any) => (
                    <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div>
                          <span className="font-mono font-bold text-gray-900">{c.code}</span>
                          {c.description && <p className="text-xs text-gray-500">{c.description}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{c.type}</span></td>
                      <td className="px-4 py-3 font-medium">{c.type === "percentage" ? `${c.value}%` : `₹${c.value}`}</td>
                      <td className="px-4 py-3 text-gray-500">{c.currentUses || 0}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                      <td className="px-4 py-3"><span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{c.targetType?.replace(/_/g, " ")}</span></td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.active ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>{c.active ? "Active" : "Inactive"}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => updateCoupon.mutate({ id: c.id, active: !c.active })} className="p-1.5 text-gray-400 hover:text-[#F97316] rounded-lg">
                            {c.active ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                          </button>
                          <button onClick={() => { if (confirm("Delete this coupon?")) deleteCoupon.mutate({ id: c.id }); }} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {couponList.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No coupons found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {tab === "transactions" && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Payment Transactions</h3>
          <p className="text-sm text-gray-500">Transaction history will appear here once payments are processed.</p>
        </div>
      )}
    </div>
  );
}
