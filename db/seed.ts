import { getDb } from "../api/queries/connection";
import { dealers, cars, testimonials } from "./schema";
import { hashPassword } from "../api/dealer-auth";

async function seed() {
  const db = getDb();
  console.log("Clearing old data and re-seeding database...");

  // Clear existing data first (to avoid duplicates and stale image paths)
  // Delete in order: child tables first, then parent tables
  await db.delete(testimonials);
  console.log("Cleared testimonials table");
  await db.delete(cars);
  console.log("Cleared cars table");
  await db.delete(dealers);
  console.log("Cleared dealers table");

  // Hash password for dealers
  const hashedPassword = await hashPassword("password123");

  // Insert dealers
  const dealerData = [
    { dealerName: "AutoHub Motors", ownerName: "Rahul Sharma", mobile: "9876543210", email: "rahul@autohub.com", password: hashedPassword, city: "Delhi", address: "123 MG Road, Connaught Place, New Delhi 110001", gst: "07AABCU9603R1ZX", status: "approved" as const, verified: true, plan: "premium" as const },
    { dealerName: "Premium Cars Delhi", ownerName: "Vikram Singh", mobile: "9876543211", email: "vikram@premiumcars.com", password: hashedPassword, city: "Delhi", address: "456 Ring Road, Lajpat Nagar, New Delhi 110024", gst: "07ABCDE1234F1Z5", status: "approved" as const, verified: true, plan: "premium" as const },
    { dealerName: "Mumbai Auto World", ownerName: "Priya Patel", mobile: "9876543212", email: "priya@mumbaiauto.com", password: hashedPassword, city: "Mumbai", address: "789 Linking Road, Bandra West, Mumbai 400050", gst: "27AABCU9603R1ZX", status: "approved" as const, verified: true, plan: "featured" as const },
    { dealerName: "Bangalore Car Hub", ownerName: "Arun Kumar", mobile: "9876543213", email: "arun@blrcarhub.com", password: hashedPassword, city: "Bangalore", address: "101 MG Road, Bangalore 560001", gst: "29AABCU9603R1ZX", status: "approved" as const, verified: true, plan: "free" as const },
    { dealerName: "Chennai Motors", ownerName: "Senthil Raj", mobile: "9876543214", email: "senthil@chennaimotors.com", password: hashedPassword, city: "Chennai", address: "Anna Salai, Chennai 600002", status: "approved" as const, verified: false, plan: "free" as const },
    { dealerName: "Hyderabad Wheels", ownerName: "Kiran Reddy", mobile: "9876543215", email: "kiran@hydwheels.com", password: hashedPassword, city: "Hyderabad", address: "Banjara Hills, Hyderabad 500034", status: "pending" as const, verified: false, plan: "free" as const },
  ];

  for (const d of dealerData) {
    await db.insert(dealers).values(d);
  }
  console.log("Dealers seeded");

  // Insert cars with multiple images per listing
  const carData = [
    { dealerId: 1, brand: "Maruti", model: "Swift", variant: "VXI", year: 2022, price: "550000", kmDriven: 25000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Delhi", mileage: "22 kmpl", engine: "1.2L", color: "White", bodyType: "hatchback" as const, condition: "excellent" as const, features: ["ABS", "Airbags", "Power Steering", "Power Windows", "Music System", "Central Locking"], description: "Well maintained single owner car. All service records available. Brand new tires.", images: ["/cars/swift-front.jpg", "/cars/swift-interior.jpg", "/cars/baleno-blue.jpg"] },
    { dealerId: 1, brand: "Hyundai", model: "Creta", variant: "SX", year: 2023, price: "1450000", kmDriven: 12000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Delhi", mileage: "17 kmpl", engine: "1.5L", color: "Grey", bodyType: "suv" as const, condition: "excellent" as const, features: ["Sunroof", "ABS", "Airbags", "Alloy Wheels", "Reverse Camera", "Cruise Control", "Apple CarPlay"], description: "Top model with all features. Under warranty. Impeccable condition.", images: ["/cars/creta-front.png", "/cars/creta-interior.png", "/cars/nexon-red-front.jpg"], featured: true },
    { dealerId: 1, brand: "Honda", model: "City", variant: "VX", year: 2021, price: "850000", kmDriven: 35000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Delhi", mileage: "18 kmpl", engine: "1.5L", color: "Silver", bodyType: "sedan" as const, condition: "good" as const, features: ["ABS", "Airbags", "Sunroof", "Leather Seats", "Climate Control"], description: "Honda City in great condition. Regularly serviced at authorized center.", images: ["/cars/city-rear.jpg", "/cars/city-interior.png", "/cars/amaze-front.png"] },
    { dealerId: 2, brand: "Toyota", model: "Fortuner", variant: "4x2", year: 2022, price: "3500000", kmDriven: 30000, fuelType: "diesel" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Delhi", mileage: "12 kmpl", engine: "2.8L", color: "Black", bodyType: "suv" as const, condition: "excellent" as const, features: ["4WD", "Sunroof", "Leather Seats", "Navigation", "ABS", "Airbags", "Alloy Wheels", "Reverse Camera"], description: "Toyota Fortuner in pristine condition. Single owner. Full service history.", images: ["/cars/fortuner-front.jpg", "/cars/fortuner-side.png", "/cars/creta-front.png"], featured: true },
    { dealerId: 2, brand: "BMW", model: "X1", variant: "sDrive20i", year: 2023, price: "4200000", kmDriven: 8000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Delhi", mileage: "15 kmpl", engine: "2.0L", color: "Blue", bodyType: "suv" as const, condition: "excellent" as const, features: ["Panoramic Sunroof", "Leather Seats", "Harman Kardon Audio", "Wireless Charging", "Ambient Lighting"], description: "BMW X1 with M Sport package. Like new condition.", images: ["/cars/bmw-x1-front.jpg", "/cars/bmw-x1-blue.jpg", "/cars/bmw-x1-interior.png", "/cars/bmw-x1-interior2.png"], featured: true },
    { dealerId: 2, brand: "Audi", model: "A4", variant: "Premium", year: 2022, price: "3800000", kmDriven: 15000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Mumbai", mileage: "14 kmpl", engine: "2.0L", color: "White", bodyType: "sedan" as const, condition: "excellent" as const, features: ["Sunroof", "Virtual Cockpit", "Bang & Olufsen Audio", "Matrix LED"], description: "Audi A4 in excellent condition. Under extended warranty.", images: ["/cars/audi-a4-white.jpg", "/cars/mercedes-c-black.jpg", "/cars/city-rear.jpg"] },
    { dealerId: 3, brand: "Mercedes", model: "C-Class", variant: "C200", year: 2023, price: "5000000", kmDriven: 5000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Mumbai", mileage: "13 kmpl", engine: "2.0L", color: "Black", bodyType: "sedan" as const, condition: "excellent" as const, features: ["Panoramic Sunroof", "Burmeister Audio", "360 Camera", "Ventilated Seats"], description: "Brand new condition. All original paint. Under full warranty.", images: ["/cars/mercedes-c-black.jpg", "/cars/audi-a4-white.jpg", "/cars/bmw-x1-blue.jpg"], featured: true },
    { dealerId: 3, brand: "Tata", model: "Nexon", variant: "XZ+", year: 2023, price: "950000", kmDriven: 10000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Mumbai", mileage: "17 kmpl", engine: "1.2L", color: "Red", bodyType: "suv" as const, condition: "excellent" as const, features: ["Sunroof", "ABS", "Airbags", "Alloy Wheels", "Reverse Camera"], description: "5 star safety rated. Well maintained with service records.", images: ["/cars/nexon-red-front.jpg", "/cars/nexon-red-side.jpg", "/cars/seltos-white.png"] },
    { dealerId: 3, brand: "Kia", model: "Seltos", variant: "GTX+", year: 2022, price: "1300000", kmDriven: 20000, fuelType: "diesel" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Bangalore", mileage: "16 kmpl", engine: "1.5L", color: "White", bodyType: "suv" as const, condition: "good" as const, features: ["Sunroof", "Bose Audio", "Ventilated Seats", "ABS", "Airbags"], description: "Top model GTX+ with all premium features.", images: ["/cars/seltos-white.png", "/cars/nexon-red-front.jpg", "/cars/creta-front.png"] },
    { dealerId: 4, brand: "Mahindra", model: "Thar", variant: "LX", year: 2023, price: "1650000", kmDriven: 8000, fuelType: "diesel" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Bangalore", mileage: "13 kmpl", engine: "2.2L", color: "Red", bodyType: "suv" as const, condition: "excellent" as const, features: ["4WD", "Convertible Top", "Touchscreen", "Cruise Control"], description: "Adventure ready Thar with low mileage. Immaculate condition.", images: ["/cars/nexon-red-front.jpg", "/cars/nexon-red-side.jpg", "/cars/fortuner-side.png"], featured: true },
    { dealerId: 4, brand: "Honda", model: "Amaze", variant: "VX", year: 2022, price: "700000", kmDriven: 18000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Chennai", mileage: "19 kmpl", engine: "1.2L", color: "Grey", bodyType: "sedan" as const, condition: "good" as const, features: ["ABS", "Airbags", "Touchscreen", "Rear AC"], description: "Compact sedan in good condition. Great for city driving.", images: ["/cars/amaze-front.png", "/cars/amaze-side.png", "/cars/city-rear.jpg"] },
    { dealerId: 5, brand: "Maruti", model: "Baleno", variant: "Alpha", year: 2023, price: "800000", kmDriven: 12000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Chennai", mileage: "20 kmpl", engine: "1.2L", color: "Blue", bodyType: "hatchback" as const, condition: "excellent" as const, features: ["Heads Up Display", "360 Camera", "ABS", "Airbags"], description: "Top variant with HUD and 360 camera. Excellent condition.", images: ["/cars/baleno-blue.jpg", "/cars/swift-front.jpg", "/cars/swift-interior.jpg"] },
  ];

  for (const c of carData) {
    await db.insert(cars).values(c);
  }
  console.log("Cars seeded");

  // Insert testimonials
  const testimonialData = [
    { name: "Amit Kumar", rating: 5, text: "Found my dream car through Availcar. The process was smooth and transparent. Highly recommended!", active: true },
    { name: "Priya Sharma", rating: 5, text: "Great platform for buying used cars. Verified dealers and genuine listings make it trustworthy.", active: true },
    { name: "Rohit Verma", rating: 4, text: "Sold my car within a week. The dealer network is extensive and professional.", active: true },
    { name: "Neha Gupta", rating: 5, text: "Best car marketplace in India. The loan assistance feature saved me so much time!", active: true },
    { name: "Suresh Reddy", rating: 4, text: "Excellent customer support. They helped me find the perfect family car within my budget.", active: true },
    { name: "Anita Desai", rating: 5, text: "I compared multiple cars and got the best deal. The detailed specifications helped me make an informed decision.", active: true },
  ];

  for (const t of testimonialData) {
    await db.insert(testimonials).values(t);
  }
  console.log("Testimonials seeded");

  console.log("Seeding complete!");
}

seed().catch(console.error);
