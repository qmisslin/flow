const source = document.getElementById('source')
const highlight = document.getElementById('highlight')
const output = document.getElementById('output')
const status = document.getElementById('status')
const run = document.getElementById('run')

const example = `# main

(Create a character)

new player Character

print player.name
print player.health

player.damage 20

print player.health

player.heal 10

print player.health

# Character

set name ''John''
set health 100
set maxHealth 100
set alive true

function damage amount
sub self.health self.health amount
le dead self.health 0

if dead
self.die
end

end

function heal amount
add self.health self.health amount
gt overflow self.health self.maxHealth

if overflow
set self.health self.maxHealth
end

end

function die
set self.health 0
set self.alive false
print ''Character died''
end`

const keywords = new Set([
      'event',
      'emit',
      'yield',
      'after',
      'every',
      'wait',
      'cancel',
    'set',
    'add',
    'sub',
    'subtract',
    'mul',
    'multiply',
    'div',
    'divide',
    'gt',
    'greaterThan',
    'ge',
    'greaterOrEqual',
    'lt',
    'lessThan',
    'le',
    'lessOrEqual',
    'eq',
    'equal',
    'if',
    'else',
    'while',
    'end',
    'function',
    'return',
    'new',
    'call',
    'get',
    'print'
])

const literals = new Set([
    'true',
    'false',
    'null',
    'self'
])

let worker = null
let timeout = null

function synchronize() {
    highlight.scrollTop = source.scrollTop
    highlight.scrollLeft = source.scrollLeft
}

function colorize() {
    const code = source.value
    const fragment = document.createDocumentFragment()

    function append(text, type) {
        if (!type) {
            fragment.append(document.createTextNode(text))
            return
        }

        const span = document.createElement('span')

        span.className = type
        span.textContent = text

        fragment.append(span)
    }

    let i = 0
    let moduleName = false

    while (i < code.length) {
        const start = i
        const c = code[i]

        if (c === '(') {
            const end = code.indexOf(')', i + 1)

            i = end === -1 ? code.length : end + 1

            append(code.slice(start, i), 'comment')

            continue
        }

        if (code.startsWith("''", i)) {
            i += 2

            while (
                i < code.length &&
                code[i] !== '\n' &&
                !code.startsWith("''", i)
            ) {
                i++
            }

            if (code.startsWith("''", i)) i += 2

            append(code.slice(start, i), 'string')

            continue
        }

        if (c === '#') {
            append(c, 'module')

            moduleName = true
            i++

            continue
        }

        if (/\s/.test(c)) {
            while (i < code.length && /\s/.test(code[i])) {
                if (code[i] === '\n') moduleName = false

                i++
            }

            append(code.slice(start, i))

            continue
        }

        while (
            i < code.length &&
            !/[\s(]/.test(code[i])
        ) {
            i++
        }

        const word = code.slice(start, i)

        let type = ''

        if (moduleName) {
            type = 'module'
            moduleName = false
        } else if (keywords.has(word)) {
            type = 'keyword'
        } else if (literals.has(word)) {
            type = 'literal'
        } else if (/^-?\d+(\.\d+)?$/.test(word)) {
            type = 'number'
        } else if ((word.startsWith('engine.') || word.startsWith('math.'))) {
            type = 'api'
        } else if (word.includes('.')) {
            type = 'property'
        }

        append(word, type)
    }

    append('\n')

    highlight.replaceChildren(fragment)

    synchronize()
}

const mode = document.getElementById('mode')

let wake

function finish() {
    clearTimeout(timeout)
    clearTimeout(wake)

    worker?.terminate()

    worker = null

    mode.disabled = false

    run.textContent = flowText('Exécuter')
    run.classList.remove('running')
}

function fail(message) {
    finish()

    status.textContent = flowText('Erreur')
    output.className = 'error'

    output.append(
        (output.textContent ? '\n' : '') + message
    )

    output.scrollTop = output.scrollHeight
}

function execute() {
    if (worker) {
        finish()

        status.textContent = flowText('Arrêté')

        return
    }

    output.textContent = ''
    output.className = ''

    const code = source.value

    if (new TextEncoder().encode(code).length > 65536) {
        fail('Source limit exceeded')

        return
    }

    const fast = mode.value === 'fast'

    mode.disabled = true

    run.textContent = flowText('Arrêter')
    run.classList.add('running')

    let turns = 0
    let last

    try {
        const current = new Worker('./worker.js?events=2')

        worker = current

        function send(message) {
            if (worker !== current) return

            status.textContent = flowText('En cours')

            timeout = setTimeout(() => {
                if (worker === current) {
                    fail('Execution timeout')
                }
            }, 3000)

            current.postMessage(message)
        }

        current.onerror = event => {
            if (worker === current) {
                fail(event.message || 'Worker error')
            }
        }

        current.onmessageerror = () => {
            if (worker === current) {
                fail('Worker message error')
            }
        }

        current.onmessage = ({data}) => {
            if (worker !== current) return

            clearTimeout(timeout)

            if (data.error) {
                fail(data.error)

                return
            }

            if (!Number.isFinite(data.next)) {
                fail('Invalid worker response')

                return
            }

            if (data.output) {
                output.append(data.output)

                output.scrollTop = output.scrollHeight
            }

            if (data.next < 0) {
                finish()

                status.textContent =
                    data.instructions + ' instructions'

                if (!output.textContent) {
                    output.textContent = flowText('Terminé')
                }

                return
            }

            // Accelerated simulation

            if (fast) {
                if (turns++ >= 256) {
                    finish()

                    status.textContent =
                        flowText('Limite de simulation (256 tours)')

                    return
                }

                send({
                    type: 'pump',
                    delta: data.next
                })

                return
            }

            // Real-time execution

            const now = performance.now()

            if (last === undefined) {
                last = now
            }

            const delay = Math.min(
                60000,
                Math.max(
                    16,
                    last + data.next * 1000 - now
                )
            )

            status.textContent = data.next > 0
                ? flowText('En attente')
                : flowText('En cours')

            wake = setTimeout(() => {
                if (worker !== current) return

                const time = performance.now()

                const delta = (time - last) / 1000

                last = time

                send({
                    type: 'pump',
                    delta
                })
            }, delay)
        }

        send({
            type: 'start',
            source: code
        })
    } catch (error) {
        fail(error.message)
    }
}

source.addEventListener('input', colorize)
source.addEventListener('scroll', synchronize)

source.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()

        execute()
    }
})

run.addEventListener('click', execute)

source.value = example

colorize()
