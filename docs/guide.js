(function guide() {
    const $ = id => document.getElementById(id)

    const menu = $('menu')

    const compact = matchMedia('(max-width:1050px)')

    const drafts = new Map()

    for (const item of lessons) {
      item.searchTitle = item.title
      item.title = item.title.split(' · ').pop()
    }

    const items = [
        ...lessons,
        {
            id: 'playground',
            group: 'Atelier',
            title: 'Éditeur libre',
            description: 'Écris ton programme puis lance son exécution.',
            code: example
        }
    ]

    let active

    function layout() {
        menu.open = !compact.matches
    }

    layout()

    compact.addEventListener('change', layout)

    function clean(value) {
        return value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
    }

    function list() {
        const query = clean($('filter').value.trim())

        const groups = new Map()

        const root = $('list')

        root.replaceChildren()

        for (const item of items) {
            const content = [
                item.group,
                item.searchTitle || item.title,
                item.description,
                item.code
            ].join(' ')

            if (!clean(content).includes(query)) {
                continue
            }

            if (!groups.has(item.group)) {
                const details = document.createElement('details')

                const summary = document.createElement('summary')

                summary.textContent = item.group

                details.append(summary)

                details.open = Boolean(query) ||
                    active.group === item.group

                groups.set(item.group, details)

                root.append(details)
            }

            const link = document.createElement('a')

            link.href = '#' + item.id

            link.textContent = item.title

            if (item === active) {
                link.setAttribute('aria-current', 'page')
            }

            link.onclick = () => {
                if (compact.matches) {
                    menu.open = false
                }
            }

            groups.get(item.group).append(link)
        }

        if (!groups.size) {
            root.textContent = flowText('Aucun résultat')
        }
    }

    function lines() {
        $('lines').textContent = source.value
            .split('\n')
            .map((_, index) => index + 1)
            .join('\n')

        $('lines').scrollTop = source.scrollTop

        highlight.style.width = source.clientWidth + 'px'
        highlight.style.height = source.clientHeight + 'px'

        synchronize()
    }

    function render() {
        const index = items.indexOf(active)

        document.title = active.title + ' — Flow'

        

        document.querySelector('h1').textContent =
            active.title

        $('description').textContent =
            active.description

        $('answer').hidden = !active.expected

        $('expected').textContent =
            active.expected || ''

        const links = [
            ['prev', items[index - 1]],
            ['next', items[index + 1]]
        ]

        for (const [id, item] of links) {
            $(id).hidden = !item

            if (!item) continue

            $(id).href = '#' + item.id

            $(id).textContent = id === 'prev'
                ? flowText('← Précédent')
                : item.title + ' →'
        }

        }

    function open(reset = false) {
        if (active && !reset) {
            drafts.set(active.id, source.value)
        }

        finish()

        active = items.find(
            item => item.id === location.hash.slice(1)
        ) || items[0]

        render()
        if (reset) {
            drafts.delete(active.id)
        }

        source.value = reset
            ? active.code
            : drafts.get(active.id) ?? active.code

        source.scrollTop = 0
        source.scrollLeft = 0

        output.textContent = ''
        output.className = ''
        status.textContent = ''

        colorize()

        lines()

        if (reset) return

        $('filter').value = ''

        list()

        document.querySelector('article').scrollTop = 0

        if (!compact.matches) {
            $('list')
                .querySelector('[aria-current]')
                ?.scrollIntoView({
                    block: 'nearest'
                })
        }

        window.scrollTo(0, 0)
    }

    $('filter').oninput = list

    $('filter').onkeydown = event => {
        if (event.key === 'Enter') {
            $('list').querySelector('a')?.click()
        }

        if (event.key === 'Escape') {
            $('filter').value = ''
            list()
        }
    }

    $('reset').onclick = () => open(true)

    source.addEventListener('input', lines)

    source.addEventListener('scroll', () => {
        $('lines').scrollTop = source.scrollTop
    })

    new ResizeObserver(lines).observe(source)

    window.addEventListener('hashchange', () => open())

    language(items, () => {
        render()
        list()
    })

    open()
})()

;(function views() {
    const read = document.getElementById('readView')
    const code = document.getElementById('codeView')
    const menu = document.getElementById('menu')

    const viewport = window.visualViewport
    const body = document.body

    const mobile = matchMedia('(max-width: 860px)')
    const compact = matchMedia('(max-width: 1050px)')

    function show(edit) {
        body.classList.toggle('editing', edit)

        read.setAttribute(
            'aria-pressed',
            String(!edit)
        )

        code.setAttribute(
            'aria-pressed',
            String(edit)
        )

        if (compact.matches) {
            menu.open = false
        }

        requestAnimationFrame(() => {
            if (edit) {
                window.dispatchEvent(new Event('resize'))
            }
        })
    }

    function route() {
        show(location.hash === '#playground')
    }

    function resize() {
        if (viewport && viewport.scale !== 1) {
            return
        }

        const height = viewport
            ? viewport.height
            : window.innerHeight

        body.style.setProperty(
            '--height',
            Math.round(height) + 'px'
        )

        body.classList.toggle(
            'short',
            height < 490
        )
    }

    read.onclick = () => show(false)

    code.onclick = () => show(true)

    document
        .querySelector('header a[href="#playground"]')
        .addEventListener('click', () => show(true))

    document
        .querySelector('.brand')
        .addEventListener('click', () => show(false))

    document
        .getElementById('list')
        .addEventListener('click', event => {
            const link = event.target.closest('a')

            if (!link || !mobile.matches) return

            show(link.hash === '#playground')
        })

    window.addEventListener('hashchange', route)

    window.addEventListener('resize', resize)

    viewport?.addEventListener('resize', resize)

    window.addEventListener('orientationchange', () => {
        requestAnimationFrame(resize)
    })

    route()
    resize()
})()
