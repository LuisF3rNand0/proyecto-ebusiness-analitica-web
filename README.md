# Nexo — proyecto de e-business y analítica web

Aplicación académica de comercio electrónico construida con **Next.js y TypeScript**. El caso de estudio es una tienda independiente de productos Apple; no es una tienda oficial ni está afiliada a Apple Inc. Los precios, productos y compras son datos de demostración.

## Funcionalidades

- Catálogo con búsqueda y filtros por categoría.
- Fichas con fotografías referenciales de productos Apple.
- Bolsa y checkout de demostración, sin procesamiento de pagos.
- Opciones visuales simuladas para Yape, Plin y Visa; no solicita claves, OTP ni datos de tarjeta.
- Páginas de soporte, términos, envío, garantía, cambios, privacidad y Libro de Reclamaciones demostrativo.
- CRUD administrativo de productos.
- Acceso separado para clientes y administración: el cliente crea una cuenta de demostración; el acceso de administrador usa credenciales privadas.
- Carga de imágenes para el catálogo; en modo demo se conserva localmente y con Supabase se usa Storage.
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
3. Define estas variables en `.env.local` y en Vercel:
   - `SUPABASE_URL`: URL del proyecto.
   - `SUPABASE_SERVICE_ROLE_KEY`: clave secreta de servidor. Nunca usarla con el prefijo `NEXT_PUBLIC_`.
   - `SUPABASE_STORAGE_BUCKET`: bucket público de Storage para las fotos (por defecto `product-images`).
   - `ADMIN_USER`: usuario privado de administración (por defecto `admin`).
   - `ADMIN_API_KEY`: contraseña privada de administración. Nunca se comparte con clientes.
4. El script crea la columna para URL de imagen y el bucket de Storage; vuelve a ejecutarlo en proyectos existentes para aplicar esos cambios.
5. En el entorno de despliegue, la API utiliza la clave de servicio solo desde el servidor; la política RLS permite lectura pública del catálogo.
6. Configura `NEXT_PUBLIC_WHATSAPP_NUMBER=51979996147` en `.env.local` y Vercel para mostrar el acceso directo a atención.

Las cuentas de cliente de esta versión son demostrativas y se guardan en el navegador usado para registrarse. El acceso de administración se crea al configurar `ADMIN_USER` y `ADMIN_API_KEY` en Vercel; no se permite que cualquier visitante se registre como administrador. Para guardar fotos en producción, el bucket configurado debe ser público para lectura y la clave de servicio se usa solo en el servidor.

## Google Tag Manager y GA4

1. Crea el contenedor web GTM y una propiedad GA4.
2. Añade `NEXT_PUBLIC_GTM_ID` con el ID del contenedor, por ejemplo `GTM-XXXXXXX`.
3. En GTM, configura una etiqueta de Google/GA4 con el ID de medición de GA4 y activa las variables de capa de datos.
4. Crea etiquetas de evento GA4 para `view_item_list`, `view_item`, `add_to_cart`, `begin_checkout`, `search`, `generate_lead` e `intencion_compra`, con activadores de evento personalizado del mismo nombre.
5. `demo_purchase` se mantiene como evento personalizado y está marcado como demostración; no se registra como una compra real ni debe usarse para reportar ventas reales.
6. Valida los eventos con Vista previa de GTM / Tag Assistant y DebugView de GA4. Publica el contenedor cuando la configuración esté revisada.

El código envía los eventos con una capa `ecommerce` que incluye moneda PEN y parámetros del artículo. Las capturas de GTM/GA4 y Looker Studio deben tomarse después de configurar los IDs y recolectar actividad de prueba.
La selección de un medio de pago puede generar `payment_method_selected` como interacción demostrativa; no confirma ni procesa un pago.

## Publicación en Vercel

1. Importa el repositorio privado `LuisF3rNand0/proyecto-ebusiness-analitica-web` en Vercel.
2. Añade las variables de entorno para GTM y, cuando esté lista la base de datos, las variables privadas de Supabase y `ADMIN_API_KEY`.
3. Añade `NEXT_PUBLIC_WHATSAPP_NUMBER=51979996147` para habilitar el enlace de WhatsApp.
4. Despliega y revisa catálogo, CRUD, eventos, soporte y checkout simulado desde la URL pública.

## Relación con el informe del curso

- **1.1:** modelo B2C, público objetivo, propuesta de valor y viabilidad.
- **1.2:** catálogo, precios, stock, atención, entregas y checkout simulado.
- **1.3:** arquitectura, interfaz responsive, recorrido de compra y accesibilidad.
- **1.4:** eventos de GA4, ficha SMART de KPI y embudo de conversión.
- **1.5:** completar estrategia de SEO/SEM, redes y cuadro de mando en Looker Studio.
- **1.6:** documentar seguridad, privacidad, límites de los datos de demostración e impacto esperado.
- **Sección 2 y anexos:** URL desplegada, capturas de tienda/administración/dashboard, configuración técnica y mockups.
