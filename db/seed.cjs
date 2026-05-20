const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'ep-t4ni387b5e83b7519dc8.epsrv-t4n281l4mrmemi4zls9a.ap-southeast-1.privatelink.aliyuncs.com',
    port: process.env.DB_PORT || 4000,
    user: process.env.DB_USER || '4DXKZ3YwH5devST.root',
    password: process.env.DB_PASSWORD || 'RtaDpHHYmc1WfReSdCgyU6uLnCfFcgvH',
    database: process.env.DB_NAME || '19e3bc71-ff62-8ff2-8000-09a999e8746f',
    ssl: {}
  });

  console.log("Connected to database");

  // Hash password
  const hashedPassword = await bcrypt.hash("password123", 10);

  // Insert dealers
  const dealers = [
    ["AutoHub Motors", "Rahul Sharma", "9876543210", "rahul@autohub.com", hashedPassword, "Delhi", "123 MG Road, Connaught Place, New Delhi 110001", "07AABCU9603R1ZX", "approved", true, "premium"],
    ["Premium Cars Delhi", "Vikram Singh", "9876543211", "vikram@premiumcars.com", hashedPassword, "Delhi", "456 Ring Road, Lajpat Nagar, New Delhi 110024", "07ABCDE1234F1Z5", "approved", true, "premium"],
    ["Mumbai Auto World", "Priya Patel", "9876543212", "priya@mumbaiauto.com", hashedPassword, "Mumbai", "789 Linking Road, Bandra West, Mumbai 400050", "27AABCU9603R1ZX", "approved", true, "featured"],
    ["Bangalore Car Hub", "Arun Kumar", "9876543213", "arun@blrcarhub.com", hashedPassword, "Bangalore", "101 MG Road, Bangalore 560001", "29AABCU9603R1ZX", "approved", true, "free"],
    ["Chennai Motors", "Senthil Raj", "9876543214", "senthil@chennaimotors.com", hashedPassword, "Chennai", "Anna Salai, Chennai 600002", "33AABCU9603R1ZX", "approved", false, "free"],
    ["Hyderabad Wheels", "Kiran Reddy", "9876543215", "kiran@hydwheels.com", hashedPassword, "Hyderabad", "Banjara Hills, Hyderabad 500034", "36AABCU9603R1ZX", "pending", false, "free"],
  ];

  for (const d of dealers) {
    await connection.execute(
      `INSERT INTO dealers (dealer_name, owner_name, mobile, email, password, city, address, gst, status, verified, plan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      d
    );
  }
  console.log("Dealers seeded");

  // Insert cars
  const carList = [
    [1, "Maruti", "Swift", "VXI", 2022, "550000", 25000, "petrol", "manual", 1, "Delhi", "22 kmpl", "1.2L", "White", "hatchback", "excellent", JSON.stringify(["ABS", "Airbags", "Power Steering", "Power Windows", "Music System", "Central Locking"]), "Well maintained single owner car. All service records available.", JSON.stringify(["/cars/swift.png"]), "available", false],
    [1, "Hyundai", "Creta", "SX", 2023, "1450000", 12000, "petrol", "automatic", 1, "Delhi", "17 kmpl", "1.5L", "Grey", "suv", "excellent", JSON.stringify(["Sunroof", "ABS", "Airbags", "Alloy Wheels", "Reverse Camera", "Cruise Control", "Apple CarPlay"]), "Top model with all features. Under warranty.", JSON.stringify(["/cars/creta.png"]), "available", true],
    [1, "Honda", "City", "VX", 2021, "850000", 35000, "petrol", "manual", 1, "Delhi", "18 kmpl", "1.5L", "Silver", "sedan", "good", JSON.stringify(["ABS", "Airbags", "Sunroof", "Leather Seats", "Climate Control"]), "Honda City in great condition. Regularly serviced.", JSON.stringify(["/cars/honda-city.png"]), "available", false],
    [2, "Toyota", "Fortuner", "4x2", 2022, "3500000", 30000, "diesel", "automatic", 1, "Delhi", "12 kmpl", "2.8L", "Black", "suv", "excellent", JSON.stringify(["4WD", "Sunroof", "Leather Seats", "Navigation", "ABS", "Airbags", "Alloy Wheels", "Reverse Camera"]), "Toyota Fortuner in pristine condition. Single owner.", JSON.stringify(["/cars/fortuner.png"]), "available", true],
    [2, "BMW", "X1", "sDrive20i", 2023, "4200000", 8000, "petrol", "automatic", 1, "Delhi", "15 kmpl", "2.0L", "Blue", "suv", "excellent", JSON.stringify(["Panoramic Sunroof", "Leather Seats", "Harman Kardon Audio", "Wireless Charging", "Ambient Lighting"]), "BMW X1 with M Sport package. Like new condition.", JSON.stringify(["/cars/bmw-x1.png"]), "available", true],
    [2, "Audi", "A4", "Premium", 2022, "3800000", 15000, "petrol", "automatic", 1, "Mumbai", "14 kmpl", "2.0L", "White", "sedan", "excellent", JSON.stringify(["Sunroof", "Virtual Cockpit", "Bang & Olufsen Audio", "Matrix LED"]), "Audi A4 in excellent condition. Under extended warranty.", JSON.stringify(["/cars/audi-a4.png"]), "available", false],
    [3, "Mercedes", "C-Class", "C200", 2023, "5000000", 5000, "petrol", "automatic", 1, "Mumbai", "13 kmpl", "2.0L", "Black", "sedan", "excellent", JSON.stringify(["Panoramic Sunroof", "Burmeister Audio", "360 Camera", "Ventilated Seats"]), "Brand new condition. All original paint. Under full warranty.", JSON.stringify(["/cars/mercedes-c.png"]), "available", true],
    [3, "Tata", "Nexon", "XZ+", 2023, "950000", 10000, "petrol", "manual", 1, "Mumbai", "17 kmpl", "1.2L", "Red", "suv", "excellent", JSON.stringify(["Sunroof", "ABS", "Airbags", "Alloy Wheels", "Reverse Camera"]), "5 star safety rated. Well maintained with service records.", JSON.stringify(["/cars/nexon.png"]), "available", false],
    [3, "Kia", "Seltos", "GTX+", 2022, "1300000", 20000, "diesel", "automatic", 1, "Bangalore", "16 kmpl", "1.5L", "White", "suv", "good", JSON.stringify(["Sunroof", "Bose Audio", "Ventilated Seats", "ABS", "Airbags"]), "Top model GTX+ with all premium features.", JSON.stringify(["/cars/seltos.png"]), "available", false],
    [4, "Mahindra", "Thar", "LX", 2023, "1650000", 8000, "diesel", "manual", 1, "Bangalore", "13 kmpl", "2.2L", "Red", "suv", "excellent", JSON.stringify(["4WD", "Convertible Top", "Touchscreen", "Cruise Control"]), "Adventure ready Thar with low mileage. Immaculate condition.", JSON.stringify(["/cars/thar.png"]), "available", true],
    [4, "Honda", "Amaze", "VX", 2022, "700000", 18000, "petrol", "manual", 1, "Chennai", "19 kmpl", "1.2L", "Grey", "sedan", "good", JSON.stringify(["ABS", "Airbags", "Touchscreen", "Rear AC"]), "Compact sedan in good condition. Great for city driving.", JSON.stringify(["/cars/amaze.png"]), "available", false],
    [5, "Maruti", "Baleno", "Alpha", 2023, "800000", 12000, "petrol", "automatic", 1, "Chennai", "20 kmpl", "1.2L", "Blue", "hatchback", "excellent", JSON.stringify(["Heads Up Display", "360 Camera", "ABS", "Airbags"]), "Top variant with HUD and 360 camera. Excellent condition.", JSON.stringify(["/cars/baleno.png"]), "available", false],
  ];

  for (const c of carList) {
    await connection.execute(
      `INSERT INTO cars (dealer_id, brand, model, variant, year, price, km_driven, fuel_type, transmission, ownership, registration_city, mileage, engine, color, body_type, condition, features, description, images, status, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }
  console.log("Cars seeded");

  // Insert testimonials
  const testimonials = [
    ["Amit Kumar", 5, "Found my dream car through Availcar. The process was smooth and transparent. Highly recommended!", true],
    ["Priya Sharma", 5, "Great platform for buying used cars. Verified dealers and genuine listings make it trustworthy.", true],
    ["Rohit Verma", 4, "Sold my car within a week. The dealer network is extensive and professional.", true],
    ["Neha Gupta", 5, "Best car marketplace in India. The loan assistance feature saved me so much time!", true],
    ["Suresh Reddy", 4, "Excellent customer support. They helped me find the perfect family car within my budget.", true],
    ["Anita Desai", 5, "I compared multiple cars and got the best deal. The detailed specifications helped me make an informed decision.", true],
  ];

  for (const t of testimonials) {
    await connection.execute(
      `INSERT INTO testimonials (name, rating, text, active) VALUES (?, ?, ?, ?)`,
      t
    );
  }
  console.log("Testimonials seeded");

  await connection.end();
  console.log("Seeding complete!");
}

seed().catch(err => { console.error(err); process.exit(1); });
