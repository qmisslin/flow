# Flow

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Language](https://img.shields.io/badge/language-C-00599C.svg)](src/flow.c)
[![WebAssembly](https://img.shields.io/badge/WebAssembly-supported-654FF0.svg)](docs/flow.wasm)
[![Documentation](https://img.shields.io/badge/documentation-interactive-70e1bc.svg)](https://qmisslin.github.io/flow/)

**A lightweight, event-driven scripting language for games.**

Flow is an embeddable scripting language designed to make game programming accessible, readable and practical on both desktop and mobile devices.

Its syntax is based on short instructions, whitespace-separated arguments and explicit blocks. The compiler and virtual machine are implemented in C and can run natively or through WebAssembly.

[Quick reference](doc.md) · [Interactive documentation](https://qmisslin.github.io/flow/) · [Playground](https://qmisslin.github.io/flow/#playground) · [Examples](https://qmisslin.github.io/flow/#character) · [Issues](https://github.com/qmisslin/flow/issues)

---

## A first look

```text
# main

set health 100

emit damage 25
after 2 damage 75

event damage amount

sub self.health self.health amount

print self.health

le dead self.health 0

if dead
emit death
end

end

event death

print ''Game over''

end
```

Flow programs can react to events, maintain persistent state, schedule future execution and interact with APIs provided by the host application.

## Table of contents

- [Why Flow?](#why-flow)
- [Features](#features)
- [Interactive playground](#interactive-playground)
- [Language fundamentals](#language-fundamentals)
- [Variables and values](#variables-and-values)
- [Arithmetic](#arithmetic)
- [Comparisons](#comparisons)
- [Control flow](#control-flow)
- [Functions](#functions)
- [Classes and instances](#classes-and-instances)
- [Events and coroutines](#events-and-coroutines)
- [Mathematics](#mathematics)
- [Host integration](#host-integration)
- [Runtime architecture](#runtime-architecture)
- [Resource management](#resource-management)
- [Security](#security)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Documentation](#documentation)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [Project status](#project-status)

## Why Flow?

Writing code on a touchscreen can be difficult. Braces, semicolons, complex expressions and indentation-sensitive syntax often require frequent keyboard layout changes.

Flow was designed around a small set of principles.

- One instruction per line.
- Short and readable commands.
- Minimal punctuation.
- Optional indentation.
- Explicit block termination.
- Short and descriptive instruction aliases.
- Event-driven execution.
- Host-controlled capabilities.
- Configurable resource limits.

A typical instruction follows this structure.

```text
instruction argument1 argument2 argument3
```

For example:

```text
set health 100
sub health health 20
print health
```

The result is a language that can be written comfortably using a mobile keyboard while remaining suitable for embedded game scripting.

## Features

### Language

- Simple instruction-based syntax
- Variables and persistent properties
- Numeric, string, boolean and null values
- Functions and return values
- Classes and instances
- Constructors and methods
- Conditional execution
- Loops
- Comments
- Short and descriptive instruction aliases

### Event system

- Event handlers
- Event queues
- Cooperative suspension
- Delayed execution
- Repeating timers
- Timer cancellation
- Persistent shared state
- Host-driven execution

### Mathematics

- Scalar mathematics
- 2D and 3D vectors
- Quaternions
- Euler angles
- 4 × 4 matrices
- Transform composition
- Perspective and orthographic projections
- Camera transformations
- Vector and quaternion interpolation

### Runtime

- C implementation
- WebAssembly support
- Bytecode compilation
- Bytecode loading and execution
- Independent virtual machines
- Configurable resource limits
- External API registration
- Execution budgets
- Bytecode validation
- Automatic memory management

### Development tools

- Browser-based code editor
- Syntax highlighting
- Interactive documentation
- Editable examples
- Integrated console
- Real-time execution
- Simulated time execution
- Automated documentation generation
- Native runtime tests

## Interactive playground

Try Flow directly in your browser.

**[Open the interactive playground](https://qmisslin.github.io/flow/#playground)**

The playground runs the Flow compiler and virtual machine through WebAssembly.

Compilation and execution happen locally in the browser.

The editor includes syntax highlighting, an integrated console and execution controls.

### Execution modes

| Mode | Behavior |
|---|---|
| Real time | Executes timers according to elapsed time. |
| Simulation | Advances virtual time to the next scheduled task. |

The simulation mode is useful for testing scripts containing long delays without waiting for real time to pass.

### Interactive examples

| Topic | Example |
|---|---|
| Introduction | [Hello World](https://qmisslin.github.io/flow/#hello) |
| Variables | [Assignment](https://qmisslin.github.io/flow/#set) |
| Conditions | [If statements](https://qmisslin.github.io/flow/#if) |
| Loops | [While loops](https://qmisslin.github.io/flow/#while) |
| Functions | [Functions](https://qmisslin.github.io/flow/#function) |
| Objects | [Constructors](https://qmisslin.github.io/flow/#constructor) |
| Events | [Event emission](https://qmisslin.github.io/flow/#emit) |
| Coroutines | [Yield](https://qmisslin.github.io/flow/#yield) |
| Timers | [Repeating events](https://qmisslin.github.io/flow/#every) |
| Mathematics | [Vectors](https://qmisslin.github.io/flow/#math-vec3) |
| Transformations | [Transform hierarchy](https://qmisslin.github.io/flow/#hierarchy) |
| Gameplay | [Character example](https://qmisslin.github.io/flow/#character) |

## Language fundamentals

### Entry point

Every program starts with the `main` module.

```text
# main

print ''Hello World''
```

A module is introduced using the `#` character followed by its name.

The runtime receives the complete source code as a single text buffer.

An application may organize source code into multiple files and combine them before compilation.

### Instructions

Instructions are separated by line breaks.

Arguments are separated by whitespace.

```text
set a 10
set b 20

add result a b

print result
```

### Comments

Comments are enclosed in parentheses.

```text
# main

(Single-line comment)

(
This comment
spans multiple lines
)

print ''Hello''
```

### Strings

Strings are enclosed in two consecutive ASCII apostrophes.

```text
set name ''John''

set message ''John's sword''

print message
```

A single apostrophe can appear inside a string.

### Identifiers

Use letters and digits for identifiers, starting with a letter.

```text
set health 100
set maxHealth 100
set player2 42
```

### Blocks

Blocks terminate with `end`.

```text
if alive
print ''Playing''
end
```

Indentation is optional.

## Variables and values

Flow supports several built-in value types.

| Type | Example |
|---|---|
| Number | `100` |
| Decimal number | `3.14` |
| String | `''Hello''` |
| Boolean | `true` |
| Null | `null` |
| Object | `new player Character` |
| Vector | `get position math.vec3 1 2 3` |
| Quaternion | `get rotation math.quat 0 0 0 1` |
| Matrix | `get transform math.identity` |

### Assignment

```text
# main

set health 100
set speed 5.5
set name ''John''
set alive true
set target null

print name
print health
```

Variables can receive values from other variables.

```text
set a 10
set b a
```

## Arithmetic

Arithmetic instructions store their result in the first argument.

```text
# main

set a 10
set b 2

add sum a b
sub difference a b
mul product a b
div quotient a b

print sum
print difference
print product
print quotient
```

| Short form | Long form | Operation |
|---|---|---|
| `add` | `add` | Addition |
| `sub` | `subtract` | Subtraction |
| `mul` | `multiply` | Multiplication |
| `div` | `divide` | Division |

Both forms produce equivalent results.

```text
sub health health 10

subtract health health 10
```

## Comparisons

Comparison instructions produce boolean values.

| Short form | Long form | Meaning |
|---|---|---|
| `eq` | `equal` | Equal |
| `gt` | `greaterThan` | Greater than |
| `ge` | `greaterOrEqual` | Greater than or equal |
| `lt` | `lessThan` | Less than |
| `le` | `lessOrEqual` | Less than or equal |

```text
# main

set health 20

lt critical health 30

print critical
```

## Control flow

### Conditions

```text
# main

set health 0

le dead health 0

if dead
print ''Game over''
else
print ''Playing''
end
```

### Loops

```text
# main

set count 5

gt running count 0

while running

print count

sub count count 1

gt running count 0

end
```

The loop condition must be updated explicitly when it depends on a calculation.

Execution budgets protect the host against uncontrolled instruction execution.

## Functions

Functions may receive arguments and return values.

```text
# main

get result square 8

print result

function square value

mul result value value

return result

end
```

### Calling a function

```text
display 42
```

The explicit form is also supported.

```text
call display 42
```

### Returning a value

```text
get result calculate 10 20

function calculate a b

add result a b

return result

end
```

### Forward declarations

Functions and classes are resolved during compilation.

They can be referenced before their declarations appear in the source code.

## Classes and instances

Each named module can define properties and methods.

```text
# main

new player Character ''John'' 100

player.damage 25

print player.name
print player.health

# Character

set name null
set health 0

function new name health

set self.name name
set self.health health

end

function damage amount

sub self.health self.health amount

end
```

### Constructors

The `new` function initializes an instance.

```text
function new name health

set self.name name
set self.health health

end
```

### Instance properties

The `self` identifier refers to the current instance.

```text
set self.health 100

sub self.health self.health 10
```

### Independent instances

```text
# main

new first Character
new second Character

set first.health 10

print first.health
print second.health

# Character

set health 100
```

Each instance owns its persistent properties.

Flow intentionally keeps its object model simple, without inheritance or access modifiers.

## Events and coroutines

Flow supports cooperative event-driven execution.

An application can use events to represent gameplay actions, user input, physics updates and scene changes.

### Declaring an event

```text
event damage amount

print amount

end
```

### Emitting an event

```text
# main

emit damage 25

event damage amount

print amount

end
```

`emit` queues an event for later execution.

### Yielding execution

```text
# main

emit task

event task

print ''Started''

yield

print ''Resumed''

end
```

`yield` suspends the current queued handler until a subsequent scheduler step.

### Waiting

```text
# main

emit countdown

event countdown

print 3
wait 1

print 2
wait 1

print 1
wait 1

print ''Go''

end
```

Durations are expressed in seconds.

### Delayed events

```text
# main

after 2 message ''Hello''

event message text

print text

end
```

### Repeating events

```text
# main

set count 0

get timer every 0.5 tick

event tick

add self.count self.count 1

print self.count

ge finished self.count 5

if finished
cancel self.timer
end

end
```

### Timer cancellation

```text
get timer after 10 message

cancel timer
```

### Shared state

Event handlers can access persistent properties through `self`.

```text
# main

set score 0

emit reward 10
emit reward 20

event reward amount

add self.score self.score amount

print self.score

end
```

Execution is cooperative within a virtual machine.

A suspended event allows other handlers to run and modify shared state.

Host applications must serialize access to an individual virtual machine.

## Mathematics

Flow includes 61 built-in mathematical functions for general-purpose calculations and game development.

### Scalars

```text
# main

get angle math.radians 90

get result math.sin angle

print result
```

Available functions:

```text
math.sin
math.cos
math.tan
math.asin
math.acos
math.atan
math.atan2
math.sqrt
math.abs
math.floor
math.ceil
math.round
math.min
math.max
math.clamp
math.pow
math.mod
math.radians
math.degrees
math.pi
```

### Vectors

```text
# main

get position math.vec3 0 0 0

get direction math.vec3 1 0 0

get movement math.scale direction 5

get position math.add position movement

print position
```

Available functions:

```text
math.vec2
math.vec3
math.add
math.sub
math.scale
math.multiply
math.dot
math.cross
math.length
math.normalize
math.distance
math.lerp
math.component
math.reflect
```

### Quaternions

```text
# main

get axis math.vec3 0 1 0

get angle math.radians 90

get rotation math.axisAngle axis angle

get direction math.vec3 1 0 0

get result math.rotate rotation direction

print result
```

Available functions:

```text
math.quat
math.euler
math.toEuler
math.quatMul
math.quatNormalize
math.quatInverse
math.rotate
math.slerp
math.axisAngle
math.quatElement
```

### Matrices and transformations

```text
# main

get position math.vec3 10 0 0

get rotation math.euler 0 0 0

get scale math.vec3 2 2 2

get transform math.trs position rotation scale

get point math.vec3 1 0 0

get result math.transform transform point

print result
```

Available functions:

```text
math.identity
math.matrix
math.translation
math.rotation
math.scaling
math.trs
math.mul
math.transform
math.direction
math.inverse
math.transpose
math.element
math.transform2D
```

### Transform hierarchy

World transformations can be calculated by composing parent and child matrices.

```text
# main

get parent math.transform2D 10 0 0 2 2

get child math.transform2D 3 0 0 1 1

get world math.mul parent child

get origin math.vec2 0 0

get position math.transform world origin

print position
```

Expected output:

```text
16 0 0
```

### Projections and cameras

```text
math.perspective
math.ortho
math.lookAt
math.project
```

### Mathematical conventions

- Angles are expressed in radians unless explicitly converted.
- Quaternion components follow the `x y z w` order.
- Matrices use a column-major representation.
- Matrix element indices start at zero.
- Vector component indices start at zero.
- Transform composition uses parent × child.
- Two-dimensional vectors use a zero Z component.
- Mathematical composite values occupy a single argument.

## Host integration

Flow is designed to be embedded into an application.

The host application defines the capabilities available to scripts.

A game engine could expose functions such as:

```text
engine.createModel
engine.destroyModel
engine.move
engine.input
engine.playSound
```

These are illustrative host-defined functions. They are unavailable in the standalone playground unless explicitly registered.

### Example game script

```text
# main

set model null

get model engine.createModel ''character''

event update delta

get horizontal engine.input ''horizontal''

mul movement horizontal delta

engine.move self.model movement 0 0

end
```

### Native C API

The public C API is declared in [src/flow.h](src/flow.h).

A minimal native application can compile and execute a Flow program.

```c
#include "flow.h"

#include <stdio.h>
#include <string.h>

int main(void) {
    const char *source =
        "# main\n"
        "print ''Hello World''\n";

    Flow *vm = flow_create();

    if (!vm) {
        return 1;
    }

    if (flow_build(vm, source, strlen(source)) < 0) {
        fprintf(stderr, "%s\n", flow_message(vm));
        flow_destroy(vm);
        return 1;
    }

    const char *output = flow_execute(vm, 100000);

    if (!output) {
        fprintf(stderr, "%s\n", flow_message(vm));
        flow_destroy(vm);
        return 1;
    }

    printf("%s", output);

    flow_destroy(vm);

    return 0;
}
```

### JavaScript and WebAssembly

The JavaScript host interface is available in [docs/flow-host.js](docs/flow-host.js).

```javascript
require('./docs/flow-host.js')

const createFlow = require('./docs/flow.js')

async function main() {
  const module = await createFlow()

  const vm = FlowHost(module)

  try {
    vm.build(`
# main

print ''Hello World''
`)

    console.log(vm.start())
  } finally {
    vm.close()
  }
}

main().catch(console.error)
```

### JavaScript runtime methods

| Method | Description |
|---|---|
| `bind()` | Register an external function. |
| `build()` | Compile source code. |
| `bytes()` | Export compiled bytecode. |
| `load()` | Load bytecode. |
| `start()` | Initialize and execute the program. |
| `call()` | Invoke a function from the host. |
| `pump()` | Advance scheduled execution. |
| `next()` | Get the delay before the next task. |
| `pending()` | Get the number of pending tasks. |
| `close()` | Release the virtual machine. |

## Runtime architecture

Flow separates compilation, bytecode storage and execution.

```mermaid
flowchart TD
    A[Flow source] --> B[Compiler]
    B --> C[Bytecode]
    C --> D[Bytecode validation]
    D --> E[Virtual machine]
    E --> F[Event scheduler]
    E --> G[Mathematics]
    E --> H[Host API]
    F --> E
    H --> I[Game engine]
```

The same runtime implementation can be compiled into native applications or WebAssembly modules.

### Source code

The compiler receives a complete source buffer containing one or more modules.

### Bytecode

Compiled programs can be exported and loaded later.

Applications should associate stored bytecode with a compatible runtime version and regenerate it when the format changes.

### Virtual machines

Each virtual machine owns its execution state, objects, variables and scheduled tasks.

Multiple virtual machines can coexist within the same application.

## Resource management

Flow provides configurable resource limits.

The JavaScript host currently uses the following default values.

| Resource | Default |
|---|---:|
| VM memory | 2 MiB |
| Source size | 64 KiB |
| Bytecode size | 128 KiB |
| Compiled instructions | 2,048 |
| Classes | 64 |
| External bindings | 64 |
| Objects | 128 |
| Slots | 64 |
| Call depth | 32 |
| Block depth | 32 |
| Output | 8 KiB |
| String storage | 8 KiB |
| Execution fuel | 100,000 |
| Host call budget | 4,096 |

Applications can configure limits according to their requirements.

A mobile game, desktop editor and dedicated game server may use different resource policies.

## Security

Flow is designed to execute scripts with restricted capabilities and bounded resources.

The runtime includes mechanisms for:

- Instruction budgeting.
- Memory limitation.
- Call depth limitation.
- Bytecode validation.
- Event chain limitation.
- Timer management.
- Output limitation.
- Host API registration.
- Execution time policies.

These mechanisms are part of a defense-in-depth strategy.

Applications executing untrusted community scripts should also:

- Expose only explicitly authorized host functions.
- Validate all arguments received by native callbacks.
- Enforce application-wide resource budgets.
- Limit tasks and external resource allocations.
- Isolate execution where appropriate.
- Maintain independent execution watchdogs.
- Treat external bytecode as untrusted input.
- Keep the runtime and its dependencies updated.

Native callbacks execute with the permissions of the host application.

The runtime has not undergone an independent security audit.

Security-sensitive deployments should perform their own validation before accepting untrusted programs.

## Getting started

### Clone the repository

```bash
git clone https://github.com/qmisslin/flow.git

cd flow
```

### Run the playground locally

The repository includes the compiled WebAssembly distribution.

A local HTTP server is sufficient to run the playground.

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080).

### Native compilation

Requirements:

- A C11-compatible compiler.
- The standard C library.
- The mathematics library where required.

Compile the runtime as an object file.

```bash
cc -std=c11 -O2 -c src/flow.c -o flow.o
```

To embed Flow into an application:

```bash
cc -std=c11 -O2 \
  -Isrc \
  main.c \
  src/flow.c \
  -lm \
  -o application
```

### WebAssembly

The WebAssembly distribution is built using Emscripten.

The generated browser artifacts are available in:

```text
docs/flow.js
docs/flow.wasm
```

See the [Emscripten documentation](https://emscripten.org/) for toolchain installation.

## Testing

The repository includes native tests covering language behavior, runtime profiles, events, mathematics and execution safeguards.

### Language and runtime tests

```bash
mkdir -p build

cc -std=c11 -O2 \
  src/flow.c \
  tests/test.c \
  tests/profiles.c \
  -lm \
  -o build/flow-tests

./build/flow-tests
```

### Event and mathematics tests

```bash
cc -std=c11 -O2 \
  src/flow.c \
  tests/events.c \
  -lm \
  -o build/flow-events

./build/flow-events
```

### Runtime guard tests

```bash
cc -std=c11 -O2 \
  tests/guards.c \
  -lm \
  -o build/flow-guards

./build/flow-guards
```

### Documentation tests

Node.js is required to regenerate the interactive documentation.

```bash
node tools/docs.cjs
```

The documentation generator compiles and executes the examples using the WebAssembly runtime.

It also verifies that every registered mathematical function has a corresponding documentation entry.

## Documentation

The complete interactive language reference is available at:

**[https://qmisslin.github.io/flow/](https://qmisslin.github.io/flow/)**

The documentation currently contains 110 executable examples covering the language, its event system and its mathematical library.

Documentation sources are maintained in:

```text
tools/docs.cjs
```

The generated documentation is published from:

```text
docs/index.html
```

After updating the documentation generator, regenerate the website.

```bash
node tools/docs.cjs
```

Commit the generator and the updated HTML together.

## Project structure

```text
flow/
├── docs/
│   ├── index.html
│   ├── worker.js
│   ├── flow.js
│   ├── flow.wasm
│   ├── flow-host.js
│   └── flow-group.js
├── src/
│   ├── flow.c
│   ├── flow.h
│   └── flow_math.inc
├── tests/
│   ├── test.c
│   ├── profiles.c
│   ├── events.c
│   ├── guards.c
│   └── fuzz.c
├── tools/
│   └── docs.cjs
├── .gitignore
└── README.md
```

| Directory | Purpose |
|---|---|
| `src` | Compiler, virtual machine and mathematical library. |
| `docs` | Interactive documentation and WebAssembly distribution. |
| `tests` | Runtime tests and fuzzing entry points. |
| `tools` | Development and documentation tools. |

## Contributing

Contributions and feedback are welcome.

Before submitting a change:

1. Keep the language syntax simple and consistent.
2. Consider usability on mobile keyboards.
3. Preserve compatibility with native and WebAssembly builds.
4. Add tests for new behavior.
5. Update the interactive documentation.
6. Verify existing examples.
7. Document any compatibility or security implications.

Please report reproducible bugs through [GitHub Issues](https://github.com/qmisslin/flow/issues).

When reporting a language issue, include a minimal Flow program whenever possible.

## Project status

Flow is under active development.

The compiler, virtual machine, event scheduler, mathematical library and WebAssembly playground are operational.

The language specification, bytecode format and embedding APIs may evolve.

Applications embedding Flow should pin a compatible revision and validate upgrades before deployment.

## License

Flow is distributed under the [MIT License](LICENSE).

You are free to use, modify, distribute and integrate Flow into personal, open-source and commercial projects, including proprietary game engines and commercial games.

The original copyright notice and license must be preserved in all copies or substantial portions of the software.

Copyright (c) 2026 Quentin Misslin.

## Author

Created and maintained by [Quentin Misslin](https://github.com/qmisslin).
