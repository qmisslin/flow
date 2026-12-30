if (typeof document === 'undefined') {
  importScripts('./flow.js', './flow-host.js')

  const machines = new Map()

  let runtime

  self.onmessage = async ({data}) => {
    const [id, operation, args] = data

    try {
      let result

      if (operation === 'init') {
        runtime = await Flow()

        if (!runtime._flow_pool(...args)) {
          throw new Error('Pool configuration rejected')
        }
      } else if (operation === 'open') {
        if (machines.has(id)) {
          throw new Error('Duplicate VM')
        }

        const vm = FlowHost(runtime, args[0])

        try {
          self.flowInstall?.(vm, id)
        } catch (error) {
          vm.close()

          throw error
        }

        machines.set(id, vm)
      } else {
        const vm = machines.get(id)

        const allowed = [
          'build',
          'load',
          'start',
          'bytes',
          'call',
          'pump',
          'pending',
          'close'
        ]

        if (!vm || !allowed.includes(operation)) {
          throw new Error('Unknown VM or operation')
        }

        result = vm[operation](...args)

        if (operation === 'close') {
          machines.delete(id)
        }
      }

      self.postMessage({result})
    } catch (error) {
      self.postMessage({
        error: String(error)
      })
    }
  }
} else {
  globalThis.FlowGroup = async function FlowGroup({
    url = './flow-group.js',
    memory = 67108864,
    machines = 16,
    work = 50000000,
    hosts = 100000,
    timeout = 500,
    startup = 5000
  } = {}) {
    for (const value of [
      memory,
      machines,
      work,
      hosts,
      timeout,
      startup
    ]) {
      if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > 2147483647
      ) {
        throw new Error('Invalid pool policy')
      }
    }

    const worker = new Worker(url)

    let pending = null
    let closed = false

    function close(message = 'Group closed') {
      if (closed) return

      closed = true

      worker.terminate()

      if (pending) {
        clearTimeout(pending.timer)

        pending.reject(new Error(message))

        pending = null
      }
    }

    worker.onerror = () => close('Worker failure')

    worker.onmessageerror = () => {
      close('Worker communication failure')
    }

    worker.onmessage = ({data}) => {
      if (!pending) return

      if (performance.now() >= pending.until) {
        close('Worker timeout')

        return
      }

      const {resolve, reject, timer} = pending

      pending = null

      clearTimeout(timer)

      if (data.error) {
        reject(new Error(data.error))
      } else {
        resolve(data.result)
      }
    }

    function send(id, operation, args, duration) {
      return new Promise((resolve, reject) => {
        if (closed || pending) {
          reject(new Error('Closed or busy group'))

          return
        }

        const timer = setTimeout(() => {
          close('Worker timeout')
        }, duration)

        pending = {
          resolve,
          reject,
          timer,
          until: performance.now() + duration
        }

        try {
          worker.postMessage([
            id,
            operation,
            args
          ])
        } catch (error) {
          close(String(error))
        }
      })
    }

    try {
      await send(
        0,
        'init',
        [memory, machines, work, hosts],
        startup
      )
    } catch (error) {
      close()

      throw error
    }

    return {
      close,

      request(id, operation, ...args) {
        if (
          !Number.isSafeInteger(id) ||
          id < 1 ||
          operation === 'init'
        ) {
          throw new Error('Invalid request')
        }

        return send(
          id,
          operation,
          args,
          timeout
        )
      }
    }
  }
}
