const assert = require('node:assert/strict')

require('../docs/flow-host.js')

const factory = require('../docs/flow.js')

factory().then(module => {
  const a = FlowHost(module)

  const b = FlowHost(module, {
    hosts: 1
  })

  a.bind(
    'engine.echo',
    's',
    's',
    2,
    value => value
  )

  a.build(
    "# main\n" +
    "set x 0\n" +
    "function step d\n" +
    "add self.x self.x d\n" +
    "get y engine.echo ''ok''\n" +
    "print y\n" +
    "print self.x\n" +
    "end"
  )

  const data = a.bytes()

  assert.throws(() => b.load(data))

  b.bind(
    'engine.echo',
    's',
    's',
    2,
    value => value + '!'
  )

  b.load(data)

  a.close()

  b.start()

  assert.equal(
    b.call('step', 2),
    'ok!\n2\n'
  )

  assert.equal(
    b.call('step', 3),
    'ok!\n5\n'
  )

  assert.throws(() => b.call('step', 1, 1))

  b.close()

  console.log('WASM host tests passed')
}).catch(error => {
  console.error(error)

  process.exitCode = 1
})
