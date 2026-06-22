<template>
  <!-- nested object -->
  <div v-if="schema.type === 'object' && schema.properties" class="field-group q-mb-md">
    <div class="text-subtitle2 q-mb-xs text-grey-8">{{ schema.title || path }}</div>
    <div v-if="schema.description" class="text-caption text-grey-6 q-mb-xs">{{ schema.description }}</div>
    <q-card flat bordered class="q-pa-sm">
      <field-renderer
        v-for="(childSchema, childKey) in schema.properties"
        :key="childKey"
        :schema="childSchema"
        :model-value="(modelValue || {})[childKey]"
        :path="childKey"
        :full-path="childFullPath(childKey)"
        :required="isChildRequired(childKey)"
        :errors="errors"
        class="q-mb-md"
        @update:model-value="onChildUpdate(childKey, $event)"
      />
    </q-card>
  </div>

  <!-- array -->
  <div v-else-if="schema.type === 'array' && schema.items" class="array-field q-mb-md">
    <div class="text-subtitle2 q-mb-xs text-grey-8">{{ schema.title || path }}</div>
    <div v-if="schema.description" class="text-caption text-grey-6 q-mb-xs">{{ schema.description }}</div>
    <div
      v-for="(item, index) in (modelValue || [])"
      :key="index"
      class="row items-start q-mb-sm"
    >
      <field-renderer
        :schema="schema.items"
        :model-value="item"
        :path="`${path}[${index}]`"
        :full-path="`${fullPath}/${index}`"
        :required="false"
        :errors="errors"
        class="col"
        @update:model-value="onArrayItemUpdate(index, $event)"
      />
      <q-btn
        flat
        round
        icon="mdi-minus-circle-outline"
        color="negative"
        size="sm"
        class="q-ml-xs"
        @click="removeItem(index)"
      />
    </div>
    <q-btn flat icon="mdi-plus" :label="`Add ${schema.title || path}`" size="sm" color="primary" @click="addItem" />
  </div>

  <!-- primitive via widget registry -->
  <component
    v-else
    :is="resolveWidget(schema)"
    :schema="schema"
    :model-value="modelValue"
    :path="path"
    :required="required"
    :error="errors[fullPath] || null"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script>
export default { name: 'FieldRenderer' }
</script>

<script setup>
import { resolveWidget } from '../registry.js'

const props = defineProps({
  schema: { type: Object, required: true },
  modelValue: { default: null },
  path: { type: String, required: true },
  fullPath: { type: String, required: true },
  required: { type: Boolean, default: false },
  errors: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue'])

function childFullPath(childKey) {
  return props.fullPath ? `${props.fullPath}/${childKey}` : childKey
}

function isChildRequired(childKey) {
  return (props.schema.required || []).includes(childKey)
}

function onChildUpdate(childKey, value) {
  emit('update:modelValue', { ...(props.modelValue || {}), [childKey]: value })
}

function onArrayItemUpdate(index, value) {
  const arr = [...(props.modelValue || [])]
  arr[index] = value
  emit('update:modelValue', arr)
}

function addItem() {
  const defaultItem = props.schema.items?.type === 'object' ? {} : null
  emit('update:modelValue', [...(props.modelValue || []), defaultItem])
}

function removeItem(index) {
  const arr = [...(props.modelValue || [])]
  arr.splice(index, 1)
  emit('update:modelValue', arr)
}
</script>
