# Pluma — Extensión de Firma Estilográfica

Extensión desplegable para **Google Chrome (Manifest V3)** que ofrece un lienzo digital con efecto de **pluma estilográfica**, tinta orgánica con sombreado natural, calibración de trazo, cambio de color posterior a la firma y exportación directa en **PNG transparente** (copiar al portapapeles o descargar archivo).

---

## Características principales

- **Efecto de pluma estilográfica orgánica:** Simula un plumín biselado con variación dinámica de grosor según la velocidad, sombreado de tinta, micro-variaciones de flujo y remates afilados al levantar el trazo.
- **Tinta negra o azul editable en cualquier momento:** Alterna entre **Negro** (`#141619`) y **Azul** (`#0d3b8c`) antes o después de firmar; la tinta ya dibujada cambia de color al instante conservando transparencias y bordes suavizados.
- **Grosores de plumín:** Selección entre plumín **Fino**, **Medio** y **Grueso**.
- **Asistente de trazo (`0%` – `100%`):** Estabilizador caligráfico ajustable en tiempo real (*Libre*, *Suave*, *Profesional* y *Caligráfico*) para suavizar temblores del ratón o el puntero.
- **Edición rápida:** Botones **Deshacer** y **Limpiar**.
- **Copiar o descargar en `.PNG` transparente:**
  - **Copiar:** Envía la firma en formato `.PNG` transparente directamente al portapapeles para pegarla (`Ctrl+V` / `Cmd+V`) en documentos, correos o editores sin generar archivos.
  - **Descargar .PNG:** Guarda la firma con fondo transparente.
  - **Recortar márgenes:** Ajusta automáticamente el encuadre alrededor de la firma antes de copiar o descargar.

---

## Cómo añadir la extensión a Google Chrome

1. Obtén los archivos de la extensión (ya sea descargando el paquete `.ZIP` desde la interfaz web y descomprimiéndolo, o clonando este repositorio).
2. Asegúrate de que la carpeta contenga al menos:
   - `manifest.json`
   - `popup.html`
   - `popup.js`
   - `icon16.png`, `icon48.png` y `icon128.png`
3. Abre Google Chrome y ve a `chrome://extensions`.
4. Activa el interruptor **Modo de desarrollador** en la esquina superior derecha.
5. Haz clic en **Cargar descomprimida** (arriba a la izquierda) y selecciona la carpeta de la extensión.
6. Haz clic en el icono de **Extensiones** (pieza de puzle) en la barra de Chrome y fija **Pluma — Firma Estilográfica** para tenerla siempre a mano.

---

## Cómo se utiliza

1. Haz clic en el icono de **Pluma** en la barra de herramientas de Chrome para abrir el lienzo desplegable.
2. Elige el grosor del plumín (**Fino**, **Medio** o **Grueso**) y ajusta la barra de **Asistente de trazo** según la estabilidad que prefieras.
3. Firma sobre el lienzo con ratón, trackpad, pantalla táctil o lápiz óptico.
4. Si deseas cambiar el color de una firma ya realizada (o antes de empezar), pulsa **Negro** o **Azul** en la barra superior.
5. Usa **Deshacer** para revertir el último trazo o **Limpiar** para vaciar el lienzo.
6. Marca o desmarca **Recortar márgenes** según necesites y pulsa **Copiar** para pegarla directamente o **Descargar .PNG** para guardarla en tu equipo.

---

## Estructura del repositorio

```text
├── index.html      # Vista previa interactiva y generador del paquete .ZIP
├── manifest.json   # Configuración de la extensión (Manifest V3)
├── popup.html      # Interfaz desplegable del lienzo de firma
├── popup.js        # Motor caligráfico, asistente de trazo y exportación PNG
├── icon16.png      # Icono de la extensión (16x16 px)
├── icon48.png      # Icono de la extensión (48x48 px)
├── icon128.png     # Icono de la extensión (128x128 px)
└── README.md       # Documentación del proyecto
```

---

## Autor

**Silverio Cardona**
