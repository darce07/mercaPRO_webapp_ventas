export type ProductBadge =
  | "Oferta"
  | "Nuevo"
  | "Segunda mano"
  | "Remate"
  | "Subasta";

export type ProductCondition = "Nuevo" | "Usado 9/10" | "Usado 8/10";

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  originalPrice?: number;
  badge: ProductBadge;
  condition: ProductCondition;
  city: string;
  stockLabel: string;
  shippingEta: string;
  image: string;
  description: string;
  specs: string[];
};

export const categories = [
  "Electronica",
  "Hogar",
  "Moda",
  "Gaming",
  "Accesorios",
  "Remates",
] as const;

export const productReferenceImages: Record<string, string> = {
  p1: "https://loremflickr.com/900/1100/smartwatch?lock=101",
  p2: "https://loremflickr.com/900/1100/headphones?lock=102",
  p3: "https://loremflickr.com/900/1100/playstation?lock=103",
  p4: "https://loremflickr.com/900/1100/gaming-chair?lock=104",
  p5: "https://loremflickr.com/900/1100/smart-bulb?lock=105",
  p6: "https://loremflickr.com/900/1100/security-camera?lock=106",
  p7: "https://loremflickr.com/900/1100/laptop?lock=107",
  p8: "https://loremflickr.com/900/1100/running-shoes?lock=108",
};

export const products: Product[] = [
  {
    id: "p1",
    slug: "smartwatch-x9",
    title: "Smartwatch X9 AMOLED",
    category: "Electronica",
    price: 229.9,
    originalPrice: 319.9,
    badge: "Oferta",
    condition: "Nuevo",
    city: "Lima",
    stockLabel: "Stock alto",
    shippingEta: "Entrega 24-48h",
    image: productReferenceImages.p1,
    description:
      "Reloj inteligente con pantalla AMOLED, llamadas bluetooth y monitoreo de salud.",
    specs: [
      "Pantalla 1.85 pulgadas",
      "Bateria hasta 6 dias",
      "Resistencia IP67",
      "Compatible iOS y Android",
    ],
  },
  {
    id: "p2",
    slug: "audifonos-probuds",
    title: "Audifonos ProBuds ANC",
    category: "Electronica",
    price: 189.0,
    originalPrice: 249.0,
    badge: "Oferta",
    condition: "Nuevo",
    city: "Lima",
    stockLabel: "Quedan 7 unidades",
    shippingEta: "Entrega hoy en Lima",
    image: productReferenceImages.p2,
    description:
      "Audifonos inalambricos con cancelacion activa de ruido y audio balanceado.",
    specs: [
      "ANC hibrido",
      "Carga rapida USB-C",
      "Hasta 28 horas con estuche",
      "Bluetooth 5.3",
    ],
  },
  {
    id: "p3",
    slug: "playstation-5-usada",
    title: "PlayStation 5 Digital",
    category: "Gaming",
    price: 1699.0,
    badge: "Segunda mano",
    condition: "Usado 9/10",
    city: "Arequipa",
    stockLabel: "Solo 1 unidad",
    shippingEta: "Entrega 2-4 dias",
    image: productReferenceImages.p3,
    description:
      "Consola en excelente estado, incluye mando original y caja de resguardo.",
    specs: [
      "SSD ultra rapido",
      "Incluye 1 DualSense",
      "Sin rayones visibles",
      "Garantia de vendedor 30 dias",
    ],
  },
  {
    id: "p4",
    slug: "silla-gamer-airmesh",
    title: "Silla Gamer AirMesh",
    category: "Hogar",
    price: 499.9,
    originalPrice: 699.9,
    badge: "Remate",
    condition: "Nuevo",
    city: "Trujillo",
    stockLabel: "Quedan 4 unidades",
    shippingEta: "Entrega 48-72h",
    image: productReferenceImages.p4,
    description:
      "Silla ergonomica con soporte lumbar y respaldo respirable para jornadas largas.",
    specs: [
      "Respaldo reclinable 150 grados",
      "Apoyabrazos 2D",
      "Malla de alta densidad",
      "Base de acero",
    ],
  },
  {
    id: "p5",
    slug: "combo-focos-led-inteligentes",
    title: "Combo 4 Focos LED WiFi",
    category: "Hogar",
    price: 129.0,
    originalPrice: 179.0,
    badge: "Nuevo",
    condition: "Nuevo",
    city: "Lima",
    stockLabel: "Stock alto",
    shippingEta: "Entrega 24h",
    image: productReferenceImages.p5,
    description:
      "Focos inteligentes RGB con control por app y asistentes de voz.",
    specs: [
      "16 millones de colores",
      "Control por WiFi",
      "Programacion por horarios",
      "Ahorro energetico A+",
    ],
  },
  {
    id: "p6",
    slug: "camara-seguridad-2k",
    title: "Camara de Seguridad 2K",
    category: "Electronica",
    price: 149.9,
    originalPrice: 199.9,
    badge: "Oferta",
    condition: "Nuevo",
    city: "Cusco",
    stockLabel: "Quedan 9 unidades",
    shippingEta: "Entrega 3-5 dias",
    image: productReferenceImages.p6,
    description:
      "Camara interior 2K con deteccion de movimiento y vision nocturna.",
    specs: [
      "Resolucion 2K",
      "Vision nocturna IR",
      "Audio bidireccional",
      "Compatibilidad Alexa",
    ],
  },
  {
    id: "p7",
    slug: "laptop-ultrabook-14",
    title: "Ultrabook 14 Ryzen 7",
    category: "Electronica",
    price: 2899.0,
    originalPrice: 3399.0,
    badge: "Subasta",
    condition: "Nuevo",
    city: "Lima",
    stockLabel: "Subasta activa",
    shippingEta: "Entrega 48h tras pago",
    image: productReferenceImages.p7,
    description:
      "Laptop ligera para trabajo y estudio con gran autonomia y pantalla FHD.",
    specs: [
      "Ryzen 7 + 16GB RAM",
      "SSD NVMe 512GB",
      "Pantalla 14 FHD",
      "Peso 1.3kg",
    ],
  },
  {
    id: "p8",
    slug: "zapatillas-runfast",
    title: "Zapatillas RunFast Pro",
    category: "Moda",
    price: 219.0,
    originalPrice: 289.0,
    badge: "Nuevo",
    condition: "Nuevo",
    city: "Piura",
    stockLabel: "Quedan 13 unidades",
    shippingEta: "Entrega 2-3 dias",
    image: productReferenceImages.p8,
    description:
      "Zapatillas urbanas con suela amortiguada y diseno ligero para uso diario.",
    specs: [
      "Material transpirable",
      "Suela EVA de alto retorno",
      "Plantilla removible",
      "Tallas 36 a 44",
    ],
  },
];

export const orderSummaries = [
  {
    id: "ORD-1038",
    date: "2026-02-25",
    total: 418.9,
    status: "En camino",
  },
  {
    id: "ORD-1037",
    date: "2026-02-18",
    total: 149.9,
    status: "Entregado",
  },
];

export const adminOrders = [
  {
    id: "ORD-1038",
    customer: "Maria P.",
    amount: 418.9,
    status: "En camino",
    createdAt: "2026-02-25",
  },
  {
    id: "ORD-1037",
    customer: "Jorge L.",
    amount: 149.9,
    status: "Entregado",
    createdAt: "2026-02-18",
  },
  {
    id: "ORD-1036",
    customer: "Claudia R.",
    amount: 2899.0,
    status: "Pago pendiente",
    createdAt: "2026-02-17",
  },
];
