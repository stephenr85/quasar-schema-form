import { describe, it, expect } from 'vitest'
import { createWidgetRegistry } from '../src/registry.js'
import StringWidget from '../src/widgets/StringWidget.vue'
import NumberWidget from '../src/widgets/NumberWidget.vue'
import BooleanWidget from '../src/widgets/BooleanWidget.vue'
import SelectWidget from '../src/widgets/SelectWidget.vue'
import RadioWidget from '../src/widgets/RadioWidget.vue'
import TextareaWidget from '../src/widgets/TextareaWidget.vue'
import FileWidget from '../src/widgets/FileWidget.vue'
import FormatStringWidget from '../src/widgets/FormatStringWidget.vue'

// Each test uses a fresh isolated registry to avoid state leakage
function makeRegistry() {
  return createWidgetRegistry()
}

describe('resolveWidget — default resolution', () => {
  it('resolves string type to StringWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string' })).toBe(StringWidget)
  })

  it('resolves number type to NumberWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'number' })).toBe(NumberWidget)
  })

  it('resolves integer type to NumberWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'integer' })).toBe(NumberWidget)
  })

  it('resolves boolean type to BooleanWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'boolean' })).toBe(BooleanWidget)
  })

  it('resolves enum with >4 options to SelectWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', enum: ['a', 'b', 'c', 'd', 'e'] })).toBe(SelectWidget)
  })

  it('resolves enum with ≤4 options to RadioWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', enum: ['yes', 'no', 'maybe'] })).toBe(RadioWidget)
  })

  it('resolves enum with exactly 4 options to RadioWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', enum: ['a', 'b', 'c', 'd'] })).toBe(RadioWidget)
  })

  it('resolves format:date to FormatStringWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', format: 'date' })).toBe(FormatStringWidget)
  })

  it('resolves format:email to FormatStringWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', format: 'email' })).toBe(FormatStringWidget)
  })

  it('resolves format:uri to FormatStringWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', format: 'uri' })).toBe(FormatStringWidget)
  })

  it('resolves format:file to FileWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', format: 'file' })).toBe(FileWidget)
  })

  it('resolves x-widget:textarea to TextareaWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', 'x-widget': 'textarea' })).toBe(TextareaWidget)
  })

  it('resolves x-widget:radio to RadioWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', 'x-widget': 'radio' })).toBe(RadioWidget)
  })

  it('resolves x-widget:file to FileWidget', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({ type: 'string', 'x-widget': 'file' })).toBe(FileWidget)
  })

  it('x-widget overrides enum (textarea on enum field)', () => {
    const { resolveWidget } = makeRegistry()
    // x-widget takes priority over enum resolution
    expect(resolveWidget({ type: 'string', enum: ['a', 'b'], 'x-widget': 'textarea' })).toBe(TextareaWidget)
  })

  it('falls back to StringWidget for unknown schema', () => {
    const { resolveWidget } = makeRegistry()
    expect(resolveWidget({})).toBe(StringWidget)
  })
})

describe('registerWidget — custom overrides', () => {
  it('overrides resolution with a predicate function', () => {
    const { resolveWidget, registerWidget } = makeRegistry()

    const CustomWidget = { name: 'CustomWidget' }
    registerWidget((s) => s.type === 'string', CustomWidget)

    expect(resolveWidget({ type: 'string' })).toBe(CustomWidget)
  })

  it('overrides resolution with a type key string', () => {
    const { resolveWidget, registerWidget } = makeRegistry()

    const MyNumber = { name: 'MyNumber' }
    registerWidget('number', MyNumber)

    expect(resolveWidget({ type: 'number' })).toBe(MyNumber)
    // other types still resolve to defaults
    expect(resolveWidget({ type: 'string' })).toBe(StringWidget)
  })

  it('overrides resolution with an x-widget key string', () => {
    const { resolveWidget, registerWidget } = makeRegistry()

    const CitationChip = { name: 'CitationChip' }
    registerWidget('citation', CitationChip)

    expect(resolveWidget({ type: 'string', 'x-widget': 'citation' })).toBe(CitationChip)
  })

  it('later-registered overrides take priority over earlier ones', () => {
    const { resolveWidget, registerWidget } = makeRegistry()

    const Widget1 = { name: 'Widget1' }
    const Widget2 = { name: 'Widget2' }
    registerWidget((s) => s.type === 'string', Widget1)
    registerWidget((s) => s.type === 'string', Widget2)

    expect(resolveWidget({ type: 'string' })).toBe(Widget2)
  })

  it('does not affect other isolated registries', () => {
    const r1 = createWidgetRegistry()
    const r2 = createWidgetRegistry()

    const CustomWidget = { name: 'CustomWidget' }
    r1.registerWidget('string', CustomWidget)

    expect(r1.resolveWidget({ type: 'string' })).toBe(CustomWidget)
    expect(r2.resolveWidget({ type: 'string' })).toBe(StringWidget)
  })
})
