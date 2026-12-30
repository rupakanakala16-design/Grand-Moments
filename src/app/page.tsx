import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Grand Moments | Luxury Function Halls & Wedding Venues",
  description: SITE_CONFIG.description,
};

export default function HomePage() {
  return <HomeClient />;
}
