# Crea un tema animado para Gentle Shell GPUI

Para crear un fondo propio, guarda **dos archivos juntos en la carpeta `themes/` de la aplicación de escritorio**: un `.json` con el nombre, la paleta y la referencia a la escena, y un `.js` que dibuja la animación. El ejemplo de esta guía crea unas luces que flotan a los lados de la conversación, sin imágenes ni dependencias.

## 1. Guarda los archivos en la carpeta correcta

Busca la carpeta que contiene `themes/GUIDE.md` dentro del directorio de datos de **Gentle Shell GPUI**. La estructura habitual es `<directorio de datos del sistema>/gentle-shell-gpui/themes/`. En Linux, por ejemplo, es `${XDG_DATA_HOME:-$HOME/.local/share}/gentle-shell-gpui/themes/`. Si la aplicación se inició con `GENTLE_SHELL_GPUI_DATA_DIR`, la ruta es `<valor de esa variable>/themes/`.

```text
themes/
├── luces-del-bosque.json     # tema: nombre, colores y fondo
├── luces-del-bosque.js       # escena personalizada
└── previews/                # la app lo genera; no lo crees a mano
    ├── luces-del-bosque.png
    └── luces-del-bosque.txt
```

Coloca ambos archivos directamente en `themes/`, no en una subcarpeta. `crates/app/themes/examples/` en el código fuente es material de referencia, no el destino de instalación. Tampoco uses la carpeta de temas de Pi: su esquema no admite `background` ni `solid`.

## 2. Copia un tema completo: Luces del bosque

**`luces-del-bosque.json`**

```json
{
  "name": "Luces del bosque",
  "bg": "#0b130e",
  "text": "#e3eedc",
  "accent": "#d8e86a",
  "background": {
    "scene": "luces-del-bosque.js",
    "sky": ["#070c09", "#0c1710", "#1b3522"],
    "speed": 1
  }
}
```

**`luces-del-bosque.js`**

```js
SCENES['luces-del-bosque'] = {
  draw(g, t) {
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? 0.15 : 0.85;
      const phase = TAU * hash(i, 1);
      const x = g.width * (side + 0.045 * Math.sin(t * 0.28 + phase));
      const y = g.height * (0.24 + 0.52 * hash(i, 2) + 0.035 * Math.cos(t * 0.21 + phase));
      const radius = 1.5 + 2 * hash(i, 3);
      const alpha = 0.45 + 0.2 * Math.sin(t * 0.5 + phase);
      if (i < 4) g.glow(x, y, radius * 4, g.theme.accent, alpha * 0.4);
      g.circle(x, y, radius, g.theme.accent, alpha);
    }
  },
};
```

`background.scene` apunta al **nombre del archivo** (con `.js`, sin rutas). El archivo registra la escena en `SCENES`; usa el mismo nombre base para que sea fácil encontrarla. `hash` da a cada luz una altura, fase y tamaño estables. Las ondas dependen de `t`, no del número de fotogramas, y el centro queda despejado para leer.

## 3. Previsualiza y selecciona el tema

1. Con la aplicación abierta, guarda ambos archivos. La aplicación detecta cambios en unos segundos, sin reiniciar. Abre `previews/luces-del-bosque.png`: reúne cuatro momentos de la escena (2, 8, 20 y 45 s), aunque el tema no esté activo.
2. Lee `previews/luces-del-bosque.txt`: muestra el coste medio y máximo por fotograma, los comandos y puntos por fotograma, la tasa prevista y, si falla el script, el error con su línea.
3. Abre **Configuración → Apariencia → Tema** (*Configuration → Appearance → Theme*), busca **Fondos animados** (*Animated backgrounds*) y selecciona **Luces del bosque**. Comprueba que puedes leer una conversación real y que el fondo se ve al cambiar el tamaño de la ventana.
4. Para compartirlo, usa **Share** en la tarjeta del tema: empaqueta el tema y sus recursos en un `.gentletheme`. Quien lo reciba puede usar **Import…** en la pantalla de temas o soltar el archivo allí.

## Qué va en cada archivo

### El JSON: nombre, colores y capas del fondo

| Clave | ¿Obligatoria? | Para qué sirve |
|---|---|---|
| `name` | Sí, texto no vacío | Nombre del selector. Usa uno único: repetir el de un tema incluido puede reemplazarlo en el catálogo. |
| `bg`, `text`, `accent` | No; recomendadas | Paleta abreviada en `#rrggbb`. La app tiene valores de respaldo y deriva otros colores. Para afinar roles, usa `vars`, `colors` y `export.pageBg`. |
| `solid` | No | `true` mantiene los paneles opacos incluso si cambias los controles de transparencia. Omítelo si quieres ver el fondo a través de los paneles. |
| `background` | No | Sin este objeto puedes tener un tema solo de colores. Sus claves son opcionales: añade una escena, un medio o ambos según lo que quieras mostrar. |

Dentro de `background`:

| Si quieres… | Claves |
|---|---|
| Dibujar una escena | `scene`: nombre integrado (`fireflies`, `neon-rain`) o archivo `.js` contiguo. `speed`: segundos de escena por segundo real, de 0 (congela la escena) a 16. `cell`: tamaño de celda en píxeles para ASCII (22 por defecto). |
| Dar color al fondo y proteger la lectura | `sky`: gradiente vertical, de arriba a abajo. `veil`: atenúa el centro hacia `bg`, de 0 a 1 (0.5 por defecto). |
| Mostrar una imagen o un vídeo | `image` (PNG, JPG, GIF o WebP) o `video` (MP4, MOV, M4V, o WebM si el sistema lo decodifica), al lado del JSON. El vídeo va detrás de la escena, sin sonido y en bucle salvo `loop: false`; `videoSpeed` va de 0.25 a 2. Con ambos, `image` cubre la espera del primer fotograma o sirve de respaldo. |
| Ajustar el encuadre o animar una imagen | `fit`: `cover` (por defecto, rellena y recorta), `contain`, `center` o `tile`; `position`: anclaje `[x, y]`; `dim`: oscurece la imagen hacia `bg` (0–0.9). Una imagen con `camera` (requiere `fit: cover`) o `effects` (`flow`, `sway`, `light`) puede moverse sin un `.js`. |

### El JavaScript: cómo se dibuja cada fotograma

La escena vive en un entorno aislado: calcula y dibuja, pero no accede a archivos, red, DOM, temporizadores ni módulos. `t` es el tiempo de escena en **segundos**. Puedes definir `draw`, `cell`/`sprites`, o combinar ambos enfoques; `draw` se pinta primero.

| Sistema | Coordenadas y elementos útiles |
|---|---|
| **Dibujo por píxeles**: `draw(g, t)` | Origen arriba a la izquierda; `x` crece a la derecha, `y` hacia abajo. `g.width` y `g.height` son píxeles lógicos. Multiplica por fracciones para adaptar la composición al tamaño de ventana. `g.rect` parte de la esquina; `g.circle`, `g.ellipse` y `g.glow` usan el centro. Usa `g.line`, `g.polyline` o `path()` para trazos y curvas, y `g.theme` para reutilizar la paleta. |
| **Cuadrícula ASCII**: `cell(x, y, cols, rows, t)` y `sprites(cols, rows, t)` | `x` es la columna y `y` la fila, desde 0; hacia la derecha y abajo. `cell` devuelve una celda `{ bg, fg, a }`, un glifo `{ fg, a, ch }` o nada. `sprites` devuelve una lista de figuras colocadas en unidades de celda, por ejemplo `{ x, y, key, art, pal }`; cada cadena de `art` es una fila, `pal` asigna caracteres a celdas y `.` es transparente. `a` es la opacidad (0–1). |
| **Puntos sobre una imagen** | `[u, v]` de 0 a 1, desde la esquina superior izquierda hasta la inferior derecha **de la imagen**, no de la ventana. Es el sistema de `region` en `effects`. En `draw`, usa `g.fromImage(u, v)` para convertir a píxeles de ventana y mantener una figura en el mismo punto aunque cambie el encuadre. |

Para ampliar el ejemplo, coloca el elemento principal a un lado, usa dos o tres capas (primero las lejanas, más pequeñas, lentas y tenues) y reserva el color más brillante para pocos detalles. `hash(i, semilla)` sirve para fijar variaciones entre elementos; `noise` da cambios suaves en el tiempo.

## Si algo no se ve o va lento

| Síntoma | Qué revisar |
|---|---|
| El tema no aparece | Comprueba la carpeta de datos de la instancia activa, la extensión `.json`, que no haya comentarios ni comas finales, y que `name` no esté vacío ni coincida con otro tema. |
| Hay colores, pero no veo la escena | Revisa el nombre exacto de `background.scene`, que el `.js` esté al lado del JSON y que registre una escena en `SCENES`. Consulta `previews/<nombre-base>.txt`; si el tema activo tiene un error, revisa también `scene-error.txt`. Comprueba que **Decorations** esté en **Show** y que los paneles no sean opacos. |
| El fondo se ve, pero no se mueve | Revisa `speed`, **Scene motion**, la preferencia de movimiento reducido y que la ventana esté en primer plano. Para distinguir un fondo estático de uno que se mueve muy poco, compara los cuatro fotogramas del PNG. |
| La animación va a saltos | Consulta los milisegundos por fotograma en el `.txt`. Apunta a 3 ms o menos para el ritmo completo de Calm (hasta 12 fps) o Smooth (hasta 24 fps). Reutiliza caminos y paletas, reduce brillos y puntos, y evita recorrer cada píxel. En ASCII, `cell` se llama por cada celda: calcula lo compartido una sola vez por fotograma o tamaño de cuadrícula. |
| El fondo distrae o dificulta leer | Baja la densidad y el brillo, evita destellos y sube `veil` si el centro está cargado. Como metas de diseño, busca 7:1 de contraste texto/fondo y 3:1 para el acento; revisa el contraste sobre los paneles reales, no solo en la paleta. **Scene motion → Still** permite dejar la escena quieta; **Decorations → Hide** conserva los colores y quita el fondo. |

## Fuentes de referencia

Enlaces fijados al commit `e32af62458de485d9c072fb04db57daa0f0df13e` de `Gentleman-Programming/gentle-shell-gpui`:

- [Guía oficial de temas y API de escenas](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/themes/GUIDE.md).
- [Fireflies JSON](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/themes/examples/fireflies.json) y [su escena](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/themes/scenes/fireflies.js): suelo por celdas y luciérnagas como sprites.
- [Neon Rain JSON](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/themes/examples/neon-rain.json) y [su escena](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/themes/scenes/neon-rain.js): edificios en capas, lluvia y carteles.
- [Tema Studio](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/themes/Studio.json) y [lector de temas](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/src/shared/themes.rs): formato de paleta extendida, valores de respaldo y carga de archivos.
- [Directorio de datos](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/crates/app/src/shared/data_dir.rs) y [documentación de Apariencia](https://github.com/Gentleman-Programming/gentle-shell-gpui/blob/e32af62458de485d9c072fb04db57daa0f0df13e/docs/features.md#make-it-yours).
