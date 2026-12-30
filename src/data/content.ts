export interface FacilityItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  iconName:
    | "Snowflake"
    | "Car"
    | "UtensilsCrossed"
    | "Sparkles"
    | "Zap"
    | "Crown"
    | "BedDouble"
    | "Users"
    | "ShieldCheck"
    | "LampCeiling";
  metric: string;
}

export const FACILITIES: FacilityItem[] = [
  {
    id: "ac-halls",
    title: "Air Conditioned Halls",
    subtitle: "Climate-Controlled Comfort",
    description:
      "Multi-zone chilled inverter AC systems engineered to maintain serene comfort even during peak 2,000-guest summer weddings.",
    iconName: "Snowflake",
    metric: "Dual-Zone Chilled",
  },
  {
    id: "parking",
    title: "Spacious Parking",
    subtitle: "Valet & Bus Bays",
    description:
      "Dedicated paved parking accommodating 500+ cars, dedicated bus lanes, and uniformed valet teams for smooth guest arrival.",
    iconName: "Car",
    metric: "500+ Cars Capacity",
  },
  {
    id: "dining",
    title: "Premium Dining Areas",
    subtitle: "Feast & Buffet Wings",
    description:
      "Separate gleaming marble dining halls supporting traditional banana-leaf sit-downs, luxury round tables, and live culinary counters.",
    iconName: "UtensilsCrossed",
    metric: "Up to 800 Diners",
  },
  {
    id: "stage-decor",
    title: "Beautiful Stage Decoration",
    subtitle: "Bespoke Floral Design",
    description:
      "In-house creative styling partners offering South Indian temple mandapams, botanical floral arches, and minimalist modern backdrops.",
    iconName: "Sparkles",
    metric: "Custom Themes",
  },
  {
    id: "generator",
    title: "Generator Backup",
    subtitle: "Uninterrupted Power",
    description:
      "Dual acoustic-enclosure diesel generators with automatic changeover ensure zero interruptions across lighting, AC, and stage sound.",
    iconName: "Zap",
    metric: "100% Redundant",
  },
  {
    id: "bridal-rooms",
    title: "Bridal Rooms",
    subtitle: "Private Vanity Suites",
    description:
      "Sunlit, mirror-lit private dressing suites featuring plush velvet lounges, full-length gold-framed mirrors, and attached washrooms.",
    iconName: "Crown",
    metric: "4 Luxury Suites",
  },
  {
    id: "guest-rooms",
    title: "Guest Rooms",
    subtitle: "Restful Accommodation",
    description:
      "Clean, elegantly furnished AC family rooms within the venue campus so travelling elders and close relatives stay steps away.",
    iconName: "BedDouble",
    metric: "12+ AC Rooms",
  },
  {
    id: "event-support",
    title: "Professional Event Support",
    subtitle: "Dedicated Venue Managers",
    description:
      "Experienced hospitality coordinators, housekeeping brigades, and technical AV supervisors guiding every cue from arrival to send-off.",
    iconName: "Users",
    metric: "On-Site Crew",
  },
  {
    id: "cctv",
    title: "CCTV Security",
    subtitle: "Safe & Monitored",
    description:
      "24/7 high-definition CCTV coverage across parking zones, foyers, and entry gates backed by courteous trained security personnel.",
    iconName: "ShieldCheck",
    metric: "24/7 Coverage",
  },
  {
    id: "modern-lighting",
    title: "Modern Lighting",
    subtitle: "Architectural Ambience",
    description:
      "Hand-cut crystal chandeliers, programmable warm LED wall washes, fairy-light canopies, and flattering photography-grade stage lights.",
    iconName: "LampCeiling",
    metric: "DMX Controlled",
  },
];

export interface EventTypeItem {
  title: string;
  tagline: string;
  description: string;
  recommendedHall: string;
  image: string;
}

export const EVENT_TYPES: EventTypeItem[] = [
  {
    title: "Weddings",
    tagline: "Sacred Muhurthams",
    description:
      "Carved temple mandapams, homam-safe ventilation, and timeless floral canopies honoring every family ritual.",
    recommendedHall: "Royal Celebration Hall",
    image: "/images/wedding-stage.jpg",
  },
  {
    title: "Wedding Receptions",
    tagline: "Grand Evening Galas",
    description:
      "Crystal chandelier ballrooms and open-air fairy-light lawns crafted for unforgettable portraits and dining.",
    recommendedHall: "Grand Palace Hall",
    image: "/images/grand-palace-hall.jpg",
  },
  {
    title: "Engagement Ceremonies",
    tagline: "Beginnings in Gold",
    description:
      "Pastel floral halo arches, warm lounge seating, and intimate chandelier halls designed for ring ceremonies.",
    recommendedHall: "Crystal Banquet Hall",
    image: "/images/anniversary-celebration.jpg",
  },
  {
    title: "Birthday Celebrations",
    tagline: "Milestone Joy",
    description:
      "Flexible seating, dazzling photo walls, and dedicated dessert stations for first birthdays to golden milestones.",
    recommendedHall: "Pearl Mini Function Hall",
    image: "/images/crystal-banquet-hall.jpg",
  },
  {
    title: "Anniversary Celebrations",
    tagline: "Candlelit Elegance",
    description:
      "Long imperial dining tables dressed in blush roses, taper candles, and shimmering fairy-light backdrops.",
    recommendedHall: "Crystal Banquet Hall",
    image: "/images/anniversary-celebration.jpg",
  },
  {
    title: "Naming Ceremonies",
    tagline: "Blessings & Cradle Rituals",
    description:
      "Sunlit boutique halls styled with antique wooden swings, jasmine garlands, and traditional brass urlis.",
    recommendedHall: "Pearl Mini Function Hall",
    image: "/images/naming-ceremony.jpg",
  },
  {
    title: "Corporate Events",
    tagline: "Summits & Award Nights",
    description:
      "Column-free architectural spaces, podium staging, executive catering, and high-capacity guest parking.",
    recommendedHall: "Emerald Convention Hall",
    image: "/images/corporate-gala.jpg",
  },
  {
    title: "Family Functions",
    tagline: "Generations Together",
    description:
      "Warm traditional dining pavilions, accessible ramps, and family suites welcoming every generation with grace.",
    recommendedHall: "Royal Garden Venue",
    image: "/images/traditional-dining.jpg",
  },
];

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: "Weddings" | "Decorations" | "Interiors" | "Dining" | "Outdoor Events";
  venue: string;
  aspect: "tall" | "wide" | "square";
}

export const GALLERY_CATEGORIES = [
  "All",
  "Weddings",
  "Decorations",
  "Interiors",
  "Dining",
  "Outdoor Events",
] as const;

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    src: "/images/grand-palace-hall.jpg",
    alt: "Grand Palace Hall wedding ballroom with cascading floral chandeliers",
    title: "Champagne Ballroom Reception",
    category: "Interiors",
    venue: "Grand Palace Hall",
    aspect: "wide",
  },
  {
    id: "g2",
    src: "/images/royal-celebration-hall.jpg",
    alt: "Carved gold South Indian temple mandapam inside Royal Celebration Hall",
    title: "Golden Temple Mandapam",
    category: "Weddings",
    venue: "Royal Celebration Hall",
    aspect: "tall",
  },
  {
    id: "g3",
    src: "/images/royal-garden-venue.jpg",
    alt: "Outdoor night wedding lawn under a floral and fairy light truss frame",
    title: "Starlit Floral Canopy",
    category: "Outdoor Events",
    venue: "Royal Garden Venue",
    aspect: "wide",
  },
  {
    id: "g4",
    src: "/images/traditional-dining.jpg",
    alt: "South Indian traditional banana leaf wedding dining pavilion",
    title: "Traditional Sadya Dining Pavilion",
    category: "Dining",
    venue: "Grand Palace Dining Wing",
    aspect: "square",
  },
  {
    id: "g5",
    src: "/images/anniversary-celebration.jpg",
    alt: "Candlelit imperial anniversary dining table with fairy lights",
    title: "Candlelit Imperial Table",
    category: "Dining",
    venue: "Crystal Banquet Hall",
    aspect: "tall",
  },
  {
    id: "g6",
    src: "/images/crystal-banquet-hall.jpg",
    alt: "Cream and champagne gold banquet hall with round tables",
    title: "Gilded Arch Banquet",
    category: "Interiors",
    venue: "Crystal Banquet Hall",
    aspect: "wide",
  },
  {
    id: "g7",
    src: "/images/naming-ceremony.jpg",
    alt: "Traditional Indian wooden cradle swing beneath jasmine and marigold arch",
    title: "Jasmine Cradle Ceremony Stage",
    category: "Decorations",
    venue: "Pearl Mini Function Hall",
    aspect: "square",
  },
  {
    id: "g8",
    src: "/images/emerald-convention-hall.jpg",
    alt: "Massive column-free emerald and gold convention gala hall",
    title: "Emerald Grand Gala Hall",
    category: "Interiors",
    venue: "Emerald Convention Hall",
    aspect: "wide",
  },
  {
    id: "g9",
    src: "/images/pearl-mini-hall.jpg",
    alt: "Intimate ivory fluted walls mini function hall with glass orb chandeliers",
    title: "Ivory Fluted Boutique Hall",
    category: "Interiors",
    venue: "Pearl Mini Function Hall",
    aspect: "square",
  },
  {
    id: "g10",
    src: "/images/corporate-gala.jpg",
    alt: "Grand palace arches and warm golden chandelier reception hall",
    title: "Gilded Arch Celebration Hall",
    category: "Decorations",
    venue: "Grand Palace Wing",
    aspect: "tall",
  },
  {
    id: "g11",
    src: "/images/outdoor-palace-lawn.jpg",
    alt: "Twilight heritage courtyard reception with candlelit dining tables",
    title: "Twilight Palace Courtyard",
    category: "Outdoor Events",
    venue: "Royal Garden Venue",
    aspect: "wide",
  },
  {
    id: "g12",
    src: "/images/wedding-stage.jpg",
    alt: "Sunlit Indian wedding mandapam with brass lamps and floral pillars",
    title: "Sacred Mandapam Rituals",
    category: "Weddings",
    venue: "Royal Celebration Hall",
    aspect: "square",
  },
  {
    id: "g13",
    src: "/images/dining-banquet.jpg",
    alt: "Long banquet dining tables adorned with marigolds and blush roses",
    title: "Royal Chandelier Feast Hall",
    category: "Dining",
    venue: "Emerald Convention Hall",
    aspect: "wide",
  },
];

export interface PricingTier {
  id: string;
  name: string;
  hallExample: string;
  hallSlug: string;
  price: string;
  capacity: string;
  duration: string;
  badge?: string;
  description: string;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "mini",
    name: "Mini Hall",
    hallExample: "Pearl Mini Function Hall",
    hallSlug: "pearl-mini-hall",
    price: "₹25,000",
    capacity: "Up to 300 Guests",
    duration: "5–6 Hour Slot",
    description:
      "Intimate, sunlit elegance ideal for naming ceremonies, birthdays, haldi functions, and private family luncheons.",
    features: [
      "Centralized inverter air conditioning",
      "Curved floral stage foundation & warm lights",
      "Attached 120-seater dining room",
      "1 AC host / bridal dressing suite",
      "Parking for 75 cars & 90 two-wheelers",
      "Dedicated housekeeping & power backup",
    ],
  },
  {
    id: "banquet",
    name: "Banquet Hall",
    hallExample: "Crystal Banquet Hall",
    hallSlug: "crystal-banquet-hall",
    price: "₹50,000",
    capacity: "Up to 500 Guests",
    duration: "6–8 Hour Slot",
    description:
      "Refined cream-and-gold banquet setting tailored for engagements, anniversaries, and refined evening celebrations.",
    features: [
      "Full chilled AC with crystal chandelier grid",
      "Round banquet tables & gold-sashed seating",
      "220-seater integrated dining corridor",
      "2 AC green rooms with vanity mirrors",
      "140-car parking with security monitoring",
      "On-site venue coordinator & sound support",
    ],
  },
  {
    id: "premium",
    name: "Premium Hall",
    hallExample: "Royal Celebration / Grand Palace",
    hallSlug: "grand-palace-hall",
    price: "₹85,000",
    capacity: "1,000 – 1,500 Guests",
    duration: "8 Hour Event Slot",
    badge: "Most Popular",
    description:
      "Signature wedding halls offering temple mandapam grandeur, chandelier ballrooms, or starlit garden receptions.",
    features: [
      "Grand architectural hall or landscaped lawn",
      "40 ft luxury stage with custom floral rigging",
      "Dedicated 400–550 seater dining hall",
      "Bridal & groom luxury suites + family rooms",
      "250–350 car valet-assisted parking",
      "Full acoustic generator & dedicated crew",
    ],
  },
  {
    id: "convention",
    name: "Grand Convention Hall",
    hallExample: "Emerald Convention Hall",
    hallSlug: "emerald-convention-hall",
    price: "₹1,50,000",
    capacity: "Up to 2,000 Guests",
    duration: "10 Hour Full Slot",
    description:
      "Monumental column-free venue engineered for mega Indian weddings, royal receptions, and corporate summits.",
    features: [
      "19,250 sq. ft. column-free chilled AC arena",
      "52 ft theatrical stage with concert power bay",
      "800-seater grand food court & VIP lounge",
      "4 VIP suites + 12 guest accommodation rooms",
      "500-car parking lot & dedicated bus bay",
      "Full security command, CCTV & event desk",
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: "Lakshmi Narayana & Padmavathi",
    event: "Daughter's Wedding · Grand Palace Hall",
    quote:
      "Every guest walked in speechless beneath those crystal chandeliers. From the traditional morning feast to the grand evening reception, the hospitality team treated our family like royalty.",
    rating: 5,
  },
  {
    name: "Ananya Reddy & Karthik Rao",
    event: "Wedding Reception · Royal Garden Venue",
    quote:
      "We dreamed of an outdoor fairy-light reception in Visakhapatnam without worrying about logistics. Royal Garden Venue delivered pure magic, seamless parking, and flawless dining service.",
    rating: 5,
  },
  {
    name: "Rajeshwar Varma",
    event: "Annual Leadership Summit · Emerald Convention Hall",
    quote:
      "Rarely do you find a venue with true architectural beauty and corporate discipline. Acoustics, chilled AC, stage sightlines, and valet flow for 1,200 delegates were executed effortlessly.",
    rating: 5,
  },
  {
    name: "Sowmya & Pranav Kulkarni",
    event: "Cradle Ceremony · Pearl Mini Function Hall",
    quote:
      "Pearl Mini felt warm, intimate, and deeply refined. Our families loved the sunlit fluted interiors, spotless rooms, and the ease of organizing our baby's naming ceremony.",
    rating: 5,
  },
];

export const WHY_CHOOSE_US = [
  {
    number: "01",
    title: "Six Distinct Architectural Spaces",
    description:
      "From 300-guest sunlit boutique halls to a 2,000-guest column-free convention arena and starlit lawn — never a one-size-fits-all compromise.",
  },
  {
    number: "02",
    title: "Seamless Hospitality & Flow",
    description:
      "Thoughtfully separated bridal wings, dining halls, VIP entries, and valet lanes keep celebrations serene even at peak guest counts.",
  },
  {
    number: "03",
    title: "Photography-First Lighting",
    description:
      "Warm 3000K architectural lighting, ivory palettes, and crystal chandeliers flatter traditional silks, florals, and modern eveningwear alike.",
  },
  {
    number: "04",
    title: "Transparent & Flexible Planning",
    description:
      "Clear sample packages, curated decor partners, and accommodating catering policies allow families to tailor every detail effortlessly.",
  },
];

export const PRICING_FAQS = [
  {
    question: "Are the listed prices final booking tariffs?",
    answer:
      "No — all prices shown on this demonstration website are illustrative starting rates. Actual tariffs vary by auspicious muhurtham dates, peak season, guest count, hall duration, air-conditioning hours, floral decor, and catering selections.",
  },
  {
    question: "Can we bring our own decorators or caterers?",
    answer:
      "Yes. Grand Moments offers trusted in-house culinary and floral partners for convenience, while also welcoming approved external caterers and custom wedding designers subject to standard venue coordination guidelines.",
  },
  {
    question: "Is generator backup and valet parking included?",
    answer:
      "100% automatic generator backup, basic security, CCTV monitoring, and dedicated parking bays are included with every hall reservation. Uniformed valet staffing and custom fuel charges can be bundled into your final quotation.",
  },
  {
    question: "How far in advance should we block a wedding date?",
    answer:
      "For prime South Indian muhurtham dates and winter reception weekends, we recommend scheduling a site visit and blocking your preferred venue 6 to 12 months in advance.",
  },
];
