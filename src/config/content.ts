import type { LucideIcon } from "lucide-react";
import {
  BadgeIndianRupeeIcon,
  ClockIcon,
  ClipboardCheckIcon,
  FilterIcon,
  HeartHandshakeIcon,
  LeafIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TimerIcon,
  WaypointsIcon,
  WrenchIcon,
  DropletsIcon,
  SearchCheckIcon,
  BoxesIcon,
  HammerIcon,
  MessagesSquareIcon,
} from "lucide-react";

/** Figures as stated on the current madhavsolarclean.com. Update them here as they grow. */
export const companyStats = [
  { value: 1, suffix: "K+", label: "Happy clients" },
  { value: 5, suffix: "K+", label: "Works completed" },
  { value: 10, suffix: "+", label: "Team members" },
  { value: 2020, suffix: "", label: "Established in Rajkot", plain: true },
] as const;

export const benefits: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ClockIcon,
    title: "Save time",
    text: "Wash every row at the press of a button, or on a timer, instead of a day on the roof.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Safety",
    text: "Nobody has to climb onto wet, sloping panels for routine cleaning.",
  },
  {
    icon: BadgeIndianRupeeIcon,
    title: "Save money",
    text: "Cleaner panels generate more units, and the system cuts recurring labour cost.",
  },
];

export const whyChooseUs: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: LeafIcon,
    title: "Eco friendly",
    text: "Clean panels get more from the sun, and targeted nozzles put water only where it is needed.",
  },
  {
    icon: WrenchIcon,
    title: "Easy installation",
    text: "Fast, smooth installation without much modification to your existing setup.",
  },
  {
    icon: SparklesIcon,
    title: "Low maintenance",
    text: "UV-protected materials and simple parts that are quick to service when they need it.",
  },
  {
    icon: BadgeIndianRupeeIcon,
    title: "Affordable price",
    text: "Direct from the manufacturer, at reasonable rates with trusted quality.",
  },
];

export const coreValues: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: HeartHandshakeIcon,
    title: "Customer first",
    text: "Putting the customer's needs first, above all else.",
  },
  {
    icon: ClipboardCheckIcon,
    title: "Quality",
    text: "Achieving customer satisfaction through reliable products and services.",
  },
  {
    icon: SearchCheckIcon,
    title: "Expertise",
    text: "Extensive knowledge of solar panel cleaning products.",
  },
  {
    icon: LeafIcon,
    title: "Sustainability",
    text: "Using renewable sources and helping build a sustainable environment.",
  },
];

export const processSteps: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: SearchCheckIcon,
    title: "Survey",
    text: "We gather your requirements and survey the site.",
  },
  {
    icon: BoxesIcon,
    title: "Product selection",
    text: "We carefully select and recommend the products that suit your plant best.",
  },
  {
    icon: HammerIcon,
    title: "Easy installation",
    text: "A fast, smooth installation with minimal modification to your existing setup.",
  },
  {
    icon: MessagesSquareIcon,
    title: "Feedback & maintenance",
    text: "We take feedback to keep improving the product and maintain its quality.",
  },
];

/** An automatic cleaning line in the order water travels through it. */
export const systemParts: {
  icon: LucideIcon;
  title: string;
  text: string;
  href: string;
}[] = [
  {
    icon: FilterIcon,
    title: "Screen filter",
    text: "Removes particles from the water before they can block a nozzle.",
    href: "/products/category/filter",
  },
  {
    icon: TimerIcon,
    title: "Timer & solenoid",
    text: "Starts the wash on schedule and opens each section in turn.",
    href: "/products/category/automatic-timer-controller-1",
  },
  {
    icon: WaypointsIcon,
    title: "Pipe & fittings",
    text: "Lateral pipe, tees and elbows carry water along the panel rows.",
    href: "/products/category/fitting-accessories",
  },
  {
    icon: WrenchIcon,
    title: "Hanger clamps",
    text: "G.I. and S.S. clamps hold the line to the panel frame.",
    href: "/products/category/solar-panel-cleaning-hanger-clamp-gi-1",
  },
  {
    icon: DropletsIcon,
    title: "Sprinklers & nozzles",
    text: "Spray a fan of water across each panel and wash the dust away.",
    href: "/products/category/solar-panel-cleaning-sprinkler-180-degree-1",
  },
];

/** Reviews published on madhavsolarclean.com. Add new ones here as they arrive. */
export const testimonials = [
  {
    name: "Hashmukh Bhut",
    quote:
      "Automatic solar panel cleaning system nozzle and clamp available at best quality as well as best rates. Multi products available in solar panel cleaning nozzle and clamp. Solar panel cleaning brush also available with unique design. Must visit for solar panel cleaning solution.",
  },
  {
    name: "Bapa Vimal",
    quote:
      "Excellent work in solar panel cleaning system, technical & deep knowledge about solar cleaning industries.",
  },
  {
    name: "Nayan Patel",
    quote: "Excellent service. Great after sale response. Good response.",
  },
  {
    name: "Hiren Viradiya",
    quote: "Nice service. Super quality products.",
  },
];

/** What the sister site, solarcleaning.in, offers. */
export const cleaningServices = [
  {
    title: "Residential",
    text: "Safe, professional manual cleaning for home rooftops.",
  },
  {
    title: "Commercial",
    text: "Shops, schools and offices, scheduled to lower operating costs.",
  },
  {
    title: "Industrial",
    text: "Safety protocols and schedules built for factory rooftops.",
  },
  {
    title: "Ground-mounted",
    text: "Routines for large ground setups that clear dust and soil quickly.",
  },
];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "Does installing sprinklers on solar panels give a 100% cleaning result?",
    answer:
      "No, sprinklers do not achieve a 100% clean. But solar panels that are never cleaned lose an average of 20% to 30% of their power generation per month, while with a sprinkler system the reduction stays around 5%. So a sprinkler system helps power generation by 15% to 20%.",
  },
  {
    question: "What should be kept in mind while installing sprinklers on solar panels?",
    answer:
      "The water used for the cleaning system should have an average TDS below 300 PPM. If the panel slope is less than 10°, install the sprinklers together with water drainage clips.",
  },
  {
    question: "Is any maintenance required after installing sprinklers on solar panels?",
    answer:
      "Yes. Nozzles need to be checked for blockage from time to time. Algae can form because the pipe stays filled with water, and algae causes nozzle blockage. Using lateral pipe in the sprinkler system helps stop algae forming.",
  },
  {
    question: "How often should solar panels be cleaned?",
    answer:
      "At least twice a week if a sprinkler system is installed. With a manual brush, every one to two weeks, depending on where the solar panels are located.",
  },
  {
    question: "Do I still need to clean with a brush after fitting sprinklers?",
    answer:
      "Yes. Cleaning with a brush once a month is essential, because it brings power generation back up after the roughly 5% monthly reduction that remains with sprinklers alone.",
  },
];
