'use strict';

(function buildWebAssembly() {
    const fs = require('node:fs')
    const path = require('node:path')
    const crypto = require('node:crypto')
    const { execFileSync } = require('node:child_process')

    process.chdir(
        path.resolve(__dirname, '..')
    )

    const api = [
        'compile',
        'run',
        'error',
        'build',
        'load',
        'execute',
        'bytes',
        'destroy',
        'register',
        'message',
        'pool',
        'policy',
        'scratch',
        'pump',
        'pending'
    ].map(name => '_flow_' + name)

    const runtime = [
        'ccall',
        'UTF8ToString',
        'HEAPU8',
        'addFunction',
        'removeFunction',
        'lengthBytesUTF8',
        'stringToNewUTF8',
        'stringToUTF8'
    ]

    const flags = [
        '-std=c11',
        '-O2',

        'src/flow.c',
        'src/web.c',

        '--no-entry',

        '-sMODULARIZE=1',
        '-sEXPORT_NAME=Flow',
        '-sENVIRONMENT=web,worker,node',

        '-sSTACK_SIZE=1048576',
        '-sSTACK_OVERFLOW_CHECK=2',
        '-sASSERTIONS=1',

        '-sALLOW_MEMORY_GROWTH=1',
        '-sMAXIMUM_MEMORY=268435456',
        '-sABORTING_MALLOC=0',

        '-sALLOW_TABLE_GROWTH=1',
        '-sFILESYSTEM=0',

        '-sEXPORTED_FUNCTIONS=_malloc,_free,' +
        api.join(','),

        '-sEXPORTED_RUNTIME_METHODS=' +
        runtime.join(','),

        '-o',
        'docs/flow.js'
    ]

    console.log('Building Flow WebAssembly...')

    execFileSync(
        'emcc',
        flags,
        {
            stdio: 'inherit'
        }
    )

    const wasm = fs.readFileSync(
        'docs/flow.wasm'
    )

    if (!WebAssembly.validate(wasm)) {
        throw new Error(
            'Invalid WebAssembly module'
        )
    }

    // Generate a version from the actual runtime files.

    const hash = crypto.createHash('sha256')

    for (const filename of [
        'flow.wasm',
        'flow.js',
        'flow-host.js',
        'worker.js',
        'editor.js'
    ]) {
        hash.update(
            fs.readFileSync('docs/' + filename)
        )
    }

    const version = hash
        .digest('hex')
        .slice(0, 16)

    let html = fs.readFileSync(
        'docs/index.html',
        'utf8'
    )

    const pattern =
        /src="editor\.js(?:\?v=[^"]*)?"/

    if (!pattern.test(html)) {
        throw new Error(
            'Missing editor script in index.html'
        )
    }

    html = html.replace(
        pattern,
        'src="editor.js?v=' + version + '"'
    )

    fs.writeFileSync(
        'docs/index.html',
        html
    )

    console.log('WebAssembly build successful')
    console.log('Runtime version: ' + version)
    console.log('WebAssembly size: ' + wasm.length + ' bytes')
})()
