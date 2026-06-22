<template>
  <div class="schema-form">
    <field-renderer
      v-for="(propSchema, key) in schema.properties"
      :key="key"
      :schema="propSchema"
      :model-value="modelValue[key]"
      :path="key"
      :full-path="key"
      :required="isRequired(key)"
      :errors="fieldErrors"
      class="q-mb-md"
      @update:model-value="onFieldUpdate(key, $event)"
    />
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import Ajv from 'ajv'
import FieldRenderer from './components/FieldRenderer.vue'
import { resolveWidget } from './registry.js'

const props = defineProps({
  schema: { type: Object, required: true },
  modelValue: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'valid'])

const ajv = new Ajv({ strict: false, allErrors: true })

function getErrorPath(err) {
  if (err.keyword === 'required') {
    const base = err.instancePath.replace(/^\//, '').replace(/\//g, '/')
    const missing = err.params?.missingProperty || ''
    return base ? `${base}/${missing}` : missing
  }
  return err.instancePath.replace(/^\//, '')
}

const validationResult = computed(() => {
  const valid = ajv.validate(props.schema, { ...props.modelValue })
  const errors = {}
  if (!valid && ajv.errors) {
    for (const err of ajv.errors) {
      const path = getErrorPath(err)
      if (path) errors[path] = err.message
    }
  }
  return { valid: !!valid, errors }
})

const fieldErrors = computed(() => validationResult.value.errors)
const isValid = computed(() => validationResult.value.valid)

watch(isValid, (val) => emit('valid', val), { immediate: true })

function isRequired(key) {
  return (props.schema.required || []).includes(key)
}

function onFieldUpdate(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}
</script>
