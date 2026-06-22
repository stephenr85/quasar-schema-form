<template>
  <q-file
    :model-value="modelValue"
    :label="schema.title || path"
    :hint="schema.description"
    :required="required"
    :error="!!error"
    :error-message="error || ''"
    outlined
    dense
    bg-color="white"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #prepend>
      <q-icon name="mdi-paperclip" />
    </template>
  </q-file>
</template>

<script setup>
defineProps({
  schema: { type: Object, required: true },
  modelValue: { default: null },
  path: { type: String, required: true },
  required: { type: Boolean, default: false },
  error: { type: String, default: null },
})
defineEmits(['update:modelValue'])
</script>
