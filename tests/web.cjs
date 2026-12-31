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

  const bytecode = a.bytes()

  assert.throws(() => b.load(bytecode))

  b.bind(
    'engine.echo',
    's',
    's',
    2,
    value => value + '!'
  )

  b.load(bytecode)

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

  assert.equal(
    module._flow_pool(
      8388608,
      1,
      1000000,
      100
    ),
    1
  )

  const vm = FlowHost(module)

  assert.throws(() => FlowHost(module))

  vm.bind(
    'engine.vector',
    'p',
    'p',
    2,
    vector => vector
  )

  vm.build(
    "# main\n" +
    "event receive a b c d\n" +
    "print a\n" +
    "print b\n" +
    "print c\n" +
    "print d\n" +
    "end\n" +
    "event transform matrix point\n" +
    "get p math.transform matrix point\n" +
    "get result engine.vector p\n" +
    "print result\n" +
    "end\n" +
    "event launch\n" +
    "emit task 42\n" +
    "end\n" +
    "event task value\n" +
    "print value\n" +
    "yield\n" +
    "print value\n" +
    "end"
  )

  vm.start()

  assert.equal(
    vm.call('receive', [2.5, "l'été", true, null]),
    "2.5\nl'été\ntrue\nnull\n"
  )

  const matrix = new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    10, 20, 30, 1
  ])

  const point = new Float32Array([1, 2, 3])

  assert.equal(
    vm.call('transform', [matrix, point]),
    '11 22 33\n'
  )

  vm.call('launch')

  assert.equal(vm.pending(), 1)
  assert.equal(vm.pump(), '42\n')
  assert.equal(vm.pending(), 1)
  assert.equal(vm.pump(), '42\n')
  assert.equal(vm.pending(), 0)

  for (const value of [
    NaN,
    Infinity,
    'a\0b',
    {},
    undefined
  ]) {
    assert.throws(() => {
      vm.call('receive', [value])
    })
  }

  vm.build(
    "# main\n" +
    "get h every 1 tick\n" +
    "event tick\n" +
    "print 42\n" +
    "cancel self.h\n" +
    "end"
  )

  vm.start()

  assert.equal(vm.next(), 1)

  assert.equal(vm.pump(0.5), '')

  assert.equal(vm.pump(0.5), '42\n')

  assert.equal(vm.pending(), 0)

  assert.throws(() => vm.pump(-1))

  assert.throws(() => vm.pump(NaN))

  vm.close()

  FlowHost(module).close()

  console.log('WASM host tests passed')
}).catch(error => {
  console.error(error)

  process.exitCode = 1
})
