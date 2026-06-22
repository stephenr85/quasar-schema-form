import { describe, it, expect } from 'vitest'
import { shallowMount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SchemaForm from '../src/SchemaForm.vue'
import SchemaView from '../src/SchemaView.vue'
import FieldRenderer from '../src/components/FieldRenderer.vue'
import SchemaViewField from '../src/components/SchemaViewField.vue'

// q-card must render its slot for nested children to appear.
// Everything else is either standalone (q-btn) or leaf (q-input, q-toggle, etc.)
const quasarStubs = {
  'q-card': { template: '<div><slot /></div>' },
  'q-btn': true,
  'q-input': true,
  'q-toggle': true,
  'q-select': true,
  'q-option-group': true,
  'q-file': true,
}

const mountWithStubs = (comp, options = {}) =>
  mount(comp, {
    ...options,
    global: {
      stubs: quasarStubs,
      ...(options.global || {}),
    },
  })

// ── schemas ────────────────────────────────────────────────────────────────
const nestedSchema = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', title: 'Name' },
    address: {
      type: 'object',
      title: 'Address',
      required: ['city'],
      properties: {
        city: { type: 'string', title: 'City' },
        zip: { type: 'string', title: 'ZIP' },
      },
    },
  },
}

const arraySchema = {
  type: 'object',
  properties: {
    tags: {
      type: 'array',
      title: 'Tags',
      items: { type: 'string', title: 'Tag' },
    },
  },
}

// ── SchemaForm — nested ────────────────────────────────────────────────────
describe('SchemaForm — nested object properties', () => {
  it('renders a FieldRenderer for each top-level property', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: nestedSchema, modelValue: {} },
    })
    expect(wrapper.findAllComponents(FieldRenderer)).toHaveLength(2)
  })

  it('passes nested object schema to FieldRenderer', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: nestedSchema, modelValue: {} },
    })
    const renderers = wrapper.findAllComponents(FieldRenderer)
    const addressRenderer = renderers.find((r) => r.props('path') === 'address')
    expect(addressRenderer).toBeTruthy()
    expect(addressRenderer.props('schema').type).toBe('object')
  })

  it('emits update:modelValue with nested update merged correctly', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: nestedSchema, modelValue: { name: 'Alice' } },
    })
    const nameRenderer = wrapper.findAllComponents(FieldRenderer).find((r) => r.props('path') === 'name')
    await nameRenderer.vm.$emit('update:modelValue', 'Bob')
    expect(wrapper.emitted('update:modelValue')[0][0]).toMatchObject({ name: 'Bob' })
  })
})

describe('SchemaForm — array properties', () => {
  it('passes array schema to FieldRenderer with correct type', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: arraySchema, modelValue: {} },
    })
    const renderer = wrapper.findComponent(FieldRenderer)
    expect(renderer.props('schema').type).toBe('array')
  })
})

// ── SchemaForm — required + validation ────────────────────────────────────
describe('SchemaForm — required and validation', () => {
  it('blocks valid:true when a nested required field is missing', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: {
        schema: nestedSchema,
        modelValue: { name: 'Alice', address: {} }, // city missing
      },
    })
    await nextTick()
    expect(wrapper.emitted('valid')[0][0]).toBe(false)
  })

  it('emits valid:true when all required fields including nested are present', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: {
        schema: nestedSchema,
        modelValue: { name: 'Alice', address: { city: 'Austin' } },
      },
    })
    await nextTick()
    expect(wrapper.emitted('valid')[0][0]).toBe(true)
  })

  it('populates errors for nested required fields', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: {
        schema: nestedSchema,
        modelValue: { name: 'Alice', address: {} }, // city missing
      },
    })
    await nextTick()
    const addressRenderer = wrapper.findAllComponents(FieldRenderer).find(
      (r) => r.props('path') === 'address'
    )
    expect(Object.keys(addressRenderer.props('errors')).length).toBeGreaterThan(0)
  })
})

// ── FieldRenderer — nested object ─────────────────────────────────────────
describe('FieldRenderer — nested object', () => {
  it('renders child FieldRenderers for each nested property', () => {
    const wrapper = mountWithStubs(FieldRenderer, {
      props: {
        schema: nestedSchema.properties.address,
        modelValue: {},
        path: 'address',
        fullPath: 'address',
        required: false,
        errors: {},
      },
    })
    // city and zip
    const children = wrapper.findAllComponents({ name: 'FieldRenderer' })
    expect(children.length).toBeGreaterThanOrEqual(2)
  })

  it('emits update:modelValue with merged child value', async () => {
    const wrapper = mountWithStubs(FieldRenderer, {
      props: {
        schema: nestedSchema.properties.address,
        modelValue: { city: 'Dallas', zip: '75001' },
        path: 'address',
        fullPath: 'address',
        required: false,
        errors: {},
      },
    })
    const cityRenderer = wrapper.findAllComponents({ name: 'FieldRenderer' }).find(
      (r) => r.props('path') === 'city'
    )
    await cityRenderer.vm.$emit('update:modelValue', 'Austin')
    expect(wrapper.emitted('update:modelValue')[0][0]).toMatchObject({ city: 'Austin', zip: '75001' })
  })
})

// ── FieldRenderer — array ──────────────────────────────────────────────────
describe('FieldRenderer — array', () => {
  const arrayItemSchema = arraySchema.properties.tags

  it('renders a FieldRenderer per array item', () => {
    const wrapper = mountWithStubs(FieldRenderer, {
      props: {
        schema: arrayItemSchema,
        modelValue: ['foo', 'bar'],
        path: 'tags',
        fullPath: 'tags',
        required: false,
        errors: {},
      },
    })
    const items = wrapper.findAllComponents({ name: 'FieldRenderer' }).filter(
      (r) => r.props('path') && r.props('path').includes('[')
    )
    expect(items.length).toBe(2)
  })

  it('emits update:modelValue with updated array on item change', async () => {
    const wrapper = mountWithStubs(FieldRenderer, {
      props: {
        schema: arrayItemSchema,
        modelValue: ['foo', 'bar'],
        path: 'tags',
        fullPath: 'tags',
        required: false,
        errors: {},
      },
    })
    const items = wrapper.findAllComponents({ name: 'FieldRenderer' }).filter(
      (r) => r.props('path') && r.props('path').includes('[')
    )
    await items[0].vm.$emit('update:modelValue', 'baz')
    expect(wrapper.emitted('update:modelValue')[0][0]).toEqual(['baz', 'bar'])
  })

  it('emits array with item removed on remove button click', async () => {
    const wrapper = mountWithStubs(FieldRenderer, {
      props: {
        schema: arrayItemSchema,
        modelValue: ['foo', 'bar'],
        path: 'tags',
        fullPath: 'tags',
        required: false,
        errors: {},
      },
    })
    const btns = wrapper.findAll('q-btn-stub')
    await btns[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')[0][0]).toEqual(['bar'])
  })

  it('emits array with new item appended on add button click', async () => {
    const wrapper = mountWithStubs(FieldRenderer, {
      props: {
        schema: arrayItemSchema,
        modelValue: ['foo'],
        path: 'tags',
        fullPath: 'tags',
        required: false,
        errors: {},
      },
    })
    const btns = wrapper.findAll('q-btn-stub')
    await btns[btns.length - 1].trigger('click')
    expect(wrapper.emitted('update:modelValue')[0][0]).toEqual(['foo', null])
  })
})

// ── SchemaView ─────────────────────────────────────────────────────────────
describe('SchemaView', () => {
  it('renders at least one SchemaViewField per top-level property', () => {
    const wrapper = mountWithStubs(SchemaView, {
      props: { schema: nestedSchema, data: { name: 'Alice', address: { city: 'Austin' } } },
    })
    expect(wrapper.findAllComponents({ name: 'SchemaViewField' }).length).toBeGreaterThanOrEqual(2)
  })
})

// ── SchemaViewField — primitive ────────────────────────────────────────────
describe('SchemaViewField — primitive', () => {
  it('renders string data as text', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: { schema: { type: 'string', title: 'Name' }, data: 'Alice', path: 'name' },
    })
    expect(wrapper.text()).toContain('Alice')
    expect(wrapper.text()).toContain('Name')
  })

  it('renders null as em dash', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: { schema: { type: 'string', title: 'Name' }, data: null, path: 'name' },
    })
    expect(wrapper.text()).toContain('—')
  })

  it('renders boolean true as Yes', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: { schema: { type: 'boolean', title: 'Active' }, data: true, path: 'active' },
    })
    expect(wrapper.text()).toContain('Yes')
  })

  it('renders boolean false as No', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: { schema: { type: 'boolean', title: 'Active' }, data: false, path: 'active' },
    })
    expect(wrapper.text()).toContain('No')
  })
})

// ── SchemaViewField — nested object ───────────────────────────────────────
describe('SchemaViewField — nested object', () => {
  it('renders each child property label and value', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: {
        schema: nestedSchema.properties.address,
        data: { city: 'Austin', zip: '78701' },
        path: 'address',
      },
    })
    expect(wrapper.text()).toContain('City')
    expect(wrapper.text()).toContain('Austin')
    expect(wrapper.text()).toContain('ZIP')
    expect(wrapper.text()).toContain('78701')
  })
})

// ── SchemaViewField — array ────────────────────────────────────────────────
describe('SchemaViewField — array', () => {
  it('renders each array item as text', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: {
        schema: arraySchema.properties.tags,
        data: ['foo', 'bar'],
        path: 'tags',
      },
    })
    expect(wrapper.text()).toContain('foo')
    expect(wrapper.text()).toContain('bar')
  })

  it('renders em dash when array is empty', () => {
    const wrapper = mountWithStubs(SchemaViewField, {
      props: { schema: arraySchema.properties.tags, data: [], path: 'tags' },
    })
    expect(wrapper.text()).toContain('—')
  })
})
