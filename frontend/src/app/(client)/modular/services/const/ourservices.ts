interface ServiceSummary {
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
}

export const services: ServiceSummary[] = [
    {
      title: "Modular Kitchens",
      href: "/services/modular-kitchen",
      description: "Designed around the way you cook, gather and live.",
      image: "/images/imgmodular/services/img1.png",
      alt: "Modular kitchen with grey cabinets and patterned backsplash",
    },
    {
      title: "Wardrobes",
      href: "/services/wardrobes",
      description: "Smart internal layouts. A refined, seamless finish.",
      image: "/images/imgmodular/services/img2.png",
      alt: "White walk-in wardrobe with fitted shelves and drawers",
    },
    {
      title: "Living & Entertainment",
      href: "/services/living-and-entertainment",
      description: "Media walls and display units made for everyday living.",
      image: "/images/imgmodular/services/img3.png",
      alt: "Living room with a wooden media wall and illuminated display shelves",
    },
    {
      title: "Dining & Display",
      href: "/services/dining-and-display",
      description: "Thoughtful crockery storage and beautifully lit displays.",
      image: "/images/imgmodular/services/img4.png",
      alt: "Dining room with a wooden table and illuminated crockery cabinets",
    },
    {
      title: "Storage Solutions",
      href: "/services/storage-solutions",
      description: "Make the most of every corner, without the clutter.",
      image: "/images/imgmodular/services/img5.png",
      alt: "Built-in storage cabinet beside a home shrine and bookshelf",
    },
    {
      title: "Custom Interiors",
      href: "/services/custom-interiors",
      description: "One considered vision, from one room to the next.",
      image: "/images/imgmodular/services/img6.png",
      alt: "Coordinated modern kitchen and living space with custom cabinetry",
    },
  ];
