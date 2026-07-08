# Skill: Generar Mensaje de Commit ("commit_message")

**Contexto**: Esta skill se activa cuando el usuario te pide un mensaje de commit para los últimos cambios realizados en el monorepo de Match Locator.

**Instrucciones a seguir:**
1. **Verificar Cambios Reales**: Comprueba qué archivos se han modificado prestando atención a si corresponden a `/frontend` o `/backend`.
2. **Formato Estricto (UNA SOLA LÍNEA)**:
   - Usa el estándar de **Conventional Commits**: `tipo(ámbito): descripción en minúsculas`.
   - Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.
   - Como ámbito (scope), indica `frontend`, `backend` o el módulo afectado.
   - Ejemplo: `feat(frontend): add bottom for search`
   - El idioma para los mensajes debe ser el Ingles (a menos que el usuario indique lo contrario).
3. **No ejecutar Git**: Devuelve solamente el texto del mensaje dentro de un bloque de código, listo para que el usuario lo copie y pegue en su terminal. No divagues ni des largas explicaciones.
