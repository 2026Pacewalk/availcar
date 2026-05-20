import { getDb } from "./queries/connection.ts";
import { plans, coupons } from "@db/schema";

export async function seedPlansAndCoupons() {
  const db = getDb();

  // ─── Default Plans ───
  const defaultPlans = [
    {
      name: "Free", slug: "free", description: "For new dealers and individual sellers getting started",
      monthlyPrice: 0, yearlyPrice: 0,
      maxListings: 5, maxImages: 5, maxVideos: 0,
      features: ["5 active listings", "5 images per listing", "Standard visibility", "Basic profile page", "Basic lead access", "Car status update", "Seller dashboard", "Mobile dashboard"],
      badgeText: null, badgeColor: null, sortOrder: 1,
    },
    {
      name: "Silver", slug: "silver", description: "For growing dealers who need more visibility",
      monthlyPrice: 999, yearlyPrice: 9999,
      maxListings: 25, maxImages: 15, maxVideos: 0,
      features: ["25 active listings", "15 images per listing", "Instant lead access", "WhatsApp lead access", "Basic analytics", "SEO dealer page", "Priority support", "Silver badge", "45-day listing validity", "City page placement"],
      badgeText: null, badgeColor: null, sortOrder: 2,
    },
    {
      name: "Gold", slug: "gold", description: "For serious dealers who want maximum exposure",
      monthlyPrice: 2499, yearlyPrice: 24999,
      maxListings: 100, maxImages: 50, maxVideos: 3,
      features: ["100 active listings", "Unlimited images", "Homepage placement", "Verified badge", "City top ranking", "Lead export CSV", "Call tracking", "WhatsApp tracking", "Advanced analytics", "Video upload", "Premium profile", "Loan lead access", "Inventory boost", "AI SEO title", "AI description", "90-day listing validity"],
      badgeText: "Most Popular", badgeColor: "#F97316", sortOrder: 3,
    },
    {
      name: "Platinum", slug: "platinum", description: "For enterprise dealers who want it all",
      monthlyPrice: 4999, yearlyPrice: 49999,
      maxListings: 999, maxImages: 100, maxVideos: 10,
      features: ["Unlimited listings", "Top search visibility", "Homepage hero", "Premium badge", "AI recommended dealer", "Dedicated manager", "Multi-user accounts", "API inventory sync", "Bulk upload", "CRM integrations", "Auto WhatsApp replies", "Highest lead priority", "Premium analytics", "City sponsorship", "Custom microsite", "Priority SEO"],
      badgeText: "Best Value", badgeColor: "#7C3AED", sortOrder: 4,
    },
  ];

  for (const plan of defaultPlans) {
    try {
      await db.insert(plans).values(plan);
    } catch (e: any) {
      if (!e.message?.includes("Duplicate")) console.log("Plan insert skip:", plan.slug);
    }
  }

  // ─── Default Coupons ───
  const defaultCoupons = [
    { code: "WELCOME50", description: "50% off for new dealers", type: "percentage" as const, value: 50, maxDiscountAmount: 2500, targetType: "first_time" as const, maxUses: 1000 },
    { code: "CHDDEALER", description: "Chandigarh dealers special", type: "percentage" as const, value: 30, maxDiscountAmount: 5000, targetType: "dealer" as const, maxUses: 500 },
    { code: "GOLD500", description: "Flat ₹500 off on Gold plan", type: "fixed" as const, value: 500, minOrderAmount: 2499, applicableCycles: ["monthly"], maxUses: 1000 },
    { code: "YEARLY20", description: "Extra 20% off on yearly plans", type: "percentage" as const, value: 20, maxDiscountAmount: 10000, applicableCycles: ["yearly"], maxUses: 500 },
    { code: "STARTUP25", description: "25% off for startups", type: "percentage" as const, value: 25, maxDiscountAmount: 3000, targetType: "dealer" as const, maxUses: 200 },
    { code: "FESTIVE40", description: "Festive season 40% off", type: "percentage" as const, value: 40, maxDiscountAmount: 8000, maxUses: 1000 },
    { code: "SILVER200", description: "₹200 off Silver monthly", type: "fixed" as const, value: 200, minOrderAmount: 999, applicablePlans: [2], applicableCycles: ["monthly"], maxUses: 500 },
    { code: "REFER1000", description: "Refer a dealer, get ₹1000 credit", type: "fixed" as const, value: 1000, targetType: "referral" as const, maxUses: 10000 },
  ];

  for (const coupon of defaultCoupons) {
    try {
      await db.insert(coupons).values(coupon);
    } catch (e: any) {
      if (!e.message?.includes("Duplicate")) console.log("Coupon insert skip:", coupon.code);
    }
  }

  return { plans: defaultPlans.length, coupons: defaultCoupons.length };
}
