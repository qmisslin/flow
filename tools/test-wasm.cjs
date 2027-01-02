'use strict';

(function testWebAssembly() {
    const path = require('node:path')
    const assert = require('node:assert/strict')

    process.chdir(
        path.resolve(__dirname, '..')
    )

    require('../docs/flow-host.js')

    const createFlow = require('../docs/flow.js')

    async function main() {
        const module = await createFlow()

        const scenarios = [
            {"name":"String formatting","source":"# main\nformat result ''Bonjour @@, tu as @@ ans'' ''Quentin'' 30\nprint result","expected":"Bonjour Quentin, tu as 30 ans\n"},
            {"name":"String concatenation","source":"# main\nformat r ''@@@@'' ''abc'' 123\nprint r","expected":"abc123\n"},
            {"name":"Missing format arguments","source":"# main\nformat r ''@@ @@'' 1\nprint r","expected":"1 @@\n"},
            {"name":"No format arguments","source":"# main\nformat r ''@@''\nprint r","expected":"@@\n"},
            {"name":"Extra format arguments","source":"# main\nformat r ''@@'' 42 100\nprint r","expected":"42\n"},
            {"name":"Format template variable","source":"# main\nset t ''Hello @@''\nformat r t ''Flow''\nprint r","expected":"Hello Flow\n"},
            {"name":"Format vector","source":"# main\nget p math.vec3 1 2 3\nformat r ''Position: @@'' p\nprint r","expected":"Position: 1 2 3\n"},
            {"name":"Format newline","source":"# main\nformat r ''@@\\n@@'' ''A'' ''B''\nprint r","expected":"A\nB\n"},
            {"name":"Format UTF-8","source":"# main\nformat r ''@@ @@'' ''Éléphant'' ''français''\nprint r","expected":"Éléphant français\n"},
            {"name":"Format destination reuse","source":"# main\nset r ''Hello''\nformat r ''@@ @@'' r ''World''\nprint r","expected":"Hello World\n"},
            {
                name: 'Physical line break',
                source: "# main\nprint ''Hello\nWorld''",
                expected: "HelloWorld\n"
            },
            {
                name: 'Multiple physical line breaks',
                source: "# main\nprint ''A\n\n\nB''",
                expected: "AB\n"
            },
            {
                name: 'Preserved whitespace',
                source: "# main\nprint ''Hello\n World''",
                expected: "Hello World\n"
            },
            {
                name: 'Explicit newline',
                source: "# main\nprint ''Hello\\nWorld''",
                expected: "Hello\nWorld\n"
            },
            {
                name: 'Escaped backslash',
                source: "# main\nprint ''Hello\\\\nWorld''",
                expected: "Hello\\nWorld\n"
            },
            {
                name: 'Windows line endings',
                source: "# main\r\nprint ''Hello\r\nWorld''",
                expected: "HelloWorld\n"
            },
            {
                name: 'Keywords inside strings',
                source: "# main\nprint ''function test\nend\n# main''",
                expected: "function testend# main\n"
            },
            {
                name: 'Empty multiline string',
                source: "# main\nprint ''\n\n''",
                expected: "\n"
            },
            {
                name: 'Apostrophes',
                source: "# main\nprint ''John's\n sword''",
                expected: "John's sword\n"
            },
            {
                name: 'UTF-8',
                source: "# main\nprint ''Éléphant\n français''",
                expected: "Éléphant français\n"
            },
            {
                name: 'Multiline assignment',
                source:
                    "# main\n" +
                    "set message ''Welcome\n" +
                    " to the wonderful\n" +
                    " world of Flow''\n" +
                    "print message",
                expected:
                    "Welcome to the wonderful world of Flow\n"
            },
            {
                name: 'Multiline strings and events',
                source:
                    "# main\n" +
                    "set health 100\n" +
                    "set message ''Welcome\n" +
                    " to the wonderful\n" +
                    " world of Flow''\n" +
                    "print message\n" +
                    "print ''First line\\nSecond line\\nThird line''\n" +
                    "emit damage 25\n" +
                    "event damage amount\n" +
                    "sub self.health self.health amount\n" +
                    "gt alive self.health 0\n" +
                    "if alive\n" +
                    "lt critical self.health 30\n" +
                    "if critical\n" +
                    "print ''Critical health''\n" +
                    "else\n" +
                    "print ''You are still alive.\\nContinue your adventure.''\n" +
                    "end\n" +
                    "else\n" +
                    "print ''Game\n over''\n" +
                    "end\n" +
                    "end",
                expected:
                    "Welcome to the wonderful world of Flow\n" +
                    "First line\n" +
                    "Second line\n" +
                    "Third line\n" +
                    "You are still alive.\n" +
                    "Continue your adventure.\n"
            }
        ]

        function execute(vm) {
            let output = vm.start()

            let turns = 0

            while (vm.next() >= 0) {
                if (++turns > 256) {
                    throw new Error(
                        'Unexpected scheduler limit'
                    )
                }

                output += vm.pump(vm.next())
            }

            return output
        }

        for (const scenario of scenarios) {
            const first = FlowHost(module)
            const second = FlowHost(module)

            try {
                first.build(scenario.source)

                const bytes = first.bytes()

                assert.equal(
                    execute(first),
                    scenario.expected,
                    scenario.name
                )

                second.load(bytes)

                assert.equal(
                    execute(second),
                    scenario.expected,
                    scenario.name + ' bytecode'
                )

                console.log('PASS ' + scenario.name)
            } finally {
                first.close()
                second.close()
            }
        }

        const invalid = FlowHost(module)

        try {
            assert.throws(
                () => invalid.build(
                    "# main\nprint ''Unclosed\nstring"
                ),
                /Unclosed string/
            )

            console.log('PASS Unclosed string rejection')
        } finally {
            invalid.close()
        }

        const lineNumbers = FlowHost(module)

        try {
            assert.throws(
                () => lineNumbers.build(
                    "# main\nprint ''Hello\nWorld''\nprint )"
                ),
                /Line 4:/
            )

            console.log('PASS Physical line numbers')
        } finally {
            lineNumbers.close()
        }

        console.log('')
        console.log(
            scenarios.length +
            ' execution and bytecode scenarios passed'
        )
    }

    main().catch(error => {
        console.error(error)
        process.exitCode = 1
    })
})()
