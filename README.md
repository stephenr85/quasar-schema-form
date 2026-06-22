# @rushing/quasar-schema-form

JSON Schema → Quasar form renderer. Renders a `type: object` JSON Schema as a fully-wired Quasar form with AJV validation, a pluggable widget registry, and a read-only view mode.

## Install

```bash
npm install @rushing/quasar-schema-form
```

Peer dependencies: `vue >= 3`, `quasar >= 2`.

## Usage

```vue
<template>
  <SchemaForm
    :schema="schema"
    v-model="formData"
    @valid="isValid = $event"
  />
</template>

<script setup>
import { SchemaForm } from '@rushing/quasar-schema-form'
</script>
```

### Read-only view

```vue
<SchemaView :schema="schema" :model-value="formData" />
```

## Widget registry

The default registry maps JSON Schema types and formats to Quasar input components. Override or extend it with `registerWidget`:

```js
import { registerWidget } from '@rushing/quasar-schema-form'

registerWidget('string', MyCustomWidget)                    // by type
registerWidget('string:date', MyDateWidget)                 // type + format
registerWidget('string', MyWidget, { 'x-widget': 'my' })   // by x-widget keyword
```

## API

### `SchemaForm`

| Prop | Type | Description |
|------|------|-------------|
| `schema` | `Object` | JSON Schema (`type: object`) |
| `modelValue` | `Object` | Current form data |

Emits `update:modelValue` and `valid` (boolean).

### `SchemaView`

| Prop | Type | Description |
|------|------|-------------|
| `schema` | `Object` | JSON Schema (`type: object`) |
| `modelValue` | `Object` | Data to display |

### `registerWidget(type, component, match?)`

Register a custom widget globally. `match` is an optional object of JSON Schema keywords that must be present for the widget to be selected.

### `createWidgetRegistry()`

Create an isolated registry instance (useful for testing or scoped overrides).

## Development

```bash
npm install
npm test
npm run build
```
