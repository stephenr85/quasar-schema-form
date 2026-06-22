<template>
  <div class="schema-view">
    <schema-view-field
      v-for="(propSchema, key) in schema.properties"
      :key="key"
      :schema="propSchema"
      :data="data[key]"
      :path="key"
      class="q-mb-sm"
    />
  </div>
</template>

<script setup>
import SchemaViewField from './components/SchemaViewField.vue'

defineProps({
  schema: { type: Object, required: true },
  data: { type: Object, default: () => ({}) },
})
</script>
