# Nexo — proyecto de e-business y analítica web

Aplicación académica de comercio electrónico construida con **Next.js y TypeScript**. El caso de estudio es una tienda independiente de productos Apple; no es una tienda oficial ni está afiliada a Apple Inc. Los precios, productos y compras son datos de demostración.

## Funcionalidades

- Catálogo con búsqueda y filtros por categoría.
- Bolsa y checkout de demostración, sin procesamiento de pagos.
- CRUD administrativo de productos.
- Modo demo que conserva los cambios en el navegador actual.
- Integración opcional con Supabase para compartir catálogo y guardar el CRUD.
- Eventos de comercio para Google Tag Manager y GA4.
- Dashboard local de decisiones; para el informe se recomienda completar el panel compartido en Looker Studio conectado a GA4.

## Ejecutar localmente

Requiere Node.js 20.9 o posterior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre `http://localhost:3000`. Sin las variables de Supabase, la tienda funciona en modo demo y los cambios del catálogo se guardan en el almacenamiento local del navegador.

## Base de datos opcional

1. Crea un proyecto Supabase.
2. Ejecuta `supabase/schema.sql` en el SQL Editor.
3. Define estas variables en `.env.local` y en Vercel: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `ADMIN_API_KEY`.
4. La clave de servicio solo se usa en el servidor. La política RLS permite lectura pública del catálogo.

## Google Tag Manager y GA4

1. Crea el contenedor web GTM y una propiedad GA4.
2. Añade `NEXT_PUBLIC_GTM_ID` con el ID del contenedor, por ejemplo `GTM-XXXXXXX`.
3. En GTM, configura una etiqueta de Google/GA4 con el ID de medición de GA4 y activa las variables de capa de datos.
4. Crea etiquetas de evento GA4 para `view_item_list`, `view_item`, `add_to_cart`, `begin_checkout`, `search`, `generate_lead` e `intencion_compra`, con activadores de evento personalizado del mismo nombre.
5. `demo_purchase` se mantiene como evento personalizado marcado como demostración; no se registra como una compra real.
6. Valida los eventos con Vista previa de GTM / Tag Assistant y DebugView de GA4.

## Publicación en Vercel

Importa el repositorio privado `LuisF3rNand0/proyecto-ebusiness-analitica-web` en Vercel, añade las variables de entorno y despliega. Sin configuración de Supabase, el sitio utiliza los datos de demostración locales.

## Relación con el informe del curso

- **1.1:** modelo B2C, público objetivo, propuesta de valor y viabilidad.
- **1.2:** catálogo, precios, stock, atención, entregas y checkout simulado.
- **1.3:** arquitectura, interfaz responsive, recorrido de compra y accesibilidad.
- **1.4:** eventos de GA4, ficha SMART de KPI y embudo de conversión.
- **1.5:** completar estrategia de SEO/SEM, redes y cuadro de mando en Looker Studio.
- **1.6:** documentar seguridad, privacidad, límites de los datos de demostración e impacto esperado.
- **Sección 2 y anexos:** URL desplegada, capturas de tienda/administración/dashboard, configuración técnica y mockups.
