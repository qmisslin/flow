globalThis.FlowHost = function FlowHost(module, options = {}) {
  const {maxPending, ...rest} = options

  options = rest

  if (maxPending !== undefined) {
    uint(maxPending)
  }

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

  const policy = {
    buildMs: 1000,
    runMs: 250,
    gcWork: 1000000,
    scratch: 8192
  }

  function uint(value) {
    if (
      !Number.isInteger(value) ||
      value < 0 ||
      value > 4294967295
    ) {
      throw new Error('Invalid unsigned integer')
    }

    return value
  }

  for (const [key, value] of Object.entries(options)) {
    if (Object.hasOwn(limits, key)) {
      limits[key] = uint(value)
    } else if (Object.hasOwn(policy, key)) {
      policy[key] = uint(value)
    } else {
      throw new Error('Unknown option: ' + key)
    }
  }

  const vm = module._flow_js_open(
    ...Object.values(limits)
  )

  if (!vm) {
    throw new Error('Invalid VM configuration')
  }

  if (!module._flow_policy(vm, ...Object.values(policy))) {
    module._flow_destroy(vm)

    throw new Error('Resource policy rejected')
  }

  if (
    !module._flow_js_limit(
      vm,
      maxPending ?? limits.objects
    )
  ) {
    module._flow_destroy(vm)

    throw new Error('Invalid event queue limit')
  }

  const stride = module._flow_js_stride()

  const handles = []

  let busy = false
  let closed = false

  function run(callback) {
    if (busy || closed) {
      throw new Error('Busy or closed VM')
    }

    busy = true

    try {
      return callback()
    } finally {
      busy = false
    }
  }

  function error() {
    throw new Error(
      module.UTF8ToString(
        module._flow_message(vm)
      )
    )
  }

  function output(pointer) {
    if (!pointer) return error()

    return module.UTF8ToString(pointer)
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

    const pointer = module._malloc(data.length || 1)

    if (!pointer) {
      throw new Error('Allocation failed')
    }

    try {
      module.HEAPU8.set(data, pointer)

      const count = binary
        ? module._flow_load(vm, pointer, data.length)
        : module._flow_build(vm, pointer, data.length)

      return count < 0 ? error() : count
    } finally {
      module._free(pointer)
    }
  }

  function readValue(pointer, index) {
    const type = module._flow_js_type(pointer, index)

    if (type === 0) return null

    if (type === 1) {
      return module._flow_js_number(pointer, index)
    }

    if (type === 2) {
      return !!module._flow_js_number(pointer, index)
    }

    if (type === 3) {
      return module.UTF8ToString(
        module._flow_js_text(pointer, index)
      )
    }

    if (type >= 5 && type <= 7) {
      const length = type === 5
        ? 3
        : type === 6
        ? 4
        : 16

      const result = new Float32Array(length)

      for (let i = 0; i < length; i++) {
        result[i] = module._flow_js_component(
          pointer,
          index,
          i
        )
      }

      return result
    }

    throw new Error('Unsupported value type')
  }

  function writeValue(pointer, value, strings = null) {
    if (value === null || value === undefined) {
      module._flow_js_set(pointer, 0, 0, 0)

      return
    }

    if (typeof value === 'boolean') {
      module._flow_js_set(pointer, 2, +value, 0)

      return
    }

    if (Number.isFinite(value)) {
      module._flow_js_set(pointer, 1, value, 0)

      return
    }

    if (typeof value === 'string') {
      if (
        value.includes('\0') ||
        value.length > limits.strings
      ) {
        throw new Error('Invalid string')
      }

      const size = module.lengthBytesUTF8(value) + 1

      if (size + 4 > limits.strings) {
        throw new Error('String limit')
      }

      let address

      if (strings) {
        strings.bytes += size + 4

        if (strings.bytes > limits.strings) {
          throw new Error('String limit')
        }

        address = module._malloc(size)

        if (address) strings.pointers.push(address)
      } else {
        address = module._flow_scratch(vm, size)
      }

      if (!address) {
        throw new Error('String allocation failed')
      }

      module.stringToUTF8(value, address, size)

      module._flow_js_set(pointer, 3, 0, address)

      return
    }

    if (
      value instanceof Float32Array ||
      Array.isArray(value)
    ) {
      const type = value.length === 3
        ? 5
        : value.length === 4
        ? 6
        : value.length === 16
        ? 7
        : 0

      if (!type) {
        throw new Error('Invalid vector or matrix size')
      }

      module._flow_js_set(pointer, type, 0, 0)

      for (let i = 0; i < value.length; i++) {
        if (
          !Number.isFinite(value[i]) ||
          !Number.isFinite(Math.fround(value[i]))
        ) {
          throw new Error('Invalid numeric component')
        }

        module._flow_js_set_component(
          pointer,
          i,
          value[i]
        )
      }

      return
    }

    throw new Error('Unsupported argument')
  }

  return {
    bind(name, signature, result, cost, callback) {
      return run(() => {
        if (
          typeof name !== 'string' ||
          typeof signature !== 'string' ||
          typeof result !== 'string' ||
          !/^engine\.[A-Za-z][A-Za-z0-9]{0,55}$/.test(name) ||
          !/^[nsbvpqm]{0,16}$/.test(signature) ||
          !/^[nsbvpqm]$/.test(result) ||
          typeof callback !== 'function'
        ) {
          throw new Error('Invalid API signature')
        }

        uint(cost)

        const pointer = module.addFunction(
          (_, args, count, destination) => {
            try {
              const values = []

              for (let i = 0; i < count; i++) {
                values.push(readValue(args, i))
              }

              const value = callback(...values)

              if (
                value &&
                typeof value.then === 'function'
              ) {
                return 0
              }

              writeValue(destination, value)

              return 1
            } catch {
              return 0
            }
          },
          'iiiii'
        )

        let registered = false

        try {
          registered = module.ccall(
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
              vm,
              name,
              signature,
              result.charCodeAt(0),
              cost,
              pointer,
              0
            ]
          )

          if (!registered) {
            throw new Error('Binding rejected: ' + name)
          }

          handles.push(pointer)
        } finally {
          if (!registered) {
            module.removeFunction(pointer)
          }
        }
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
        const pointer = module._flow_bytes(vm, 0)

        if (!pointer) {
          throw new Error('No bytecode')
        }

        const size = module._flow_js_size(vm)

        return module.HEAPU8.slice(
          pointer,
          pointer + size
        )
      })
    },

    start(fuel = limits.fuel) {
      return run(() => {
        return output(
          module._flow_execute(vm, uint(fuel))
        )
      })
    },

    call(name, values, fuel = limits.fuel) {
      return run(() => {
        if (
          typeof name !== 'string' ||
          !/^[A-Za-z][A-Za-z0-9]{0,1022}$/.test(name)
        ) {
          throw new Error('Invalid event name')
        }

        const args = values === undefined
          ? []
          : Array.isArray(values)
          ? values
          : [values]

        if (args.length > 16) {
          throw new Error('Argument limit')
        }

        const pointer = module._malloc(
          Math.max(1, args.length) * stride
        )

        if (!pointer) {
          throw new Error('Argument allocation failed')
        }

        const strings = {
          bytes: 0,
          pointers: []
        }

        try {
          for (let i = 0; i < args.length; i++) {
            if (args[i] === undefined) {
              throw new Error('Undefined argument')
            }

            writeValue(
              pointer + i * stride,
              args[i],
              strings
            )
          }

          return output(
            module.ccall(
              'flow_vector',
              'number',
              [
                'number',
                'string',
                'number',
                'number',
                'number'
              ],
              [
                vm,
                name,
                pointer,
                args.length,
                uint(fuel)
              ]
            )
          )
        } finally {
          for (const address of strings.pointers) {
            module._free(address)
          }

          module._free(pointer)
        }
      })
    },

    pump(delta = 0, fuel = limits.fuel) {
      return run(() => {
        if (
          !Number.isFinite(delta) ||
          delta < 0 ||
          delta > 9000000000
        ) {
          throw new Error('Invalid delta')
        }

        return output(
          module._flow_js_advance(
            vm,
            delta,
            uint(fuel)
          )
        )
      })
    },

    next() {
      return run(() => {
        return module._flow_js_next(vm)
      })
    },

    pending() {
      return run(() => module._flow_pending(vm))
    },

    close() {
      if (closed) return

      run(() => {
        module._flow_destroy(vm)

        closed = true

        for (const handle of handles) {
          module.removeFunction(handle)
        }

        handles.length = 0
      })
    }
  }
}
