<template>
  <q-input
    :model-value="modelValue"
    :label="schema.title || path"
    :hint="schema.description"
    :placeholder="schema['x-placeholder'] || undefined"
    :required="required"
    :error="!!error"
    :error-message="error || ''"
    type="textarea"
    autogrow
    outlined
    dense
    bg-color="white"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup>
defineProps({
  schema: { type: Object, required: true },
  modelValue: { type: [String, null], default: null },
  path: { type: String, required: true },
  required: { type: Boolean, default: false },
  error: { type: String, default: null },
})
defineEmits(['update:modelValue'])
</script>
