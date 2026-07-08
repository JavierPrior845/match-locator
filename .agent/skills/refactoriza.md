# Skill: Refactorización ("refactoriza")

**Contexto**: Esta skill se activa cuando el usuario te pide refactorizar un fragmento de código (ej. un controlador de Fastify o un componente de React de Match Locator).

**Instrucciones a seguir:**
1. **Principio de Responsabilidad Única (SRP)**:
   - Si es un componente de React muy grande (UI), extráelo en sub-componentes y extrae su lógica a *Custom Hooks* o servicios.
   - Si es un controlador del backend, asegúrate de que la lógica de negocio (cálculos matemáticos, consultas espaciales a Prisma) esté delegada al `service` correspondiente, manteniendo el controlador limpio (solo para parsear *requests/responses*).
2. **Optimización de Rendimiento**:
   - En React: usa *Debouncing* para llamadas a red (como hemos hecho con el mapa) e implementa memorización si observas re-renderizados innecesarios.
   - En Backend: asegúrate de que las consultas aprovechen siempre los índices espaciales (`ST_DWithin` en PostGIS).
3. **Validación (Crítico)**:
   - Al finalizar cualquier refactorización, ejecuta siempre la compilación estricta de TypeScript (`npm run build` o `tsc`) para asegurarte de que ningún tipo o interfaz se ha roto por el camino.
