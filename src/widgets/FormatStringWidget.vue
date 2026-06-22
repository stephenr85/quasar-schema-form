<template>
  <q-input
    :model-value="modelValue"
    :type="inputType"
    :label="schema.title || path"
    :hint="schema.description"
    :placeholder="schema['x-placeholder'] || undefined"
    :required="required"
    :error="!!error"
    :error-message="error || ''"
    outlined
    dense
    bg-color="white"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  schema: { type: Object, required: true },
  modelValue: { type: [String, null], default: null },
  path: { type: String, required: true },
  required: { type: Boolean, default: false },
  error: { type: String, default: null },
})
defineEmits(['update:modelValue'])

const formatTypeMap = {
  email: 'email',
  uri: 'url',
  date: 'date',
  'date-time': 'datetime-local',
}

const inputType = computed(() => formatTypeMap[props.schema.format] || 'text')
</script>
