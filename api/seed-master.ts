import { getDb } from "./queries/connection.ts";
import {
  masterBrands, masterModels, masterVariants, masterStates,
  masterCities, masterRto, masterFeatures, masterDropdowns,
} from "@db/schema";

export async function seedMasterData() {
  const db = getDb();

  // ─── Brands ───
  const brandNames = [
    "Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Honda",
    "Toyota", "Kia", "MG", "Nissan", "Renault",
    "Volkswagen", "Skoda", "BMW", "Mercedes-Benz", "Audi",
    "Ford", "Jeep", "Volvo", "BYD", "Porsche",
    "Land Rover", "Jaguar",
  ];
  for (const name of brandNames) {
    try {
      await db.insert(masterBrands).values({ name, sortOrder: brandNames.indexOf(name) });
    } catch { /* exists */ }
  }
  const brands = await db.select({ id: masterBrands.id, name: masterBrands.name }).from(masterBrands);
  const brandMap: Record<string, number> = {};
  for (const b of brands) brandMap[b.name] = b.id;

  // ─── Models ───
  const modelsData: Record<string, string[]> = {
    "Maruti Suzuki": ["Swift", "Baleno", "WagonR", "Brezza", "Ertiga", "Dzire", "Celerio", "Alto", "Grand Vitara", "Fronx", "Jimny", "XL6"],
    "Hyundai": ["Creta", "i20", "Venue", "Verna", "Tucson", "Alcazar", "Exter", "Grand i10", "Aura", "Ioniq 5"],
    "Tata": ["Nexon", "Punch", "Harrier", "Safari", "Altroz", "Tiago", "Tigor", "Curvv", "Nexon EV"],
    "Mahindra": ["Thar", "XUV700", "Scorpio N", "Bolero", "XUV300", "XUV400", "Marazzo", "Bolero Neo"],
    "Honda": ["City", "Amaze", "Elevate", "Jazz"],
    "Toyota": ["Fortuner", "Innova Crysta", "Glanza", "Urban Cruiser", "Hilux", "Camry", "Hyryder"],
    "Kia": ["Seltos", "Sonet", "Carens", "EV6", "Carnival"],
    "MG": ["Hector", "Astor", "Gloster", "ZS EV", "Windsor"],
    "Nissan": ["Magnite", "Kicks"],
    "Renault": ["Kwid", "Triber", "Kiger"],
    "Volkswagen": ["Virtus", "Taigun", "Tiguan"],
    "Skoda": ["Kushaq", "Slavia", "Kodiaq", "Octavia"],
    "BMW": ["X1", "X3", "X5", "3 Series", "5 Series", "7 Series"],
    "Mercedes-Benz": ["C-Class", "E-Class", "GLA", "GLC", "GLE"],
    "Audi": ["A4", "A6", "Q3", "Q5", "Q7"],
    "Ford": ["EcoSport", "Endeavour", "Figo", "Aspire"],
    "Jeep": ["Compass", "Wrangler", "Meridian"],
    "Volvo": ["XC40", "XC60", "XC90", "S60"],
    "BYD": ["Atto 3", "Seal", "Seal U"],
    "Land Rover": ["Defender", "Range Rover Velar", "Discovery Sport"],
  };
  for (const [brandName, models] of Object.entries(modelsData)) {
    const brandId = brandMap[brandName];
    if (!brandId) continue;
    for (const modelName of models) {
      try {
        await db.insert(masterModels).values({ brandId, name: modelName });
      } catch { /* exists */ }
    }
  }

  // ─── Variants ───
  const allModels = await db.select({ id: masterModels.id, name: masterModels.name }).from(masterModels);
  const variantNames = ["Base", "STD", "LX", "LXI", "VXI", "VXI+", "ZXi", "ZXi+", "Alpha", "Alpha+", "SX", "SX+", "GTX", "GTX+", "XZ", "XZ+", "VX", "VX+", "WX", "ZX", "Prestige", "Prestige+", "Premium", "Premium+", "Sport", "Sport+", "Luxury", "Luxury+", "Platinum", "Platinum+", "Executive", "Technology"];
  for (const model of allModels) {
    for (const variantName of variantNames) {
      try {
        await db.insert(masterVariants).values({ modelId: model.id, name: `${variantName}` });
      } catch { /* exists */ }
    }
  }

  // ─── States ───
  const stateNames = ["Punjab", "Haryana", "Himachal Pradesh", "Delhi", "Uttar Pradesh", "Rajasthan"];
  for (const name of stateNames) {
    try { await db.insert(masterStates).values({ name }); } catch { /* exists */ }
  }
  const states = await db.select({ id: masterStates.id, name: masterStates.name }).from(masterStates);
  const stateMap: Record<string, number> = {};
  for (const s of states) stateMap[s.name] = s.id;

  // ─── Cities ───
  const citiesData: Record<string, string[]> = {
    "Punjab": ["Chandigarh", "Mohali", "Zirakpur", "Ludhiana", "Jalandhar", "Amritsar", "Patiala", "Bathinda"],
    "Haryana": ["Gurgaon", "Faridabad", "Ambala", "Panchkula", "Karnal", "Panipat"],
    "Himachal Pradesh": ["Shimla", "Solan", "Mandi"],
    "Delhi": ["New Delhi", "Dwarka", "Rohini", "Janakpuri"],
    "Uttar Pradesh": ["Noida", "Ghaziabad", "Lucknow", "Kanpur"],
    "Rajasthan": ["Jaipur", "Udaipur", "Jodhpur"],
  };
  for (const [stateName, cities] of Object.entries(citiesData)) {
    const stateId = stateMap[stateName];
    if (!stateId) continue;
    for (const cityName of cities) {
      try { await db.insert(masterCities).values({ stateId, name: cityName }); } catch { /* exists */ }
    }
  }

  // ─── RTO ───
  const allCities = await db.select({ id: masterCities.id, name: masterCities.name }).from(masterCities);
  const cityRtoMap: Record<string, string[]> = {
    "Chandigarh": ["CH-01", "CH-04"],
    "Mohali": ["PB-65"],
    "Zirakpur": ["CH-04", "PB-65"],
    "Panchkula": ["HR-69"],
    "Delhi": ["DL-1", "DL-2", "DL-3", "DL-4", "DL-5"],
    "Gurgaon": ["HR-26", "HR-55"],
    "Ludhiana": ["PB-10"],
    "Jalandhar": ["PB-08"],
    "Amritsar": ["PB-02"],
  };
  for (const city of allCities) {
    const rtoCodes = cityRtoMap[city.name];
    if (rtoCodes) {
      for (const code of rtoCodes) {
        try { await db.insert(masterRto).values({ cityId: city.id, code, name: `${code} - ${city.name}` }); } catch { /* exists */ }
      }
    }
  }

  // ─── Features ───
  const featureNames = [
    "ABS", "Airbags", "Power Steering", "Power Windows", "Music System",
    "Central Locking", "Sunroof", "Alloy Wheels", "Reverse Camera",
    "Cruise Control", "Apple CarPlay", "Android Auto", "Bluetooth",
    "Leather Seats", "Climate Control", "Navigation", "Push Button Start",
    "Keyless Entry", "Rear AC Vents", "Electric Mirrors", "Fog Lamps",
    "LED Headlights", "Panoramic Sunroof", "Wireless Charging",
    "Ventilated Seats", "360 Camera", "ADAS", "Hill Hold Assist",
    "Traction Control", "EBD", "ESC", "ISOFIX Mounts",
  ];
  for (const name of featureNames) {
    try { await db.insert(masterFeatures).values({ name }); } catch { /* exists */ }
  }

  // ─── Dropdowns ───
  const dropdowns = [
    // Fuel Types
    { category: "fuel_type", value: "petrol", label: "Petrol", sortOrder: 1 },
    { category: "fuel_type", value: "diesel", label: "Diesel", sortOrder: 2 },
    { category: "fuel_type", value: "cng", label: "CNG", sortOrder: 3 },
    { category: "fuel_type", value: "electric", label: "Electric", sortOrder: 4 },
    { category: "fuel_type", value: "hybrid", label: "Hybrid", sortOrder: 5 },
    // Transmission
    { category: "transmission", value: "manual", label: "Manual", sortOrder: 1 },
    { category: "transmission", value: "automatic", label: "Automatic", sortOrder: 2 },
    { category: "transmission", value: "amt", label: "AMT", sortOrder: 3 },
    { category: "transmission", value: "cvt", label: "CVT", sortOrder: 4 },
    { category: "transmission", value: "dct", label: "DCT", sortOrder: 5 },
    // Body Type
    { category: "body_type", value: "hatchback", label: "Hatchback", sortOrder: 1 },
    { category: "body_type", value: "sedan", label: "Sedan", sortOrder: 2 },
    { category: "body_type", value: "suv", label: "SUV", sortOrder: 3 },
    { category: "body_type", value: "muv", label: "MUV", sortOrder: 4 },
    { category: "body_type", value: "coupe", label: "Coupe", sortOrder: 5 },
    { category: "body_type", value: "convertible", label: "Convertible", sortOrder: 6 },
    { category: "body_type", value: "luxury", label: "Luxury", sortOrder: 7 },
    // Ownership
    { category: "ownership", value: "1", label: "First Owner", sortOrder: 1 },
    { category: "ownership", value: "2", label: "Second Owner", sortOrder: 2 },
    { category: "ownership", value: "3", label: "Third Owner", sortOrder: 3 },
    { category: "ownership", value: "4", label: "Fourth+ Owner", sortOrder: 4 },
    // Colors
    { category: "color", value: "white", label: "White", sortOrder: 1 },
    { category: "color", value: "black", label: "Black", sortOrder: 2 },
    { category: "color", value: "silver", label: "Silver", sortOrder: 3 },
    { category: "color", value: "grey", label: "Grey", sortOrder: 4 },
    { category: "color", value: "red", label: "Red", sortOrder: 5 },
    { category: "color", value: "blue", label: "Blue", sortOrder: 6 },
    { category: "color", value: "brown", label: "Brown", sortOrder: 7 },
    { category: "color", value: "green", label: "Green", sortOrder: 8 },
    { category: "color", value: "orange", label: "Orange", sortOrder: 9 },
    { category: "color", value: "beige", label: "Beige", sortOrder: 10 },
    { category: "color", value: "gold", label: "Gold", sortOrder: 11 },
    { category: "color", value: "yellow", label: "Yellow", sortOrder: 12 },
    // Condition
    { category: "condition", value: "excellent", label: "Excellent", sortOrder: 1 },
    { category: "condition", value: "good", label: "Good", sortOrder: 2 },
    { category: "condition", value: "fair", label: "Fair", sortOrder: 3 },
    { category: "condition", value: "poor", label: "Poor", sortOrder: 4 },
    // Insurance
    { category: "insurance", value: "comprehensive", label: "Comprehensive", sortOrder: 1 },
    { category: "insurance", value: "third_party", label: "Third Party", sortOrder: 2 },
    { category: "insurance", value: "expired", label: "Expired", sortOrder: 3 },
    { category: "insurance", value: "none", label: "None", sortOrder: 4 },
    // Car Status
    { category: "car_status", value: "available", label: "Available", sortOrder: 1 },
    { category: "car_status", value: "reserved", label: "Reserved", sortOrder: 2 },
    { category: "car_status", value: "sold", label: "Sold", sortOrder: 3 },
    // Lead Status
    { category: "lead_status", value: "new", label: "New", sortOrder: 1 },
    { category: "lead_status", value: "contacted", label: "Contacted", sortOrder: 2 },
    { category: "lead_status", value: "followup", label: "Follow-Up", sortOrder: 3 },
    { category: "lead_status", value: "interested", label: "Interested", sortOrder: 4 },
    { category: "lead_status", value: "not_interested", label: "Not Interested", sortOrder: 5 },
    { category: "lead_status", value: "closed", label: "Closed", sortOrder: 6 },
    // Loan Status
    { category: "loan_status", value: "new", label: "New", sortOrder: 1 },
    { category: "loan_status", value: "contacted", label: "Contacted", sortOrder: 2 },
    { category: "loan_status", value: "documents_pending", label: "Documents Pending", sortOrder: 3 },
    { category: "loan_status", value: "approved", label: "Approved", sortOrder: 4 },
    { category: "loan_status", value: "rejected", label: "Rejected", sortOrder: 5 },
  ];
  for (const d of dropdowns) {
    try { await db.insert(masterDropdowns).values(d); } catch { /* exists */ }
  }

  return { success: true, message: "Master data seeded" };
}
