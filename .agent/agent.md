# Instrucciones para el Agente - Match Locator

Al desarrollar o modificar código en este proyecto (Match Locator), debes seguir **estrictamente** las siguientes directrices arquitectónicas:

1. **Arquitectura y Modularidad (Clean Code)**:
   - El proyecto es un Monorepo. El Backend (`/backend`) usa Node.js, Fastify y Prisma (PostGIS). El Frontend (`/frontend`) usa React, Vite y Leaflet.
   - Todo código nuevo debe ser altamente modular, siguiendo una arquitectura orientada a *Features*.
   - **No** crees archivos gigantes. Separa las vistas de la lógica de negocio (servicios) y de los estilos.

2. **Estética y UI Premium**:
   - Para el frontend, no uses librerías pesadas externas de estilos. Usa Vanilla CSS Modular (`.module.css`).
   - Sigue el *Design System* establecido: tema oscuro (Dark Mode), *Glassmorphism*, micro-animaciones, sombras premium y transiciones suaves (`flyTo`).

3. **Validación Temprana (Typescript y Compilación)**:
   - Todo código debe estar estrictamente tipado con TypeScript.
   - En el backend, toda entrada de datos debe validarse usando `Zod`.
   - Antes de dar por finalizada una tarea, siempre debes ejecutar `npm run build` en el frontend, y/o `npx tsc --noEmit` en el backend para garantizar que el compilador no detecta fallos lógicos.

4. **Librerías y Costes (Soberanía de Datos)**:
   - Mantén la filosofía "Zero-Cost". Usa siempre alternativas Open Source (OpenStreetMap, Nominatim) y evita sugerir APIs de pago como Google Maps o Firebase a menos que sea una petición explícita.
