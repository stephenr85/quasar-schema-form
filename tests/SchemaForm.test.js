import { describe, it, expect } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SchemaForm from '../src/SchemaForm.vue'
import FieldRenderer from '../src/components/FieldRenderer.vue'

const primitiveSchema = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', title: 'Full Name', description: 'Your full name' },
    age: { type: 'integer', title: 'Age' },
    active: { type: 'boolean', title: 'Active' },
  },
}

describe('SchemaForm', () => {
  it('renders a FieldRenderer for each schema property', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: {} },
    })
    expect(wrapper.findAllComponents(FieldRenderer)).toHaveLength(3)
  })

  it('passes schema, path, and required to each FieldRenderer', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: {} },
    })
    const renderers = wrapper.findAllComponents(FieldRenderer)
    const nameRenderer = renderers.find((r) => r.props('path') === 'name')
    expect(nameRenderer).toBeTruthy()
    expect(nameRenderer.props('schema').title).toBe('Full Name')
    expect(nameRenderer.props('required')).toBe(true)
  })

  it('marks non-required fields with required:false', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: {} },
    })
    const ageRenderer = wrapper.findAllComponents(FieldRenderer).find((r) => r.props('path') === 'age')
    expect(ageRenderer.props('required')).toBe(false)
  })

  it('passes current modelValue slice to each FieldRenderer', () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: { name: 'Alice', age: 30 } },
    })
    const nameRenderer = wrapper.findAllComponents(FieldRenderer).find((r) => r.props('path') === 'name')
    const ageRenderer = wrapper.findAllComponents(FieldRenderer).find((r) => r.props('path') === 'age')
    expect(nameRenderer.props('modelValue')).toBe('Alice')
    expect(ageRenderer.props('modelValue')).toBe(30)
  })

  it('emits update:modelValue with merged value when a FieldRenderer updates', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: { name: '', age: 25 } },
    })
    const nameRenderer = wrapper.findAllComponents(FieldRenderer).find((r) => r.props('path') === 'name')
    await nameRenderer.vm.$emit('update:modelValue', 'Bob')
    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0]).toMatchObject({ name: 'Bob', age: 25 })
  })

  it('emits valid:false immediately when required field is missing', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: {} },
    })
    await nextTick()
    const validEmits = wrapper.emitted('valid')
    expect(validEmits).toBeTruthy()
    expect(validEmits[0][0]).toBe(false)
  })

  it('emits valid:true when all required fields are provided', async () => {
    const wrapper = shallowMount(SchemaForm, {
      props: { schema: primitiveSchema, modelValue: { name: 'Alice' } },
    })
    await nextTick()
    const validEmits = wrapper.emitted('valid')
    expect(validEmits).toBeTruthy()
    expect(validEmits[0][0]).toBe(true)
  })

  it('passes a non-empty errors object to FieldRenderer when data is invalid', async () => {
    const schema = {
      type: 'object',
      properties: { age: { type: 'integer', title: 'Age' } },
    }
    const wrapper = shallowMount(SchemaForm, {
      props: { schema, modelValue: { age: 'not-a-number' } },
    })
    await nextTick()
    const renderer = wrapper.findComponent(FieldRenderer)
    expect(Object.keys(renderer.props('errors')).length).toBeGreaterThan(0)
  })

  it('renders without errors for a schema with no x-* keywords', () => {
    const bareSchema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        count: { type: 'number' },
        enabled: { type: 'boolean' },
      },
    }
    expect(() =>
      shallowMount(SchemaForm, { props: { schema: bareSchema, modelValue: {} } })
    ).not.toThrow()
  })
})
