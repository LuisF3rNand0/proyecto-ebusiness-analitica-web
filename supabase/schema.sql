create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  description text not null default '',
  visual text not null default 'phone',
  image text not null default '',
  created_at timestamptz not null default now()
);

alter table public.products add column if not exists image text not null default '';

alter table public.products enable row level security;
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products" on public.products for select using (true);

insert into public.products (id, name, category, price, stock, description, visual) values
('iphone-16','iPhone 16','iPhone',3499,8,'Diseño resistente, cámara avanzada y gran rendimiento para el día a día.','phone'),
('iphone-16-pro','iPhone 16 Pro','iPhone',4899,5,'Potencia profesional y sistema de cámaras para crear contenido.','phone dark'),
('macbook-air','MacBook Air','Mac',5299,4,'Laptop ligera para estudiar, trabajar y crear desde cualquier lugar.','laptop'),
('ipad-air','iPad Air','iPad',3299,7,'Una pantalla versátil para tomar notas, dibujar y disfrutar contenido.','tablet'),
('airpods-pro','AirPods Pro','Audio',1099,12,'Audio inmersivo con cancelación de ruido para tus rutinas.','audio'),
('apple-watch','Apple Watch','Relojes',1699,6,'Actividad, notificaciones y herramientas de bienestar en tu muñeca.','watch')
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;
