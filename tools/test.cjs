'use strict';

(function runNativeTests() {
    const fs = require('node:fs')
    const path = require('node:path')
    const os = require('node:os')
    const { execFileSync } = require('node:child_process')

    process.chdir(
        path.resolve(__dirname, '..')
    )

    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), 'flow-tests-')
    )

    const suites = [
        {
            name: 'core',
            files: [
                'src/flow.c',
                'tests/test.c',
                'tests/profiles.c'
            ]
        },
        {
            name: 'events',
            files: [
                'src/flow.c',
                'tests/events.c'
            ]
        },
        {
            name: 'guards',
            files: [
                'tests/guards.c'
            ]
        }
    ]

    try {
        for (const suite of suites) {
            const executable = path.join(
                directory,
                suite.name
            )

            console.log(
                'Testing ' + suite.name + '...'
            )

            execFileSync(
                process.env.CC || 'cc',
                [
                    '-std=c11',
                    '-O2',
                    ...suite.files,
                    '-lm',
                    '-o',
                    executable
                ],
                {
                    stdio: 'inherit'
                }
            )

            execFileSync(
                executable,
                [],
                {
                    stdio: 'inherit',
                    timeout: 60000
                }
            )
        }

        console.log('Native tests passed')
    } finally {
        fs.rmSync(directory, {
            recursive: true,
            force: true
        })
    }
})()
