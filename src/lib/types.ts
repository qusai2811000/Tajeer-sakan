export type Property = {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  city: string;
  neighborhood: string;
  address: string | null;
  monthly_rent: number;
  deposit_amount: number;
  bedrooms: number;
  bathrooms: number;
  furnished: boolean;
  property_type: "apartment" | "house" | "studio" | "other";
  lease_months: number | null;
  status: "draft" | "published" | "rented" | "archived";
  created_at: string;
  property_images?: { id: string; storage_path: string; sort_order: number }[];
};

export type Inquiry = {
  id: string;
  property_id: string;
  renter_id: string;
  owner_id: string;
  requested_visit_at: string | null;
  message: string | null;
  status: "pending" | "accepted" | "declined" | "cancelled" | "completed";
  created_at: string;
  properties?: Pick<Property, "id" | "title" | "city" | "neighborhood" | "monthly_rent">;
};

export const cities = ["عمّان", "إربد", "الزرقاء", "العقبة", "السلط", "مادبا", "جرش", "الكرك", "المفرق"];
export const jod = (amount: number) => `${new Intl.NumberFormat("ar-JO", { maximumFractionDigits: 0 }).format(amount)} د.أ`;
