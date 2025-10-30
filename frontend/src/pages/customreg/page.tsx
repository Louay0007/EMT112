import { CustomRegForm } from "@/components/customreg/CustomRegForm";
import { Metadata } from "next"; // If using metadata, adjust for React Router if needed

export default function CustomRegPage() {
  return <CustomRegForm />;
}

// Optional: Metadata for SEO (adjust if not using Next.js exactly)
export const metadata: Metadata = {
  title: "IEEE Custom Registration",
  description: "Register as Organizer or Speaker for IEEE events",
};
