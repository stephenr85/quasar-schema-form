<template>
  <!-- x-widget: delegate to a registered view widget (e.g. citation chip) -->
  <component
    v-if="viewWidget"
    :is="viewWidget"
    :schema="schema"
    :model-value="data"
    :path="path"
    :required="false"
    :error="null"
    @update:model-value="() => {}"
  />

  <!-- nested object -->
  <div v-else-if="schema.type === 'object' && schema.properties" class="view-field-group q-mb-sm">
    <div class="text-subtitle2 text-grey-8">{{ schema.title || path }}</div>
    <q-card flat bordered class="q-pa-sm q-mt-xs">
      <schema-view-field
        v-for="(childSchema, childKey) in schema.properties"
        :key="childKey"
        :schema="childSchema"
        :data="(data || {})[childKey]"
        :path="childKey"
        class="q-mb-sm"
      />
    </q-card>
  </div>

  <!-- array -->
  <div v-else-if="schema.type === 'array' && schema.items" class="view-field-array q-mb-sm">
    <div class="text-subtitle2 text-grey-8 q-mb-xs">{{ schema.title || path }}</div>
    <div v-if="!data || data.length === 0" class="text-caption text-grey-5">—</div>
    <div
      v-for="(item, index) in (data || [])"
      :key="index"
      class="q-pl-sm q-mb-xs"
    >
      <schema-view-field
        :schema="schema.items"
        :data="item"
        :path="`${path}[${index}]`"
      />
    </div>
  </div>

  <!-- primitive -->
  <div v-else class="view-field-primitive">
    <div class="text-caption text-grey-7">{{ schema.title || path }}</div>
    <div class="text-body2">{{ displayValue }}</div>
  </div>
</template>

<script>
export default { name: 'SchemaViewField' }
</script>

<script setup>
import { computed } from 'vue'
import { resolveWidget } from '../registry.js'
import StringWidget from '../widgets/StringWidget.vue'

const props = defineProps({
  schema: { type: Object, required: true },
  data: { default: null },
  path: { type: String, required: true },
})

// Delegate to a registered widget when x-widget is set (e.g. citation chip).
// StringWidget is the fallback — anything else means an explicit registration.
const viewWidget = computed(() => {
  if (!props.schema['x-widget']) return null
  const widget = resolveWidget(props.schema)
  return widget !== StringWidget ? widget : null
})

const displayValue = computed(() => {
  if (props.data === null || props.data === undefined) return '—'
  if (props.schema.type === 'boolean') return props.data ? 'Yes' : 'No'
  return String(props.data)
})
</script>
