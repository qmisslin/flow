importScripts('./flow.js')

self.onmessage = async ({ data }) => {
    try {
        const bytes = new TextEncoder().encode(data)

        if (!bytes.length || bytes.length > 65536) {
            throw new Error('Invalid source size')
        }

        const vm = await Flow()

        const count = vm.ccall(
            'flow_compile',
            'number',
            ['array', 'number'],
            [bytes, bytes.length]
        )

        if (count < 0) {
            throw new Error(vm.UTF8ToString(vm._flow_error()))
        }

        const pointer = vm._flow_run()

        if (!pointer) {
            throw new Error(vm.UTF8ToString(vm._flow_error()))
        }

        self.postMessage({
            success: true,
            instructions: count,
            output: vm.UTF8ToString(pointer)
        })
    } catch (error) {
        self.postMessage({
            success: false,
            error: error.message
        })
    }
}