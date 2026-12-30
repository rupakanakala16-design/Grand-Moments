export interface HallSpec {
  slug: string;
  name: string;
  shortTag: string;
  capacity: number;
  capacityLabel: string;
  floatingCapacity: number;
  dimensions: string;
  areaSqFt: string;
  ceilingHeight: string;
  acAvailability: string;
  parkingCapacity: string;
  diningFacilities: string;
  stageOptions: string;
  cateringAvailability: string;
  rooms: string;
  startingPrice: number;
  startingPriceLabel: string;
  pricingTier: "Mini Hall" | "Banquet Hall" | "Premium Hall" | "Grand Convention Hall";
  suitableFor: string[];
  highlights: string[];
  shortDescription: string;
  fullDescription: string;
  image: string;
  gallery: { src: string; alt: string; caption: string }[];
  pricingBreakdown: {
    label: string;
    duration: string;
    amount: string;
    note: string;
  }[];
  featured?: boolean;
}

export const HALLS: HallSpec[] = [
  {
    slug: "grand-palace-hall",
    name: "Grand Palace Hall",
    shortTag: "Flagship Ballroom",
    capacity: 1500,
    capacityLabel: "1,500 Guests",
    floatingCapacity: 2000,
    dimensions: "145 ft × 90 ft",
    areaSqFt: "13,050 sq. ft.",
    ceilingHeight: "28 ft Coffered Dome",
    acAvailability: "Fully Centralized Chilled AC (Dual Zone)",
    parkingCapacity: "350 Cars + 250 Two-Wheelers (Valet Assisted)",
    diningFacilities: "Dedicated 550-Seater Banquet Dining Wing + Live Counter Lawn",
    stageOptions: "Elevated 40 ft × 18 ft Luxury Stage with Overhead Floral Rigging",
    cateringAvailability: "In-House Royal Kitchen & Empanelled Veg / Non-Veg Caterers",
    rooms: "4 Luxury AC Bridal & Groom Suites + 8 Family Dressing Rooms",
    startingPrice: 120000,
    startingPriceLabel: "₹1,20,000",
    pricingTier: "Premium Hall",
    suitableFor: ["Weddings", "Receptions", "Grand Galas"],
    highlights: ["AC Hall", "Luxury Stage", "Crystal Chandeliers", "Valet Parking"],
    shortDescription:
      "An ivory and champagne-gold ballroom crowned by towering crystal chandeliers, suspended floral arches, and a mirror-finished marble aisle.",
    fullDescription:
      "Grand Palace Hall is the crown jewel of Grand Moments. Designed for unforgettable wedding receptions and regal ceremonies, the ballroom pairs soaring coffered ceilings and hand-cut crystal chandeliers with sweeping acoustics and pillar-free sightlines. Its warm champagne lighting, ivory architectural panelling, and bespoke floral stage rigging adapt effortlessly from traditional South Indian muhurthams to contemporary black-tie receptions.",
    image: "/images/grand-palace-hall.jpg",
    gallery: [
      {
        src: "/images/grand-palace-hall.jpg",
        alt: "Grand Palace Hall main ballroom with crystal chandeliers and floral ceiling",
        caption: "Main Ballroom configured for a grand champagne-gold wedding reception",
      },
      {
        src: "/images/anniversary-celebration.jpg",
        alt: "Candlelit imperial dining setup for intimate palace gatherings",
        caption: "Signature candlelight imperial table arrangement for VIP guests",
      },
      {
        src: "/images/traditional-dining.jpg",
        alt: "Traditional South Indian wedding dining hall with brass lamps",
        caption: "Dedicated traditional feast wing with carved teak and brass lamps",
      },
    ],
    pricingBreakdown: [
      { label: "Half-Day Muhurtham", duration: "6 Hours", amount: "₹85,000", note: "Ideal for morning wedding rituals & lunch" },
      { label: "Evening Reception", duration: "8 Hours", amount: "₹1,20,000", note: "Full lighting, chandeliers & AC included" },
      { label: "Full-Day Royal Wedding", duration: "16 Hours", amount: "₹1,75,000", note: "Includes bridal suites & rehearsal access" },
    ],
    featured: true,
  },
  {
    slug: "royal-celebration-hall",
    name: "Royal Celebration Hall",
    shortTag: "Heritage Mandapam",
    capacity: 1000,
    capacityLabel: "1,000 Guests",
    floatingCapacity: 1350,
    dimensions: "120 ft × 80 ft",
    areaSqFt: "9,600 sq. ft.",
    ceilingHeight: "24 ft Draped Ceiling",
    acAvailability: "Centralized Air Conditioning with Quiet Air Handling",
    parkingCapacity: "250 Cars + 200 Two-Wheelers",
    diningFacilities: "Connected 400-Seater Traditional Banana-Leaf & Buffet Hall",
    stageOptions: "Carved Golden Temple-Inspired Mandapam & Custom Floral Backdrops",
    cateringAvailability: "Traditional South & North Indian Pure Veg & Multi-Cuisine Panels",
    rooms: "2 Bridal Suites + 6 AC Guest Rooms",
    startingPrice: 85000,
    startingPriceLabel: "₹85,000",
    pricingTier: "Premium Hall",
    suitableFor: ["Weddings", "Engagements", "Traditional Ceremonies"],
    highlights: ["Premium Interiors", "Parking Available", "Temple Mandapam", "AC Hall"],
    shortDescription:
      "Celebrate sacred traditions beneath pleated blush-ivory ceiling drapes and an ornate carved golden mandapam framed with fresh jasmine and roses.",
    fullDescription:
      "Created especially for culturally rich Indian weddings, pellikuthuru rituals, and grand engagements, Royal Celebration Hall unites heritage artistry with contemporary comfort. Dedicated priest-friendly homam ventilation, wide ceremonial steps, carved gold pillars, and plush seating ensure every family member experiences the ceremony up close in serene, air-conditioned elegance.",
    image: "/images/royal-celebration-hall.jpg",
    gallery: [
      {
        src: "/images/royal-celebration-hall.jpg",
        alt: "Royal Celebration Hall featuring carved golden temple mandapam stage",
        caption: "Ornate golden mandapam stage framed by sweeping ivory drapes",
      },
      {
        src: "/images/wedding-stage.jpg",
        alt: "Traditional wedding ceremony setup with floral garlands and brass diyas",
        caption: "Close-up of traditional floral mandapam detailing and oil lamps",
      },
      {
        src: "/images/traditional-dining.jpg",
        alt: "Traditional wedding feast pavilion with banana leaves",
        caption: "Adjacent traditional dining pavilion ready for wedding feasts",
      },
    ],
    pricingBreakdown: [
      { label: "Morning Ceremony", duration: "6 Hours", amount: "₹65,000", note: "Homam-safe ventilation & traditional seating" },
      { label: "Evening Celebration", duration: "8 Hours", amount: "₹85,000", note: "Stage lighting, draping & AC comfort" },
      { label: "Full-Day Package", duration: "16 Hours", amount: "₹1,25,000", note: "Includes dining hall & 2 bridal suites" },
    ],
    featured: true,
  },
  {
    slug: "crystal-banquet-hall",
    name: "Crystal Banquet Hall",
    shortTag: "Boutique Banquet",
    capacity: 500,
    capacityLabel: "500 Guests",
    floatingCapacity: 650,
    dimensions: "88 ft × 58 ft",
    areaSqFt: "5,100 sq. ft.",
    ceilingHeight: "18 ft Patterned Recessed Ceiling",
    acAvailability: "Full Central AC with Smart Temperature Control",
    parkingCapacity: "140 Cars + 120 Two-Wheelers",
    diningFacilities: "Integrated 220-Seater Fine Dining & Buffet Corridor",
    stageOptions: "Custom LED-Lit Arch Stage with Gold Geometric Wall Panels",
    cateringAvailability: "Flexible Catering with Live Dessert & Chaat Stations",
    rooms: "2 AC Green Rooms with Vanity Mirrors",
    startingPrice: 50000,
    startingPriceLabel: "₹50,000",
    pricingTier: "Banquet Hall",
    suitableFor: ["Birthday Parties", "Engagements", "Anniversaries"],
    highlights: ["Modern Lighting", "Dining Facilities", "Golden Arches", "Acoustic Panels"],
    shortDescription:
      "Refined cream-and-gold arched interiors, plush patterned royal carpeting, and sparkling chandeliers crafted for intimate milestone banquets.",
    fullDescription:
      "Crystal Banquet Hall brings effortless sophistication to mid-sized celebrations — from ring ceremonies and milestone birthdays to silver jubilee dinners and executive award nights. Its recessed ivory-gold ceiling medallions, geometric arch walls, and satin banquet tables create a ready-to-photograph backdrop that requires minimal additional dressing.",
    image: "/images/crystal-banquet-hall.jpg",
    gallery: [
      {
        src: "/images/crystal-banquet-hall.jpg",
        alt: "Crystal Banquet Hall with gold satin tables and chandeliers",
        caption: "Round banquet seating dressed in champagne gold satin and ivory sashes",
      },
      {
        src: "/images/anniversary-celebration.jpg",
        alt: "Candlelit anniversary dinner table in boutique hall",
        caption: "Custom candlelit long-table styling for anniversary dinners",
      },
      {
        src: "/images/naming-ceremony.jpg",
        alt: "Sunlit ceremonial suite with floral canopy and brass urlis",
        caption: "Adjacent ceremonial lounge reserved for hosts and guests of honour",
      },
    ],
    pricingBreakdown: [
      { label: "Day Function", duration: "6 Hours", amount: "₹38,000", note: "Suited for luncheons & family rituals" },
      { label: "Evening Banquet", duration: "8 Hours", amount: "₹50,000", note: "Includes architectural lighting & dining wing" },
      { label: "Full-Day Event", duration: "14 Hours", amount: "₹72,000", note: "Extended setup window & dressing suites" },
    ],
    featured: true,
  },
  {
    slug: "emerald-convention-hall",
    name: "Emerald Convention Hall",
    shortTag: "Mega Convention",
    capacity: 2000,
    capacityLabel: "2,000 Guests",
    floatingCapacity: 2800,
    dimensions: "175 ft × 110 ft",
    areaSqFt: "19,250 sq. ft.",
    ceilingHeight: "32 ft Column-Free Truss Ceiling",
    acAvailability: "Industrial Multi-Zone Chilled AC System",
    parkingCapacity: "500 Cars + Bus Bay + 350 Two-Wheelers",
    diningFacilities: "800-Seater Grand Food Court + Separate VIP Lounge",
    stageOptions: "Massive 52 ft × 22 ft Theatrical Stage with Concert Sound Rigging",
    cateringAvailability: "High-Volume Banqueting Kitchen & Dedicated Service Docks",
    rooms: "4 VIP Suites + 12 Guest Rooms + Conference Prep Room",
    startingPrice: 150000,
    startingPriceLabel: "₹1,50,000",
    pricingTier: "Grand Convention Hall",
    suitableFor: ["Large Weddings", "Corporate Events", "Exhibitions"],
    highlights: ["Spacious Venue", "Premium Facilities", "Column-Free", "500-Car Parking"],
    shortDescription:
      "A monumental, column-free architectural venue built for 2,000-guest destination weddings, flagship galas, and high-profile corporate summits.",
    fullDescription:
      "When scale and grandeur cannot be compromised, Emerald Convention Hall delivers an extraordinary canvas. With over 19,000 square feet of unobstructed floor space, dramatic coffered ceilings lined with crystal chandeliers, emerald-and-gold stage framing, dual VIP entrances, and high-capacity logistics bays, it handles grand Indian weddings and multi-hundred-delegate corporate conferences with equal poise.",
    image: "/images/emerald-convention-hall.jpg",
    gallery: [
      {
        src: "/images/emerald-convention-hall.jpg",
        alt: "Emerald Convention Hall massive column-free gala hall",
        caption: "2,000-guest column-free layout with emerald-gold floral stage",
      },
      {
        src: "/images/corporate-gala.jpg",
        alt: "Corporate conference and gala seating setup",
        caption: "Adaptable executive auditorium configuration for summits & galas",
      },
      {
        src: "/images/dining-banquet.jpg",
        alt: "Grand wedding banquet dining hall with marble floors",
        caption: "Expansive high-volume dining hall lit by amber chandeliers",
      },
    ],
    pricingBreakdown: [
      { label: "Corporate Day Summit", duration: "8 Hours", amount: "₹1,25,000", note: "Stage AV power, registration foyer & AC" },
      { label: "Grand Evening Gala", duration: "10 Hours", amount: "₹1,50,000", note: "Full hall, chandelier lighting & VIP lounge" },
      { label: "Full-Day Mega Wedding", duration: "18 Hours", amount: "₹2,25,000", note: "Entire wing, dining court & 16 rooms" },
    ],
    featured: true,
  },
  {
    slug: "pearl-mini-hall",
    name: "Pearl Mini Function Hall",
    shortTag: "Intimate Boutique",
    capacity: 300,
    capacityLabel: "300 Guests",
    floatingCapacity: 380,
    dimensions: "65 ft × 44 ft",
    areaSqFt: "2,860 sq. ft.",
    ceilingHeight: "15 ft Fluted Warm Ceiling",
    acAvailability: "Whisper-Quiet Centralized Inverter AC",
    parkingCapacity: "75 Cars + 90 Two-Wheelers",
    diningFacilities: "Attached 120-Seater Boutique Dining Room",
    stageOptions: "Curved Minimalist Floral Stage with Warm Backlighting",
    cateringAvailability: "Customized Boutique Menus & External Caterer Welcome",
    rooms: "1 Luxury AC Bridal / Host Room",
    startingPrice: 25000,
    startingPriceLabel: "₹25,000",
    pricingTier: "Mini Hall",
    suitableFor: ["Small Functions", "Birthdays", "Naming Ceremonies"],
    highlights: ["Elegant Interiors", "AC Facility", "Intimate Layout", "Warm Lighting"],
    shortDescription:
      "Warm ivory fluted walls, soft glass-orb chandeliers, and a curved floral stage tailored for heartfelt family gatherings and intimate celebrations.",
    fullDescription:
      "Proof that smaller celebrations deserve equal architectural grace, Pearl Mini Function Hall is an intimate sanctuary for cradle ceremonies, baby showers, milestone birthdays, haldi functions, and pre-wedding dinners. Sunlit warmth during the day gives way to glowing amber intimacy at dusk, creating cherished photographs and relaxed family warmth.",
    image: "/images/pearl-mini-hall.jpg",
    gallery: [
      {
        src: "/images/pearl-mini-hall.jpg",
        alt: "Pearl Mini Function Hall intimate ivory fluted interior",
        caption: "Boutique fluted ivory walls, glass-orb chandeliers & curved rose stage",
      },
      {
        src: "/images/naming-ceremony.jpg",
        alt: "Traditional wooden cradle stage decorated with jasmine and marigold",
        caption: "Custom cradle decoration for traditional naming ceremonies",
      },
      {
        src: "/images/anniversary-celebration.jpg",
        alt: "Warm candlelit dinner celebration setup",
        caption: "Intimate evening table setup for birthdays and anniversaries",
      },
    ],
    pricingBreakdown: [
      { label: "Morning Ritual Slot", duration: "5 Hours", amount: "₹25,000", note: "Ideal for naming ceremonies & poojas" },
      { label: "Evening Celebration", duration: "6 Hours", amount: "₹32,000", note: "Includes warm lighting & dining room" },
      { label: "Full-Day Boutique Hold", duration: "12 Hours", amount: "₹45,000", note: "Full exclusive access & host suite" },
    ],
    featured: true,
  },
  {
    slug: "royal-garden-venue",
    name: "Royal Garden Venue",
    shortTag: "Open-Air Lawn",
    capacity: 800,
    capacityLabel: "800 Guests",
    floatingCapacity: 1100,
    dimensions: "150 ft × 105 ft",
    areaSqFt: "15,750 sq. ft.",
    ceilingHeight: "Open Starlit Sky + Floral Truss Frame",
    acAvailability: "Open-Air Landscaped Lawn + Covered AC Pre-Function Lounge",
    parkingCapacity: "220 Cars + 180 Two-Wheelers",
    diningFacilities: "Al-Fresco Illuminated Lawn Buffets & Live Food Pavilions",
    stageOptions: "Grand Architectural Truss Frame with Hanging Florals & Fairy Lights",
    cateringAvailability: "Open-Air Live Grills, Chaat Streets & Royal Banquet Spreads",
    rooms: "2 Garden-Facing AC Suites + Rain-Backup Covered Hall Access",
    startingPrice: 95000,
    startingPriceLabel: "₹95,000",
    pricingTier: "Premium Hall",
    suitableFor: ["Outdoor Weddings", "Receptions", "Sangeet Nights"],
    highlights: ["Garden Decoration", "Night Lighting", "Fairy-Light Canopy", "Open-Air Lawn"],
    shortDescription:
      "An enchanting night-lit manicured lawn framed by glowing sandstone arches, dramatic floral ceilings, and thousands of cascading fairy lights.",
    fullDescription:
      "Set beneath the Visakhapatnam evening sky, Royal Garden Venue transforms open-air receptions, sangeet nights, and sunset pheras into pure cinema. Manicured emerald turf, warm architectural uplighting on heritage-inspired arches, misting systems for comfortable evenings, and a dedicated indoor backup lounge let you celebrate outdoors with complete peace of mind.",
    image: "/images/royal-garden-venue.jpg",
    gallery: [
      {
        src: "/images/royal-garden-venue.jpg",
        alt: "Royal Garden Venue outdoor night wedding reception lawn",
        caption: "Illuminated outdoor truss frame draped with fairy lights & florals",
      },
      {
        src: "/images/outdoor-palace-lawn.jpg",
        alt: "Twilight palace courtyard reception with candlelit tables",
        caption: "Warm twilight courtyard dining alongside glowing sandstone arches",
      },
      {
        src: "/images/wedding-stage.jpg",
        alt: "Traditional carved golden wedding stage with blush roses",
        caption: "Statement floral wedding stage styling with carved pillars",
      },
    ],
    pricingBreakdown: [
      { label: "Sunset Cocktail / Sangeet", duration: "6 Hours", amount: "₹75,000", note: "Fairy-light truss & ambient garden uplighting" },
      { label: "Evening Garden Reception", duration: "8 Hours", amount: "₹95,000", note: "Full lawn, illuminated arches & AC lounge" },
      { label: "Full-Day Garden Wedding", duration: "14 Hours", amount: "₹1,40,000", note: "Includes rain-backup lounge & 2 suites" },
    ],
    featured: true,
  },
];

export function getHallBySlug(slug: string): HallSpec | undefined {
  return HALLS.find((hall) => hall.slug === slug);
}
