importScripts('./flow.js', './flow-host.js')

let vm
let instructions
let size = 0

self.onmessage = async ({data}) => {
  try {
    let output

    if (data.type === 'start') {
      vm = FlowHost(await Flow())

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
    }
  } catch (error) {
    self.postMessage({
      error: String(error.message || error)
    })

    vm?.close()
  }
}
