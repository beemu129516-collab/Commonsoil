export type Listing = {
  id: string;
  title: string;
  description: string;
  amount: number;
  unit: string;
  category: string;
  donor: string;
  neighborhood: string;
  pickup: string;
  image: string;
  badge?: string;
  claimed: number;
};

export const seedListings: Listing[] = [
  {
    id: "seed-tomatoes",
    title: "Cherry tomatoes",
    description: "The vines went wild this week. Sweet little sun-warm ones, picked this morning.",
    amount: 4,
    unit: "bags",
    category: "Vegetables",
    donor: "Jo Rivera",
    neighborhood: "Commercial Drive",
    pickup: "Porch pickup, after 4pm",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=900&q=80",
    badge: "PICKED TODAY",
    claimed: 7,
  },
  {
    id: "seed-peaches",
    title: "Peaches & plums",
    description: "A few bruised ones too, perfect for pie. Bring your own little basket.",
    amount: 3,
    unit: "bags",
    category: "Fruit",
    donor: "Ari Chen",
    neighborhood: "Grandview-Woodland",
    pickup: "Leave a message at the blue gate",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900&q=80",
    badge: "GOOD FOR JAM",
    claimed: 4,
  },
  {
    id: "seed-herbs",
    title: "A handful of herbs",
    description: "Mint, parsley and a bit of rosemary. Snip as much as your dinner needs.",
    amount: 6,
    unit: "bunches",
    category: "Herbs",
    donor: "Rae Thompson",
    neighborhood: "Hastings-Sunrise",
    pickup: "Side garden, anytime before 7",
    image: "https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=900&q=80",
    claimed: 3,
  },
  {
    id: "seed-seedlings",
    title: "Zucchini seedlings",
    description: "Started a few too many. Ready for a sunny spot and a little room to sprawl.",
    amount: 5,
    unit: "pots",
    category: "Garden bits",
    donor: "Mina Patel",
    neighborhood: "Mount Pleasant",
    pickup: "Message to arrange a porch pickup",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80",
    badge: "READY TO PLANT",
    claimed: 5,
  },
  {
    id: "seed-greens",
    title: "A bowl of greens",
    description: "Tender lettuce and young kale, washed and ready for tonight's salad.",
    amount: 2,
    unit: "bags",
    category: "Vegetables",
    donor: "Noah Williams",
    neighborhood: "Riley Park",
    pickup: "Front steps, between 5 and 7",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=900&q=80",
    claimed: 2,
  },
  {
    id: "seed-jam",
    title: "Blackberry jam",
    description: "Made with berries from the lane. Small batch, big summer energy.",
    amount: 4,
    unit: "jars",
    category: "Fruit",
    donor: "Leila Hassan",
    neighborhood: "Kensington-Cedar Cottage",
    pickup: "Text when you're around",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900&q=80",
    badge: "SMALL BATCH",
    claimed: 6,
  },
];