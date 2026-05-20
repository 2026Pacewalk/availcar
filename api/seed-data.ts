import { getDb } from "./queries/connection.ts";
import { dealers, cars, testimonials, individualSellers, leads, loanInquiries, sellCarLeads, notifications } from "@db/schema";
import { hashPassword } from "./dealer-auth.ts";
import { hashSellerPassword } from "./seller-auth.ts";

const PASSWORD_HASH = "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi";

const BRANDS = ["Maruti", "Hyundai", "Tata", "Mahindra", "Honda", "Toyota", "Kia", "MG", "Nissan", "Renault", "Volkswagen", "Skoda", "BMW", "Mercedes", "Audi"];
const MODELS: Record<string, string[]> = {
  Maruti: ["Swift", "Baleno", "WagonR", "Brezza", "Ertiga", "Dzire", "Celerio", "Alto", "Grand Vitara", "Fronx"],
  Hyundai: ["Creta", "i20", "Venue", "Verna", " Tucson", "Alcazar", "Exter", "Grand i10"],
  Tata: ["Nexon", "Punch", "Harrier", "Safari", "Altroz", "Tiago", "Tigor", "Curvv"],
  Mahindra: ["Thar", "XUV700", "Scorpio", "Bolero", "XUV300", "Marazzo", "Bolero Neo"],
  Honda: ["City", "Amaze", "Elevate", "Jazz"],
  Toyota: ["Fortuner", "Innova", "Glanza", "Urban Cruiser", "Hilux", "Camry"],
  Kia: ["Seltos", "Sonet", "Carens", "EV6", "Carnival"],
  MG: ["Hector", "Astor", "Gloster", "ZS EV", "Windsor"],
  Nissan: ["Magnite", "Kicks"],
  Renault: ["Kwid", "Triber", "Kiger"],
  Volkswagen: ["Virtus", "Taigun", "Tiguan"],
  Skoda: ["Kushaq", "Slavia", "Kodiaq", "Octavia"],
  BMW: ["X1", "X3", "X5", "3 Series", "5 Series", "7 Series"],
  Mercedes: ["C-Class", "E-Class", "GLA", "GLC", "GLE"],
  Audi: ["A4", "A6", "Q3", "Q5", "Q7"],
};
const VARIANTS = ["Base", "VXI", "ZXi", "Alpha", "SX", "GTX+", "XZ+", "LX", "VX", "Premium", "Prestige", "Sport", "Platinum"];
const CITIES = ["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Delhi", "Gurgaon", "Ludhiana", "Jalandhar", "Amritsar"];
const FUELS = ["petrol", "diesel", "cng", "electric"] as const;
const TRANSMISSIONS = ["manual", "automatic"] as const;
const BODY_TYPES = ["hatchback", "sedan", "suv", "muv"] as const;
const COLORS = ["White", "Black", "Silver", "Grey", "Red", "Blue", "Brown", "Green", "Orange", "Beige"];
const FEATURES_POOL = ["ABS", "Airbags", "Power Steering", "Power Windows", "Music System", "Central Locking", "Sunroof", "Alloy Wheels", "Reverse Camera", "Cruise Control", "Apple CarPlay", "Android Auto", "Bluetooth", "Leather Seats", "Climate Control", "Navigation", "Push Button Start", "Keyless Entry", "Rear AC Vents", "Electric Mirrors", "Fog Lamps", "LED Headlights", "Panoramic Sunroof", "Wireless Charging", "Ventilated Seats", "360 Camera", "ADAS", "Hill Hold Assist", "Traction Control"];
const CAR_IMAGES: Record<string, string[]> = {
  suv: ["/cars/creta-front.png", "/cars/nexon-red-front.jpg", "/cars/nexon-red-side.jpg", "/cars/seltos-white.png", "/cars/bmw-x1-blue.jpg", "/cars/bmw-x1-front.jpg", "/cars/bmw-x1-interior.png"],
  sedan: ["/cars/city-rear.jpg", "/cars/city-interior.png", "/cars/audi-a4-white.jpg", "/cars/mercedes-c-black.jpg", "/cars/amaze-front.png", "/cars/amaze-side.png"],
  hatchback: ["/cars/swift-front.jpg", "/cars/swift-interior.jpg", "/cars/baleno-blue.jpg"],
  muv: ["/cars/fortuner-front.jpg", "/cars/fortuner-side.png"],
};

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN<T>(arr: T[], n: number): T[] { const shuffled = [...arr].sort(() => 0.5 - Math.random()); return shuffled.slice(0, n); }
function rand(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateCarDescription(brand: string, model: string, variant: string, year: number, km: number, fuel: string, city: string): string {
  const descriptions = [
    `Well-maintained ${year} ${brand} ${model} ${variant} with ${km.toLocaleString()} km. Regularly serviced at authorized service center. All original paint. Single owner. Ready to drive.`,
    `Excellent condition ${brand} ${model} ${variant}. ${fuel} engine, well-maintained with complete service history. Driven ${km.toLocaleString()} km. Ideal family car.`,
    `${year} ${brand} ${model} ${variant} available in ${city}. Low mileage of ${km.toLocaleString()} km. All documents clear. Finance available.`,
    `Single owner ${brand} ${model} ${variant} in pristine condition. Driven only ${km.toLocaleString()} km. All service records available. Genuine parts used.`,
    `Premium ${brand} ${model} ${variant} with top-end features. ${km.toLocaleString()} km driven. Well-maintained with insurance. Best in segment.`,
  ];
  return pick(descriptions);
}

async function seedDealers(db: any) {
  const dealerNames = [
    "Chandigarh Car Point", "Mohali Auto Hub", "Zirakpur Wheels", "Panchkula Motors",
    "Elite Used Cars", "Premium Auto Gallery", "City Car Exchange", "Tricity Motors",
    "Royal Auto World", "Metro Car Bazaar", "Smart Wheels", "Drive Zone",
    "Car Planet", "Auto Palace", "Speed Motors", "Prime Cars",
    "Goldline Motors", "Silverstone Autos", "Top Gear Gallery", "Car Connect",
    "Wheels & Deals", "Auto Street", "Park Avenue Motors", "Grand Autos",
    "Victory Cars", "Dream Motors", "Superior Autos", "Highway Motors",
    "Express Car Mart", "Fortune Motors", "Bright Auto Zone", "Lucky Car World",
    "Sapphire Motors", "Diamond Autos", "Emerald Cars", "Pearl Motors",
    "Ruby Auto Hub", "Crystal Cars", "Platinum Motors", "Golden Wheels",
  ];
  const data = dealerNames.map((name, i) => ({
    dealerName: name,
    ownerName: `Owner ${i + 1}`,
    mobile: String(9876500000 + i),
    email: `dealer${i + 1}@availcar.com`,
    password: PASSWORD_HASH,
    city: pick(CITIES),
    address: `${rand(1, 999)} ${pick(["Main Road", "Sector ${rand(1, 80)}", "Market Area", "Commercial Complex"])}, ${pick(CITIES)}`,
    status: "approved" as const,
    plan: pick(["free", "premium", "featured"]) as const,
    verified: Math.random() > 0.3,
  }));
  await db.insert(dealers).values(data);
  return data.length;
}

async function seedIndividualSellers(db: any) {
  const firstNames = ["Rahul", "Priya", "Amit", "Sneha", "Vikram", "Neha", "Rajesh", "Anjali", "Suresh", "Pooja", "Karan", "Divya", "Rohit", "Meera", "Sanjay", "Kavita", "Deepak", "Swati", "Manoj", "Ritu", "Naveen", "Shilpa", "Arun", "Preeti", "Vivek", "Sunita", "Gaurav", "Archana", "Mohit", "Sapna", "Siddharth", "Tanya", "Aakash", "Nisha", "Harsh", "Komal", "Ravi", "Jyoti", "Tarun", "Poonam", "Varun", "Sakshi", "Ankit", "Rashmi", "Nitin", "Bhavna", "Kunal", "Rekha", "Abhishek", "Madhu"];
  const data = firstNames.map((name, i) => ({
    name: `${name} ${pick(["Kumar", "Singh", "Sharma", "Verma", "Gupta", "Patel", "Reddy", "Nair", "Joshi", "Thakur"])}`,
    mobile: String(9876600000 + i),
    email: `${name.toLowerCase()}${i + 1}@email.com`,
    password: PASSWORD_HASH,
    city: pick(CITIES),
    address: `${rand(1, 500)} ${pick(["Street", "Avenue", "Road", "Lane"])}, ${pick(CITIES)}`,
    status: "approved" as const,
    verified: Math.random() > 0.4,
  }));
  try { await db.insert(individualSellers).values(data); } catch { /* table may not exist */ }
  return data.length;
}

async function seedCars(db: any) {
  const allDealers = await db.select({ id: dealers.id }).from(dealers);
  const dealerIds = allDealers.map((d: any) => d.id);
  
  const carData = [];
  let id = 1;
  for (let d = 0; d < dealerIds.length; d++) {
    const dealerId = dealerIds[d];
    const numCars = rand(5, 12);
    for (let i = 0; i < numCars; i++) {
      const brand = pick(BRANDS);
      const models = MODELS[brand] || ["Unknown"];
      const model = pick(models);
      const variant = pick(VARIANTS);
      const year = rand(2018, 2024);
      const bodyType = pick(BODY_TYPES);
      const fuel = pick(FUELS);
      const trans = pick(TRANSMISSIONS);
      const km = rand(5000, 120000);
      const price = rand(200000, 8000000);
      const city = pick(CITIES);
      const color = pick(COLORS);
      const sellerType = Math.random() > 0.7 ? "individual" : "dealer";
      const images = CAR_IMAGES[bodyType] || CAR_IMAGES.hatchback;
      
      carData.push({
        dealerId,
        sellerType: sellerType as "dealer" | "individual",
        brand,
        model,
        variant,
        year,
        price: String(price),
        kmDriven: km,
        fuelType: fuel,
        transmission: trans,
        ownership: rand(1, 3),
        registrationCity: city,
        mileage: `${rand(12, 25)} kmpl`,
        engine: `${rand(1.0, 3.0).toFixed(1)}L`,
        color,
        bodyType: bodyType as "hatchback" | "sedan" | "suv" | "muv",
        condition: pick(["excellent", "good", "fair"]) as "excellent" | "good" | "fair",
        features: pickN(FEATURES_POOL, rand(4, 10)),
        description: generateCarDescription(brand, model, variant, year, km, fuel, city),
        images: [pick(images), pick(images)],
        status: pick(["available", "available", "available", "reserved", "sold"]) as "available" | "reserved" | "sold",
        featured: Math.random() > 0.8,
      });
      id++;
      if (carData.length >= 350) break;
    }
    if (carData.length >= 350) break;
  }
  
  // If we don't have enough cars, add more
  while (carData.length < 300) {
    const brand = pick(BRANDS);
    const models = MODELS[brand] || ["Unknown"];
    const model = pick(models);
    const bodyType = pick(BODY_TYPES);
    const fuel = pick(FUELS);
    const city = pick(CITIES);
    const images = CAR_IMAGES[bodyType] || CAR_IMAGES.hatchback;
    
    carData.push({
      dealerId: pick(dealerIds),
      sellerType: (Math.random() > 0.7 ? "individual" : "dealer") as "dealer" | "individual",
      brand,
      model,
      variant: pick(VARIANTS),
      year: rand(2018, 2024),
      price: String(rand(200000, 8000000)),
      kmDriven: rand(5000, 120000),
      fuelType: fuel,
      transmission: pick(TRANSMISSIONS),
      ownership: rand(1, 3),
      registrationCity: city,
      mileage: `${rand(12, 25)} kmpl`,
      engine: `${rand(1.0, 3.0).toFixed(1)}L`,
      color: pick(COLORS),
      bodyType: bodyType as "hatchback" | "sedan" | "suv" | "muv",
      condition: pick(["excellent", "good", "fair"]) as "excellent" | "good" | "fair",
      features: pickN(FEATURES_POOL, rand(4, 10)),
      description: generateCarDescription(brand, model, pick(VARIANTS), rand(2018, 2024), rand(5000, 120000), fuel, city),
      images: [pick(images), pick(images)],
      status: "available" as const,
      featured: Math.random() > 0.85,
    });
  }
  
  await db.insert(cars).values(carData);
  return carData.length;
}

async function seedTestimonials(db: any) {
  const data = [
    { name: "Rahul Sharma", text: "Found my perfect car through Availcar. The dealer was verified and transparent about everything. Highly recommended!", rating: 5, active: true },
    { name: "Priya Patel", text: "Best platform for used cars in Chandigarh. Found a great deal within my budget. Smooth process!", rating: 5, active: true },
    { name: "Amit Kumar", text: "Sold my car within a week. Got genuine buyers only. The lead system works great!", rating: 4, active: true },
    { name: "Sneha Gupta", text: "Compared multiple cars and found the best one. EMI calculator helped me plan my budget.", rating: 5, active: true },
    { name: "Vikram Singh", text: "As a dealer, Availcar brings quality leads. Dashboard is easy to use and manage inventory.", rating: 5, active: true },
    { name: "Neha Verma", text: "Bought my first car through Availcar. The inspection checklist and safety tips were very helpful.", rating: 4, active: true },
    { name: "Rajesh Khanna", text: "Great collection of verified used cars. Found exactly what I was looking for in Mohali.", rating: 5, active: true },
    { name: "Anjali Mehta", text: "Applied for car loan through Availcar. Got multiple offers from banks. Easy process!", rating: 5, active: true },
  ];
  await db.insert(testimonials).values(data);
  return data.length;
}

async function seedLeads(db: any) {
  const carRows = await db.select({ id: cars.id, brand: cars.brand, model: cars.model, variant: cars.variant, sellerType: cars.sellerType, dealerId: cars.dealerId }).from(cars).limit(50);
  const names = ["Rahul", "Priya", "Amit", "Sneha", "Vikram", "Neha", "Rajesh", "Anjali", "Suresh", "Pooja", "Karan", "Divya"];
  const statuses = ["new", "contacted", "followup", "interested", "closed"] as const;
  
  const leadData = carRows.map((car: any, i: number) => ({
    name: `${pick(names)} ${pick(["Sharma", "Kumar", "Singh", "Gupta", "Verma"])}`,
    mobile: String(9876500000 + i),
    city: pick(CITIES),
    carId: car.id,
    dealerId: car.dealerId,
    sellerType: car.sellerType as "dealer" | "individual",
    sellerName: car.sellerType === "individual" ? "Individual Seller" : "Dealer",
    carTitle: `${car.brand} ${car.model} ${car.variant}`,
    sourcePage: `/car/${car.id}`,
    leadType: pick(["contact", "contact", "contact", "whatsapp", "call"]) as "contact" | "whatsapp" | "call",
    status: pick(statuses),
  }));
  await db.insert(leads).values(leadData);
  return leadData.length;
}

async function seedLoanInquiries(db: any) {
  const data = [
    { name: "Rahul Sharma", mobile: "9876543210", city: "Chandigarh", loanAmount: "500000", carBrand: "Maruti", carModel: "Swift" },
    { name: "Priya Patel", mobile: "9876543211", city: "Mohali", loanAmount: "1200000", carBrand: "Hyundai", carModel: "Creta" },
    { name: "Amit Kumar", mobile: "9876543212", city: "Zirakpur", loanAmount: "800000", carBrand: "Honda", carModel: "City" },
    { name: "Sneha Gupta", mobile: "9876543213", city: "Panchkula", loanAmount: "1500000", carBrand: "Toyota", carModel: "Fortuner" },
    { name: "Vikram Singh", mobile: "9876543214", city: "Delhi", loanAmount: "600000", carBrand: "Tata", carModel: "Nexon" },
  ];
  await db.insert(loanInquiries).values(data);
  return data.length;
}

async function seedNotifications(db: any) {
  const data = [
    { title: "Welcome to Availcar!", message: "Start browsing verified used cars from trusted dealers.", type: "system" as const, link: "/cars" },
    { title: "New Dealer Joined", message: "Premium Auto Gallery has joined Availcar with 10+ listings.", type: "system" as const },
    { title: "Price Drop Alert", message: "Maruti Swift VXI 2022 price dropped by 50,000 in Chandigarh.", type: "alert" as const, link: "/cars" },
    { title: "Loan Approved", message: "Your car loan inquiry has been approved by 3 banks.", type: "system" as const, link: "/car-loan" },
  ];
  await db.insert(notifications).values(data);
  return data.length;
}

export async function runFullSeed() {
  const db = getDb();
  console.log("Starting full Availcar seed...");
  
  // Clear existing data
  await db.delete(notifications).catch(() => {});
  await db.delete(loanInquiries).catch(() => {});
  await db.delete(leads).catch(() => {});
  await db.delete(testimonials).catch(() => {});
  await db.delete(cars).catch(() => {});
  await db.delete(dealers).catch(() => {});
  
  console.log("Cleared existing data");
  
  const dealerCount = await seedDealers(db);
  console.log(`Seeded ${dealerCount} dealers`);
  
  const sellerCount = await seedIndividualSellers(db);
  console.log(`Seeded ${sellerCount} individual sellers`);
  
  const carCount = await seedCars(db);
  console.log(`Seeded ${carCount} cars`);
  
  const testimonialCount = await seedTestimonials(db);
  console.log(`Seeded ${testimonialCount} testimonials`);
  
  const leadCount = await seedLeads(db);
  console.log(`Seeded ${leadCount} leads`);
  
  const loanCount = await seedLoanInquiries(db);
  console.log(`Seeded ${loanCount} loan inquiries`);
  
  const notifCount = await seedNotifications(db);
  console.log(`Seeded ${notifCount} notifications`);
  
  return { dealerCount, sellerCount, carCount, testimonialCount, leadCount, loanCount, notifCount };
}
