importScripts('./flow.js', './flow-host.js')

self.onmessage = async ({ data }) => {
    let vm

    try {
        const runtime = await Flow()

        vm = FlowHost(runtime)

        const instructions = vm.build(data)

        const chunks = []

        let size = 0
        let turns = 0

        function append(text) {
            size += text.length

            if (size > 65536) {
                throw new Error('Console limit exceeded')
            }

            chunks.push(text)
        }

        append(vm.start())

        while (vm.pending() > 0) {
            if (turns >= 256) {
                append('[Simulation stopped after 256 turns]\n')
                break
            }

            turns++

            append(vm.pump(vm.next()))
        }

        self.postMessage({
            success: true,
            instructions,
            output: chunks.join('')
        })
    } catch (error) {
        self.postMessage({
            success: false,
            error: String(error.message || error)
        })
    } finally {
        vm?.close()
    }
}