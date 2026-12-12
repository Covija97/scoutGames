# Ranking global de El Gran Reto Scout

El juego se sirve desde GitHub Pages. Este Worker conserva las diez mejores partidas en una base D1, ordenadas por puntuación y por orden de inscripción en caso de empate. El jugador introduce tres iniciales cuando su partida entra en la tabla. El servicio calcula la puntuación a partir de las jugadas y de la semilla con la que empezó la partida.

## Conectar el servicio

1. Despliega `index.mjs` como Worker con la base D1 enlazada como `DB`. Aplica en orden las migraciones de `drizzle/`. Los archivos importados del banco de preguntas y las reglas forman parte del despliegue.
2. En `scoutQuiz/index.html`, rellena `ranking-api` con la URL pública del Worker seguida de `/api/scout-ranking/`.
3. Si la web usa un dominio personalizado, configura `GAME_ORIGIN` con ese origen. Por defecto se aceptan las peticiones de `https://covija97.github.io`.

La edición de las preguntas o las reglas de puntuación requiere actualizar también el Worker para que el servidor pueda verificar las partidas.
