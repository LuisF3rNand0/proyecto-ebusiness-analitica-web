export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  visual: string;
  image?: string;
};

export const categories = ["Todos", "iPhone", "Mac", "iPad", "Audio", "Relojes"];

export const demoProducts: Product[] = [
  { id: "iphone-16", name: "iPhone 16", category: "iPhone", price: 3499, stock: 8, description: "Diseño resistente, cámara avanzada y gran rendimiento para el día a día.", visual: "phone", image: "https://res.cloudinary.com/telia-pim/image/upload/v1725969455/pood/apple/nutitelefonid/iphone-16/sinine/128-gb/myec3hxa/apple-iphone-16-nutitelefon-sinine-eest-tagant-koos.png" },
  { id: "iphone-16-pro", name: "iPhone 16 Pro", category: "iPhone", price: 4899, stock: 5, description: "Potencia profesional y sistema de cámaras para crear contenido.", visual: "phone dark", image: "https://cdn.cimri.io/image/1000x1000/apple-iphone-16-pro-256gb-col-titanyum_917069445.jpg" },
  { id: "macbook-air", name: "MacBook Air", category: "Mac", price: 5299, stock: 4, description: "Laptop ligera para estudiar, trabajar y crear desde cualquier lugar.", visual: "laptop", image: "https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/apple/494494492/0/Ftz1HIAQj6-yaVRxjWz1C-Apple-MacBook-Air-494494492-i-1-1200Wx1200H.jpeg" },
  { id: "ipad-air", name: "iPad Air", category: "iPad", price: 3299, stock: 7, description: "Una pantalla versátil para tomar notas, dibujar y disfrutar contenido.", visual: "tablet", image: "https://static.iphoned.nl/orca/products/24193/apple-ipad-air-2024.png" },
  { id: "airpods-pro", name: "AirPods Pro", category: "Audio", price: 1099, stock: 12, description: "Audio inmersivo con cancelación de ruido para tus rutinas.", visual: "audio", image: "https://www.pbtech.co.nz/imgprod/H/S/HSTAPP5922283__2.jpg?h=2099209291" },
  { id: "apple-watch", name: "Apple Watch", category: "Relojes", price: 1699, stock: 6, description: "Actividad, notificaciones y herramientas de bienestar en tu muñeca.", visual: "watch", image: "https://www.mrfix.ua/storage/68d/e4c/12c/product-product-apple-watch-series-10-gps-42mm-rose-gold-alu-case-w-light-blush-sport-band-sm-mwwh3-51877-2000x2000.jpg" }
];

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 }).format(amount);
