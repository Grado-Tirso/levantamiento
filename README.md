# Levantamiento

App de campo de Grado para el recorrido de levantamiento en hoteles y clubes. Funciona sin señal una vez instalada.

## Instalar en el iPhone

1. Abre la dirección de la app en Safari.
2. Toca Compartir y luego "Agregar a inicio".
3. Abre la app una vez desde el ícono con internet. En la pantalla de inicio debe decir "Lista para usarse sin señal".
4. Úsala siempre desde el ícono. Lo que se guarda en Safari no aparece en el ícono y al revés.

## Datos

Las visitas, respuestas y fotos se guardan solo en el teléfono. No hay servidor ni base de datos en línea; este repositorio contiene únicamente la app y las listas de preguntas. Las fotos tomadas en la app no van al carrete: hay que exportarlas (ZIP o fotos sueltas) el mismo día.

## Cambiar las preguntas

Las listas están en `listas.js`. No cambies el `id` de un renglón que ya tenga visitas guardadas, porque con él se nombran las fotos.

## Publicar una versión nueva

Cada cambio debe subir el número de `CACHE` en `sw.js` (por ejemplo `levantamiento-1.0.1`). Así los teléfonos descargan la versión nueva la próxima vez que abran la app con internet.
