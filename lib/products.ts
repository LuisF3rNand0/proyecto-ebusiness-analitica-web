export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  visual: string;
};

export const categories = ["Todos", "iPhone", "Mac", "iPad", "Audio", "Relojes"];

export const demoProducts: Product[] = [
  { id: "iphone-16", name: "iPhone 16", category: "iPhone", price: 3499, stock: 8, description: "Diseño resistente, cámara avanzada y gran rendimiento para el día a día.", visual: "phone" },
  { id: "iphone-16-pro", name: "iPhone 16 Pro", category: "iPhone", price: 4899, stock: 5, description: "Potencia profesional y sistema de cámaras para crear contenido.", visual: "phone dark" },
  { id: "macbook-air", name: "MacBook Air", category: "Mac", price: 5299, stock: 4, description: "Laptop ligera para estudiar, trabajar y crear desde cualquier lugar.", visual: "laptop" },
  { id: "ipad-air", name: "iPad Air", category: "iPad", price: 3299, stock: 7, description: "Una pantalla versátil para tomar notas, dibujar y disfrutar contenido.", visual: "tablet" },
  { id: "airpods-pro", name: "AirPods Pro", category: "Audio", price: 1099, stock: 12, description: "Audio inmersivo con cancelación de ruido para tus rutinas.", visual: "audio" },
  { id: "apple-watch", name: "Apple Watch", category: "Relojes", price: 1699, stock: 6, description: "Actividad, notificaciones y herramientas de bienestar en tu muñeca.", visual: "watch" }
];

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 }).format(amount);
