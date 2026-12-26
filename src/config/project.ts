export const project = {
  developer: "StepsStone Promoters Pvt. Ltd.",
  website: "https://stepsstone.in/",
  privacy: "https://stepsstone.in/privacy-policy",
  salesContactNumber: "+919382893828",
  email: "mm@stepsstone.net",
  address: "No. 1/1, Sakthi Nagar, 2nd Street, Choolaimedu, Chennai – 600094.",
  // Publish only assets and wording approved by StepsStone for VIVAA.
  reraQrImage: "",
  marketingPartnerName: "",
  approvedDisclaimer: "",
  brochureUrl: "",
  details: {
    "Project highlights": "",
    Location: "",
    Connectivity: "",
    "Master plan": "",
    "Apartment configurations": "",
    "Floor area": "",
    Pricing: "",
    "Project status": "",
    "RERA registration": "",
    Amenities: "",
    "Floor plans": "",
  },
  // Add only approved local image paths for these project sections.
  planImages: { "Floor plans": "", "Master plan": "" } as Record<
    string,
    string
  >,
  social: {
    Facebook: "https://www.facebook.com/stepsstone.in",
    Instagram: "https://www.instagram.com/stepsstonepvtltd/",
    LinkedIn: "https://www.linkedin.com/company/stepsstone-promoters/",
    YouTube: "https://www.youtube.com/@StepsStonePromoters",
  },
};
export const views = [
  {
    file: "hero-elevation",
    title: "Sunset elevation",
    alt: "Classical ivory façades and landscaped entrance gates at sunset",
  },
  {
    file: "courtyard",
    title: "The courtyard",
    alt: "A vertical view through the illustrated landscaped courtyard",
  },
  {
    file: "grand-entrance",
    title: "Grand entrance",
    alt: "Sunlit entrance framed by classical columns and flowering balconies",
  },
].map((v) => ({ ...v, src: "/images/vivaa-" + v.file + ".webp" }));

// Company figures published on https://stepsstone.in/. Empty values stay hidden.
export const statistics = [
  { label: "Years of experience", value: 23 },
  { label: "Families served", value: 5700 },
  { label: "Completed projects", value: null },
  { label: "Residential developments", value: null },
];
