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
| `indicator` | object | No | — | Indicador de reglas bajo el campo (ver Valores aceptados). |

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

`indicator` (indicador de reglas, p. ej. fortaleza de contraseña):

| Campo | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `type` | string | No | — | Debe ser `RULE_PROGRESS` (otros tipos se ignoran en FE y se rechazan en BE). |
| `rules` | array | **Sí** | — | Lista no vacía de `{ "id"?, "label", "pattern" }` (expresión regular JS). |
| `showProgressBar` | boolean | No | `true` | Segmentos de progreso (uno por segmento configurado, coloreados por reglas cumplidas). |
| `showPercentage` | boolean | No | `false` | Texto "X de Y requisitos cumplidos (Z%)". |
| `showRules` | boolean | No | `true` | Lista de condiciones con ícono ✓/✗. |
| `segments` | number | No | `#rules` | Cantidad de segmentos de la barra (1–50). |
| `requireAllRules` | boolean | No | `false` | Bloquea el submit del `FORM` hasta cumplir todas las reglas. |

Cada `rule`:

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `label` | string | No | Texto visible de la condición (si falta, se usa `id`). |
| `id` | string | No | Identificador (default `rule-N`). |
| `pattern` | string | **Sí** | Expresión regular evaluada contra el valor (máx. 200 caracteres). |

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

### Con indicador de reglas (contraseña)

```json
{
  "id": "password",
  "type": "INPUT",
  "properties": {
    "name": "password",
    "label": "Contraseña",
    "inputType": "PASSWORD",
    "required": true,
    "indicator": {
      "type": "RULE_PROGRESS",
      "showProgressBar": true,
      "showPercentage": true,
      "showRules": true,
      "segments": 5,
      "requireAllRules": true,
      "rules": [
        { "id": "len", "label": "Mínimo 8 caracteres", "pattern": "^.{8,}$" },
        { "id": "lower", "label": "Contiene una minúscula", "pattern": "[a-z]" },
        { "id": "upper", "label": "Contiene una mayúscula", "pattern": "[A-Z]" },
        { "id": "digit", "label": "Contiene un dígito", "pattern": "\\d" },
        { "id": "special", "label": "Contiene un carácter especial", "pattern": "[!@#$%^&*]" }
      ]
    }
  }
}
```

## Notas

- Debe vivir dentro de un `FORM`: fuera de él no hay `FormContext` y el valor no se gestiona.
- `required` se valida en el frontend (bloquea el submit); la validación de negocio (unicidad, reglas) la hace el backend al recibir el payload.
- El valor se envía con el `name` declarado; usar el mismo `name` que espera la API del módulo.
- **Indicador de reglas**: la evaluación vive en un módulo puro (`rules.ts`) separado de la visual (`RuleIndicator`); las reglas se evalúan en cada cambio y nunca se registra el valor del campo en consola/log.
- Los patrones son **expresiones regulares JavaScript**; el backend además exige que compilen con `java.util.regex.Pattern` (deben ser válidas en ambos dialectos) y limita `pattern` a 200 caracteres.
- Con `requireAllRules: true`, si al enviar falta alguna regla (o alguna es inválida), el `FORM` muestra el error `Debe cumplir todas las condiciones indicadas.` bajo el campo.
- Los errores de campo (p. ej. `required`) se muestran bajo el input con ícono, junto al indicador.
- **Fechas y horas**: `DATE`/`DATETIME` usan los inputs nativos del navegador, que **muestran y editan en el formato del sistema** (locale + zona horaria); el valor que viaja en el payload sigue siendo ISO (`yyyy-MM-dd` / `yyyy-MM-ddTHH:mm:ss`, el `FORM` agrega los segundos si faltan).
- Si `indicator.type` está presente y no es `RULE_PROGRESS`, el frontend ignora el indicador y el backend rechaza la configuración.
