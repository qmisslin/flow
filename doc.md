# Flow quick reference

## Flow

| Syntax | Example |
|---|---|
| `# name` | `# main` |
| `(comment)` | `(Update health)` |
| `set target value` | `set hp 100` |
| `print value` | `print ''Hello''` |
| `format target template [values...]` | `format result ''Hello @@, age @@'' ''Quentin'' 30` |
| `if condition` | `if alive` |
| `else` | `else` |
| `while condition` | `while running` |
| `end` | `end` |
| `function name [parameters...]` | `function heal amount` |
| `function new [parameters...]` | `function new health` |
| `new target Class [args...]` | `new player Hero 100` |
| `self.field` | `set self.hp 80` |
| `object.field` | `print player.hp` |
| `name [args...]` | `heal 10` |
| `object.method [args...]` | `player.heal 10` |
| `call name [args...]` | `call heal 10` |
| `get target name [args...]` | `get hp player.getHealth` |
| `return [value]` | `return total` |
| `event name [parameters...]` | `event damage amount` |
| `emit name [args...]` | `emit damage 25` |
| `yield` | `yield` |
| `wait seconds` | `wait 0.5` |
| `after seconds name [args...]` | `after 2 damage 10` |
| `get id after seconds name [args...]` | `get timer after 2 damage 10` |
| `every seconds name [args...]` | `every 1 tick` |
| `get id every seconds name [args...]` | `get timer every 1 tick` |
| `cancel id` | `cancel timer` |

## Operators

| Syntax | Example |
|---|---|
| `add result a b` | `add result 6 2` |
| `sub result a b` | `sub result 6 2` |
| `subtract result a b` | `subtract result 6 2` |
| `mul result a b` | `mul result 6 2` |
| `multiply result a b` | `multiply result 6 2` |
| `div result a b` | `div result 6 2` |
| `divide result a b` | `divide result 6 2` |
| `gt result a b` | `gt result 6 2` |
| `greaterThan result a b` | `greaterThan result 6 2` |
| `ge result a b` | `ge result 6 2` |
| `greaterOrEqual result a b` | `greaterOrEqual result 6 2` |
| `lt result a b` | `lt result 6 2` |
| `lessThan result a b` | `lessThan result 6 2` |
| `le result a b` | `le result 6 2` |
| `lessOrEqual result a b` | `lessOrEqual result 6 2` |
| `eq result a b` | `eq result 6 2` |
| `equal result a b` | `equal result 6 2` |

## Mathematics

| Syntax | Example |
|---|---|
| `get result math.sin radians` | `get result math.sin 1` |
| `get result math.cos radians` | `get result math.cos 1` |
| `get result math.tan radians` | `get result math.tan 1` |
| `get result math.sqrt x` | `get result math.sqrt 9` |
| `get result math.abs x` | `get result math.abs -3` |
| `get result math.floor x` | `get result math.floor 1.5` |
| `get result math.ceil x` | `get result math.ceil 1.5` |
| `get result math.round x` | `get result math.round 1.5` |
| `get result math.min a b` | `get result math.min 2 5` |
| `get result math.max a b` | `get result math.max 2 5` |
| `get result math.clamp value min max` | `get result math.clamp 12 0 10` |
| `get result math.pow base exponent` | `get result math.pow 2 3` |
| `get result math.atan2 y x` | `get result math.atan2 1 0` |
| `get result math.radians degrees` | `get result math.radians 90` |
| `get result math.degrees radians` | `get result math.degrees 1` |
| `get result math.pi` | `get result math.pi` |
| `get result math.acos x` | `get result math.acos 0` |
| `get result math.asin x` | `get result math.asin 1` |
| `get result math.atan x` | `get result math.atan 1` |
| `get result math.mod x divisor` | `get result math.mod 7 3` |
| `get result math.vec2 x y` | `get result math.vec2 1 2` |
| `get result math.vec3 x y z` | `get result math.vec3 1 2 3` |
| `get result math.add a b` | `get result math.add a b` |
| `get result math.sub a b` | `get result math.sub a b` |
| `get result math.scale vector factor` | `get result math.scale a 2` |
| `get result math.multiply a b` | `get result math.multiply a b` |
| `get result math.dot a b` | `get result math.dot a b` |
| `get result math.cross a b` | `get result math.cross a b` |
| `get result math.length vector` | `get result math.length a` |
| `get result math.normalize vector` | `get result math.normalize a` |
| `get result math.distance a b` | `get result math.distance a b` |
| `get result math.lerp a b t` | `get result math.lerp a b 0.25` |
| `get result math.component vector index` | `get result math.component a 1` |
| `get result math.reflect direction normal` | `get result math.reflect a b` |
| `get result math.quat x y z w` | `get result math.quat 0 0 0 1` |
| `get result math.euler x y z` | `get result math.euler 0 0 1.57` |
| `get result math.toEuler quaternion` | `get result math.toEuler q` |
| `get result math.quatMul a b` | `get result math.quatMul q r` |
| `get result math.quatNormalize q` | `get result math.quatNormalize q` |
| `get result math.quatInverse q` | `get result math.quatInverse q` |
| `get result math.rotate quaternion vector` | `get result math.rotate q a` |
| `get result math.slerp a b t` | `get result math.slerp q r 0.5` |
| `get result math.axisAngle axis radians` | `get result math.axisAngle b 1` |
| `get result math.quatElement q index` | `get result math.quatElement q 3` |
| `get result math.identity` | `get result math.identity` |
| `get result math.matrix m00 m10 m20 m30 m01 m11 m21 m31 m02 m12 m22 m32 m03 m13 m23 m33` | `get result math.matrix 1 0 0 0 0 1 0 0 0 0 1 0 4 5 6 1` |
| `get result math.translation offset` | `get result math.translation a` |
| `get result math.rotation quaternion` | `get result math.rotation q` |
| `get result math.scaling factors` | `get result math.scaling a` |
| `get result math.trs position rotation scale` | `get result math.trs a q a` |
| `get result math.mul left right` | `get result math.mul m t` |
| `get result math.transform matrix point` | `get result math.transform m a` |
| `get result math.direction matrix vector` | `get result math.direction m a` |
| `get result math.inverse matrix` | `get result math.inverse m` |
| `get result math.transpose matrix` | `get result math.transpose m` |
| `get result math.element matrix row column` | `get result math.element m 0 3` |
| `get result math.transform2D x y radians sx sy` | `get result math.transform2D 4 5 1 2 2` |
| `get result math.perspective fovY aspect near far` | `get result math.perspective 1 1.6 0.1 100` |
| `get result math.ortho left right bottom top near far` | `get result math.ortho -5 5 -3 3 0.1 100` |
| `get result math.lookAt eye target up` | `get result math.lookAt c a b` |
| `get result math.project matrix point` | `get result math.project p c` |

## JavaScript host

| Syntax | Example |
|---|---|
| `FlowHost(module, options)` | `const vm = FlowHost(module, {fuel: 50000})` |
| `vm.bind(name, signature, result, cost, callback)` | `vm.bind("engine.double", "n", "n", 1, x => x * 2)` |
| `vm.build(source)` | `vm.build(source)` |
| `vm.bytes()` | `const bytes = vm.bytes()` |
| `vm.load(bytes)` | `vm.load(bytes)` |
| `vm.start(fuel)` | `vm.start(50000)` |
| `vm.call(name, values, fuel)` | `vm.call("update", [0.016], 50000)` |
| `vm.pump(delta, fuel)` | `vm.pump(0.016, 50000)` |
| `vm.next()` | `const delay = vm.next()` |
| `vm.pending()` | `const count = vm.pending()` |
| `vm.close()` | `vm.close()` |

## C API

| Syntax | Example |
|---|---|
| `flow_pool(unsigned bytes, unsigned machines, unsigned work, unsigned hosts)` | `flow_pool(16777216, 4, 400000, 16384);` |
| `flow_policy(Flow *, unsigned buildMs, unsigned runMs, unsigned gcWork, unsigned scratch)` | `flow_policy(vm, 1000, 250, 1000000, 8192);` |
| `flow_scratch(Flow *, size_t bytes)` | `flow_scratch(vm, 256);` |
| `flow_pump(Flow *, unsigned budget)` | `flow_pump(vm, 50000);` |
| `flow_advance(Flow *vm, double delta, unsigned budget)` | `flow_advance(vm, 0.016, 50000);` |
| `flow_next(const Flow *vm)` | `flow_next(vm);` |
| `flow_queue_limit(Flow *vm, unsigned limit)` | `flow_queue_limit(vm, 128);` |
| `flow_pending(const Flow *)` | `flow_pending(vm);` |
| `flow_defaults(void)` | `flow_defaults();` |
| `flow_required(FlowConfig config)` | `flow_required(config);` |
| `flow_open(FlowConfig config)` | `flow_open(config);` |
| `flow_register(Flow *vm, const char *name, const char *signature, char result, unsigned cost, FlowCallback callback, void *user)` | `flow_register(vm, "engine.double", "n", 'n', 1, callback, NULL);` |
| `flow_call(Flow *vm, const char *name, const FlowValue *args, int count, unsigned budget)` | `flow_call(vm, "update", args, 1, 50000);` |
| `flow_create(void)` | `flow_create();` |
| `flow_destroy(Flow *vm)` | `flow_destroy(vm);` |
| `flow_bind(Flow *vm, const char *name, int arity, FlowCallback callback, void *user)` | `flow_bind(vm, "engine.log", 1, callback, NULL);` |
| `flow_build(Flow *vm, const char *source, size_t size)` | `flow_build(vm, source, strlen(source));` |
| `flow_bytes(const Flow *vm, size_t *size)` | `flow_bytes(vm, &size);` |
| `flow_load(Flow *vm, const void *data, size_t size)` | `flow_load(vm, bytes, size);` |
| `flow_execute(Flow *vm, unsigned budget)` | `flow_execute(vm, 50000);` |
| `flow_message(const Flow *vm)` | `flow_message(vm);` |
| `flow_compile(const char *source, int size)` | `flow_compile(source, (int)strlen(source));` |
| `flow_run(void)` | `flow_run();` |
| `flow_error(void)` | `flow_error();` |
