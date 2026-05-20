import { useState, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ToastProvider";
import {
  Database, Plus, Trash2, Edit2, Search, X, Check, ChevronDown,
  Tag, Fuel, Settings2, MapPin, Building2, Palette, Shield, List, Star, ToggleLeft, ToggleRight, Loader2
} from "lucide-react";

const CATEGORIES = [
  { key: "brands", label: "Car Brands", icon: Building2 },
  { key: "models", label: "Car Models", icon: Tag },
  { key: "variants", label: "Variants", icon: Tag },
  { key: "states", label: "States", icon: MapPin },
  { key: "cities", label: "Cities", icon: MapPin },
  { key: "rto", label: "RTO Codes", icon: Shield },
  { key: "features", label: "Features", icon: Star },
  { key: "dropdowns", label: "Dropdown Values", icon: List },
];

const DROPDOWN_CATEGORIES = [
  "fuel_type", "transmission", "body_type", "ownership",
  "color", "condition", "insurance", "car_status", "lead_status", "loan_status",
];

export default function AdminMasterData() {
  const [activeTab, setActiveTab] = useState("brands");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const { showToast } = useToast();

  const utils = trpc.useUtils();

  // Queries
  const brandsQuery = trpc.master.getBrands.useQuery();
  const modelsQuery = trpc.master.getModels.useQuery();
  const variantsQuery = trpc.master.getVariants.useQuery();
  const statesQuery = trpc.master.getStates.useQuery();
  const citiesQuery = trpc.master.getCities.useQuery();
  const rtoQuery = trpc.master.getRto.useQuery();
  const featuresQuery = trpc.master.getFeatures.useQuery();
  const dropdownsQuery = trpc.master.getDropdowns.useQuery();

  // Mutations
  const createBrand = trpc.master.createBrand.useMutation({ onSuccess: () => { utils.master.getBrands.invalidate(); showToast("Brand created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateBrand = trpc.master.updateBrand.useMutation({ onSuccess: () => { utils.master.getBrands.invalidate(); showToast("Brand updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteBrand = trpc.master.deleteBrand.useMutation({ onSuccess: () => { utils.master.getBrands.invalidate(); showToast("Brand deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createModel = trpc.master.createModel.useMutation({ onSuccess: () => { utils.master.getModels.invalidate(); showToast("Model created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateModel = trpc.master.updateModel.useMutation({ onSuccess: () => { utils.master.getModels.invalidate(); showToast("Model updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteModel = trpc.master.deleteModel.useMutation({ onSuccess: () => { utils.master.getModels.invalidate(); showToast("Model deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createVariant = trpc.master.createVariant.useMutation({ onSuccess: () => { utils.master.getVariants.invalidate(); showToast("Variant created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateVariant = trpc.master.updateVariant.useMutation({ onSuccess: () => { utils.master.getVariants.invalidate(); showToast("Variant updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteVariant = trpc.master.deleteVariant.useMutation({ onSuccess: () => { utils.master.getVariants.invalidate(); showToast("Variant deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createState = trpc.master.createState.useMutation({ onSuccess: () => { utils.master.getStates.invalidate(); showToast("State created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateState = trpc.master.updateState.useMutation({ onSuccess: () => { utils.master.getStates.invalidate(); showToast("State updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteState = trpc.master.deleteState.useMutation({ onSuccess: () => { utils.master.getStates.invalidate(); showToast("State deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createCity = trpc.master.createCity.useMutation({ onSuccess: () => { utils.master.getCities.invalidate(); showToast("City created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateCity = trpc.master.updateCity.useMutation({ onSuccess: () => { utils.master.getCities.invalidate(); showToast("City updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteCity = trpc.master.deleteCity.useMutation({ onSuccess: () => { utils.master.getCities.invalidate(); showToast("City deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createRto = trpc.master.createRto.useMutation({ onSuccess: () => { utils.master.getRto.invalidate(); showToast("RTO created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateRto = trpc.master.updateRto.useMutation({ onSuccess: () => { utils.master.getRto.invalidate(); showToast("RTO updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteRto = trpc.master.deleteRto.useMutation({ onSuccess: () => { utils.master.getRto.invalidate(); showToast("RTO deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createFeature = trpc.master.createFeature.useMutation({ onSuccess: () => { utils.master.getFeatures.invalidate(); showToast("Feature created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateFeature = trpc.master.updateFeature.useMutation({ onSuccess: () => { utils.master.getFeatures.invalidate(); showToast("Feature updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteFeature = trpc.master.deleteFeature.useMutation({ onSuccess: () => { utils.master.getFeatures.invalidate(); showToast("Feature deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const createDropdown = trpc.master.createDropdown.useMutation({ onSuccess: () => { utils.master.getDropdowns.invalidate(); showToast("Dropdown value created", "success"); setShowForm(false); }, onError: (e) => showToast(e.message, "error") });
  const updateDropdown = trpc.master.updateDropdown.useMutation({ onSuccess: () => { utils.master.getDropdowns.invalidate(); showToast("Dropdown value updated", "success"); setShowForm(false); setEditing(null); }, onError: (e) => showToast(e.message, "error") });
  const deleteDropdown = trpc.master.deleteDropdown.useMutation({ onSuccess: () => { utils.master.getDropdowns.invalidate(); showToast("Dropdown value deleted", "success"); }, onError: (e) => showToast(e.message, "error") });

  const getActiveMutation = () => {
    switch (activeTab) {
      case "brands": return { create: createBrand, update: updateBrand, delete: deleteBrand };
      case "models": return { create: createModel, update: updateModel, delete: deleteModel };
      case "variants": return { create: createVariant, update: updateVariant, delete: deleteVariant };
      case "states": return { create: createState, update: updateState, delete: deleteState };
      case "cities": return { create: createCity, update: updateCity, delete: deleteCity };
      case "rto": return { create: createRto, update: updateRto, delete: deleteRto };
      case "features": return { create: createFeature, update: updateFeature, delete: deleteFeature };
      case "dropdowns": return { create: createDropdown, update: updateDropdown, delete: deleteDropdown };
      default: return { create: createBrand, update: updateBrand, delete: deleteBrand };
    }
  };

  const getActiveData = () => {
    switch (activeTab) {
      case "brands": return brandsQuery.data || [];
      case "models": return modelsQuery.data || [];
      case "variants": return variantsQuery.data || [];
      case "states": return statesQuery.data || [];
      case "cities": return citiesQuery.data || [];
      case "rto": return rtoQuery.data || [];
      case "features": return featuresQuery.data || [];
      case "dropdowns": return dropdownsQuery.data || [];
      default: return [];
    }
  };

  const isLoading = () => {
    switch (activeTab) {
      case "brands": return brandsQuery.isLoading;
      case "models": return modelsQuery.isLoading;
      case "variants": return variantsQuery.isLoading;
      case "states": return statesQuery.isLoading;
      case "cities": return citiesQuery.isLoading;
      case "rto": return rtoQuery.isLoading;
      case "features": return featuresQuery.isLoading;
      case "dropdowns": return dropdownsQuery.isLoading;
      default: return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const m = getActiveMutation();
    if (editing) {
      m.update.mutate({ id: editing.id, ...formData });
    } else {
      m.create.mutate(formData);
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this?")) return;
    getActiveMutation().delete.mutate({ id });
  };

  const handleEdit = (item: any) => {
    setEditing(item);
    const data: Record<string, any> = {};
    if (activeTab === "brands") { data.name = item.name; data.logo = item.logo; data.sortOrder = item.sortOrder; }
    else if (activeTab === "models") { data.brandId = item.brandId; data.name = item.name; }
    else if (activeTab === "variants") { data.modelId = item.modelId; data.name = item.name; }
    else if (activeTab === "states") { data.name = item.name; }
    else if (activeTab === "cities") { data.stateId = item.stateId; data.name = item.name; }
    else if (activeTab === "rto") { data.cityId = item.cityId; data.code = item.code; data.name = item.name; }
    else if (activeTab === "features") { data.name = item.name; data.category = item.category; }
    else if (activeTab === "dropdowns") { data.category = item.category; data.value = item.value; data.label = item.label; data.sortOrder = item.sortOrder; }
    setFormData(data);
    setShowForm(true);
  };

  const filteredData = getActiveData().filter((item: any) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (item.name && item.name.toLowerCase().includes(s)) ||
           (item.label && item.label.toLowerCase().includes(s)) ||
           (item.value && item.value.toLowerCase().includes(s)) ||
           (item.category && item.category.toLowerCase().includes(s));
  });

  const renderFormFields = () => {
    switch (activeTab) {
      case "brands":
        return (
          <>
            <div className="space-y-2"><Label>Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
            <div className="space-y-2"><Label>Logo URL</Label><Input value={formData.logo || ""} onChange={e => setFormData({...formData, logo: e.target.value})} /></div>
            <div className="space-y-2"><Label>Sort Order</Label><Input type="number" value={formData.sortOrder || 0} onChange={e => setFormData({...formData, sortOrder: Number(e.target.value)})} /></div>
          </>
        );
      case "models":
        return (
          <>
            <div className="space-y-2"><Label>Brand *</Label>
              <select value={formData.brandId || ""} onChange={e => setFormData({...formData, brandId: Number(e.target.value)})} className="w-full border rounded-lg px-3 py-2" required>
                <option value="">Select Brand</option>
                {(brandsQuery.data || []).map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>Model Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
          </>
        );
      case "variants":
        return (
          <>
            <div className="space-y-2"><Label>Model *</Label>
              <select value={formData.modelId || ""} onChange={e => setFormData({...formData, modelId: Number(e.target.value)})} className="w-full border rounded-lg px-3 py-2" required>
                <option value="">Select Model</option>
                {(modelsQuery.data || []).map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>Variant Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
          </>
        );
      case "states":
        return <div className="space-y-2"><Label>State Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>;
      case "cities":
        return (
          <>
            <div className="space-y-2"><Label>State</Label>
              <select value={formData.stateId || ""} onChange={e => setFormData({...formData, stateId: Number(e.target.value) || undefined})} className="w-full border rounded-lg px-3 py-2">
                <option value="">Select State</option>
                {(statesQuery.data || []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>City Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
          </>
        );
      case "rto":
        return (
          <>
            <div className="space-y-2"><Label>City</Label>
              <select value={formData.cityId || ""} onChange={e => setFormData({...formData, cityId: Number(e.target.value) || undefined})} className="w-full border rounded-lg px-3 py-2">
                <option value="">Select City</option>
                {(citiesQuery.data || []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>RTO Code *</Label><Input value={formData.code || ""} onChange={e => setFormData({...formData, code: e.target.value})} required /></div>
            <div className="space-y-2"><Label>RTO Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
          </>
        );
      case "features":
        return (
          <>
            <div className="space-y-2"><Label>Feature Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
            <div className="space-y-2"><Label>Category</Label><Input value={formData.category || ""} onChange={e => setFormData({...formData, category: e.target.value})} /></div>
          </>
        );
      case "dropdowns":
        return (
          <>
            <div className="space-y-2"><Label>Category *</Label>
              <select value={formData.category || ""} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border rounded-lg px-3 py-2" required>
                <option value="">Select Category</option>
                {DROPDOWN_CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>Value *</Label><Input value={formData.value || ""} onChange={e => setFormData({...formData, value: e.target.value})} required /></div>
            <div className="space-y-2"><Label>Label *</Label><Input value={formData.label || ""} onChange={e => setFormData({...formData, label: e.target.value})} required /></div>
            <div className="space-y-2"><Label>Sort Order</Label><Input type="number" value={formData.sortOrder || 0} onChange={e => setFormData({...formData, sortOrder: Number(e.target.value)})} /></div>
          </>
        );
      default: return null;
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#F97316]" /> Master Data
          </h2>
          <p className="text-sm text-gray-500">Manage all dropdown values and reference data</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-9 w-48" />
          </div>
          <Button onClick={() => { setShowForm(true); setEditing(null); setFormData({}); }} className="bg-[#F97316] hover:bg-[#ea580c] text-white gap-1">
            <Plus className="w-4 h-4" /> Add
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1 mb-4 p-1 bg-gray-100 rounded-xl overflow-x-auto">
        {CATEGORIES.map(cat => (
          <button key={cat.key} onClick={() => { setActiveTab(cat.key); setShowForm(false); setEditing(null); setSearch(""); }}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${activeTab === cat.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            <cat.icon className="w-3.5 h-3.5" /> {cat.label}
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">{editing ? "Edit" : "Add New"} {CATEGORIES.find(c => c.key === activeTab)?.label}</h3>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            {renderFormFields()}
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="bg-[#F97316] hover:bg-[#ea580c] text-white">{editing ? "Update" : "Create"}</Button>
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      {isLoading() ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-[#F97316] animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
                  {activeTab === "dropdowns" && <th className="text-left px-4 py-3 font-medium text-gray-500">Category</th>}
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Name / Label</th>
                  {(activeTab === "dropdowns" || activeTab === "rto") && <th className="text-left px-4 py-3 font-medium text-gray-500">Value / Code</th>}
                  {(activeTab === "models" || activeTab === "variants" || activeTab === "cities" || activeTab === "rto") && <th className="text-left px-4 py-3 font-medium text-gray-500">Parent</th>}
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item: any) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">#{item.id}</td>
                    {activeTab === "dropdowns" && <td className="px-4 py-3"><span className="text-xs bg-gray-100 px-2 py-1 rounded">{item.category}</span></td>}
                    <td className="px-4 py-3 font-medium text-gray-900">{item.name || item.label}</td>
                    {(activeTab === "dropdowns" || activeTab === "rto") && <td className="px-4 py-3 text-gray-600">{item.value || item.code}</td>}
                    {activeTab === "models" && <td className="px-4 py-3 text-gray-600">{brandsQuery.data?.find((b: any) => b.id === item.brandId)?.name}</td>}
                    {activeTab === "variants" && <td className="px-4 py-3 text-gray-600">{modelsQuery.data?.find((m: any) => m.id === item.modelId)?.name}</td>}
                    {activeTab === "cities" && <td className="px-4 py-3 text-gray-600">{statesQuery.data?.find((s: any) => s.id === item.stateId)?.name}</td>}
                    {activeTab === "rto" && <td className="px-4 py-3 text-gray-600">{citiesQuery.data?.find((c: any) => c.id === item.cityId)?.name}</td>}
                    <td className="px-4 py-3">
                      {item.active !== false ? (
                        <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-full font-medium">Active</span>
                      ) : (
                        <span className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded-full font-medium">Inactive</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleEdit(item)} className="p-1.5 text-gray-400 hover:text-[#F97316] hover:bg-orange-50 rounded-lg transition-all"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400">No records found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
