let flowLang = 'en'

try {
  if (localStorage.getItem('flow.lang') === 'fr') {
    flowLang = 'fr'
  }
} catch {
  // Use English when storage is unavailable.
}

const flowLabels = {
  'Exécuter': 'Run',
  'Arrêter': 'Stop',
  'Erreur': 'Error',
  'Arrêté': 'Stopped',
  'En cours': 'Running',
  'En attente': 'Waiting',
  'Terminé': 'Done',
  'Aucun résultat': 'No results',
  '← Précédent': '← Previous',
  'Limite de simulation (256 tours)': 'Simulation limit (256 turns)'
}

function flowText(key) {
  return flowLang === 'fr'
    ? key
    : flowLabels[key] || key
}

const flowEnglish = {
  "format": ["format","Replace each @@ placeholder with the next argument.\n\nThe template can be a string or a variable.\n\nformat result template values\n\nTwo consecutive placeholders concatenate values without a separator.\n\nformat result ''@@@@'' a b\n\nUnmatched placeholders remain visible. Extra arguments are ignored.\n\nNumbers, booleans, vectors, quaternions and matrices are automatically converted to text.\n\nA format instruction accepts up to 16 replacement values."],
  "add": [
    "add",
    "Add two numbers.\n\nadd result a b"
  ],
  "sub": [
    "sub",
    "Subtract b from a.\n\nsub result a b\n\nAlias: subtract"
  ],
  "mul": [
    "mul",
    "Multiply two numbers.\n\nmul result a b\n\nAlias: multiply"
  ],
  "div": [
    "div",
    "Divide a by b. The divisor must be nonzero.\n\ndiv result a b\n\nAlias: divide"
  ],
  "gt": [
    "gt",
    "Test whether a is greater than b.\n\ngt result a b\n\nAlias: greaterThan"
  ],
  "ge": [
    "ge",
    "Test whether a is greater than or equal to b.\n\nge result a b\n\nAlias: greaterOrEqual"
  ],
  "lt": [
    "lt",
    "Test whether a is less than b.\n\nlt result a b\n\nAlias: lessThan"
  ],
  "le": [
    "le",
    "Test whether a is less than or equal to b.\n\nle result a b\n\nAlias: lessOrEqual"
  ],
  "eq": [
    "eq",
    "Test whether the values are equal.\n\neq result a b\n\nAlias: equal"
  ],
  "hello": [
    "First program",
    "Write one instruction per line. Separate arguments with spaces. Execution begins in main. Edit the message and select Run."
  ],
  "syntax": [
    "Basic syntax",
    "Start a line with an instruction and its arguments. The first argument usually receives the result. Indentation is optional. Close blocks with end."
  ],
  "comments": [
    "Comments",
    "Enclose comments in parentheses. Comments can span multiple lines and cannot be nested."
  ],
  "modules": [
    "Modules and classes",
    "A # header starts a class. Flow reads all modules from one text buffer and resolves declarations before running main."
  ],
  "set": [
    "set",
    "Create or update a variable or property. The value can be a literal, a variable or a property."
  ],
  "numbers": [
    "Numbers",
    "Use integers, decimals, negative numbers or scientific notation. Use a decimal point. Results must be finite."
  ],
  "strings": [
    "Strings",
    "Use two consecutive ASCII apostrophes at each end. A single apostrophe may appear inside a string. Strings can span multiple source lines. Physical line breaks are ignored and spaces are preserved.\n\nUse \\n to insert a newline and \\\\n to display a literal \\n."
  ],
  "boolean": [
    "Booleans",
    "true and false are the two boolean values. Both if and while require a boolean condition."
  ],
  "null": [
    "null",
    "Use null to represent a missing value, for example before assigning an object to a property."
  ],
  "print": [
    "print",
    "Write one value and a newline to the console. Vectors, quaternions and matrices print their components."
  ],
  "if": [
    "if",
    "Run a block when its condition is true. Use a boolean variable or the result of a comparison."
  ],
  "else": [
    "else",
    "Run the alternative block when the condition is false. Change health to try both paths."
  ],
  "while": [
    "while",
    "Repeat while the condition is true. Recompute the condition inside the loop when needed. Unbounded loops exhaust the execution budget."
  ],
  "nested": [
    "Nested blocks",
    "Each loop or conditional needs its own end. The VM configuration limits nesting depth."
  ],
  "function": [
    "function",
    "List parameters after the function name. You can call a function before its declaration."
  ],
  "call": [
    "call",
    "Call a function directly or prefix it with call. Both forms discard its return value."
  ],
  "get": [
    "get",
    "Call a function and store its return value in a variable or property."
  ],
  "return": [
    "return",
    "Exit the current function immediately. Supply a value to return it to the caller or omit it for an early exit."
  ],
  "parameters": [
    "Parameters and locals",
    "Parameters and local variables belong to the current call. Use self to access persistent instance properties."
  ],
  "new": [
    "new",
    "Create an instance of a class. Each instance has its own properties. Arguments follow the class name."
  ],
  "constructor": [
    "function new",
    "Flow calls the constructor when creating an instance. Use its arguments to initialize properties."
  ],
  "self": [
    "self",
    "Access the current instance. Property changes persist between calls."
  ],
  "methods": [
    "Methods",
    "Use object.method to invoke a method. Methods can receive arguments, update properties and return values."
  ],
  "event": [
    "event",
    "Declare a handler. Declaring it does not schedule it. Events and functions share the same internal representation."
  ],
  "emit": [
    "emit",
    "Queue a handler on main. The current code continues before the handler runs."
  ],
  "yield": [
    "yield",
    "Suspend a queued handler until a later scheduler step. Local variables survive. Use yield directly in the queued handler."
  ],
  "wait": [
    "wait",
    "Suspend a queued handler for a duration in seconds. Real time waits for elapsed time. Simulation advances the virtual clock."
  ],
  "after": [
    "after",
    "Schedule a handler once after a delay in seconds. The caller continues immediately."
  ],
  "every": [
    "every",
    "Schedule a recurring handler with a strictly positive period in seconds. Save its ID to cancel it later."
  ],
  "cancel": [
    "cancel",
    "Cancel a timer created with after or every. Use get when scheduling it to capture its ID."
  ],
  "shared": [
    "Shared state",
    "Handlers share persistent properties. Execution is cooperative. Other handlers may modify shared state while a task is suspended."
  ],
  "chain": [
    "Event chains",
    "One event can emit another. The runtime limits chain depth to prevent uncontrolled recursion."
  ],
  "hierarchy": [
    "Transform hierarchy",
    "Multiply the parent matrix by the local child matrix. A parent translated by 10 and scaled by 2 maps local x = 3 to world x = 16."
  ],
  "movement": [
    "Frame-independent movement",
    "Multiply speed by elapsed seconds and scale the direction by that distance. The host normally supplies delta."
  ],
  "rotation": [
    "Rotate by 90 degrees",
    "Convert degrees to radians, create a rotation about the vertical axis and rotate a direction. Floating-point rounding can leave small residual values."
  ],
  "character": [
    "Character combat",
    "Combine a constructor, instance properties, methods, conditions and a delayed attack."
  ],
  "host": [
    "External APIs",
    "The host registers functions before compilation. A host may provide engine.move or engine.createModel. The playground uses a local damage function because no game engine is attached."
  ],
  "lifecycle": [
    "VM lifecycle",
    "build compiles source. bytes exports bytecode and load imports it. start initializes the program. call invokes a main function. pump advances time. next reports the next delay and pending counts tasks. close releases the VM. This example simulates three frames."
  ],
  "limits": [
    "Resource limits",
    "Default playground limits include 2 MiB of VM memory, 64 KiB of source, 128 KiB of bytecode, 2,048 instructions, 64 classes, 128 instances, 32 call and block levels, 100,000 fuel units and 8 KiB of output per run. Calls accept up to 16 arguments. A vector, quaternion or matrix counts as one argument."
  ],
  "errors": [
    "Common errors",
    "Check the console for unknown variables, invalid arguments, unclosed blocks, division by zero or exhausted budgets. Set divisor to zero to see an error."
  ],
  "playground": [
    "Playground",
    "Write your own program and select Run."
  ],
  "math-sin": [
    "math.sin",
    "Sine of an angle in radians.\n\nget result math.sin radians"
  ],
  "math-cos": [
    "math.cos",
    "Cosine of an angle in radians.\n\nget result math.cos radians"
  ],
  "math-tan": [
    "math.tan",
    "Tangent of an angle in radians.\n\nget result math.tan radians"
  ],
  "math-sqrt": [
    "math.sqrt",
    "Square root of a nonnegative number.\n\nget result math.sqrt x"
  ],
  "math-abs": [
    "math.abs",
    "Absolute value.\n\nget result math.abs x"
  ],
  "math-floor": [
    "math.floor",
    "Round down to an integer.\n\nget result math.floor x"
  ],
  "math-ceil": [
    "math.ceil",
    "Round up to an integer.\n\nget result math.ceil x"
  ],
  "math-round": [
    "math.round",
    "Round to the nearest integer, with ties away from zero.\n\nget result math.round x"
  ],
  "math-min": [
    "math.min",
    "Return the smaller number.\n\nget result math.min a b"
  ],
  "math-max": [
    "math.max",
    "Return the larger number.\n\nget result math.max a b"
  ],
  "math-clamp": [
    "math.clamp",
    "Keep a value within the specified range.\n\nget result math.clamp value min max"
  ],
  "math-pow": [
    "math.pow",
    "Raise a base to a power.\n\nget result math.pow base exponent"
  ],
  "math-atan2": [
    "math.atan2",
    "Return the signed angle in radians for the point (x, y).\n\nget result math.atan2 y x"
  ],
  "math-radians": [
    "math.radians",
    "Convert degrees to radians.\n\nget result math.radians degrees"
  ],
  "math-degrees": [
    "math.degrees",
    "Convert radians to degrees.\n\nget result math.degrees radians"
  ],
  "math-pi": [
    "math.pi",
    "Return the constant pi.\n\nget result math.pi"
  ],
  "math-acos": [
    "math.acos",
    "Inverse cosine in radians. Input range [-1, 1].\n\nget result math.acos x"
  ],
  "math-asin": [
    "math.asin",
    "Inverse sine in radians. Input range [-1, 1].\n\nget result math.asin x"
  ],
  "math-atan": [
    "math.atan",
    "Inverse tangent in radians.\n\nget result math.atan x"
  ],
  "math-mod": [
    "math.mod",
    "Floating-point remainder. The divisor must be nonzero.\n\nget result math.mod x divisor"
  ],
  "math-vec2": [
    "math.vec2",
    "Create a vector with z set to zero.\n\nget result math.vec2 x y"
  ],
  "math-vec3": [
    "math.vec3",
    "Create a three-component vector.\n\nget result math.vec3 x y z"
  ],
  "math-add": [
    "math.add",
    "Add two vectors component by component.\n\nget result math.add a b"
  ],
  "math-sub": [
    "math.sub",
    "Subtract vector b from vector a.\n\nget result math.sub a b"
  ],
  "math-scale": [
    "math.scale",
    "Multiply each component by the same scalar.\n\nget result math.scale vector factor"
  ],
  "math-multiply": [
    "math.multiply",
    "Multiply corresponding vector components.\n\nget result math.multiply a b"
  ],
  "math-dot": [
    "math.dot",
    "Return the scalar dot product.\n\nget result math.dot a b"
  ],
  "math-cross": [
    "math.cross",
    "Return the cross product of two vectors.\n\nget result math.cross a b"
  ],
  "math-length": [
    "math.length",
    "Compute the Euclidean length.\n\nget result math.length vector"
  ],
  "math-normalize": [
    "math.normalize",
    "Return a unit vector. The input must be nonzero.\n\nget result math.normalize vector"
  ],
  "math-distance": [
    "math.distance",
    "Compute the distance between two points.\n\nget result math.distance a b"
  ],
  "math-lerp": [
    "math.lerp",
    "Interpolate linearly from a at zero to b at one.\n\nget result math.lerp a b t"
  ],
  "math-component": [
    "math.component",
    "Read x, y or z at index 0, 1 or 2.\n\nget result math.component vector index"
  ],
  "math-reflect": [
    "math.reflect",
    "Reflect a direction across a plane with a nonzero normal.\n\nget result math.reflect direction normal"
  ],
  "math-quat": [
    "math.quat",
    "Create a quaternion. The identity is 0 0 0 1.\n\nget result math.quat x y z w"
  ],
  "math-euler": [
    "math.euler",
    "Convert Euler angles in radians to a quaternion.\n\nget result math.euler x y z"
  ],
  "math-toEuler": [
    "math.toEuler",
    "Return Euler angles in radians. Different triples can represent the same orientation.\n\nget result math.toEuler quaternion"
  ],
  "math-quatMul": [
    "math.quatMul",
    "Compose two quaternions. Order matters.\n\nget result math.quatMul a b"
  ],
  "math-quatNormalize": [
    "math.quatNormalize",
    "Normalize a nonzero quaternion.\n\nget result math.quatNormalize q"
  ],
  "math-quatInverse": [
    "math.quatInverse",
    "Return the inverse quaternion.\n\nget result math.quatInverse q"
  ],
  "math-rotate": [
    "math.rotate",
    "Rotate a vector by a quaternion.\n\nget result math.rotate quaternion vector"
  ],
  "math-slerp": [
    "math.slerp",
    "Interpolate orientations on the unit sphere.\n\nget result math.slerp a b t"
  ],
  "math-axisAngle": [
    "math.axisAngle",
    "Construct a rotation about a nonzero axis.\n\nget result math.axisAngle axis radians"
  ],
  "math-quatElement": [
    "math.quatElement",
    "Read x, y, z or w at indices 0 through 3.\n\nget result math.quatElement q index"
  ],
  "math-identity": [
    "math.identity",
    "Create a 4 by 4 identity matrix.\n\nget result math.identity"
  ],
  "math-matrix": [
    "math.matrix",
    "Supply 16 entries in column-major order. The example translates by (4, 5, 6).\n\nget result math.matrix m00 m10 m20 m30 m01 m11 m21 m31 m02 m12 m22 m32 m03 m13 m23 m33"
  ],
  "math-translation": [
    "math.translation",
    "Build a translation matrix from a vector.\n\nget result math.translation offset"
  ],
  "math-rotation": [
    "math.rotation",
    "Build a rotation matrix from a quaternion.\n\nget result math.rotation quaternion"
  ],
  "math-scaling": [
    "math.scaling",
    "Build a matrix from three scale factors.\n\nget result math.scaling factors"
  ],
  "math-trs": [
    "math.trs",
    "Compose translation, quaternion rotation and scale as T × R × S.\n\nget result math.trs position rotation scale"
  ],
  "math-mul": [
    "math.mul",
    "Multiply matrices. Use parent times child for a hierarchy.\n\nget result math.mul left right"
  ],
  "math-transform": [
    "math.transform",
    "Transform a point including translation.\n\nget result math.transform matrix point"
  ],
  "math-direction": [
    "math.direction",
    "Transform a direction without translation.\n\nget result math.direction matrix vector"
  ],
  "math-inverse": [
    "math.inverse",
    "Invert a nonsingular matrix.\n\nget result math.inverse matrix"
  ],
  "math-transpose": [
    "math.transpose",
    "Exchange rows and columns.\n\nget result math.transpose matrix"
  ],
  "math-element": [
    "math.element",
    "Read a matrix entry. Both indices start at zero.\n\nget result math.element matrix row column"
  ],
  "math-transform2D": [
    "math.transform2D",
    "Combine 2D translation, rotation and scaling.\n\nget result math.transform2D x y radians sx sy"
  ],
  "math-perspective": [
    "math.perspective",
    "Build a perspective matrix using vertical field of view in radians and width divided by height.\n\nget result math.perspective fovY aspect near far"
  ],
  "math-ortho": [
    "math.ortho",
    "Build an orthographic projection from six clipping planes.\n\nget result math.ortho left right bottom top near far"
  ],
  "math-lookAt": [
    "math.lookAt",
    "Build a view matrix from the camera position, target and up direction.\n\nget result math.lookAt eye target up"
  ],
  "math-project": [
    "math.project",
    "Transform a point and divide by its homogeneous w coordinate.\n\nget result math.project matrix point"
  ]
}

;function language(items, refresh) {
    const groups = {
        'Données': 'Data',
        'Arithmétique': 'Arithmetic',
        'Comparaisons': 'Comparisons',
        'Contrôle': 'Control flow',
        'Fonctions': 'Functions',
        'Objets': 'Objects',
        'Événements': 'Events',
        'Scalaires': 'Scalars',
        'Vecteurs': 'Vectors',
        'Matrices': 'Matrices',
        'Exemples pratiques': 'Practical examples',
        'Intégration': 'Integration',
        'Référence': 'Reference',
        'Atelier': 'Workspace'
    }

    const get = selector => document.querySelector(selector)

    const button = get('#language')

    const original = items.map(item => ({
        ...item
    }))

    function apply() {
        const fr = flowLang === 'fr'

        document.documentElement.lang = flowLang

        button.textContent = fr ? 'EN' : 'FR'

        button.title = fr
            ? 'Switch to English'
            : 'Passer en français'

        button.setAttribute(
            'aria-label',
            button.title
        )

        const labels = [
            [
                'header a[href="#playground"]',
                'Playground',
                'Éditeur libre'
            ],
            [
                'nav',
                'Contents',
                'Sommaire',
                'aria-label'
            ],
            [
                '#menu > summary',
                'Contents',
                'Sommaire'
            ],
            [
                '#filter',
                'Search…',
                'Rechercher…',
                'placeholder'
            ],
            [
                '#filter',
                'Search lessons',
                'Rechercher une fiche',
                'aria-label'
            ],
            [
                '#views',
                'View',
                'Affichage',
                'aria-label'
            ],
            [
                '#answer h2',
                'Expected output',
                'Résultat attendu'
            ],
            [
                '.work',
                'Workspace',
                'Atelier',
                'aria-label'
            ],
            [
                '#reset',
                'Reset',
                'Rétablir'
            ],
            [
                '#mode',
                'Execution mode',
                'Mode d’exécution',
                'aria-label'
            ],
            [
                'option[value="real"]',
                'Real time',
                'Temps réel'
            ],
            [
                '#run',
                'Ctrl / Cmd + Enter',
                'Ctrl / Cmd + Entrée',
                'title'
            ],
            [
                '#source',
                'Flow code',
                'Code Flow',
                'aria-label'
            ],
            [
                'meta[name="description"]',
                'Interactive Flow documentation.',
                'Documentation interactive du langage Flow.',
                'content'
            ]
        ]

        for (const [selector, en, french, attribute] of labels) {
            const node = get(selector)

            if (!node) continue

            const value = fr ? french : en

            if (attribute) {
                node.setAttribute(attribute, value)
            } else {
                node.textContent = value
            }
        }

        items.forEach((item, index) => {
            const base = original[index]

            Object.assign(item, base)

            if (fr || !flowEnglish[item.id]) {
                return
            }

            const [title, description] = flowEnglish[item.id]

            item.group = groups[base.group] || base.group

            item.title = title
            item.searchTitle = title
            item.description = description
        })

        for (const id of ['run', 'status']) {
            const node = get('#' + id)

            const key = Object.keys(flowLabels).find(
                name => [
                    name,
                    flowLabels[name]
                ].includes(node.textContent.trim())
            )

            if (key) {
                node.textContent = flowText(key)
            }
        }
    }

    apply()

    button.onclick = () => {
        flowLang = flowLang === 'en' ? 'fr' : 'en'

        try {
            localStorage.setItem(
                'flow.lang',
                flowLang
            )
        } catch {
            // Storage may be unavailable.
        }

        apply()

        refresh()
    }
}
