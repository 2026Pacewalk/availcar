import { useState, useEffect } from "react";
import { useNavigate, Routes, Route, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  LayoutDashboard, Car, Plus, Users, UserCircle, LogOut, ChevronRight,
  Search, Trash2, Edit, Eye, Star, Phone, MapPin, Building2,
  Menu, X, Loader2, TrendingUp, DollarSign, AlertCircle, CheckCircle
} from "lucide-react";

function useDealerAuth() {
  const navigate = useNavigate();
  const token = localStorage.getItem("dealer_token");
  const { data: dealer, isLoading, error } = trpc.dealer.me.useQuery(undefined, {
    enabled: !!token,
    retry: false,
    refetchOnWindowFocus: false,
  });
  useEffect(() => {
    if (!token) { navigate("/dealer-login"); return; }
    if (error) { localStorage.removeItem("dealer_token"); navigate("/dealer-login"); }
  }, [token, error, navigate]);
  return { dealer, isLoading, token };
}

/* ───────── Sidebar Layout ───────── */
function DashboardLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { dealer, isLoading } = useDealerAuth();

  const handleLogout = () => {
    localStorage.removeItem("dealer_token");
    navigate("/dealer-login");
  };

  const navItems = [
    { to: "/dealer-dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/dealer-dashboard/cars", label: "My Cars", icon: Car },
    { to: "/dealer-dashboard/add-car", label: "Add Car", icon: Plus },
    { to: "/dealer-dashboard/leads", label: "Leads", icon: Users },
    { to: "/dealer-dashboard/profile", label: "Profile", icon: UserCircle },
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
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-gray-500/20 lg:hidden" onClick={() => setMobileSidebarOpen(false)} />
      )}
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#F9FAFB] border-r border-gray-200 flex flex-col transition-transform duration-300 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-5 border-b border-gray-200">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#F97316] flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-space">Avail<span className="text-[#F97316]">car</span></span>
          </Link>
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
              <Building2 className="w-4 h-4 text-[#F97316]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{dealer?.dealerName}</p>
              <p className="text-xs text-gray-500">{dealer?.city}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <LogOut className="w-4 h-4" />Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-[#F9FAFB]/90 backdrop-blur-xl border-b border-gray-200 px-4 py-3 flex items-center justify-between lg:px-6">
          <button onClick={() => setMobileSidebarOpen(true)} className="lg:hidden p-2 text-gray-900"><Menu className="w-5 h-5" /></button>
          <h2 className="text-lg font-semibold text-gray-900 font-space hidden lg:block">Dealer Dashboard</h2>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${dealer?.status === "approved" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>
              {dealer?.status}
            </span>
            {dealer?.verified && <span className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" />Verified</span>}
          </div>
        </header>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

/* ───────── Overview ───────── */
function OverviewPage() {
  const { data: stats } = trpc.dealer.getDashboardStats.useQuery();
  const { data: recentLeads } = trpc.lead.getByDealer.useQuery({ limit: 5 });
  const { data: myCars } = trpc.dealer.getMyCars.useQuery();
  const recentCars = myCars?.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Cars", value: stats?.cars?.total || 0, icon: Car, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Available", value: stats?.cars?.available || 0, icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10" },
          { label: "Total Leads", value: stats?.leads || 0, icon: Users, color: "text-amber-400", bg: "bg-amber-500/10" },
          { label: "Loan Inquiries", value: stats?.loans || 0, icon: DollarSign, color: "text-purple-400", bg: "bg-purple-500/10" },
        ].map((s) => (
          <div key={s.label} className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div><p className="text-gray-500 text-sm">{s.label}</p><p className="text-2xl font-bold text-gray-900 font-space mt-1">{s.value}</p></div>
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 font-space mb-4">Recent Leads</h3>
          {recentLeads?.items?.length ? (
            <div className="space-y-3">
              {recentLeads.items.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between p-3 bg-gray-100 rounded-xl">
                  <div>
                    <p className="text-gray-900 text-sm font-medium">{lead.name}</p>
                    <p className="text-gray-500 text-xs">{lead.mobile} {lead.carBrand && `- ${lead.carBrand} ${lead.carModel}`}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${lead.status === "new" ? "bg-blue-500/10 text-blue-400" : lead.status === "contacted" ? "bg-amber-500/10 text-amber-400" : "bg-green-500/10 text-green-400"}`}>{lead.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">No leads yet</p>
          )}
          <Link to="/dealer-dashboard/leads" className="flex items-center gap-1 text-[#F97316] text-sm font-medium mt-4 hover:underline"><Eye className="w-4 h-4" />View all leads</Link>
        </div>

        <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 font-space mb-4">Recent Cars</h3>
          {recentCars?.length ? (
            <div className="space-y-3">
              {recentCars.map((car) => (
                <div key={car.id} className="flex items-center gap-3 p-3 bg-gray-100 rounded-xl">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Car className="w-6 h-6 text-[#F97316]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 text-sm font-medium truncate">{car.brand} {car.model}</p>
                    <p className="text-gray-500 text-xs">{car.year} - Rs.{Number(car.price).toLocaleString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${car.status === "available" ? "bg-green-500/10 text-green-400" : car.status === "sold" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"}`}>{car.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">No cars added yet</p>
          )}
          <Link to="/dealer-dashboard/cars" className="flex items-center gap-1 text-[#F97316] text-sm font-medium mt-4 hover:underline"><Eye className="w-4 h-4" />View all cars</Link>
        </div>
      </div>
    </div>
  );
}

/* ───────── My Cars ───────── */
function MyCarsPage() {
  const { data: cars, isLoading } = trpc.dealer.getMyCars.useQuery();
  const utils = trpc.useUtils();
  const deleteMutation = trpc.car.delete.useMutation({
    onSuccess: () => { utils.dealer.getMyCars.invalidate(); utils.dealer.getDashboardStats.invalidate(); }
  });
  const updateStatusMutation = trpc.car.updateStatus.useMutation({
    onSuccess: () => { utils.dealer.getMyCars.invalidate(); utils.dealer.getDashboardStats.invalidate(); }
  });
  const [search, setSearch] = useState("");

  const filteredCars = cars?.filter(c =>
    `${c.brand} ${c.model}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cars..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
        </div>
        <Link to="/dealer-dashboard/add-car">
          <Button className="bg-[#F97316] hover:bg-[#F97316]/90 text-white"><Plus className="w-4 h-4 mr-1" />Add Car</Button>
        </Link>
      </div>

      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : filteredCars?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200 text-gray-500">
                <th className="text-left p-4 font-medium">Car</th><th className="text-left p-4 font-medium">Price</th><th className="text-left p-4 font-medium">Year</th>
                <th className="text-left p-4 font-medium">Status</th><th className="text-left p-4 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {filteredCars.map((car) => (
                  <tr key={car.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                    <td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><Car className="w-5 h-5 text-[#F97316]" /></div><div><p className="text-gray-900 font-medium">{car.brand} {car.model}</p><p className="text-gray-500 text-xs">{car.variant}</p></div></div></td>
                    <td className="p-4 text-gray-900">Rs.{Number(car.price).toLocaleString()}</td>
                    <td className="p-4 text-gray-500">{car.year}</td>
                    <td className="p-4">
                      <select value={car.status} onChange={e => updateStatusMutation.mutate({ id: car.id, status: e.target.value as any })} className="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-gray-900 text-xs outline-none">
                        <option value="available">Available</option><option value="sold">Sold</option><option value="reserved">Reserved</option>
                      </select>
                    </td>
                    <td className="p-4"><div className="flex items-center gap-1">
                      <button onClick={() => deleteMutation.mutate({ id: car.id })} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-all" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12"><Car className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No cars found</p><Link to="/dealer-dashboard/add-car" className="text-[#F97316] text-sm hover:underline mt-2 inline-block">Add your first car</Link></div>
        )}
      </div>
    </div>
  );
}

/* ───────── Add Car ───────── */
function AddCarPage() {
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const createMutation = trpc.car.create.useMutation({
    onSuccess: () => { utils.dealer.getMyCars.invalidate(); utils.dealer.getDashboardStats.invalidate(); navigate("/dealer-dashboard/cars"); }
  });

  const [form, setForm] = useState({
    brand: "", model: "", variant: "", year: new Date().getFullYear(), price: 0, kmDriven: 0,
    fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "", rto: "",
    insuranceValidity: "", mileage: "", engine: "", color: "", condition: "good" as const,
    features: [] as string[], description: "", images: ["/cars/hero-bg.jpg"], bodyType: "sedan" as const,
  });
  const [featureInput, setFeatureInput] = useState("");
  const [error, setError] = useState("");

  const handleChange = (k: string, v: unknown) => setForm(prev => ({ ...prev, [k]: v }));
  const addFeature = () => { if (featureInput.trim()) { setForm(prev => ({ ...prev, features: [...prev.features, featureInput.trim()] })); setFeatureInput(""); } };
  const removeFeature = (i: number) => setForm(prev => ({ ...prev, features: prev.features.filter((_, idx) => idx !== i) }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (!form.brand || !form.model || !form.variant) { setError("Brand, Model, and Variant are required"); return; }
    if (form.price <= 0) { setError("Price must be greater than 0"); return; }
    createMutation.mutate(form);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-xl font-semibold text-gray-900 font-space mb-6">Add New Car</h2>
      <form onSubmit={handleSubmit} className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-6 space-y-5">
        {error && <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-xl flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Brand *</Label><Input value={form.brand} onChange={e => handleChange("brand", e.target.value)} className="bg-gray-100 border-gray-200 text-gray-900" required /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Model *</Label><Input value={form.model} onChange={e => handleChange("model", e.target.value)} className="bg-gray-100 border-gray-200 text-gray-900" required /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Variant *</Label><Input value={form.variant} onChange={e => handleChange("variant", e.target.value)} className="bg-gray-100 border-gray-200 text-gray-900" required /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Year *</Label><Input type="number" value={form.year} onChange={e => handleChange("year", Number(e.target.value))} className="bg-gray-100 border-gray-200 text-gray-900" required /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Price (Rs.) *</Label><Input type="number" value={form.price} onChange={e => handleChange("price", Number(e.target.value))} className="bg-gray-100 border-gray-200 text-gray-900" required /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">KM Driven *</Label><Input type="number" value={form.kmDriven} onChange={e => handleChange("kmDriven", Number(e.target.value))} className="bg-gray-100 border-gray-200 text-gray-900" required /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Fuel Type</Label><select value={form.fuelType} onChange={e => handleChange("fuelType", e.target.value)} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none"><option value="petrol">Petrol</option><option value="diesel">Diesel</option><option value="cng">CNG</option><option value="electric">Electric</option><option value="hybrid">Hybrid</option></select></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Transmission</Label><select value={form.transmission} onChange={e => handleChange("transmission", e.target.value)} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none"><option value="manual">Manual</option><option value="automatic">Automatic</option></select></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Body Type</Label><select value={form.bodyType} onChange={e => handleChange("bodyType", e.target.value)} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none"><option value="hatchback">Hatchback</option><option value="sedan">Sedan</option><option value="suv">SUV</option><option value="muv">MUV</option><option value="coupe">Coupe</option><option value="convertible">Convertible</option><option value="pickup">Pickup</option><option value="wagon">Wagon</option></select></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Ownership</Label><select value={form.ownership} onChange={e => handleChange("ownership", Number(e.target.value))} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none"><option value={1}>1st</option><option value={2}>2nd</option><option value={3}>3rd</option><option value={4}>4th</option><option value={5}>4+</option></select></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Registration City</Label><Input value={form.registrationCity} onChange={e => handleChange("registrationCity", e.target.value)} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Color</Label><Input value={form.color} onChange={e => handleChange("color", e.target.value)} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Mileage</Label><Input value={form.mileage} onChange={e => handleChange("mileage", e.target.value)} placeholder="e.g., 18 kmpl" className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Engine</Label><Input value={form.engine} onChange={e => handleChange("engine", e.target.value)} placeholder="e.g., 1.5L" className="bg-gray-100 border-gray-200 text-gray-900" /></div>
        </div>
        <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Description</Label><textarea value={form.description} onChange={e => handleChange("description", e.target.value)} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 min-h-[80px] resize-none outline-none focus:border-[#F97316]" placeholder="Describe the car condition, history..." /></div>
        <div className="space-y-2">
          <Label className="text-gray-500 text-xs">Features</Label>
          <div className="flex gap-2">
            <Input value={featureInput} onChange={e => setFeatureInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addFeature())} placeholder="Add a feature (e.g., Sunroof)" className="bg-gray-100 border-gray-200 text-gray-900" />
            <Button type="button" onClick={addFeature} variant="outline" className="border-gray-200 text-gray-900 hover:bg-gray-100">Add</Button>
          </div>
          <div className="flex flex-wrap gap-2">{form.features.map((f, i) => (<span key={i} className="px-2 py-1 bg-[#F97316]/10 text-[#F97316] text-xs rounded-lg flex items-center gap-1">{f}<button type="button" onClick={() => removeFeature(i)} className="hover:text-red-400">x</button></span>))}</div>
        </div>
        <Button type="submit" disabled={createMutation.isPending} className="w-full bg-[#F97316] hover:bg-[#F97316]/90 text-white">{createMutation.isPending ? "Adding Car..." : "Add Car"}</Button>
      </form>
    </div>
  );
}

/* ───────── Leads ───────── */
function LeadsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: leadsData, isLoading } = trpc.lead.getByDealer.useQuery({ search: search || undefined, status: statusFilter || undefined });
  const utils = trpc.useUtils();
  const updateMutation = trpc.lead.updateStatus.useMutation({ onSuccess: () => utils.lead.getByDealer.invalidate() });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." className="bg-gray-100 border-gray-200 text-gray-900 pl-10" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none">
          <option value="">All Status</option><option value="new">New</option><option value="contacted">Contacted</option><option value="followup">Follow Up</option><option value="interested">Interested</option><option value="not_interested">Not Interested</option><option value="closed">Closed</option>
        </select>
      </div>
      <div className="bg-[#F9FAFB] rounded-2xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
        ) : leadsData?.items?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr className="border-b border-gray-200 text-gray-500"><th className="text-left p-4 font-medium">Name</th><th className="text-left p-4 font-medium">Mobile</th><th className="text-left p-4 font-medium">Car</th><th className="text-left p-4 font-medium">Type</th><th className="text-left p-4 font-medium">Status</th><th className="text-left p-4 font-medium">Action</th></tr></thead>
              <tbody>{leadsData.items.map((lead) => (
                <tr key={lead.id} className="border-b border-gray-200 hover:bg-gray-100 transition-colors">
                  <td className="p-4 text-gray-900 font-medium">{lead.name}</td>
                  <td className="p-4 text-gray-500">{lead.mobile}</td>
                  <td className="p-4 text-gray-500">{lead.carBrand ? `${lead.carBrand} ${lead.carModel}` : "-"}</td>
                  <td className="p-4"><span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500">{lead.leadType}</span></td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${lead.status === "new" ? "bg-blue-500/10 text-blue-400" : lead.status === "contacted" ? "bg-amber-500/10 text-amber-400" : lead.status === "closed" ? "bg-green-500/10 text-green-400" : "bg-[#A3A3A3]/10 text-gray-500"}`}>{lead.status}</span></td>
                  <td className="p-4">
                    <select value={lead.status} onChange={e => updateMutation.mutate({ id: lead.id, status: e.target.value as any })} className="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-gray-900 text-xs outline-none">
                      <option value="new">New</option><option value="contacted">Contacted</option><option value="followup">Follow Up</option><option value="interested">Interested</option><option value="not_interested">Not Interested</option><option value="closed">Closed</option><option value="fake">Fake</option>
                    </select>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12"><Users className="w-12 h-12 text-gray-500 mx-auto mb-3" /><p className="text-gray-500">No leads found</p></div>
        )}
      </div>
    </div>
  );
}

/* ───────── Profile ───────── */
function ProfilePage() {
  const { dealer } = useDealerAuth();
  const utils = trpc.useUtils();
  const updateMutation = trpc.dealer.updateProfile.useMutation({ onSuccess: () => utils.dealer.me.invalidate() });

  const [form, setForm] = useState({
    dealerName: "", ownerName: "", email: "", city: "", address: "", gst: "", logo: "",
  });
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (dealer) {
      setForm({
        dealerName: dealer.dealerName || "", ownerName: dealer.ownerName || "", email: dealer.email || "",
        city: dealer.city || "", address: dealer.address || "", gst: dealer.gst || "", logo: dealer.logo || "",
      });
    }
  }, [dealer]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setSuccess("");
    const data: Record<string, string> = {};
    Object.entries(form).forEach(([k, v]) => { if (v) data[k] = v; });
    updateMutation.mutate(data, { onSuccess: () => setSuccess("Profile updated successfully") });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold text-gray-900 font-space mb-6">Edit Profile</h2>
      <form onSubmit={handleSubmit} className="bg-[#F9FAFB] rounded-2xl border border-gray-200 p-6 space-y-5">
        {success && <div className="bg-green-500/10 text-green-400 text-sm p-3 rounded-xl flex items-center gap-2"><CheckCircle className="w-4 h-4" />{success}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Dealer Name</Label><Input value={form.dealerName} onChange={e => setForm(p => ({ ...p, dealerName: e.target.value }))} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Owner Name</Label><Input value={form.ownerName} onChange={e => setForm(p => ({ ...p, ownerName: e.target.value }))} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Email</Label><Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">City</Label><Input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label className="text-gray-500 text-xs">Address</Label><textarea value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 min-h-[80px] resize-none outline-none focus:border-[#F97316]" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">GST</Label><Input value={form.gst} onChange={e => setForm(p => ({ ...p, gst: e.target.value }))} className="bg-gray-100 border-gray-200 text-gray-900" /></div>
          <div className="space-y-1.5"><Label className="text-gray-500 text-xs">Logo URL</Label><Input value={form.logo} onChange={e => setForm(p => ({ ...p, logo: e.target.value }))} placeholder="https://..." className="bg-gray-100 border-gray-200 text-gray-900" /></div>
        </div>
        <Button type="submit" disabled={updateMutation.isPending} className="bg-[#F97316] hover:bg-[#F97316]/90 text-white">{updateMutation.isPending ? "Saving..." : "Save Changes"}</Button>
      </form>
    </div>
  );
}

/* ───────── Main Export ───────── */
export default function DealerDashboard() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="cars" element={<MyCarsPage />} />
        <Route path="add-car" element={<AddCarPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Routes>
    </DashboardLayout>
  );
}
