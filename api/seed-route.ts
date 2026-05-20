// v7-20260519 - Standalone seed route
import { Hono } from "hono";

const seedApp = new Hono();

seedApp.get("/", async (c) => {
  try {
    const { getDb } = await import("./queries/connection.ts");
    const { dealers, cars, testimonials } = await import("@db/schema");
    const { eq, and } = await import("drizzle-orm");
    const db = getDb();

    await db.delete(testimonials).catch(() => {});
    await db.delete(cars).catch(() => {});
    await db.delete(dealers).catch(() => {});

    await db.insert(dealers).values([
      { dealerName: "AutoHub Motors", ownerName: "Rajesh Sharma", mobile: "9876543210", email: "rajesh@autohub.com", password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", city: "Delhi", address: "123 Main Road, Karol Bagh, Delhi", status: "approved" as const, plan: "premium" as const, verified: true },
      { dealerName: "Premium Cars Delhi", ownerName: "Vikram Singh", mobile: "9876543211", email: "vikram@premiumcars.com", password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", city: "Delhi", address: "45 Sector 18, Noida", status: "approved" as const, plan: "featured" as const, verified: true },
      { dealerName: "Mumbai Auto World", ownerName: "Amit Patel", mobile: "9876543212", email: "amit@mumauto.com", password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", city: "Mumbai", address: "78 Andheri West, Mumbai", status: "approved" as const, plan: "premium" as const, verified: true },
      { dealerName: "Bangalore Car Hub", ownerName: "Suresh Kumar", mobile: "9876543213", email: "suresh@bangcars.com", password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", city: "Bangalore", address: "22 Koramangala, Bangalore", status: "approved" as const, plan: "free" as const, verified: true },
      { dealerName: "Chennai Motors", ownerName: "Karthik R", mobile: "9876543214", email: "karthik@chennaimotors.com", password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", city: "Chennai", address: "15 T Nagar, Chennai", status: "approved" as const, plan: "premium" as const, verified: true },
    ]);

    await db.insert(cars).values([
      { dealerId: 1, sellerType: "dealer" as const, brand: "Maruti", model: "Swift", variant: "VXI", year: 2022, price: "550000", kmDriven: 25000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Delhi", mileage: "22 kmpl", engine: "1.2L", color: "White", bodyType: "hatchback" as const, condition: "excellent" as const, features: ["ABS", "Airbags", "Power Steering"], description: "Well maintained single owner car.", images: ["/cars/swift-front.jpg", "/cars/swift-interior.jpg"] },
      { dealerId: 1, sellerType: "dealer" as const, brand: "Hyundai", model: "Creta", variant: "SX", year: 2023, price: "1450000", kmDriven: 12000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Delhi", mileage: "17 kmpl", engine: "1.5L", color: "Grey", bodyType: "suv" as const, condition: "excellent" as const, features: ["Sunroof", "ABS", "Airbags"], description: "Top model with all features.", images: ["/cars/creta-front.png", "/cars/creta-interior.png"], featured: true },
      { dealerId: 1, sellerType: "dealer" as const, brand: "Honda", model: "City", variant: "VX", year: 2021, price: "850000", kmDriven: 35000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Delhi", mileage: "18 kmpl", engine: "1.5L", color: "Silver", bodyType: "sedan" as const, condition: "good" as const, features: ["ABS", "Airbags", "Sunroof"], description: "Honda City in great condition.", images: ["/cars/city-rear.jpg", "/cars/city-interior.png"] },
      { dealerId: 2, sellerType: "dealer" as const, brand: "Toyota", model: "Fortuner", variant: "4x2", year: 2022, price: "3500000", kmDriven: 30000, fuelType: "diesel" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Delhi", mileage: "12 kmpl", engine: "2.8L", color: "Black", bodyType: "suv" as const, condition: "excellent" as const, features: ["4WD", "Sunroof", "Leather Seats"], description: "Pristine condition. Single owner.", images: ["/cars/fortuner-front.jpg", "/cars/fortuner-side.png"], featured: true },
      { dealerId: 2, sellerType: "dealer" as const, brand: "BMW", model: "X1", variant: "sDrive20i", year: 2023, price: "4200000", kmDriven: 8000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Delhi", mileage: "15 kmpl", engine: "2.0L", color: "Blue", bodyType: "suv" as const, condition: "excellent" as const, features: ["Panoramic Sunroof", "Leather Seats"], description: "BMW X1 M Sport package.", images: ["/cars/bmw-x1-front.jpg", "/cars/bmw-x1-blue.jpg"], featured: true },
      { dealerId: 3, sellerType: "dealer" as const, brand: "Mercedes", model: "C-Class", variant: "C200", year: 2023, price: "5000000", kmDriven: 5000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Mumbai", mileage: "13 kmpl", engine: "2.0L", color: "Black", bodyType: "sedan" as const, condition: "excellent" as const, features: ["Panoramic Sunroof", "360 Camera"], description: "Brand new condition.", images: ["/cars/mercedes-c-black.jpg"], featured: true },
      { dealerId: 3, sellerType: "dealer" as const, brand: "Tata", model: "Nexon", variant: "XZ+", year: 2023, price: "950000", kmDriven: 10000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Mumbai", mileage: "17 kmpl", engine: "1.2L", color: "Red", bodyType: "suv" as const, condition: "excellent" as const, features: ["Sunroof", "ABS"], description: "5 star safety rated.", images: ["/cars/nexon-red-front.jpg"], featured: true },
      { dealerId: 3, sellerType: "dealer" as const, brand: "Kia", model: "Seltos", variant: "GTX+", year: 2022, price: "1300000", kmDriven: 20000, fuelType: "diesel" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Bangalore", mileage: "16 kmpl", engine: "1.5L", color: "White", bodyType: "suv" as const, condition: "good" as const, features: ["Sunroof", "Bose Audio"], description: "Top model GTX+.", images: ["/cars/seltos-white.png"] },
      { dealerId: 4, sellerType: "dealer" as const, brand: "Mahindra", model: "Thar", variant: "LX", year: 2023, price: "1650000", kmDriven: 8000, fuelType: "diesel" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Bangalore", mileage: "13 kmpl", engine: "2.2L", color: "Red", bodyType: "suv" as const, condition: "excellent" as const, features: ["4WD", "Convertible Top"], description: "Adventure ready.", images: ["/cars/nexon-red-front.jpg"], featured: true },
      { dealerId: 4, sellerType: "dealer" as const, brand: "Honda", model: "Amaze", variant: "VX", year: 2022, price: "700000", kmDriven: 18000, fuelType: "petrol" as const, transmission: "manual" as const, ownership: 1, registrationCity: "Chennai", mileage: "19 kmpl", engine: "1.2L", color: "Grey", bodyType: "sedan" as const, condition: "good" as const, features: ["ABS", "Airbags"], description: "Compact sedan.", images: ["/cars/amaze-front.png"] },
      { dealerId: 5, sellerType: "dealer" as const, brand: "Maruti", model: "Baleno", variant: "Alpha", year: 2023, price: "800000", kmDriven: 12000, fuelType: "petrol" as const, transmission: "automatic" as const, ownership: 1, registrationCity: "Chennai", mileage: "20 kmpl", engine: "1.2L", color: "Blue", bodyType: "hatchback" as const, condition: "excellent" as const, features: ["360 Camera"], description: "Top variant.", images: ["/cars/baleno-blue.jpg"] },
    ]);

    await db.insert(testimonials).values([
      { name: "Rahul Sharma", text: "Great experience buying my Honda City.", rating: 5, active: true },
      { name: "Priya Patel", text: "Found my dream car within budget.", rating: 5, active: true },
      { name: "Amit Kumar", text: "Best platform for used cars!", rating: 4, active: true },
    ]);

    return c.json({ success: true, message: "Database seeded successfully", cars: 11, dealers: 5 });
  } catch (err: any) {
    console.error("Seed error:", err?.message || err);
    return c.json({ success: false, error: err?.message || String(err) }, 500);
  }
});

export default seedApp;
