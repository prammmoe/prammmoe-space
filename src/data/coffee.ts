export function coffeeAnchor(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

interface CoffeePlace {
  name: string;
  location?: string;
  drinks: string[];
  directions?: string;
  mapsUrl?: string;
  outlets?: { name: string; destination?: string }[];
  photo?: {
    file: string;
    alt: string;
    credit: string;
  };
}

export const coffeePlaces: CoffeePlace[] = [
  {
    name: "Couvee",
    drinks: ["Everyday Latte"],
    outlets: [
      {
        name: "Sawunggaling, Bandung",
        destination: "Couvee, Jl. Sawunggaling No. 10, Bandung",
      },
      {
        name: "Ahmad Dahlan, Yogyakarta",
        destination:
          "Couvee Ahmad Dahlan, Jl. KH. Ahmad Dahlan No. 98, Yogyakarta",
      },
    ],
    photo: {
      file: "couvee.webp",
      alt: "Seating inside the Couvee Ahmad Dahlan outlet",
      credit: "Ahmad Dahlan outlet · Couvee",
    },
  },
  {
    name: "Cokro",
    location: "Madiun",
    drinks: ["Americano"],
    mapsUrl: "https://maps.app.goo.gl/x3Eht781jts4QgkC9",
  },
  {
    name: "Bleum",
    location: "ASHTA District 8, Jakarta",
    drinks: ["Kopi Susu", "Java Latte", "Latte", "Americano"],
    directions: "Bleum Coffee ASHTA District 8, Level 1 Unit 68, SCBD, Jakarta",
  },
  {
    name: "Kopi Kesiangan",
    location: "Batam",
    drinks: ["Chocolate", "Signature Kesiangan"],
    directions:
      "Kesiangan Coffee X Fat Boy Club, Ruko Greenland Harbourfront Blok O No. 3, Batam",
    photo: {
      file: "kopi-kesiangan.webp",
      alt: "Kesiangan Coffee and Fat Boy Club signs above the entrance in Batam",
      credit: "Journal of Innovative and Creativity, fig. 1",
    },
  },
  {
    name: "Labers Coffee",
    location: "Batam",
    drinks: ["Ice Salted Caramel Macchiato"],
  },
  {
    name: "Kopi Kenangan",
    drinks: [
      "Kopi Kenangan Mantan",
      "Creamy Aren Latte",
      "Spanish Latte",
      "Americano",
      "Avocado Milk",
      "Milo Dinosaurus",
      "Chocolate (?)",
      "Butterscotch Aren Latte",
      "Hazelnut Latte",
    ],
    outlets: [
      { name: "Madiun" },
      {
        name: "Botania, Batam",
        destination:
          "Kopi Kenangan Botania Batam, Komplek Repindo Industrial Estate Blok B1, Batam",
      },
      { name: "Benhil, Jakarta" },
      {
        name: "Cipete, Jakarta",
        destination:
          "Kopi Kenangan Cipete Raya, Jl. Cipete Raya, Cilandak, Jakarta Selatan",
      },
    ],
  },
  {
    name: "Fore Coffee",
    drinks: [
      "Bumi Latte",
      "Aren Latte",
      "Butterscotch Latte (?)",
      "Kopi Dari Tani",
      "Americano",
    ],
    outlets: [
      {
        name: "Benhil, Jakarta",
        destination:
          "Fore Coffee Bendungan Hilir, Jl. Bendungan Hilir No. 74, Jakarta Pusat",
      },
      { name: "Thamrin, Jakarta" },
    ],
  },
  {
    name: "Ruang Jaka",
    location: "Yogyakarta",
    drinks: [],
    directions:
      "Ruang JAKA Coffee & Free Wifi, Jl. Polowijan No. 17B, Patehan, Kraton, Yogyakarta",
    photo: {
      file: "ruang-jaka.webp",
      alt: "Wooden seating and café sign at Ruang Jaka",
      credit: "Ruang Jaka",
    },
  },
  {
    name: "Janji Jiwa",
    location: "Coffee cart outside ASHTA Senopati Lobby, Jakarta",
    drinks: ["Es Kopi Sejuta Jiwa", "Americano"],
    directions:
      "ASHTA District 8 Senopati Lobby, Jl. Senopati No. 83, Jakarta Selatan",
  },
  {
    name: "Kopi Boemi",
    location: "Batam",
    drinks: ["From Boemi", "Kopi Boemi", "Strawberry Matcha Cloud"],
    directions: "Kopi Boemi, Komplek Gedung Indonesia Hall D, Batam",
    photo: {
      file: "kopi-boemi.webp",
      alt: "Seating in Kopi Boemi’s exposed-concrete café in Batam",
      credit: "Ulasan.co",
    },
  },
  {
    name: "Agna Coffee",
    location: "Tebet, Jakarta",
    drinks: ["Salted Caramel Latte"],
    directions:
      "Agna Coffee, Jl. Tebet Barat VIII No. 8A, Tebet, Jakarta Selatan",
  },
  {
    name: "Kopi Tuku",
    location: "GBK, Senayan",
    drinks: ["Kopi Susu Tetangga"],
    directions: "Toko Kopi TUKU - GBK, Senayan, GBK City Park, Jakarta",
  },
];
