export const businessConfig = {
  name: "Manyam Opticals & Watch Centre",
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ?? "",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? "",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "",
  whatsapp: process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP ?? "",
  openingHours: process.env.NEXT_PUBLIC_BUSINESS_OPENING_HOURS ?? "",
  social: {
    instagram: "",
    facebook: ""
  }
} as const;
