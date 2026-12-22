# INPUT

> Campo de entrada de un solo valor: texto, email, número, contraseña o fecha.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`INPUT` captura un valor escrito por el usuario dentro de un `FORM`. El tipo de control se elige con `inputType` (se mapea al atributo `<input type="...">` nativo, lo que activa teclado/validación del navegador). Con `required: true` muestra un asterisco y bloquea el envío del formulario si está vacío.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `name` | string | **Sí** | — | Clave del valor en el `FormValues` (y en el payload enviado). |
| `label` | string | **Sí** | — | Etiqueta visible sobre el campo. |
| `inputType` | string | No | `TEXT` | Tipo de control. |
| `placeholder` | string | No | — | Texto de marcador de posición. |
| `required` | boolean | No | `false` | Obligatorio: asterisco + bloqueo de submit. |
| `defaultValue` | string | No | `""` | Valor inicial al precargar el formulario. |

## Valores aceptados

`inputType` (se compara sin distinguir mayúsculas/minúsculas):

| Valor JSON | `<input type>` |
|---|---|
| `TEXT` (default) | `text` |
| `EMAIL` | `email` |
| `NUMBER` | `number` |
| `PASSWORD` | `password` |
| `DATE` | `date` |
| `DATETIME` | `datetime-local` |
| cualquier otro | `text` |

## Ejemplos

### Básico

```json
{
  "id": "email",
  "type": "INPUT",
  "properties": {
    "name": "email",
    "label": "Correo electrónico",
    "placeholder": "correo@ejemplo.com",
    "inputType": "EMAIL",
    "required": true
  }
}
```

### Con valor inicial

```json
{
  "id": "createdAt",
  "type": "INPUT",
  "properties": { "name": "createdAt", "label": "Fecha de alta", "inputType": "DATE", "required": true, "defaultValue": "2026-01-01" }
}
```

## Notas

- Debe vivir dentro de un `FORM`: fuera de él no hay `FormContext` y el valor no se gestiona.
- `required` se valida en el frontend (bloquea el submit); la validación de negocio (unicidad, reglas) la hace el backend al recibir el payload.
- El valor se envía con el `name` declarado; usar el mismo `name` que espera la API del módulo.
