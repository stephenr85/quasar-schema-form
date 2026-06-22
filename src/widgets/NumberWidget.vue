<template>
  <q-input
    :model-value="modelValue"
    :label="schema.title || path"
    :hint="schema.description"
    :placeholder="schema['x-placeholder'] || undefined"
    :required="required"
    :error="!!error"
    :error-message="error || ''"
    type="number"
    outlined
    dense
    bg-color="white"
    @update:model-value="onInput"
  />
</template>

<script setup>
const props = defineProps({
  schema: { type: Object, required: true },
  modelValue: { type: [Number, null], default: null },
  path: { type: String, required: true },
  required: { type: Boolean, default: false },
  error: { type: String, default: null },
})

const emit = defineEmits(['update:modelValue'])

function onInput(val) {
  if (val === '' || val === null || val === undefined) {
    emit('update:modelValue', null)
  } else {
    const n = Number(val)
    emit('update:modelValue', isNaN(n) ? null : n)
  }
}
</script>
