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
- **🤖 Sincronización Automática (Cron):** Motor en segundo plano (`node-cron`) que actualiza la cartelera de fútbol consumiendo APIs externas de forma eficiente (idempotencia y limpieza automática de basura).
- **🎯 Match Selector (UI):** Interfaz flotante de cristal (*glassmorphism*) que agrupa cientos de partidos por "Hoy" y "Mañana" sin saturar al usuario.
- **🎨 Diseño UI Premium:** Arquitectura CSS limpia basada en variables nativas (*Design Tokens*), estética oscura, *Glassmorphism* y micro-animaciones sin usar frameworks pesados.

## 🗄️ Modelo de Datos (Base de Datos)

El sistema está diseñado para manejar la complejidad de torneos, partidos y derechos de emisión de los bares. Aquí tienes el esquema relacional simplificado:

```mermaid
classDiagram
    User "1" --> "*" Bar : owner
    Bar "1" --> "*" Event : hosts
    Bar "*" -- "*" Tournament : BarTournament (subscribes_to)
    Tournament "1" --> "*" Match : contains
    Match "1" --> "*" Event : is_broadcasted_in

    class User {
        +String id
        +String email
        +Role role
    }

    class Bar {
        +String id
        +String name
        +Geometry location (PostGIS)
        +Boolean broadcastsAll
        +String imageUrl
        +Float rating
        +Int reviewsCount
    }

    class Match {
        +String id
        +String externalApiId
        +String homeTeam
        +String awayTeam
        +DateTime kickoffTime
    }

    class Event {
        +String id
        +String barId
        +String matchId
        +Int screensCount
        +Boolean requiresBooking
    }

    class Tournament {
        +String id
        +String externalApiId
        +String name
        +TournamentScope scope
    }
```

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

El proyecto es completamente funcional en local gracias a **Docker**, lo que evita que tengas que instalar bases de datos manualmente en tu sistema operativo. Sigue estos 3 pasos:

### Prerrequisitos
- Node.js v18+
- Docker y Docker Compose

### 1. Levantar la Base de Datos (Docker)
Levantamos un contenedor de PostgreSQL equipado con la extensión geográfica **PostGIS**.
```bash
docker compose up -d
```
*(La base de datos quedará corriendo en `localhost:5432` y los datos sobrevivirán a los reinicios gracias a los volúmenes de Docker).*

Para ver el contenido de la base de datos
```bash
npx prisma studio
```

### 2. Configurar Variables de Entorno
Copia el archivo de ejemplo y rellena tus claves de las APIs (opcional para desarrollo local, pero recomendado).
```bash
cd backend
cp .env.example .env
```
*(Puedes abrir el archivo `.env` para ver dónde conseguir las APIs de Yelp y API-Sports de forma gratuita).*

### 3. Arrancar el Backend y Poblar la BD
Abre una terminal en la carpeta `/backend`. Instalaremos las dependencias, enviaremos la estructura de tablas a Docker y ejecutaremos un script "Semilla" (`seed.ts`) que nos inyectará un par de Bares y Torneos de prueba para que el mapa no esté vacío.
```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```
*(El servidor de Fastify quedará escuchando peticiones en `http://localhost:3000`)*

### 4. Arrancar el Frontend
Abre una nueva pestaña en la terminal y arranca la interfaz de React/Vite.
```bash
cd ../frontend
npm install
npm run dev
```
*(Abre `http://localhost:5173` en tu navegador para ver la aplicación)*.
> **Importante:** Puedes añadir `--host` al script `dev` si quieres probar la web desde tu teléfono móvil conectado a la misma red Wi-Fi.

### Compilación (Chequeo de Tipos estricto)
Para verificar que el código TypeScript está impoluto antes de subir a producción:

```bash
# En el Frontend
cd frontend
npm run build

# En el Backend
cd backend
npx tsc --noEmit
```
