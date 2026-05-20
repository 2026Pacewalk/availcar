import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Shield, Wrench, FileCheck, Gauge, Paintbrush, Cpu } from "lucide-react";

const categories = [
  {
    id: "exterior",
    title: "Exterior Check",
    icon: Paintbrush,
    items: [
      "No dents or scratches on body panels",
      "Door alignment and smooth operation",
      "Windshield and windows - no cracks",
      "Headlights and taillights working",
      "Tyre condition and tread depth",
      "Alloy wheels - no damage or bends",
      "Bonnet and boot lid alignment",
      "Side mirrors and indicators functional",
    ],
  },
  {
    id: "interior",
    title: "Interior Check",
    icon: Shield,
    items: [
      "Seat upholstery - no tears or stains",
      "Dashboard and console condition",
      "AC cooling efficiency",
      "Music system and speakers working",
      "Power windows operation",
      "Central locking system",
      "Odometer reading matches documents",
      "No warning lights on dashboard",
    ],
  },
  {
    id: "mechanical",
    title: "Mechanical & Engine",
    icon: Wrench,
    items: [
      "Engine starts smoothly - no unusual noise",
      "No oil leaks from engine or gearbox",
      "Coolant level and condition",
      "Brake pedal feel and effectiveness",
      "Clutch operation (for manual)",
      "Suspension - no unusual sounds",
      "Steering response and alignment",
      "Exhaust smoke color - should be clear",
    ],
  },
  {
    id: "documents",
    title: "Documents Verification",
    icon: FileCheck,
    items: [
      "Registration Certificate (RC) - original",
      "Insurance policy - valid and transferable",
      "Pollution Under Control (PUC) certificate",
      "Service history and maintenance records",
      "No Objection Certificate (NOC) if applicable",
      "Loan clearance letter if financed",
      "Owner's manual and spare key",
      "Form 29 & 30 for ownership transfer",
    ],
  },
  {
    id: "testdrive",
    title: "Test Drive Points",
    icon: Gauge,
    items: [
      "Smooth gear shifts - no jerks",
      "Acceleration response in all gears",
      "Braking performance - no pulling",
      "Drive on rough roads - check suspension",
      "U-turn check - steering and radius",
      "Highway speed stability test",
      "Parking brake holds on incline",
      "Reverse camera and sensors working",
    ],
  },
  {
    id: "electronics",
    title: "Electronics & Features",
    icon: Cpu,
    items: [
      "Battery voltage and health",
      "All electrical switches functional",
      "Touchscreen/gps navigation working",
      "Reverse parking sensors and camera",
      "ABS and airbag indicators",
      "Sunroof/moonroof operation (if equipped)",
      "Cruise control test (if equipped)",
      "Keyless entry and push button start",
    ],
  },
];

export default function CarInspectionChecklist() {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({ exterior: true });
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleCategory = (id: string) => setOpenCategories(p => ({ ...p, [id]: !p[id] }));
  const toggleItem = (key: string) => setCheckedItems(p => ({ ...p, [key]: !p[key] }));

  const totalItems = categories.reduce((sum, c) => sum + c.items.length, 0);
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const progress = Math.round((checkedCount / totalItems) * 100);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-5 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-900 font-space flex items-center gap-2"><Shield className="w-5 h-5 text-[#F97316]" />Car Inspection Checklist</h3>
          <span className="text-sm font-bold text-[#F97316]">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className="bg-[#F97316] h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-gray-500 mt-2">{checkedCount} of {totalItems} items checked</p>
      </div>

      <div className="divide-y divide-gray-100">
        {categories.map(cat => (
          <div key={cat.id}>
            <button onClick={() => toggleCategory(cat.id)} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <cat.icon className="w-5 h-5 text-[#F97316]" />
                <span className="font-medium text-gray-900 text-sm">{cat.title}</span>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{cat.items.length}</span>
              </div>
              {openCategories[cat.id] ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>
            {openCategories[cat.id] && (
              <div className="px-4 pb-4 space-y-2">
                {cat.items.map((item, idx) => {
                  const key = `${cat.id}-${idx}`;
                  const checked = checkedItems[key];
                  return (
                    <button key={key} onClick={() => toggleItem(key)} className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-all ${checked ? "bg-green-50" : "hover:bg-gray-50"}`}>
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${checked ? "bg-green-500 border-green-500" : "border-gray-300"}`}>
                        {checked && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className={`text-sm ${checked ? "text-green-700 line-through" : "text-gray-600"}`}>{item}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {progress === 100 && (
        <div className="p-4 bg-green-50 text-center">
          <p className="text-sm font-medium text-green-700">All checks complete! You are ready to make an informed decision.</p>
        </div>
      )}
    </div>
  );
}
