const version = new URL(
  self.location.href
).searchParams.get('v')

const suffix = version
  ? '?v=' + encodeURIComponent(version)
  : ''

importScripts(
  './flow.js' + suffix,
  './flow-host.js' + suffix
)

let vm
let instructions
let size = 0

self.onmessage = async ({data}) => {
  try {
    let output

    if (data.type === 'start') {
      const module = await Flow({
        locateFile(filename, directory) {
          if (filename.endsWith('.wasm')) {
            return directory + filename + suffix
          }

          return directory + filename
        }
      })

      vm = FlowHost(module)

      instructions = vm.build(data.source)

      output = vm.start()
    } else {
      output = vm.pump(data.delta)
    }

    size += output.length

    if (size > 65536) {
      throw new Error('Console limit exceeded')
    }

    const next = vm.next()

    self.postMessage({
      instructions,
      output,
      next
    })

    if (next < 0) {
      vm.close()
      vm = null
    }
  } catch (error) {
    self.postMessage({
      error: String(error.message || error)
    })

    vm?.close()
    vm = null
  }
}
