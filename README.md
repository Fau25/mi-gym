# Mi Gym

PWA personal de gimnasio (v21).

- **Entreno:** ejercicios del día en dos columnas. Al tocar uno se abre con su línea de tiempo de subidas de peso, calculada desde el peso actual. No se registran entrenamientos.
- **Rutina:** lunes y jueves, pecho, hombro y tríceps; martes y viernes, bíceps, espalda y pierna. Todo a 3 series de 8, editable.
- La pestaña Rutina conserva la pantalla de la v19 (beige, tarjetas blancas por músculo); la edición está en su botón.
- **Dieta:** calorías, menú semanal en tabla, suplementos. **Progreso:** gráficas de fuerza prevista, peso corporal, IMC y constancia (SVG propio, sin librerías).
- **Calendario:** 24 semanas desde el 4-1-2027; descargas en la 6, 12, 18 y 24.
- **Diseño:** estilo de Mis apps (papel crudo, Inter Tight, melocotón para actuar, lavanda para lo conseguido). Sin estilos ni scripts incrustados: la CSP no los permite.
- **Datos:** en localStorage (`migym-datos`); dibujos en IndexedDB (`migym`). Nunca en este repositorio. Copiar, descargar e importar en «Mis datos».

Publicar: subir `VERSION` en app.js y `CACHE` en sw.js, push a main (Pages desde main / raíz).
