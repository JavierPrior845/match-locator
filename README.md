# 🏆 Match Locator (MVP)

Match Locator es una plataforma web Full-Stack diseñada para conectar a fans del fútbol con locales y bares que retransmiten los partidos del Mundial. 

Construida con un enfoque en **rendimiento, escalabilidad y eficiencia de costes**, la plataforma utiliza tecnología 100% de código abierto para la geolocalización, evitando APIs de pago costosas (como Google Maps) mientras mantiene una experiencia de usuario (UX) fluida y premium.

---

## 🚀 Características Principales (Features)

- **📍 Búsqueda Geoespacial en Milisegundos:** Backend propulsado por PostgreSQL y PostGIS (índices `GIST`) para calcular locales cercanos matemáticamente.
- **🗺️ Mapas Open Source Interactivos:** Integración total con OpenStreetMap y `react-leaflet`, incluyendo animaciones fluidas (`flyTo`).
- **🔍 Geocodificación Inversa:** Buscador de ciudades y traductor de direcciones de locales a coordenadas a través de la API gratuita de Nominatim.
- **⚡ Optimización de Red (Debounce):** El cliente React espera a que el usuario deje de arrastrar el mapa durante 300ms antes de pedir datos al servidor, ahorrando cientos de llamadas innecesarias.
- **📲 Social & Watch Parties (Deep Linking):** Permite generar enlaces únicos por bar (`?bar=...`) y compartirlos nativamente por WhatsApp. Al abrir el enlace, el mapa vuela automáticamente al bar y despliega su tarjeta de información.
- **🎨 Diseño UI Premium:** Arquitectura CSS limpia basada en variables nativas (*Design Tokens*), estética oscura, *Glassmorphism* y micro-animaciones sin usar frameworks pesados.

---

## 🏗️ Arquitectura del Monorepo

El proyecto está dividido en dos grandes bloques completamente desacoplados:

### 1. Backend (`/backend`)
- **Core:** Node.js + Fastify (Alto rendimiento).
- **Base de Datos:** PostgreSQL con extensión PostGIS.
- **ORM:** Prisma Client v7 (Configurado para Typescript ESM).
- **Validación:** Zod (Esquemas estrictos para proteger contra ataques de radio infinito).

### 2. Frontend (`/frontend`)
- **Core:** React 18 + Vite + TypeScript.
- **Estructura:** Arquitectura basada en características (*Feature-Driven*), separando la capa visual (`MapView.tsx`) de la capa de acceso a datos (`map.service.ts`).
- **Librerías principales:** `leaflet`, `react-leaflet`.

---

## 🛠️ Cómo arrancar el proyecto localmente

### Prerrequisitos
- Node.js v18+
- Docker (Para levantar PostgreSQL + PostGIS) - *Pendiente de integración final*

### Arrancar el Frontend (Modo Demo)
El frontend está preparado con un sistema de *Fallback* que devuelve datos falsos (Mocks) si el backend no está disponible. Puedes probar la interfaz y el Deep Linking sin encender la base de datos:

\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
*(Abre http://localhost:5173 en tu navegador)*

### Compilación (Chequeo de Tipos estricto)
Para verificar que el código TypeScript está impoluto antes de subirlo:

\`\`\`bash
# En el Frontend
npm run build

# En el Backend
npx tsc --noEmit
\`\`\`

---

## 🔮 Roadmap (Siguientes Pasos)
- [ ] **Dockerización:** Añadir `docker-compose.yml` para un arranque de base de datos *1-click*.
- [ ] **Conexión API:** Quitar los Mocks del frontend para consumir los datos de Prisma.
- [ ] **Integración Yelp API:** Al publicar un local nuevo, el backend usará una API externa para buscar y cachear la foto y la puntuación real del local.
- [ ] **Despliegue Cloud:** Render (Backend) + Vercel (Frontend) + NeonDB (PostGIS).
