import StringWidget from './widgets/StringWidget.vue'
import NumberWidget from './widgets/NumberWidget.vue'
import BooleanWidget from './widgets/BooleanWidget.vue'
import SelectWidget from './widgets/SelectWidget.vue'
import RadioWidget from './widgets/RadioWidget.vue'
import TextareaWidget from './widgets/TextareaWidget.vue'
import FileWidget from './widgets/FileWidget.vue'
import FormatStringWidget from './widgets/FormatStringWidget.vue'

const FORMAT_INPUTS = ['date', 'date-time', 'email', 'uri']

const defaultEntries = [
  // x-widget explicit overrides (checked first)
  { predicate: (s) => s['x-widget'] === 'textarea', component: TextareaWidget },
  { predicate: (s) => s['x-widget'] === 'radio', component: RadioWidget },
  { predicate: (s) => s['x-widget'] === 'file', component: FileWidget },
  // enum → radio for small sets (≤4), select otherwise
  { predicate: (s) => Array.isArray(s.enum) && s.enum.length <= 4, component: RadioWidget },
  { predicate: (s) => Array.isArray(s.enum), component: SelectWidget },
  // format-based
  { predicate: (s) => s.format === 'file', component: FileWidget },
  { predicate: (s) => FORMAT_INPUTS.includes(s.format), component: FormatStringWidget },
  // type
  { predicate: (s) => s.type === 'boolean', component: BooleanWidget },
  { predicate: (s) => s.type === 'number' || s.type === 'integer', component: NumberWidget },
  // fallback
  { predicate: () => true, component: StringWidget },
]

/**
 * Creates an isolated widget registry. Useful for testing and for building
 * scoped registries that don't pollute the default singleton.
 */
export function createWidgetRegistry() {
  const registry = [...defaultEntries]

  function registerWidget(predicateOrKey, component) {
    const predicate =
      typeof predicateOrKey === 'function'
        ? predicateOrKey
        : (s) => s.type === predicateOrKey || s['x-widget'] === predicateOrKey
    registry.unshift({ predicate, component })
  }

  function resolveWidget(schema) {
    for (const { predicate, component } of registry) {
      if (predicate(schema)) return component
    }
    return StringWidget
  }

  return { registerWidget, resolveWidget }
}

// Default singleton — used by SchemaForm; extended by registerWidget calls in consuming apps.
const defaultRegistry = createWidgetRegistry()
export const registerWidget = defaultRegistry.registerWidget.bind(defaultRegistry)
export const resolveWidget = defaultRegistry.resolveWidget.bind(defaultRegistry)
