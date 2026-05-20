import { useState, useEffect } from "react";
import { useNavigate, Routes, Route, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  LayoutDashboard, Car, Users, DollarSign, Phone, Settings, LogOut,
  Search, CheckCircle, XCircle, AlertCircle, Loader2, Building2,
  TrendingUp, Eye, Trash2, Star, Menu, X, ArrowLeft, MousePointer,
  Download, Database
} from "lucide-react";
import AdminMasterData from "./AdminMasterData";
import AdminBilling from "./AdminBilling";

function useAdminAuth() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      navigate("/login");
    }
  }, [user, isLoading, navigate]);
  return { user, isLoading };
}

/* ───────── Sidebar Layout ───────── */
function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { user, isLoading } = useAdminAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("dealer_token");
    window.location.href = "/";
  };

  const navItems = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/dealers", label: "Dealers", icon: Building2 },
    { to: "/admin/cars", label: "Cars", icon: Car },
    { to: "/admin/leads", label: "Leads", icon: Users },
    { to: "/admin/loans", label: "Loan Inquiries", icon: DollarSign },
    { to: "/admin/sell-cars", label: "Sell Car Leads", icon: Phone },
    { to: "/admin/clicks", label: "Click Tracking", icon: MousePointer },
    { to: "/admin/master-data", label: "Master Data", icon: Database },
    { to: "/admin/billing", label: "Billing", icon: DollarSign },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#F97316] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex">
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-gray-500/20 lg:hidden" onClick={() => setMobileSidebarOpen(false)} />
      )}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#F9FAFB] border-r border-gray-200 flex flex-col transition-transform duration-300 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-5 border-b border-gray-200">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#F97316] flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-space">Avail<span className="text-[#F97316]">car</span></span>
          </Link>
          <p className="text-xs text-gray-500 mt-1">Super Admin Panel</p>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setMobileSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${location.pathname === item.to ? "bg-[#F97316]/10 text-[#F97316]" : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"}`}>
              <item.icon className="w-4 h-4" />{item.label}
            </Link>
          ))}
        </div>
        <div className="p-4 border-t border-gray-200 space-y-3">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-[#F97316]/20 flex items-center justify-center">
              <Settings className="w-4 h-4 text-[#F97316]" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user?.name || "Admin"}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <LogOut className="w-4 h-4" />Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-[#F9FAFB]/90 backdrop-blur-xl border-b border-gray-200 px-4 py-3 flex items-center justify-between lg:px-6">
          <button onClick={() => setMobileSidebarOpen(true)} className="lg:hidden p-2 text-gray-900"><Menu className="w-5 h-5" /></button>
          <h2 className="text-lg font-semibold text-gray-900 font-space hidden lg:block">Admin Panel</h2>
          <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />Back to Site
          </Link>
        </header>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

/* ───────── Overview ───────── */
function OverviewPage() {
  const { data: stats, isLoading } = trpc.analytics.getStats.useQuery();
  const { data: cityStats } = trpc.analytics.getCityWise.useQuery();
  const { data: dealerStats } = trpc.analytics.getDealerWise.useQuery();

  if (isLoading) return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 text-[#F97316] animate-spin" /></div>;

  const statCards = [
    { label: "Total Cars", value: stats?.totalCars || 0, sub: `${stats?.availableCars || 0} available`, icon: Car, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Total Dealers", value: stats?.totalDealers || 0, sub: `${stats?.pendingDealers || 0} pending`, icon: Building2, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "Total Leads", value: stats?.totalLeads || 0, icon: Users, color: "text-green-400", bg: "bg-green-500/10" },
    { label: "Loan Inquiries", value: stats?.totalLoans || 0, icon: DollarSign, color: "text-purple-400", bg: "bg-purple-500/10" },
    { label: "Sell Car Leads", value: stats?.totalSellCars || 0, icon: Phone, color: "text-pink-400", bg: "bg-pink-500/10" },
    { label: "Page Views", value: stats?.totalViews || 0, icon: TrendingUp, color: "text-cyan-400", bg: "bg-cyan-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div><p className="text-gray-500 text-sm">{s.label}</p><p className="text-2xl font-bold text-gray-900 font-space mt-1">{s.value}</p>{s.sub && <p className="text-xs text-gray-500 mt-1">{s.sub}</p>}</div>
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 font-space mb-4">Top Cities (Leads)</h3>
          {cityStats?.length ? (
            <div className="space-y-2">
              {cityStats.slice(0, 10).map((c, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 bg-gray-100 rounded-lg">
                  <div className="flex items-center gap-3"><span className="text-xs text-gray-500 w-5">{i + 1}</span><span className="text-gray-900 text-sm">{c.city}</span></div>
                  <span className="text-[#F97316] text-sm font-medium">{c.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500 text-sm text-center py-8">No data</p>}
        </div>

        <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 font-space mb-4">Top Dealers (Leads)</h3>
          {dealerStats?.length ? (
            <div className="space-y-2">
              {dealerStats.slice(0, 10).map((d, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 bg-gray-100 rounded-lg">
                  <div className="flex items-center gap-3"><span className="text-xs text-gray-500 w-5">{i + 1}</span><span className="text-gray-900 text-sm truncate">{d.dealerName || "Unknown"}</span></div>
                  <span className="text-[#F97316] text-sm font-medium">{d.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500 text-sm text-center py-8">No data</p>}
        </div>
      </div>
    </div>
  );
}

/* ───────── Dealers ───────── */
function DealersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: dealers, isLoading } = trpc.dealer.listAll.useQuery({ search: search || undefined, status: statusFilter || undefined });
  const utils = trpc.useUtils();
  const updateStatus = trpc.dealer.updateStatus.useMutation({
    onSuccess: () => { utils.dealer.listAll.invalidate(); utils.analytics.getStats.invalidate(); }
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search dealers..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none">
          <option value="">All Status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="suspended">Suspended</option>
        </select>
      </div>
      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : dealers?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">Dealer</th><th className="text-left p-4 font-medium">Contact</th><th className="text-left p-4 font-medium">City</th><th className="text-left p-4 font-medium">Status</th><th className="text-left p-4 font-medium">Plan</th><th className="text-left p-4 font-medium">Actions</th></tr></thead>
              <tbody>{dealers.map((d) => (
                <tr key={d.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                  <td className="p-4"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-[#F97316]/20 flex items-center justify-center flex-shrink-0"><Building2 className="w-4 h-4 text-[#F97316]" /></div><div><p className="text-gray-900 font-medium text-sm">{d.dealerName}</p><p className="text-gray-500 text-xs">{d.ownerName}</p></div></div></td>
                  <td className="p-4 text-gray-500 text-xs">{d.mobile}<br />{d.email}</td>
                  <td className="p-4 text-gray-500 text-xs">{d.city}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${d.status === "approved" ? "bg-green-500/10 text-green-400" : d.status === "pending" ? "bg-yellow-500/10 text-yellow-400" : d.status === "rejected" ? "bg-red-500/10 text-red-400" : "bg-gray-500/10 text-gray-400"}`}>{d.status}</span></td>
                  <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500">{d.plan}</span></td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      {d.status === "pending" && (
                        <><button onClick={() => updateStatus.mutate({ id: d.id, status: "approved" })} className="p-2 text-green-400 hover:bg-green-500/10 rounded-lg" title="Approve"><CheckCircle className="w-4 h-4" /></button>
                        <button onClick={() => updateStatus.mutate({ id: d.id, status: "rejected" })} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg" title="Reject"><XCircle className="w-4 h-4" /></button></>
                      )}
                      {d.status === "approved" && <button onClick={() => updateStatus.mutate({ id: d.id, status: "suspended" })} className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-lg" title="Suspend"><AlertCircle className="w-4 h-4" /></button>}
                      {d.status === "suspended" && <button onClick={() => updateStatus.mutate({ id: d.id, status: "approved" })} className="p-2 text-green-400 hover:bg-green-500/10 rounded-lg" title="Reactivate"><CheckCircle className="w-4 h-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="text-center py-12"><Building2 className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No dealers found</p></div>}
      </div>
    </div>
  );
}

/* ───────── Cars ───────── */
function CarsPage() {
  const [search, setSearch] = useState("");
  const { data: carsData, isLoading } = trpc.car.list.useQuery({ search: search || undefined, status: "available", page: 1, limit: 50 });
  const utils = trpc.useUtils();
  const toggleFeatured = trpc.car.toggleFeatured.useMutation({
    onSuccess: () => { utils.car.list.invalidate(); utils.analytics.getStats.invalidate(); }
  });

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cars..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
      </div>
      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : carsData?.items?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">Car</th><th className="text-left p-4 font-medium">Dealer</th><th className="text-left p-4 font-medium">Price</th><th className="text-left p-4 font-medium">Status</th><th className="text-left p-4 font-medium">Featured</th></tr></thead>
              <tbody>{carsData.items.map((car) => (
                <tr key={car.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                  <td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><Car className="w-5 h-5 text-[#F97316]" /></div><div><p className="text-gray-900 font-medium text-sm">{car.brand} {car.model}</p><p className="text-gray-500 text-xs">{car.variant} - {car.year}</p></div></div></td>
                  <td className="p-4 text-gray-500 text-xs">{car.dealerName || "-"}</td>
                  <td className="p-4 text-gray-900 text-sm">Rs.{Number(car.price).toLocaleString()}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${car.status === "available" ? "bg-green-500/10 text-green-400" : car.status === "sold" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"}`}>{car.status}</span></td>
                  <td className="p-4"><button onClick={() => toggleFeatured.mutate({ id: car.id })} className={`p-2 rounded-lg transition-all ${car.featured ? "text-yellow-400 bg-yellow-500/10" : "text-gray-500 hover:bg-gray-100"}`}><Star className="w-4 h-4" /></button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="text-center py-12"><Car className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No cars found</p></div>}
      </div>
    </div>
  );
}

/* ───────── Leads ───────── */
function LeadsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: leadsData, isLoading } = trpc.lead.listAll.useQuery({ search: search || undefined, status: statusFilter || undefined });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none">
          <option value="">All Status</option><option value="new">New</option><option value="contacted">Contacted</option><option value="followup">Follow Up</option><option value="closed">Closed</option>
        </select>
      </div>
      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : leadsData?.items?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">Name</th><th className="text-left p-4 font-medium">Mobile</th><th className="text-left p-4 font-medium">City</th><th className="text-left p-4 font-medium">Car</th><th className="text-left p-4 font-medium">Dealer</th><th className="text-left p-4 font-medium">Type</th><th className="text-left p-4 font-medium">Status</th></tr></thead>
              <tbody>{leadsData.items.map((lead) => (
                <tr key={lead.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                  <td className="p-4 text-gray-900 font-medium text-sm">{lead.name}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.mobile}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.city || "-"}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.carBrand ? `${lead.carBrand} ${lead.carModel}` : "-"}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.dealerName || "-"}</td>
                  <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500">{lead.leadType}</span></td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${lead.status === "new" ? "bg-blue-500/10 text-blue-400" : lead.status === "contacted" ? "bg-amber-500/10 text-amber-400" : lead.status === "closed" ? "bg-green-500/10 text-green-400" : "bg-[#A3A3A3]/10 text-gray-500"}`}>{lead.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="text-center py-12"><Users className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No leads found</p></div>}
      </div>
    </div>
  );
}

/* ───────── Loan Inquiries ───────── */
function LoansPage() {
  const [search, setSearch] = useState("");
  const { data: loans, isLoading } = trpc.loan.listAll.useQuery({ search: search || undefined });
  const utils = trpc.useUtils();
  const updateStatus = trpc.loan.updateStatus.useMutation({ onSuccess: () => utils.loan.listAll.invalidate() });

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search loans..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
      </div>
      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : loans?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">Name</th><th className="text-left p-4 font-medium">Mobile</th><th className="text-left p-4 font-medium">Amount</th><th className="text-left p-4 font-medium">Income</th><th className="text-left p-4 font-medium">Type</th><th className="text-left p-4 font-medium">Status</th></tr></thead>
              <tbody>{loans.map((loan) => (
                <tr key={loan.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                  <td className="p-4 text-gray-900 font-medium text-sm">{loan.name}</td>
                  <td className="p-4 text-gray-500 text-xs">{loan.mobile}</td>
                  <td className="p-4 text-gray-900 text-sm">{loan.loanAmount ? `Rs.${Number(loan.loanAmount).toLocaleString()}` : "-"}</td>
                  <td className="p-4 text-gray-500 text-xs">{loan.monthlyIncome ? `Rs.${Number(loan.monthlyIncome).toLocaleString()}/mo` : "-"}</td>
                  <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500">{loan.employmentType || "-"}</span></td>
                  <td className="p-4">
                    <select value={loan.status} onChange={e => updateStatus.mutate({ id: loan.id, status: e.target.value as any })} className="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-gray-900 text-xs outline-none">
                      <option value="new">New</option><option value="contacted">Contacted</option><option value="documents_pending">Docs Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="disbursed">Disbursed</option>
                    </select>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="text-center py-12"><DollarSign className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No loan inquiries</p></div>}
      </div>
    </div>
  );
}

/* ───────── Sell Car Leads ───────── */
function SellCarsPage() {
  const [search, setSearch] = useState("");
  const { data: leads, isLoading } = trpc.sellCar.list.useQuery({ search: search || undefined });
  const utils = trpc.useUtils();
  const updateStatus = trpc.sellCar.updateStatus.useMutation({ onSuccess: () => utils.sellCar.list.invalidate() });

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sell car leads..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
      </div>
      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : leads?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">Name</th><th className="text-left p-4 font-medium">Mobile</th><th className="text-left p-4 font-medium">Car</th><th className="text-left p-4 font-medium">Expected Price</th><th className="text-left p-4 font-medium">City</th><th className="text-left p-4 font-medium">Status</th></tr></thead>
              <tbody>{leads.map((lead) => (
                <tr key={lead.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                  <td className="p-4 text-gray-900 font-medium text-sm">{lead.name}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.mobile}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.brand ? `${lead.brand} ${lead.model} (${lead.year})` : "-"}</td>
                  <td className="p-4 text-gray-900 text-sm">{lead.expectedPrice ? `Rs.${Number(lead.expectedPrice).toLocaleString()}` : "-"}</td>
                  <td className="p-4 text-gray-500 text-xs">{lead.city || "-"}</td>
                  <td className="p-4">
                    <select value={lead.status} onChange={e => updateStatus.mutate({ id: lead.id, status: e.target.value as any })} className="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-gray-900 text-xs outline-none">
                      <option value="new">New</option><option value="contacted">Contacted</option><option value="inspection_scheduled">Inspection</option><option value="sold">Sold</option><option value="rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="text-center py-12"><Phone className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No sell car leads</p></div>}
      </div>
    </div>
  );
}

/* ───────── Main Export ───────── */
export default function AdminDashboard() {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="dealers" element={<DealersPage />} />
        <Route path="cars" element={<CarsPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="loans" element={<LoansPage />} />
        <Route path="sell-cars" element={<SellCarsPage />} />
        <Route path="clicks" element={<ClickTrackingPage />} />
        <Route path="master-data" element={<AdminMasterData />} />
        <Route path="billing" element={<AdminBilling />} />
      </Routes>
    </AdminLayout>
  );
}

function ClickTrackingPage() {
  const { data: stats } = trpc.tracking.stats.useQuery();
  const { data: clicks } = trpc.tracking.list.useQuery();
  const [search, setSearch] = useState("");

  const exportCSV = () => {
    if (!clicks?.length) return;
    const headers = ["ID", "Type", "Car ID", "Dealer ID", "Mobile", "Source", "Date"];
    const rows = clicks.map(c => [c.id, c.clickType, c.carId || "-", c.dealerId || "-", c.mobile || "-", c.sourcePage || "-", new Date(c.createdAt).toLocaleString()]);
    const csv = [headers, ...rows].map(r => r.map(f => `"${String(f).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `click-tracking-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const filteredClicks = clicks?.filter(c => !search || c.clickType?.includes(search.toLowerCase()) || c.sourcePage?.includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <h3 className="text-lg font-semibold text-gray-900 font-space">Click Tracking</h3>
        <div className="flex gap-2">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clicks..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
          </div>
          <Button onClick={exportCSV} variant="outline" className="border-gray-200 text-gray-900 hover:bg-gray-100"><Download className="w-4 h-4 mr-1" />Export CSV</Button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {stats?.clicks?.map((c: { clickType: string; count: number }) => (
          <div key={c.clickType} className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 font-space">{c.count}</p>
            <p className="text-xs text-gray-500 capitalize">{c.clickType} clicks</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {filteredClicks?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">ID</th><th className="text-left p-4 font-medium">Type</th><th className="text-left p-4 font-medium">Car</th><th className="text-left p-4 font-medium">Source</th><th className="text-left p-4 font-medium">Date</th></tr></thead>
              <tbody>{filteredClicks.map(c => (
                <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-900 font-mono text-xs">{c.id}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${c.clickType === "whatsapp" ? "bg-green-500/10 text-green-600" : c.clickType === "contact" ? "bg-[#F97316]/10 text-[#F97316]" : "bg-gray-100 text-gray-600"}`}>{c.clickType}</span></td>
                  <td className="p-4 text-gray-600 text-xs">{c.carId || "-"}</td>
                  <td className="p-4 text-gray-600 text-xs">{c.sourcePage || "-"}</td>
                  <td className="p-4 text-gray-500 text-xs">{new Date(c.createdAt).toLocaleString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="text-center py-12"><MousePointer className="w-12 h-12 text-gray-400 mx-auto mb-3" /><p className="text-gray-500">No click data yet</p></div>}
      </div>
    </div>
  );
}
