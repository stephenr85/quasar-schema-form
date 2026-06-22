<template>
  <div class="boolean-widget">
    <q-toggle
      :model-value="!!modelValue"
      :label="schema.title || path"
      @update:model-value="$emit('update:modelValue', $event)"
    />
    <div v-if="schema.description" class="text-caption text-grey-7 q-pl-sm">
      {{ schema.description }}
    </div>
    <div v-if="error" class="text-caption text-negative q-pl-sm">{{ error }}</div>
  </div>
</template>

<script setup>
defineProps({
  schema: { type: Object, required: true },
  modelValue: { type: [Boolean, null], default: false },
  path: { type: String, required: true },
  required: { type: Boolean, default: false },
  error: { type: String, default: null },
})
defineEmits(['update:modelValue'])
</script>
