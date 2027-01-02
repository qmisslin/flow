const flowRuntimeVersion = new URL(
    document.currentScript.src
).searchParams.get('v')

const flowWorkerURL = flowRuntimeVersion
    ? './worker.js?v=' + encodeURIComponent(flowRuntimeVersion)
    : './worker.js'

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
    'format',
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

function flowTokens(code) {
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

    return fragment
}

function colorize() {
    highlight.replaceChildren(
        flowTokens(source.value + '\n')
    )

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
        const current = new Worker(flowWorkerURL)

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


function describe(node, text) {
    node.replaceChildren()

    const paragraphs = text.trim().split(/\n\s*\n/)

    for (const paragraph of paragraphs) {
        const line = paragraph.trim()

        const first = line.split(/\s+/)[0]

        const isCode =
            !line.includes('\n') &&
            (
                keywords.has(first) ||
                /^(engine|math)\./.test(first) ||
                first === '#'
            ) &&
            !/[.!?]$/.test(line)

        const element = document.createElement(
            isCode ? 'pre' : 'p'
        )

        if (isCode) {
            element.className = 'snippet'

            element.append(
                flowTokens(line)
            )

            element.tabIndex = 0
        } else {
            element.textContent = line
        }

        node.append(element)
    }
}

function flowPairs(mask) {
    const stack = []
    const pairs = []

    let offset = 0

    const lines = mask.split('\n')

    for (const [index, line] of lines.entries()) {
        const first = line
            .trimStart()
            .split(/\s+/, 1)[0]

        if (first.startsWith('#')) {
            stack.length = 0
        }

        if (/^(function|event|while|if)$/.test(first)) {
            stack.push({
                start: offset,
                from: index,
                depth: stack.length
            })
        } else if (
            first === 'end' &&
            stack.length
        ) {
            const pair = stack.pop()

            pairs.push({
                ...pair,
                to: index,
                end: offset + line.length
            })
        }

        offset += line.length + 1
    }

    return pairs
}

function installGuides() {
    const canvas = document.createElement('canvas')

    canvas.className = 'block-guides'

    canvas.setAttribute(
        'aria-hidden',
        'true'
    )

    source.before(canvas)

    const context = canvas.getContext('2d')

    if (!context) return

    let pairs = []
    let dirty = true
    let frame = 0
    let left = 0

    // Measure actual rendered characters.

    function measure() {
    const gutter = document.getElementById('lines')

    const nodes = []
    const parts = []

    const walker = document.createTreeWalker(
        highlight,
        NodeFilter.SHOW_TEXT
    )

    // Read syntax-highlighted text nodes.

    for (
        let node = walker.nextNode();
        node;
        node = walker.nextNode()
    ) {
        nodes.push(node)

        const type = node.parentElement.className

        if (type === 'comment') {
            parts.push(
                node.data.replace(/[^\n]/g, ' ')
            )
        } else if (type === 'string') {
            parts.push(
                node.data.replace(/[^\n]/g, 'x')
            )
        } else {
            parts.push(node.data)
        }
    }

    // Remove the extra highlighter newline.

    const mask = parts.join('').slice(0, -1)

    pairs = flowPairs(mask)

    // Reserve space for nested guides.

    const depth = pairs.reduce(
        (maximum, block) => Math.max(
            maximum,
            block.depth + 1
        ),
        0
    )

    const guideSpacing = 6

    const reserve =
        18 + guideSpacing * Math.min(depth, 32)

    for (const element of [source, highlight]) {
        const padding = reserve + 'px'

        if (element.style.paddingRight !== padding) {
            element.style.paddingRight = padding
        }
    }

    // Keep the text overlay aligned with the textarea.

    highlight.style.width = source.clientWidth + 'px'

    highlight.style.height = source.clientHeight + 'px'

    synchronize()

    const style = getComputedStyle(source)

    left = parseFloat(style.paddingLeft)

    const step = parseFloat(style.lineHeight)

    const padding = parseFloat(style.paddingTop)

    const rect = highlight.getBoundingClientRect()

    const dy = highlight.scrollTop - rect.top

    const range = document.createRange()

    const numbers = []
    const points = []

    let last = null
    let row = 0

    // Measure the actual end of each physical source line.

    for (const node of nodes) {
        for (let index = 0; index < node.length; index++) {
            const character = node.data[index]

            if (character !== '\n') {
                if (!/\s/.test(character)) {
                    last = {
                        node,
                        index
                    }
                }

                continue
            }

            // Only physical source lines receive a number.

            numbers[row] = points.length + 1

            let x = left

            if (last) {
                range.setStart(
                    last.node,
                    last.index
                )

                range.setEnd(
                    last.node,
                    last.index + 1
                )

                const box = range.getBoundingClientRect()

                x = box.right - rect.left

                const visualRow = Math.round(
                    (
                        box.top +
                        dy +
                        box.height / 2 -
                        padding
                    ) / step - 0.5
                )

                row = Math.max(row, visualRow)
            }

            points.push({
                x,
                y: padding + (row + 0.5) * step
            })

            last = null

            row++
        }
    }

    // Empty visual continuation rows keep an empty gutter.

    numbers.length = row

    gutter.textContent = numbers.join('\n')

    gutter.scrollTop = source.scrollTop

    // Keep guides inside the reserved right margin.

    pairs = pairs.filter(block =>
        block.depth < 32 &&
        points[block.from] &&
        points[block.to]
    )

    for (const block of pairs) {
        block.top = points[block.from]

        block.bottom = points[block.to]

        block.right =
            source.clientWidth -
            7 -
            block.depth * guideSpacing
    }
}

    function activeBlock() {
        if (document.activeElement !== source) {
            return null
        }

        const position = source.selectionDirection === 'backward'
            ? source.selectionStart
            : source.selectionEnd

        return pairs.find(block =>
            position >= block.start &&
            position <= block.end
        ) || null
    }

    // Draw only the visible viewport.

    function draw() {
        frame = 0

        let width = source.clientWidth
        const height = source.clientHeight

        if (!width || !height) {
            return
        }

        if (dirty) {
            dirty = false
            measure()
            width = source.clientWidth
        }

        const scale = Math.min(
            window.devicePixelRatio || 1,
            3
        )

        const pixelWidth = Math.round(width * scale)

        const pixelHeight = Math.round(height * scale)

        if (
            canvas.width !== pixelWidth ||
            canvas.height !== pixelHeight
        ) {
            canvas.width = pixelWidth
            canvas.height = pixelHeight

            canvas.style.width = width + 'px'
            canvas.style.height = height + 'px'
        }

        context.setTransform(
            scale,
            0,
            0,
            scale,
            0,
            0
        )

        context.clearRect(
            0,
            0,
            width,
            height
        )

        context.save()

        // Prevent guides from entering the line number gutter.

        context.beginPath()

        context.rect(
            left,
            0,
            width - left,
            height
        )

        context.clip()

        const active = activeBlock()

        const scrollX = source.scrollLeft
        const scrollY = source.scrollTop

        const snap = value =>
            (Math.round(value * scale - 0.5) + 0.5) / scale

        context.lineWidth = 1

        context.lineCap = 'butt'

        context.lineJoin = 'miter'

        const styles = getComputedStyle(canvas)

        const normalColor = styles
            .getPropertyValue('--guide-color')
            .trim() || '#41464f'

        const activeColor = styles
            .getPropertyValue('--guide-active')
            .trim() || '#ffffff'

        for (const block of pairs) {
            const top = snap(
                block.top.y - scrollY
            )

            const bottom = snap(
                block.bottom.y - scrollY
            )

            const right = snap(
                block.right - scrollX
            )

            // Ignore blocks outside the visible viewport.

            if (
                bottom < 0 ||
                top > height ||
                right < left
            ) {
                continue
            }

            const startX = block.top.x + 6 - scrollX

            const endX = block.bottom.x + 6 - scrollX

            context.strokeStyle = block === active
                ? activeColor
                : normalColor

            context.beginPath()

            // Opening instruction to the vertical guide.

            context.moveTo(
                startX,
                top
            )

            context.lineTo(
                right,
                top
            )

            // Vertical connection.

            context.lineTo(
                right,
                bottom
            )

            // Vertical guide to the closing instruction.

            context.lineTo(
                endX,
                bottom
            )

            context.stroke()
        }

        context.restore()
    }

    // Schedule at most one redraw per animation frame.

    function schedule() {
        if (!frame) {
            frame = requestAnimationFrame(draw)
        }
    }

    // Invalidate geometry only when required.

    function invalidate() {
        dirty = true
        schedule()
    }

    // The highlighter is rebuilt after every source modification.

    const mutationObserver = new MutationObserver(
        invalidate
    )

    mutationObserver.observe(highlight, {
        childList: true
    })

    // Layout changes and mobile view switches.

    const resizeObserver = new ResizeObserver(
        invalidate
    )

    resizeObserver.observe(source)

    window.addEventListener(
        'resize',
        invalidate
    )

    window.visualViewport?.addEventListener(
        'resize',
        invalidate
    )

    document.fonts?.ready.then(invalidate)

    // Caret and selection updates.

    document.addEventListener(
        'selectionchange',
        schedule
    )

    for (const event of [
        'focus',
        'blur',
        'keyup',
        'pointerup',
        'click',
        'select',
        'scroll',
        'selectionchange'
    ]) {
        source.addEventListener(
            event,
            schedule
        )
    }

    invalidate()
}

installGuides()
