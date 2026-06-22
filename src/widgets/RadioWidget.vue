<template>
  <div class="radio-widget">
    <div class="text-body2 q-mb-xs">{{ schema.title || path }}</div>
    <q-option-group
      :model-value="modelValue"
      :options="options"
      type="radio"
      @update:model-value="$emit('update:modelValue', $event)"
    />
    <div v-if="schema.description" class="text-caption text-grey-7">{{ schema.description }}</div>
    <div v-if="error" class="text-caption text-negative">{{ error }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  schema: { type: Object, required: true },
  modelValue: { default: null },
  path: { type: String, required: true },
  required: { type: Boolean, default: false },
  error: { type: String, default: null },
})
defineEmits(['update:modelValue'])

const options = computed(() =>
  (props.schema.enum || []).map((v) => ({ label: String(v), value: v }))
)
</script>
