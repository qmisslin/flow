// Flow runtime profiles
#include "flow.h"
#include <stdint.h>
#include <limits.h>

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <setjmp.h>

typedef FlowValue V;

enum {
    MOD,
    FN,
    IF,
    ELSE,
    WHILE,
    END,
    NEW,
    RET,
    SET,
    PRINT,
    ADD,
    SUB,
    MUL,
    DIV,
    GT,
    GE,
    LT,
    LE,
    EQ,
    CALL,
    GET
};

static const char *ops[] = {
    "#",
    "function",
    "if",
    "else",
    "while",
    "end",
    "new",
    "return",
    "set",
    "print",
    "add",
    "sub",
    "mul",
    "div",
    "gt",
    "ge",
    "lt",
    "le",
    "eq",
    "call",
    "get"
};

static const char *longOps[] = {
    "add",
    "subtract",
    "multiply",
    "divide",
    "greaterThan",
    "greaterOrEqual",
    "lessThan",
    "lessOrEqual",
    "equal"
};

typedef struct {
    int op;
    int n;
    int line;
    int jump;
    char *a[10];
} Ins;

typedef struct {
    char *name;
    int start;
    int stop;
} Class;

typedef struct {
    char name[64];
    int n;
    unsigned cost;
    char signature[10];
    char result;
    FlowCallback fn;
    void *user;
} Api;

typedef struct {
    int n;
    char **key;
    V *val;
} Scope;

typedef struct {
    int cls;
    Scope fields;
} Object;

struct Flow {
    FlowConfig cfg;

    int running;
    int freeHead;

    int *links;

    char *scratch;

    unsigned hosts;

    unsigned char *bin;

    size_t size;

    Ins *code;
    Class *classes;
    Api *api;
    Object *objects;
    Scope *locals;

    int *stack;

    char *out;
    char *strings;

    char err[128];

    int count;
    int nc;
    int na;
    int entry;
    int ready;
    int line;
    int used;
    int busy;

    unsigned fuel;



    size_t len;
    size_t top;

    jmp_buf trap;
};

#define EQS(a,b) (strcmp((a),(b)) == 0)

#define REQUIRE(x,msg) do { if (!(x)) fail(v,msg); } while (0)

// Error handling

static void fail(Flow *v, const char *msg) {
    snprintf(
        v->err,
        sizeof v->err,
        "Line %d: %s",
        v->line,
        msg
    );

    longjmp(v->trap, 1);
}

// Identifier validation

static int digit(char c) {
    return c >= '0' && c <= '9';
}

static int alpha(char c) {
    return (c >= 'a' && c <= 'z')
        || (c >= 'A' && c <= 'Z');
}

static int id(const char *s) {
    if (!s || !alpha(*s)) return 0;

    while (alpha(*s) || digit(*s)) s++;

    return !*s;
}

static int path(const char *s) {
    if (!alpha(*s)) return 0;

    while (alpha(*s) || digit(*s)) s++;

    return !*s || (*s == '.' && id(s + 1));
}

// Host API

static int apiIndex(Flow *v, const char *s) {
    for (int j = 0; j < v->na; j++) {
        if (EQS(v->api[j].name, s)) return j;
    }

    return -1;
}

FlowConfig flow_defaults(void) {
    return (FlowConfig){
        .memory = 2097152,
        .source = 65536,
        .binary = 131072,
        .code = 2048,
        .classes = 64,
        .bindings = 64,
        .objects = 128,
        .slots = 64,
        .calls = 32,
        .blocks = 32,
        .output = 8192,
        .strings = 8192,
        .fuel = 100000,
        .hosts = 4096
    };
}

static size_t layout(Flow *v, FlowConfig c) {
    if (
        !c.source ||
        c.binary < 5 ||
        !c.code ||
        !c.classes ||
        !c.objects ||
        !c.slots ||
        !c.calls ||
        c.calls > 64 ||
        !c.blocks ||
        !c.output ||
        c.memory > INT_MAX
    ) {
        return 0;
    }

    size_t at = sizeof(Flow);

    size_t align = _Alignof(max_align_t);

    if (
        at > c.memory ||
        c.objects > INT_MAX - c.calls
    ) {
        return 0;
    }

    size_t scopes = (size_t)c.objects + c.calls;

    if (c.slots > c.memory / scopes) {
        return 0;
    }

    size_t cells = scopes * c.slots;

    char **keys = NULL;

    V *values = NULL;

#define PART(field,count,type) do { \
    at = (at + align - 1) / align * align; \
    if (at > c.memory || (count) > (c.memory - at) / sizeof(type)) return 0; \
    if (v) field = (type *)((unsigned char *)v + at); \
    at += (size_t)(count) * sizeof(type); \
} while (0)

    PART(v->code, c.code, Ins);
    PART(v->classes, c.classes, Class);
    PART(v->objects, c.objects, Object);
    PART(v->locals, c.calls, Scope);
    PART(v->stack, c.blocks, int);
    PART(v->api, c.bindings, Api);

    PART(keys, cells, char *);
    PART(values, cells, V);

    PART(v->bin, c.binary, unsigned char);
    PART(v->out, c.output, char);
    PART(v->strings, c.strings, char);
    PART(v->scratch, c.strings, char);
    PART(v->links, c.objects, int);

#undef PART

    if (v) {
        v->cfg = c;

        for (size_t j = 0; j < scopes; j++) {
            Scope *s = j < c.objects
                ? &v->objects[j].fields
                : &v->locals[j - c.objects];

            s->key = keys + j * c.slots;
            s->val = values + j * c.slots;
        }
    }

    return at;
}

size_t flow_required(FlowConfig config) {
    return layout(NULL, config);
}

Flow *flow_open(FlowConfig config) {
    size_t size = layout(NULL, config);

    if (!size) return NULL;

    Flow *v = calloc(1, size);

    if (v) layout(v, config);

    return v;
}

Flow *flow_create(void) {
    return flow_open(flow_defaults());
}

void flow_destroy(Flow *v) {
    if (v && !v->busy) free(v);
}

const char *flow_message(const Flow *v) {
    return v ? v->err : "No VM";
}

int flow_bind(
    Flow *v,
    const char *s,
    int n,
    FlowCallback fn,
    void *user
) {
    if (
        !v ||
        v->busy ||
        !s ||
        !fn ||
        (unsigned)v->na >= v->cfg.bindings || v->ready ||
        n < 0 ||
        n > 9 ||
        strlen(s) >= 64 ||
        strncmp(s, "engine.", 7) ||
        !id(s + 7) ||
        apiIndex(v, s) >= 0
    ) {
        return 0;
    }

    Api *a = &v->api[v->na++];

    strcpy(a->name, s);

    a->n = n;
    a->cost = 0;
    a->result = '*';
    memset(a->signature, '*', n);
    a->fn = fn;
    a->user = user;

    return 1;
}

// Symbol resolution

static int cls(Flow *v, const char *s) {
    for (int j = 0; j < v->nc; j++) {
        if (EQS(v->classes[j].name, s)) return j;
    }

    return -1;
}

static int method(Flow *v, int m, const char *s) {
    Class c = v->classes[m];

    for (int j = c.start; j < c.stop; j++) {
        if (
            v->code[j].op == FN &&
            EQS(v->code[j].a[0], s)
        ) {
            return j;
        }
    }

    return -1;
}

static int opcode(const char *s) {
    for (int j = 0; j <= GET; j++) {
        if (EQS(ops[j], s)) return j;
    }

    for (int j = ADD; j <= EQ; j++) {
        if (EQS(longOps[j - ADD], s)) return j;
    }

    return CALL;
}

// Bytecode generation

static void emit(Flow *v, int b) {
    REQUIRE(
        v->size < v->cfg.binary,
        "Bytecode limit"
    );

    v->bin[v->size++] = (unsigned char)b;
}

static void compile(
    Flow *v,
    const char *s,
    size_t size
) {
    REQUIRE(
        s && size <= v->cfg.source && !memchr(s, 0, size),
        "Source limit or NUL"
    );

    const char *end = s + size;

    int comment = 0;

    memcpy(v->bin, "FLW1", 4);

    v->size = 4;

    for (v->line = 1; s < end; v->line++) {
        int n = 0;

        char word[11][256];

        while (s < end && *s != '\n') {
            if (comment) {
                if (*s++ == ')') comment = 0;

                continue;
            }

            if (*s == '(') {
                comment = 1;
                s++;

                continue;
            }

            if (strchr(" \t\r", *s)) {
                s++;

                continue;
            }

            REQUIRE(n < 11, "Too many tokens");

            const char *start = s;

            if (*s == 39) {
                REQUIRE(
                    end - s >= 2 && s[1] == 39,
                    "Expected two apostrophes"
                );

                s += 2;

                while (
                    end - s >= 2 &&
                    *s != '\n' &&
                    !(s[0] == 39 && s[1] == 39)
                ) {
                    s++;
                }

                REQUIRE(
                    end - s >= 2 &&
                    s[0] == 39 &&
                    s[1] == 39,
                    "Unclosed string"
                );

                s += 2;

                REQUIRE(
                    s == end || strchr(" \t\r\n(", *s),
                    "Missing space"
                );
            } else {
                while (
                    s < end &&
                    !strchr(" \t\r\n(", *s)
                ) {
                    REQUIRE(
                        *s != ')' && *s != 39,
                        "Unexpected delimiter"
                    );

                    s++;
                }
            }

            size_t len = (size_t)(s - start);

            REQUIRE(len <= 255, "Token limit");

            memcpy(word[n], start, len);

            word[n++][len] = 0;
        }

        if (s < end) s++;

        if (!n) continue;

        int op = opcode(word[0]);

        int k = op == CALL && !EQS(word[0], "call")
            ? 0
            : 1;

        REQUIRE(n - k <= 10, "Argument limit");

        REQUIRE(v->line <= 65535, "Line limit");
        emit(v, op);
        emit(v, n - k);
        emit(v, v->line);
        emit(v, v->line >> 8);

        for (; k < n; k++) {
            char *p = word[k];

            if (*p == 39) p[strlen(p) - 2] = 0;

            do {
                emit(v, *p);
            } while (*p++);
        }
    }

    REQUIRE(!comment, "Unclosed comment");

    emit(v, 255);
}

// Bytecode validation and linking

static int linkCode(Flow *v) {
    unsigned char *p = v->bin + 4;
    unsigned char *end = v->bin + v->size;

    int *stack = v->stack;
    int depth = 0;

    v->count = 0;
    v->nc = 0;

    REQUIRE(
        v->size >= 5 && !memcmp(v->bin, "FLW1", 4),
        "Bad header"
    );

    while (p < end && *p != 255) {
        REQUIRE(
            end - p >= 4 && (unsigned)v->count < v->cfg.code,
            "Code limit or truncation"
        );

        int pc = v->count++;

        Ins *i = &v->code[pc];

        int op = p[0];
        int n = p[1];

        v->line = p[2] + 256 * p[3];

        p += 4;

        REQUIRE(
            op <= GET && n <= 10 && v->line,
            "Bad instruction"
        );

        *i = (Ins){
            .op = op,
            .n = n,
            .line = v->line
        };

        for (int j = 0; j < n; j++) {
            unsigned char *z = memchr(
                p,
                0,
                (size_t)(end - p)
            );

            REQUIRE(
                z && z > p && z - p <= 255,
                "Bad token"
            );

            i->a[j] = (char *)p;

            p = z + 1;
        }

        char **a = i->a;

        if (op == MOD) {
            REQUIRE(
                !depth && n == 1 && id(a[0]),
                "Invalid module"
            );

            REQUIRE(
                (unsigned)v->nc < v->cfg.classes && cls(v, a[0]) < 0,
                "Duplicate or excess module"
            );

            if (v->nc) {
                v->classes[v->nc - 1].stop = pc;
            }

            v->classes[v->nc++] = (Class){
                a[0],
                pc + 1,
                pc + 1
            };

            continue;
        }

        REQUIRE(v->nc, "Missing module");

        if (op == FN || op == IF || op == WHILE) {
            REQUIRE((unsigned)depth < v->cfg.blocks, "Block limit");

            if (op == FN) {
                REQUIRE(
                    !depth && n,
                    "Invalid function"
                );

                v->classes[v->nc - 1].stop = pc;

                REQUIRE(
                    method(v, v->nc - 1, a[0]) < 0,
                    "Duplicate function"
                );

                for (int j = 0; j < n; j++) {
                    REQUIRE(
                        id(a[j]),
                        "Invalid signature"
                    );

                    for (int k = 1; k < j; k++) {
                        REQUIRE(
                            !EQS(a[j], a[k]),
                            "Duplicate parameter"
                        );
                    }
                }
            } else {
                REQUIRE(n == 1, "Expected condition");
            }

            stack[depth++] = pc;
        } else if (op == ELSE || op == END) {
            REQUIRE(
                depth && !n,
                "Unexpected delimiter"
            );

            int top = stack[--depth];

            Ins *b = &v->code[top];

            b->jump = pc + 1;

            if (op == ELSE) {
                REQUIRE(b->op == IF, "Unexpected else");

                stack[depth++] = pc;
            } else if (b->op == WHILE) {
                i->jump = top + 1;
            }
        } else if (op == RET) {
            REQUIRE(
                depth &&
                v->code[stack[0]].op == FN &&
                n <= 1,
                "Invalid return"
            );
        } else if (op == GET || op == NEW) {
            REQUIRE(n >= 2, "Missing arguments");
        } else if (op == CALL) {
            REQUIRE(n, "Missing function");
        } else {
            REQUIRE(
                n == (op == SET ? 2 : op == PRINT ? 1 : 3),
                "Wrong arity"
            );
        }

        if (
            op == NEW ||
            op == GET ||
            op == SET ||
            (op >= ADD && op <= EQ)
        ) {
            REQUIRE(path(a[0]), "Invalid target");
        }
    }

    REQUIRE(
        p < end && p == end - 1 && !depth,
        "Truncated or unclosed block"
    );

    v->entry = cls(v, "main");

    REQUIRE(v->entry >= 0, "Missing main");

    v->classes[v->nc - 1].stop = v->count;

    for (int m = 0; m < v->nc; m++) {
        Class c = v->classes[m];

        for (int j = c.start; j < c.stop; j++) {
            Ins *i = &v->code[j];

            v->line = i->line;

            if (i->op == NEW) {
                i->jump = cls(v, i->a[1]);

                REQUIRE(
                    i->jump >= 0,
                    "Unknown module"
                );

                int f = method(v, i->jump, "new");

                REQUIRE(
                    i->n - 2 == (f < 0 ? 0 : v->code[f].n - 1),
                    "Constructor arity"
                );
            }

            if (i->op != CALL && i->op != GET) {
                continue;
            }

            int k = i->op == GET;

            char *s = i->a[k];

            REQUIRE(path(s), "Invalid call");

            if (!strncmp(s, "engine.", 7)) {
                int h = apiIndex(v, s);

                REQUIRE(h >= 0, "Unknown API");

                REQUIRE(
                    v->api[h].n == i->n - k - 1,
                    "Wrong API arity"
                );

                i->jump = h + 1;
            } else if (
                !strchr(s, '.') ||
                !strncmp(s, "self.", 5)
            ) {
                int f = method(
                    v,
                    m,
                    strchr(s, '.') ? s + 5 : s
                );

                REQUIRE(f >= 0, "Unknown function");

                REQUIRE(
                    v->code[f].n == i->n - k,
                    "Wrong arity"
                );
            }
        }
    }

    v->ready = 1;

    return v->count;
}

// Compiler public API

static int prepare(
    Flow *v,
    const void *data,
    size_t size,
    int binary
) {
    if (!v || v->busy) return -1;

    v->ready = 0;
    v->running = 0;
    v->err[0] = 0;
    v->line = 1;

    if (setjmp(v->trap)) return -1;

    if (binary) {
        REQUIRE(
            data && size <= v->cfg.binary,
            "Bytecode limit"
        );

        memmove(v->bin, data, size);

        v->size = size;
    } else {
        compile(v, data, size);
    }

    return linkCode(v);
}

int flow_build(
    Flow *v,
    const char *s,
    size_t n
) {
    return prepare(v, s, n, 0);
}

int flow_load(
    Flow *v,
    const void *p,
    size_t n
) {
    return prepare(v, p, n, 1);
}

const unsigned char *flow_bytes(
    const Flow *v,
    size_t *n
) {
    if (n) {
        *n = v && v->ready ? v->size : 0;
    }

    return v && v->ready ? v->bin : NULL;
}

// Memory management

static V *slot(
    Flow *v,
    Scope *s,
    char *key,
    int write
) {
    REQUIRE(id(key), "Invalid name");

    for (int j = 0; j < s->n; j++) {
        if (EQS(s->key[j], key)) {
            return &s->val[j];
        }
    }

    REQUIRE(write, "Unknown variable");
    REQUIRE((unsigned)s->n < v->cfg.slots, "Variable limit");

    s->key[s->n] = key;

    return &s->val[s->n++];
}

static int receiver(
    Flow *v,
    Scope *s,
    int self,
    char *key
) {
    char name[256];

    size_t n = strcspn(key, ".");

    memcpy(name, key, n);

    name[n] = 0;

    if (EQS(name, "self")) return self;

    V x = *slot(v, s, name, 0);

    REQUIRE(
        x.type == FLOW_OBJECT,
        "Expected instance"
    );

    return (int)x.number;
}

static V *ref(
    Flow *v,
    Scope *s,
    int self,
    char *key,
    int write
) {
    char *dot = strchr(key, '.');

    if (!dot) return slot(v, s, key, write);

    int o = receiver(v, s, self, key);

    return slot(
        v,
        &v->objects[o].fields,
        dot + 1,
        write
    );
}

// Value resolution

static V num(Flow *v, double x) {
    REQUIRE(isfinite(x), "Invalid number");

    return (V){FLOW_NUMBER, x, NULL};
}

static V readVal(
    Flow *v,
    Scope *s,
    int self,
    char *a
) {
    if (*a == 39 && a[1] == 39) {
        return (V){FLOW_STRING, 0, a + 2};
    }

    if (EQS(a, "null")) {
        return (V){0};
    }

    if (EQS(a, "self")) {
        return (V){FLOW_OBJECT, self, NULL};
    }

    if (EQS(a, "true") || EQS(a, "false")) {
        return (V){
            FLOW_BOOL,
            EQS(a, "true"),
            NULL
        };
    }

    if (digit(*a) || *a == '-') {
        char *end;

        double x = strtod(a, &end);

        REQUIRE(
            !*end && end != a,
            "Invalid number"
        );

        return num(v, x);
    }

    return *ref(v, s, self, a, 0);
}

// Arithmetic and comparison

static V calc(Flow *v, int op, V a, V b) {
    double x = a.number;
    double y = b.number;

    if (op == EQ) {
        return (V){
            FLOW_BOOL,
            a.type == b.type &&
                (a.type == FLOW_STRING
                    ? EQS(a.text, b.text)
                    : x == y),
            NULL
        };
    }

    REQUIRE(
        a.type == FLOW_NUMBER &&
        b.type == FLOW_NUMBER,
        "Expected numbers"
    );

    if (op == ADD) return num(v, x + y);
    if (op == SUB) return num(v, x - y);
    if (op == MUL) return num(v, x * y);

    if (op == DIV) {
        REQUIRE(y != 0, "Division by zero");

        return num(v, x / y);
    }

    return (V){
        FLOW_BOOL,
        op == GT ? x > y
            : op == GE ? x >= y
            : op == LT ? x < y
            : x <= y,
        NULL
    };
}

// Output

static void printVal(Flow *v, V x) {
    char buf[64];

    snprintf(
        buf,
        sizeof buf,
        "%.15g",
        x.number
    );

    const char *s = x.type == FLOW_STRING
        ? x.text
        : x.type == FLOW_NUMBER
        ? buf
        : x.type == FLOW_BOOL
        ? (x.number ? "true" : "false")
        : x.type == FLOW_OBJECT
        ? "instance"
        : "null";

    size_t left = v->cfg.output - v->len;

    int n = snprintf(
        v->out + v->len,
        left,
        "%s\n",
        s
    );

    REQUIRE(
        n >= 0 && (size_t)n < left,
        "Output limit"
    );

    v->len += (size_t)n;
}

// Host callback registration

int flow_register(
    Flow *v,
    const char *name,
    const char *sig,
    char result,
    unsigned cost,
    FlowCallback fn,
    void *user
) {
    if (
        !sig ||
        !result ||
        !strchr("nsbv", result)
    ) {
        return 0;
    }

    size_t n = strlen(sig);

    if (
        n > 9 ||
        strspn(sig, "nsbv") != n ||
        !flow_bind(v, name, (int)n, fn, user)
    ) {
        return 0;
    }

    Api *a = &v->api[v->na - 1];

    strcpy(a->signature, sig);

    a->result = result;
    a->cost = cost;

    return 1;
}

static char kind(V x) {
    switch (x.type) {
        case FLOW_NULL:
            return 'v';

        case FLOW_BOOL:
            return 'b';

        case FLOW_STRING:
            return 's';

        case FLOW_NUMBER:
            return 'n';

        default:
            return 0;
    }
}

static V copyIn(Flow *v, V x) {
    REQUIRE(kind(x), "Invalid host value");

    if (x.type == FLOW_NULL) {
        return (V){0};
    }

    if (x.type == FLOW_NUMBER) {
        return num(v, x.number);
    }

    if (x.type == FLOW_BOOL) {
        REQUIRE(
            x.number == 0 || x.number == 1,
            "Invalid boolean"
        );

        return (V){
            FLOW_BOOL,
            x.number,
            NULL
        };
    }

    REQUIRE(x.text, "Missing string");

    size_t left = v->cfg.strings - v->top;

    REQUIRE(left > 4, "String limit");

    size_t n = 0;

    while (n < left - 4 && x.text[n]) n++;

    REQUIRE(n < left - 4, "String limit");

    char *dst = v->strings + v->top;

    memset(dst, 0, 4);

    memcpy(dst + 4, x.text, n + 1);

    v->top += n + 5;

    return (V){
        FLOW_STRING,
        0,
        dst + 4
    };
}

static V invoke(
    Flow *v,
    int index,
    V *args,
    int n
) {
    Api *a = &v->api[index];

    REQUIRE(v->hosts, "Host call limit");

    REQUIRE(
        v->fuel >= a->cost,
        "Instruction limit"
    );

    for (int j = 0; j < n; j++) {
        char k = kind(args[j]);

        REQUIRE(
            k && (
                a->signature[j] == '*' ||
                a->signature[j] == k
            ),
            "Host failure: argument type"
        );
    }

    v->hosts--;

    v->fuel -= a->cost;

    V r = {0};

    REQUIRE(
        a->fn(a->user, args, n, &r),
        "Host failure"
    );

    REQUIRE(
        a->result == '*' ||
        a->result == kind(r),
        "Host result type"
    );

    return copyIn(v, r);
}

// Garbage collection between host calls

static void collect(Flow *v) {
    for (int j = 0; j < v->used; j++) {
        v->links[j] = -2;
    }

    v->links[0] = -1;

    int head = 0;

    size_t top = 0;

    while (head >= 0) {
        Scope *s = &v->objects[head].fields;

        head = v->links[head];

        for (int j = 0; j < s->n; j++) {
            V *x = &s->val[j];

            if (x->type == FLOW_OBJECT) {
                int o = (int)x->number;

                if (v->links[o] == -2) {
                    v->links[o] = head;
                    head = o;
                }
            } else if (x->type == FLOW_STRING) {
                uintptr_t off =
                    (uintptr_t)x->text -
                    (uintptr_t)v->strings;

                if (off >= v->top) continue;

                uint32_t dest;

                char *hdr = v->strings + off - 4;

                memcpy(&dest, hdr, 4);

                if (!dest) {
                    size_t n = strlen(x->text) + 5;

                    REQUIRE(
                        n <= v->cfg.strings - top,
                        "String limit"
                    );

                    memcpy(
                        v->scratch + top,
                        hdr,
                        n
                    );

                    dest = (uint32_t)(top + 4);

                    memcpy(hdr, &dest, 4);

                    top += n;
                }

                x->text = v->scratch + dest;
            }
        }
    }

    char *old = v->strings;

    v->strings = v->scratch;
    v->scratch = old;
    v->top = top;

    v->freeHead = -1;

    for (int j = v->used - 1; j > 0; j--) {
        if (v->links[j] != -2) continue;

        v->links[j] = v->freeHead;

        v->freeHead = j;
    }
}

// Virtual machine

static V execute(
    Flow *v,
    int self,
    int f,
    V *args,
    int n,
    int d
) {
    REQUIRE((unsigned)d < v->cfg.calls, "Call limit");

    int m = v->objects[self].cls;

    Scope *s = &v->objects[self].fields;

    int pc = v->classes[m].start;
    int stop = v->classes[m].stop;

    if (f >= 0) {
        Ins *fn = &v->code[f];

        REQUIRE(
            n == fn->n - 1,
            "Wrong arity"
        );

        s = &v->locals[d];

        s->n = 0;

        for (int j = 0; j < n; j++) {
            *slot(v, s, fn->a[j + 1], 1) = args[j];
        }

        pc = f + 1;
        stop = fn->jump - 1;
    }

    while (pc < stop) {
        Ins *i = &v->code[pc++];

        v->line = i->line;

        REQUIRE(v->fuel, "Instruction limit");

        v->fuel--;

        char **a = i->a;

        int op = i->op;

        if (op == FN || op == ELSE) {
            pc = i->jump;

            continue;
        }

        if (op == END) {
            if (i->jump) pc = i->jump - 1;

            continue;
        }

        if (op == RET) {
            return i->n
                ? readVal(v, s, self, a[0])
                : (V){0};
        }

        if (op == IF || op == WHILE) {
            V x = readVal(v, s, self, a[0]);

            REQUIRE(
                x.type == FLOW_BOOL,
                "Expected boolean"
            );

            if (!x.number) pc = i->jump;

            continue;
        }

        if (op == PRINT) {
            printVal(
                v,
                readVal(v, s, self, a[0])
            );

            continue;
        }

        V r = {0};

        if (op == SET) {
            r = readVal(v, s, self, a[1]);
        } else if (op >= ADD && op <= EQ) {
            V x = readVal(v, s, self, a[1]);

            r = calc(
                v,
                op,
                x,
                readVal(v, s, self, a[2])
            );
        } else {
            int k = op == CALL ? 0 : 1;

            char *name = a[k++];

            V params[10] = {0};

            int argc = i->n - k;

            for (int j = 0; j < argc; j++) {
                params[j] = readVal(
                    v,
                    s,
                    self,
                    a[k + j]
                );
            }

            if (op == NEW) {
                int o = v->freeHead;

                if (o < 0) {
                    REQUIRE(
                        (unsigned)v->used < v->cfg.objects,
                        "Instance limit"
                    );

                    o = v->used++;
                } else {
                    v->freeHead = v->links[o];
                }

                v->objects[o].cls = i->jump;
                v->objects[o].fields.n = 0;

                int ctor = method(v, i->jump, "new");

                execute(
                    v,
                    o,
                    -1,
                    NULL,
                    0,
                    d + 1
                );

                if (ctor >= 0) {
                    execute(
                        v,
                        o,
                        ctor,
                        params,
                        argc,
                        d + 1
                    );
                }

                r = (V){FLOW_OBJECT, o, NULL};
            } else if (i->jump) {
                r = invoke(
                    v,
                    i->jump - 1,
                    params,
                    argc
                );
            } else {
                char *dot = strchr(name, '.');

                int o = dot
                    ? receiver(v, s, self, name)
                    : self;

                int fn = method(
                    v,
                    v->objects[o].cls,
                    dot ? dot + 1 : name
                );

                REQUIRE(
                    fn >= 0,
                    "Unknown method"
                );

                r = execute(
                    v,
                    o,
                    fn,
                    params,
                    argc,
                    d + 1
                );
            }

            v->line = i->line;

            if (op == CALL) continue;
        }

        *ref(v, s, self, a[0], 1) = r;
    }

    return (V){0};
}

// Persistent runtime

static const char *dispatch(
    Flow *v,
    const char *name,
    const V *args,
    int n,
    unsigned budget
) {
    if (!v || v->busy) return NULL;

    if (setjmp(v->trap)) {
        v->busy = 0;
        v->running = 0;

        return NULL;
    }

    v->line = 0;

    REQUIRE(v->ready, "No compiled program");

    v->busy = 1;

    v->fuel = budget < v->cfg.fuel
        ? budget
        : v->cfg.fuel;

    v->hosts = v->cfg.hosts;

    v->len = 0;

    v->out[0] = 0;
    v->err[0] = 0;

    if (!name) {
        v->used = 1;
        v->freeHead = -1;
        v->top = 0;

        v->objects[0].cls = v->entry;
        v->objects[0].fields.n = 0;

        execute(v, 0, -1, NULL, 0, 0);
    } else {
        REQUIRE(
            v->running,
            "Start main first"
        );

        REQUIRE(
            n >= 0 && n <= 9 && (!n || args),
            "Invalid arguments"
        );

        int f = method(v, v->entry, name);

        REQUIRE(f >= 0, "Unknown entry");

        REQUIRE(
            v->code[f].n == n + 1,
            "Wrong arity"
        );

        collect(v);

        V local[9];

        for (int j = 0; j < n; j++) {
            local[j] = copyIn(v, args[j]);
        }

        execute(v, 0, f, local, n, 0);
    }

    v->running = 1;
    v->busy = 0;

    return v->out;
}

const char *flow_execute(
    Flow *v,
    unsigned budget
) {
    return dispatch(
        v,
        NULL,
        NULL,
        0,
        budget
    );
}

const char *flow_call(
    Flow *v,
    const char *name,
    const V *args,
    int n,
    unsigned budget
) {
    if (!name) return NULL;

    return dispatch(
        v,
        name,
        args,
        n,
        budget
    );
}

// Generic playground compatibility

static Flow *web;

int flow_compile(
    const char *source,
    int size
) {
    if (!web) web = flow_create();

    return flow_build(
        web,
        source,
        (size_t)size
    );
}

const char *flow_run(void) {
    return flow_execute(web, UINT_MAX);
}

const char *flow_error(void) {
    return flow_message(web);
}
