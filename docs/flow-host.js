globalThis.FlowHost = function FlowHost(m, options = {}) {
  const limits = {
    memory: 2097152,
    source: 65536,
    binary: 131072,
    code: 2048,
    classes: 64,
    bindings: 64,
    objects: 128,
    slots: 64,
    calls: 32,
    blocks: 32,
    output: 8192,
    strings: 8192,
    fuel: 100000,
    hosts: 4096
  }

  function uint(x) {
    if (
      !Number.isInteger(x) ||
      x < 0 ||
      x > 4294967295
    ) {
      throw new Error('Invalid quota')
    }

    return x
  }

  for (const [key, value] of Object.entries(options)) {
    if (!Object.hasOwn(limits, key)) {
      throw new Error('Unknown limit ' + key)
    }

    limits[key] = uint(value)
  }

  const v = m._flow_js_open(...Object.values(limits))

  if (!v) {
    throw new Error('Invalid limits or insufficient memory')
  }

  let busy = false
  let closed = false
  let text = 0

  const handles = []

  function run(fn) {
    if (busy || closed) {
      throw new Error('Busy or closed VM')
    }

    busy = true

    try {
      return fn()
    } finally {
      if (text) m._free(text)

      text = 0
      busy = false
    }
  }

  function error() {
    throw new Error(
      m.UTF8ToString(m._flow_message(v))
    )
  }

  function output(pointer) {
    return pointer
      ? m.UTF8ToString(pointer)
      : error()
  }

  function input(data, binary) {
    if (
      !(data instanceof Uint8Array) ||
      data.length > (
        binary ? limits.binary : limits.source
      )
    ) {
      throw new Error('Input limit')
    }

    const pointer = m._malloc(data.length || 1)

    if (!pointer) {
      throw new Error('Allocation failed')
    }

    try {
      m.HEAPU8.set(data, pointer)

      const count = binary
        ? m._flow_load(v, pointer, data.length)
        : m._flow_build(v, pointer, data.length)

      return count < 0 ? error() : count
    } finally {
      m._free(pointer)
    }
  }

  return {
    bind(name, signature, result, cost, fn) {
      return run(() => {
        if (
          typeof name !== 'string' ||
          typeof signature !== 'string' ||
          typeof result !== 'string' ||
          !/^engine\.[A-Za-z][A-Za-z0-9]{0,55}$/.test(name) ||
          !/^[nsbv]{0,9}$/.test(signature) ||
          !/^[nsbv]$/.test(result) ||
          typeof fn !== 'function'
        ) {
          throw new Error('Invalid signature')
        }

        uint(cost)

        const pointer = m.addFunction((_, a, n, r) => {
          try {
            if (text) {
              m._free(text)
              text = 0
            }

            const args = Array.from({length: n}, (_, i) => {
              const type = m._flow_js_type(a, i)

              if (type === 3) {
                return m.UTF8ToString(
                  m._flow_js_text(a, i)
                )
              }

              if (type === 2) {
                return !!m._flow_js_number(a, i)
              }

              if (type === 1) {
                return m._flow_js_number(a, i)
              }

              return null
            })

            const value = fn(...args)

            if (value == null) {
              return result === 'v' ? 1 : 0
            }

            if (typeof value === 'string') {
              if (
                value.includes('\0') ||
                m.lengthBytesUTF8(value) + 5 > limits.strings
              ) {
                return 0
              }

              text = m.stringToNewUTF8(value)

              if (!text) return 0

              m._flow_js_set(r, 3, 0, text)
            } else if (typeof value === 'boolean') {
              m._flow_js_set(r, 2, +value, 0)
            } else if (Number.isFinite(value)) {
              m._flow_js_set(r, 1, value, 0)
            } else {
              return 0
            }

            return 1
          } catch {
            return 0
          }
        }, 'iiiii')

        const ok = m.ccall(
          'flow_register',
          'number',
          [
            'number',
            'string',
            'string',
            'number',
            'number',
            'number',
            'number'
          ],
          [
            v,
            name,
            signature,
            result.charCodeAt(0),
            cost,
            pointer,
            0
          ]
        )

        if (!ok) {
          m.removeFunction(pointer)

          throw new Error('Binding rejected')
        }

        handles.push(pointer)
      })
    },

    build(source) {
      return run(() => {
        if (
          typeof source !== 'string' ||
          source.length > limits.source
        ) {
          throw new Error('Source limit')
        }

        return input(
          new TextEncoder().encode(source),
          false
        )
      })
    },

    load(bytes) {
      return run(() => input(bytes, true))
    },

    bytes() {
      return run(() => {
        const pointer = m._flow_bytes(v, 0)

        if (!pointer) {
          throw new Error('No bytecode')
        }

        return m.HEAPU8.slice(
          pointer,
          pointer + m._flow_js_size(v)
        )
      })
    },

    start(fuel = limits.fuel) {
      return run(() => {
        return output(
          m._flow_execute(v, uint(fuel))
        )
      })
    },

    call(name, x, fuel = limits.fuel) {
      return run(() => {
        if (
          typeof name !== 'string' ||
          !/^[A-Za-z][A-Za-z0-9]{0,254}$/.test(name) ||
          (x !== undefined && !Number.isFinite(x))
        ) {
          throw new Error('Invalid event')
        }

        return output(
          m.ccall(
            'flow_js_call',
            'number',
            [
              'number',
              'string',
              'number',
              'number',
              'number'
            ],
            [
              v,
              name,
              Number(x !== undefined),
              x ?? 0,
              uint(fuel)
            ]
          )
        )
      })
    },

    close() {
      if (closed) return

      run(() => {
        m._flow_destroy(v)

        closed = true

        for (const handle of handles) {
          m.removeFunction(handle)
        }
      })
    }
  }
}
