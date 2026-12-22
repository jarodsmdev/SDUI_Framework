# TEXT

> Texto estático con tres estilos: título, subtítulo o cuerpo.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`TEXT` muestra texto plano sin interacción. Sirve para encabezados de sección, aclaraciones o cualquier copy que no requiera lógica. El estilo se elige con `variant` (tamaño, peso y etiqueta HTML: `title` usa `<h3>`, el resto `<p>`).

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `text` | string | **Sí** (o `content`) | — | Contenido a mostrar. |
| `content` | string | No | — | Alias alternativo de `text` (si `text` no existe, se usa `content`). |
| `variant` | string | No | `body` | Estilo visual del texto. |

## Valores aceptados

`variant`:

| Valor | Resultado |
|---|---|
| `title` | `text-xl font-semibold` — encabezado de sección (renderiza `<h3>`). |
| `subtitle` | `text-sm` atenuado — bajada (renderiza `<p>`). |
| `body` (default) | `text-sm` — texto normal (renderiza `<p>`). |

## Ejemplos

### Básico

```json
{ "id": "help-text", "type": "TEXT", "properties": { "text": "Los cambios se guardan automáticamente." } }
```

### Título de sección

```json
{ "id": "section-title", "type": "TEXT", "properties": { "text": "Datos de contacto", "variant": "title" } }
```

### Subtítulo con alias `content`

```json
{ "id": "hint", "type": "TEXT", "properties": { "content": "Campos marcados con * son obligatorios.", "variant": "subtitle" } }
```

## Notas

- El backend acepta `text` **o** `content`: si ambos faltan (o están en blanco), la validación rechaza el nodo.
- `TEXT` no tiene `action` ni estado; para texto dinámico se usa `TABLE`/`FORM` o se envuelve en otros componentes.
