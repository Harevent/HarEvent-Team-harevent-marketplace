import {
  Heart,
  PartyPopper,
  Gift,
  Music,
  Baby,
  House,
  Wine,
  Users,
  GraduationCap,
  Building2,
  Presentation,
  Trophy,
  School,
  Sparkles,
  Church,
  Palette,
  Handshake,
  Mic2,
  Shirt,
  Landmark,
  HandHeart,
  Cake,
} from "lucide-react";

export const eventCategories = [
  { name: "Wedding", image: "/wedding.jpg", icon: Heart },
  { name: "Reception", image: "/reception.jpg", icon: PartyPopper },
  { name: "Engagement", image: "/engagement.jpg", icon: Heart },
  { name: "Anniversary", image: "/anniversary.jpg", icon: Gift },
  { name: "Sangeet Ceremony", image: "/sangeet.jpg", icon: Music },
  {
    name: "Naming Ceremony/Baby Shower",
    image: "/babyshower.jpg",
    icon: Baby,
  },
  { name: "Birthday", image: "/birthday.jpg", icon: Cake },
  {
    name: "Housewarming / Griha Pravesh",
    image: "/grihpravesh.jpg",
    icon: House,
  },
  { name: "Bachelor Party", image: "/bachelor.jpg", icon: PartyPopper },
  { name: "Cocktail Party", image: "/cocktail.jpg", icon: Wine },
  { name: "Private Parties", image: "/privateparties.jpg", icon: Users },
  {
    name: "Family Get-Together",
    image: "/family get gether.jpg",
    icon: Users,
  },
  { name: "Reunion Party", image: "/reunion.jpg", icon: Handshake },
  { name: "Farewell Party", image: "/farewell.jpg", icon: Gift },
  {
    name: "Graduation Ceremony",
    image: "/graduation.jpg",
    icon: GraduationCap,
  },
  { name: "Corporate Events", image: "/coporate.jpg", icon: Building2 },
  {
    name: "Conferences & Seminars",
    image: "/conference.jpg",
    icon: Presentation,
  },
  { name: "Award Ceremonies", image: "/award.jpg", icon: Trophy },
  { name: "College Festivals", image: "/college.jpg", icon: GraduationCap },
  { name: "School Events", image: "/school events.jpg", icon: School },
  { name: "Festival Celebrations", image: "/festival.jpg", icon: Sparkles },
  { name: "Religious Events", image: "/religious.jpg", icon: Church },
  { name: "Cultural Events", image: "/cultural.avif", icon: Palette },
  { name: "Community Events", image: "/community.jpg", icon: Handshake },
  { name: "Concerts & Live Shows", image: "/concert.jpg", icon: Mic2 },
  { name: "Fashion Shows", image: "/fashion.jpg", icon: Shirt },
  { name: "Sports Events", image: "/sports.jpg", icon: Trophy },
  { name: "Political Events", image: "/political.png", icon: Landmark },
  {
    name: "Charity & Fundraising Events",
    image: "/charity.jpg",
    icon: HandHeart,
  },
];

export const getEventCategorySlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const eventCategorySlugAliases = {
  "ceremony-baby-shower": "naming-ceremony-baby-shower",
  "naming-ceremony": "naming-ceremony-baby-shower",
  "baby-shower": "naming-ceremony-baby-shower",
};

export const resolveEventCategorySlug = (slug) =>
  eventCategorySlugAliases[slug] || slug;
