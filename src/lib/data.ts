// All brand content lives here. SHIZUKA is a fictional concept brand.

/** Your name for the portfolio credit in the footer. */
export const CREDIT_NAME = "Your Name";

/**
 * Optional sky photograph for the home hero. Save it as public/hero/sky.webp and set this
 * to "/hero/sky.webp". Until then the hero paints its own sky.
 */
export const HERO_SKY_IMAGE: string | null = null;

export const BRAND = {
  name: "SHIZUKA",
  full: "SHIZUKA Koi & Water Gardens",
  tagline: "Living jewels, raised in silence.",
  place: "Ojiya, Niigata",
  email: "viewings@shizuka.example",
};

export const NAV = [
  { href: "/collection", label: "Collection" },
  { href: "/story", label: "Story" },
  { href: "/ponds", label: "Ponds" },
  { href: "/visit", label: "Visit" },
];

export type Koi = {
  slug: string;
  name: string;
  kanji: string;
  meaning: string;
  variety: string;
  image: string;
  age: string;
  size: string;
  sex: string;
  line: string;
  note: string;
  detail: string;
};

export const KOI: Koi[] = [
  {
    slug: "hinode",
    name: "Hinode",
    kanji: "日の出",
    meaning: "Sunrise",
    variety: "Kohaku",
    image: "/koi/kohaku.webp",
    age: "Nisai · 2 years",
    size: "52 cm",
    sex: "Female",
    line: "Arai Kohaku, third generation",
    note: "Her head marking sits clean between the eyes, and the white beneath it has the soft, snow-like finish we wait years for.",
    detail:
      "Hinode was pulled from the mud pond in her first October and has wintered twice indoors. The red is deep and even, with sharp edges at the back of each patch. She will keep growing for another four to five years.",
  },
  {
    slug: "raijin",
    name: "Raijin",
    kanji: "雷神",
    meaning: "Thunder",
    variety: "Showa",
    image: "/koi/showa.webp",
    age: "Sansai · 3 years",
    size: "61 cm",
    sex: "Male",
    line: "Arai Showa, second generation",
    note: "Black that wraps the body like a single stroke of the brush, with red laid over it in three clean steps.",
    detail:
      "Showa change more than any other variety, and Raijin has changed the most of this year's group. His black has settled now. We expect the striped pectoral fins to stay exactly as they are.",
  },
  {
    slug: "yoru",
    name: "Yoru",
    kanji: "夜",
    meaning: "Night",
    variety: "Karasu",
    image: "/koi/karasu.webp",
    age: "Yonsai · 4 years",
    size: "68 cm",
    sex: "Female",
    line: "Arai Karasu, first generation",
    note: "Charcoal from nose to tail, with smoke-grey fins that catch the light when she turns.",
    detail:
      "Karasu means crow. Yoru is the calmest fish in the house and usually the first to the bank at feeding. In clear water her scales show a faint metallic edge that photographs never quite hold.",
  },
  {
    slug: "koke",
    name: "Koke",
    kanji: "苔",
    meaning: "Moss",
    variety: "Midorigoi",
    image: "/koi/midori.webp",
    age: "Nisai · 2 years",
    size: "44 cm",
    sex: "Female",
    line: "Arai Midorigoi, first generation",
    note: "A rare green koi. The colour deepens from jade to moss as she grows.",
    detail:
      "We breed very few Midorigoi, and most of each spawn fades to yellow by its first winter. Koke held her colour. She suits a shaded pond with dark stone, where the green reads at its richest.",
  },
  {
    slug: "kin",
    name: "Kin",
    kanji: "金",
    meaning: "Gold",
    variety: "Ogon",
    image: "/koi/ogon.webp",
    age: "Sansai · 3 years",
    size: "58 cm",
    sex: "Male",
    line: "Arai Ogon, second generation",
    note: "One colour, head to tail, with a metallic lustre that lights up even under cloud.",
    detail:
      "An Ogon is judged on the evenness of its shine, and Kin is even from the head to the last scale before the tail. He is a strong, steady swimmer and settles into new water quickly.",
  },
];

export type Project = {
  slug: string;
  city: string;
  title: string;
  type: string;
  year: string;
  volume: string;
  koi: string;
  duration: string;
  image: string;
  gallery: string[];
  intro: string;
  brief: string;
  approach: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "kyoto",
    city: "Kyoto",
    title: "A garden pond in Higashiyama",
    type: "Private residence",
    year: "2022",
    volume: "38 m³",
    koi: "14",
    duration: "9 months",
    image: "/projects/kyoto.webp",
    gallery: ["/projects/kyoto-detail.webp", "/projects/kyoto-2.webp"],
    intro: "An old stroll garden, a silted pond and a family who wanted koi back in it for the first time in forty years.",
    brief:
      "The family asked for the pond to look untouched: the same stones, the same lantern, the same maple leaning over the water. Underneath, it needed to hold koi through Kyoto's hot summers.",
    approach:
      "We lifted and numbered every edge stone, dug the pond a metre deeper and hid a gravity-fed filter behind the waterfall. The stones went back exactly where they had been. Fourteen koi from our ponds moved in that autumn.",
  },
  {
    slug: "singapore",
    city: "Singapore",
    title: "The courtyard pond",
    type: "Hotel courtyard",
    year: "2023",
    volume: "120 m³",
    koi: "32",
    duration: "14 months",
    image: "/projects/singapore.webp",
    gallery: ["/projects/singapore-detail.webp"],
    intro: "A hotel courtyard open to the sky, guests on every side, and water that has to stay clear at thirty degrees.",
    brief:
      "The hotel wanted the courtyard pond to be the first thing guests see and the last thing they remember. It had to stay calm and clear in tropical heat and heavy rain.",
    approach:
      "We built in dark basalt with lighting set under the waterline, so the pond glows at dusk without lighting the lobby. Shaded deep zones keep the water cool, and our team returns every quarter for the koi's health checks.",
  },
  {
    slug: "london",
    city: "London",
    title: "A pond above the city",
    type: "Rooftop townhouse",
    year: "2024",
    volume: "22 m³",
    koi: "8",
    duration: "7 months",
    image: "/projects/london.webp",
    gallery: ["/projects/london-detail.webp"],
    intro: "A roof terrace above the river, a structural limit to work within, and a client who wanted the skyline to sit on the water.",
    brief:
      "The roof could carry only so much weight, so the pond had to be shallow at the edges and deep only where the structure allowed. The client wanted a mirror for the London sky.",
    approach:
      "A black steel edge set flush with the stone makes the water read as one plane with the city behind it. Insulated walls protect the koi through winter, and the filtration sits out of sight under the deck.",
  },
];

export const TIMELINE = [
  { year: "1987", title: "Four mud ponds", text: "Kenji Arai digs his first four ponds on the hillside above Ojiya, with twenty Kohaku bought from a neighbour." },
  { year: "2004", title: "Grand Champion", text: "A Kohaku raised in those ponds takes Grand Champion at the national show. The waiting list starts that winter." },
  { year: "2019", title: "Water gardens", text: "His granddaughter Mei opens the studio, designing ponds for the people who buy our koi, wherever they live." },
  { year: "Today", title: "Three hundred a year", text: "We still raise only what we can watch by hand: around three hundred koi a year, chosen on the pond bank at dawn." },
];

export const STATS = [
  { value: 38, suffix: "", label: "Years in the mud ponds" },
  { value: 3, suffix: "", label: "Generations of the Arai family" },
  { value: 300, suffix: "", label: "Koi raised each year" },
  { value: 12, suffix: "", label: "Countries with our ponds" },
];
