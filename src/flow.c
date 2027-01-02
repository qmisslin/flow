// Flow event runtime
#ifndef _POSIX_C_SOURCE
#define _POSIX_C_SOURCE 200809L
#endif
#include <time.h>
#include <stdatomic.h>
#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#endif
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
    GET,
    FORMAT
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
    "get",
    "format"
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
    char *a[20];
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
    char signature[17];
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

typedef struct {
    int self, pc, end, ctor, argc, child;
    Scope *scope;
    V args[16];
} Frame;

typedef struct {
    int pc, end, object;
    unsigned hops, life;
    unsigned id;
    uint64_t due;
    uint64_t period;
    uint64_t sequence;
} Job;

typedef char Word[1024];

struct Flow {
    Frame *frames;
    Word *words;
    Job *jobs;

    uint64_t clockUs;
    uint64_t serial;

    double carry;

    unsigned nextId;
    unsigned limit;
    unsigned currentId;

    int cancelled;
    unsigned first, pending, hops, life;
    int active;
    unsigned buildMs, runMs, gcMax, gcLeft, reserved, temporary;
    double deadline;
    void *scratchHost;
    int inHost;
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

// Shared resource policy

static atomic_flag gate = ATOMIC_FLAG_INIT;
static unsigned cap = 67108864;
static unsigned maxVM = 64;
static unsigned maxWork = 50000000;
static unsigned maxHost = 1000000;
static unsigned live, allocated, work, external;
static double epoch;

static void lockPool(void) {
    while (atomic_flag_test_and_set(&gate)) {}
}

static void unlockPool(void) {
    atomic_flag_clear(&gate);
}

static double nowMs(void) {
#ifdef FLOW_CLOCK
    return FLOW_CLOCK();
#elif defined(__EMSCRIPTEN__)
    return emscripten_get_now();
#else
    struct timespec t;
    if (clock_gettime(CLOCK_MONOTONIC, &t)) return -1;
    return t.tv_sec * 1000.0 + t.tv_nsec / 1000000.0;
#endif
}

int flow_pool(unsigned bytes, unsigned machines, unsigned units, unsigned hosts) {
    lockPool();
    int ok = !live && bytes && machines && units;
    if (ok) {
        cap = bytes;
        maxVM = machines;
        maxWork = units;
        maxHost = hosts;
        work = external = 0;
        epoch = 0;
    }
    unlockPool();
    return ok;
}

int flow_policy(Flow *v, unsigned build, unsigned run, unsigned gc, unsigned temp) {
    if (!v || v->busy || !build || !run || !gc) return 0;
    lockPool();
    unsigned base = allocated - v->temporary;
    int ok = temp <= cap - base;
    if (ok) {
        allocated = base + temp;
        v->buildMs = build;
        v->runMs = run;
        v->gcMax = gc;
        v->temporary = temp;
    }
    unlockPool();
    return ok;
}

void *flow_scratch(Flow *v, size_t n) {
    if (!v || !v->inHost || !n || n > v->temporary || v->scratchHost) return NULL;
    return v->scratchHost = malloc(n);
}

static void releaseHost(Flow *v) {
    free(v->scratchHost);
    v->scratchHost = NULL;
    v->inHost = 0;
}

static void charge(Flow *v, unsigned units, unsigned hosts) {
    double t = nowMs();
    REQUIRE(t >= 0 && t < v->deadline, "Time limit");
    lockPool();
    if (t - epoch >= 1000) {
        epoch = t;
        work = external = 0;
    }
    int ok = units <= maxWork - work && hosts <= maxHost - external;
    if (ok) {
        work += units;
        external += hosts;
    }
    unlockPool();
    REQUIRE(ok, "Shared limit");
}

static void begin(Flow *v, unsigned ms) {
    double t = nowMs();
    REQUIRE(t >= 0, "Clock unavailable");
    v->deadline = t + ms;
    charge(v, 1, 0);
}

static void gcSpend(Flow *v, size_t n) {
    REQUIRE(n <= v->gcLeft, "GC limit");
    v->gcLeft -= (unsigned)n;
    charge(v, (unsigned)n, 0);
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
        c.calls > 4096 ||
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

    PART(v->frames, c.calls, Frame);
    PART(v->jobs, c.objects, Job);
    PART(v->words, 21, Word);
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

    lockPool();
    if (live >= maxVM || size > cap - allocated) {
        unlockPool();
        return NULL;
    }
    live++;
    allocated += (unsigned)size;
    unlockPool();

    Flow *v = calloc(1, size);
    if (!v) {
        lockPool();
        live--;
        allocated -= (unsigned)size;
        unlockPool();
        return NULL;
    }

    layout(v, config);

    v->limit = config.objects;
    v->reserved = (unsigned)size;
    v->buildMs = 1000;
    v->runMs = 250;
    v->gcMax = 1000000;
    return v;
}

Flow *flow_create(void) {
    return flow_open(flow_defaults());
}

void flow_destroy(Flow *v) {
    if (!v || v->busy) return;
    unsigned n = v->reserved + v->temporary;
    free(v);
    lockPool();
    live--;
    allocated -= n;
    unlockPool();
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
        n > 16 ||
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
        if (!((j - c.start) % 64)) charge(v, 1, 0);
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
    if (EQS(s, "event")) return FN;
    for (int j = 0; j <= FORMAT; j++) {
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

    charge(v, (unsigned)size, 0);
    const char *end = s + size;

    int comment = 0;

    memcpy(v->bin, "FLW1", 4);

    v->size = 4;

    for (v->line = 1; s < end; v->line++) {
        int n = 0;

        REQUIRE(v->line <= 65535, "Line limit");
        charge(v, 1, 0);
        Word *word = v->words;
        const int firstLine = v->line;

        while (s < end && *s != '\n') {
            if (!((end - s) % 1024)) charge(v, 1, 0);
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

            REQUIRE(n < 21, "Too many tokens");

            const char *start = s;

            if (*s == 39) {
                REQUIRE(
                    end - s >= 2 && s[1] == 39,
                    "Expected two apostrophes"
                );

                s += 2;

                char *dst = word[n];

                size_t len = 2;

                dst[0] = dst[1] = 39;

                int escape = 0;

                while (
                    s < end &&
                    !(
                        end - s >= 2 &&
                        s[0] == 39 &&
                        s[1] == 39
                    )
                ) {
                    char ch = *s++;

                    // Ignore physical line breaks inside strings.

                    if (ch == '\r' || ch == '\n') {
                        if (
                            ch == '\r' &&
                            s < end &&
                            *s == '\n'
                        ) {
                            s++;
                        }

                        v->line++;

                        REQUIRE(
                            v->line <= 65535,
                            "Line limit"
                        );

                        charge(v, 1, 0);

                        continue;
                    }

                    // Decode supported escape sequences.

                    if (
                        escape &&
                        (ch == 'n' || ch == '\\')
                    ) {
                        dst[len - 1] = ch == 'n'
                            ? '\n'
                            : '\\';

                        escape = 0;

                        continue;
                    }

                    REQUIRE(
                        len < sizeof(Word) - 3,
                        "Token limit"
                    );

                    dst[len++] = ch;

                    escape = ch == '\\';
                }

                REQUIRE(
                    end - s >= 2,
                    "Unclosed string"
                );

                s += 2;

                REQUIRE(
                    s == end ||
                    strchr(" \t\r\n(", *s),
                    "Missing space"
                );

                dst[len++] = 39;
                dst[len++] = 39;
                dst[len] = 0;

                n++;

                continue;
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

            REQUIRE(len <= 1023, "Token limit");

            memcpy(word[n], start, len);

            word[n++][len] = 0;
        }

        if (s < end) s++;

        if (!n) continue;

        int op = opcode(word[0]);

        int k = op == CALL && !EQS(word[0], "call")
            ? 0
            : 1;

        REQUIRE(n - k <= 20, "Argument limit");

        REQUIRE(v->line <= 65535, "Line limit");
        emit(v, op);
        emit(v, n - k);
        emit(v, firstLine);
        emit(v, firstLine >> 8);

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

static int utf8(const unsigned char *p) {
    while (*p) {
        unsigned x = *p++;
        if (x < 128) continue;
        if (x < 194 || x > 244) return 0;
        int n = x < 224 ? 1 : x < 240 ? 2 : 3;
        if ((x == 224 && *p < 160) || (x == 237 && *p >= 160) ||
            (x == 240 && *p < 144) || (x == 244 && *p >= 144)) return 0;
        while (n--) if ((*p++ & 192) != 128) return 0;
    }
    return 1;
}

static int variable(const char *s) {
    return path(s) && !EQS(s, "self") && !EQS(s, "true") &&
        !EQS(s, "false") && !EQS(s, "null");
}

static char operand(Flow *v, const char *s) {
    if (*s == 39) {
        REQUIRE(s[1] == 39 && utf8((const unsigned char *)s + 2) &&
            !strstr(s + 2, "''") && !strchr(s, '\r') &&
            strlen(s) <= 1021, "Invalid string");
        return 's';
    }
    if (EQS(s, "true") || EQS(s, "false")) return 'b';
    if (EQS(s, "null")) return 'v';
    if (path(s)) return 0;
    const char *p = s + (*s == '-');
    REQUIRE(digit(*p), "Invalid operand");
    while (digit(*p)) p++;
    if (*p == '.') {
        p++;
        REQUIRE(digit(*p), "Invalid number");
        while (digit(*p)) p++;
    }
    if (*p == 'e' || *p == 'E') {
        p++;
        if (*p == '+' || *p == '-') p++;
        REQUIRE(digit(*p), "Invalid number");
        while (digit(*p)) p++;
    }
    char *end;
    double x = strtod(s, &end);
    REQUIRE(!*p && !*end && isfinite(x), "Invalid number");
    return 'n';
}

static void validate(Flow *v, Ins *i) {
    int op = i->op, n = i->n;
    char **a = i->a;
    if (op == FN) {
        REQUIRE(n <= 17, "Parameter limit");
        for (int j = 1; j < n; j++)
            REQUIRE(variable(a[j]), "Invalid parameter");
        return;
    }
    if (op == FORMAT) {
        REQUIRE(
            n >= 2 && n <= 18,
            "Format arity"
        );

        REQUIRE(
            variable(a[0]),
            "Invalid target"
        );

        char type = operand(v, a[1]);

        REQUIRE(
            !type || type == 's',
            "Expected format string"
        );

        for (int j = 2; j < n; j++) {
            operand(v, a[j]);
        }

        return;
    }

    if (op == NEW) REQUIRE(id(a[1]), "Invalid class");
    if (op == SET || op == GET || op == NEW || (op >= ADD && op <= EQ))
        REQUIRE(variable(a[0]), "Invalid target");
    int first = op == NEW || op == GET ? 2 :
        op == SET || op == CALL || (op >= ADD && op <= EQ) ? 1 : 0;
    if (op == CALL && EQS(a[0], "emit")) first = 2;
    if (op == CALL || op == GET) {
        int k = op == GET;

        char *name = a[k];

        if (
            EQS(name, "after") ||
            EQS(name, "every")
        ) {
            REQUIRE(
                n >= k + 3 && id(a[k + 2]),
                "Timer syntax"
            );

            char t = operand(v, a[k + 1]);

            REQUIRE(
                !t || t == 'n',
                "Timer type"
            );

            first = k + 3;
        }
    }

    REQUIRE(
        n >= first && n - first <= 16,
        "Argument limit"
    );
    for (int j = first; j < n; j++) {
        char k = operand(v, a[j]);
        if (op == IF || op == WHILE) REQUIRE(!k || k == 'b', "Expected boolean");
        if (op >= ADD && op < EQ) REQUIRE(!k || k == 'n', "Expected numbers");
    }
}

#include "flow_math.inc"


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
        charge(v, 1, 0);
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
            op <= FORMAT && n <= 20 && v->line,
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
                z && z > p && z - p <= 1023,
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
        } else if (op == FORMAT) {
            REQUIRE(
                n >= 2 && n <= 18,
                "Format arity"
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
        if (!((j - c.start) % 64)) charge(v, 1, 0);
            Ins *i = &v->code[j];

            v->line = i->line;

            validate(v, i);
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

            if (
                EQS(s, "after") ||
                EQS(s, "every")
            ) {
                int f = method(
                    v,
                    v->entry,
                    i->a[k + 2]
                );

                REQUIRE(
                    f >= 0,
                    "Unknown timer event"
                );

                REQUIRE(
                    v->code[f].n == i->n - k - 2,
                    "Timer arity"
                );

                i->jump = -1000 - f;

                continue;
            }

            if (
                EQS(s, "wait") ||
                EQS(s, "cancel")
            ) {
                REQUIRE(
                    i->op == CALL && i->n == 2,
                    "Timer arity"
                );

                char t = operand(v, i->a[1]);

                REQUIRE(
                    !t || t == 'n',
                    "Timer type"
                );

                i->jump = EQS(s, "wait")
                    ? -500
                    : -501;

                continue;
            }

            if (EQS(s, "emit")) {
                REQUIRE(i->op == CALL && i->n >= 2 && id(i->a[1]), "Invalid emit");
                int target = method(v, v->entry, i->a[1]);
                REQUIRE(target >= 0, "Unknown event");
                REQUIRE(v->code[target].n == i->n - 1, "Event arity");
                i->jump = -target - 1000;
                continue;
            }
            if (EQS(s, "yield")) {
                REQUIRE(i->op == CALL && i->n == 1, "Invalid yield");
                i->jump = -1;
                continue;
            }
            if (!strncmp(s, "math.", 5)) {
                int index = mathIndex(s + 5);
                REQUIRE(index >= 0 && i->op == GET, "Unknown math function");
                const char *sig = mathTable[index].sig;
                REQUIRE((int)strlen(sig) == i->n - 2, "Math arity");
                for (int q = 2; q < i->n; q++) {
                    char type = operand(v, i->a[q]);
                    REQUIRE(!type || type == sig[q - 2], "Math operand type");
                }
                i->jump = -index - 2;
                continue;
            }
            if (!strncmp(s, "engine.", 7)) {
                int h = apiIndex(v, s);

                REQUIRE(h >= 0, "Unknown API");

                REQUIRE(
                    v->api[h].n == i->n - k - 1,
                    "Wrong API arity"
                );

                for (int q = k + 1; q < i->n; q++) {
                    char x = operand(v, i->a[q]);
                    char y = v->api[h].signature[q - k - 1];
                    REQUIRE(!x || y == '*' || x == y, "Host argument type");
                }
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

    if (setjmp(v->trap)) {
        v->busy = 0;
        v->ready = 0;
        return -1;
    }
    v->busy = 1;
    v->pending = v->first = 0;
    begin(v, v->buildMs);

    if (binary) {
        REQUIRE(
            data && size <= v->cfg.binary,
            "Bytecode limit"
        );

        charge(v, (unsigned)size, 0);
        memmove(v->bin, data, size);

        v->size = size;
    } else {
        compile(v, data, size);
    }

    int count = linkCode(v);
    charge(v, 1, 0);
    v->busy = 0;
    return count;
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
    char name[1024];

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

// String formatting

typedef struct {
    char *data;
    size_t size;
    size_t capacity;
} FormatBuffer;

static void formatChar(
    Flow *v,
    FormatBuffer *buffer,
    char character
) {
    REQUIRE(
        buffer->size < buffer->capacity,
        "String limit"
    );

    // Periodically check execution time and shared resources.

    if ((buffer->size & 255u) == 0) {
        charge(v, 1, 0);
    }

    buffer->data[buffer->size++] = character;
}

static void formatText(
    Flow *v,
    FormatBuffer *buffer,
    const char *text
) {
    while (*text) {
        formatChar(
            v,
            buffer,
            *text++
        );
    }
}

static void formatValue(
    Flow *v,
    FormatBuffer *buffer,
    V value
) {
    switch (value.type) {
        case FLOW_NULL:
            formatText(
                v,
                buffer,
                "null"
            );

            return;

        case FLOW_BOOL:
            formatText(
                v,
                buffer,
                value.number
                    ? "true"
                    : "false"
            );

            return;

        case FLOW_STRING:
            formatText(
                v,
                buffer,
                value.text
            );

            return;

        case FLOW_OBJECT:
            formatText(
                v,
                buffer,
                "instance"
            );

            return;

        default:
            break;
    }

    // Use the same numeric representation as print.

    int count = value.type == FLOW_VEC3
        ? 3
        : value.type == FLOW_QUAT
        ? 4
        : value.type == FLOW_MAT4
        ? 16
        : 1;

    for (int j = 0; j < count; j++) {
        char text[64];

        int n = count == 1
            ? snprintf(
                text,
                sizeof text,
                "%.15g",
                value.number
            )
            : snprintf(
                text,
                sizeof text,
                "%.7g",
                (double)value.data[j]
            );

        REQUIRE(
            n >= 0 && (size_t)n < sizeof text,
            "Format error"
        );

        if (j) {
            formatChar(
                v,
                buffer,
                ' '
            );
        }

        formatText(
            v,
            buffer,
            text
        );
    }
}

static V formatString(
    Flow *v,
    Scope *scope,
    int self,
    Ins *instruction
) {
    V pattern = readVal(
        v,
        scope,
        self,
        instruction->a[1]
    );

    REQUIRE(
        pattern.type == FLOW_STRING,
        "Expected format string"
    );

    // Preserve the template when no arguments are provided.

    if (instruction->n == 2) {
        return pattern;
    }

    const char *p = pattern.text;

    // Avoid allocating a new string when no placeholder exists.

    while (
        *p &&
        !(p[0] == '@' && p[1] == '@')
    ) {
        if (
            ((size_t)(p - pattern.text) & 255u) == 0
        ) {
            charge(v, 1, 0);
        }

        p++;
    }

    if (!*p) {
        return pattern;
    }

    // Allocate directly inside the VM string arena.

    size_t left = v->cfg.strings - v->top;

    REQUIRE(
        left >= 5,
        "String limit"
    );

    char *header = v->strings + v->top;

    FormatBuffer buffer = {
        .data = header + 4,
        .size = 0,
        .capacity = left - 5
    };

    int argument = 2;

    // Process the template once.
    // Inserted argument strings are never interpreted again.

    for (p = pattern.text; *p;) {
        if (
            argument < instruction->n &&
            p[0] == '@' &&
            p[1] == '@'
        ) {
            V value = readVal(
                v,
                scope,
                self,
                instruction->a[argument++]
            );

            formatValue(
                v,
                &buffer,
                value
            );

            p += 2;
        } else {
            // Keep unmatched placeholders unchanged.

            formatChar(
                v,
                &buffer,
                *p++
            );
        }
    }

    // Commit the completed string using the existing GC layout.

    memset(header, 0, 4);

    buffer.data[buffer.size] = 0;

    v->top += buffer.size + 5;

    return (V){
        FLOW_STRING,
        0,
        buffer.data
    };
}

// Arithmetic and comparison

static V calc(Flow *v, int op, V a, V b) {
    double x = a.number;
    double y = b.number;

    if (op == EQ && a.type == b.type && a.type >= FLOW_VEC3) {
        int count = a.type == FLOW_VEC3 ? 3 : a.type == FLOW_QUAT ? 4 : 16;
        int equal = 1;
        for (int j = 0; j < count; j++) equal &= a.data[j] == b.data[j];
        return (V){FLOW_BOOL, equal, NULL};
    }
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
    if (x.type >= FLOW_VEC3) {
        int n = x.type == FLOW_VEC3 ? 3 : x.type == FLOW_QUAT ? 4 : 16;
        for (int j = 0; j < n; j++) {
            size_t left = v->cfg.output - v->len;
            int k = snprintf(v->out + v->len, left, "%.7g%c",
                x.data[j], j + 1 == n ? '\n' : ' ');
            REQUIRE(k >= 0 && (size_t)k < left, "Output limit");
            v->len += (size_t)k;
        }
        return;
    }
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
        !strchr("nsbvpqm", result)
    ) {
        return 0;
    }

    size_t n = strlen(sig);

    if (
        n > 16 ||
        strspn(sig, "nsbvpqm") != n ||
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
        case FLOW_VEC3: return 'p';
        case FLOW_QUAT: return 'q';
        case FLOW_MAT4: return 'm';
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
    if (x.type >= FLOW_VEC3 && x.type <= FLOW_MAT4) {
        int count = x.type == FLOW_VEC3 ? 3 : x.type == FLOW_QUAT ? 4 : 16;
        for (int j = 0; j < count; j++) {
            REQUIRE(isfinite(x.data[j]), "Invalid component");
        }
        x.text = NULL;
        x.number = 0;
        return x;
    }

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

    charge(v, a->cost, 1);
    v->inHost = 1;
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

    V result = copyIn(v, r);
    releaseHost(v);
    charge(v, 0, 0);
    return result;
}

// Garbage collection between host calls

static void collect(Flow *v) {
    v->gcLeft = v->gcMax;
    gcSpend(v, (size_t)v->used * 2);
    for (int j = 0; j < v->used; j++) {
        v->links[j] = -2;
    }

    v->links[0] = -1;

    int head = 0;
    for (unsigned j = 0; j < v->pending; j++) {
        int o = v->jobs[(v->first + j) % v->cfg.objects].object;
        if (v->links[o] == -2) {
            v->links[o] = head;
            head = o;
        }
    }

    size_t top = 0;

    while (head >= 0) {
        Scope *s = &v->objects[head].fields;

        head = v->links[head];
        gcSpend(v, (size_t)s->n + 1);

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
                    gcSpend(v, n);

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

static int allocateObject(Flow *v, int clsIndex) {
    int o = v->freeHead;
    if (o < 0) {
        REQUIRE((unsigned)v->used < v->cfg.objects, "Instance limit");
        o = v->used++;
    } else {
        v->freeHead = v->links[o];
    }
    v->objects[o].cls = clsIndex;
    v->objects[o].fields.n = 0;
    return o;
}

// Flow timers

#define TIME_MAX_US UINT64_C(9007199254740991)

int flow_queue_limit(
    Flow *v,
    unsigned limit
) {
    if (
        !v ||
        v->busy ||
        !limit ||
        limit > v->cfg.objects ||
        limit < v->pending
    ) {
        return 0;
    }

    v->limit = limit;

    return 1;
}

static uint64_t durationUs(
    Flow *v,
    V x
) {
    REQUIRE(
        x.type == FLOW_NUMBER &&
        isfinite(x.number) &&
        x.number >= 0 &&
        x.number <= 9000000000.0,
        "Invalid delay"
    );

    uint64_t us = (uint64_t)floor(
        x.number * 1000000.0 + 0.5
    );

    REQUIRE(
        !x.number || us,
        "Delay below one microsecond"
    );

    return us;
}

static uint64_t dueAt(
    Flow *v,
    uint64_t delay
) {
    REQUIRE(
        delay <= TIME_MAX_US - v->clockUs,
        "Timer overflow"
    );

    return v->clockUs + delay;
}

static Job *atJob(
    Flow *v,
    unsigned index
) {
    return &v->jobs[
        (v->first + index) % v->cfg.objects
    ];
}

static void enqueue(
    Flow *v,
    Job job
) {
    REQUIRE(
        v->pending < v->limit,
        "Event queue limit"
    );

    REQUIRE(
        v->serial < UINT64_MAX,
        "Sequence overflow"
    );

    job.sequence = ++v->serial;

    unsigned i = v->pending;

    while (
        i &&
        atJob(v, i - 1)->due > job.due
    ) {
        if (!(i % 32)) {
            charge(v, 32, 0);
        }

        *atJob(v, i) = *atJob(v, i - 1);

        i--;
    }

    *atJob(v, i) = job;

    v->pending++;
}

static void cancelTimer(
    Flow *v,
    V handle
) {
    REQUIRE(
        handle.type == FLOW_NUMBER &&
        handle.number >= 1 &&
        handle.number <= UINT_MAX &&
        floor(handle.number) == handle.number,
        "Invalid timer handle"
    );

    unsigned id = (unsigned)handle.number;

    if (v->currentId == id) {
        v->cancelled = 1;
    }

    unsigned keep = 0;

    for (unsigned j = 0; j < v->pending; j++) {
        if (!(j % 32)) {
            charge(v, 32, 0);
        }

        Job item = *atJob(v, j);

        if (item.id != id) {
            *atJob(v, keep++) = item;
        }
    }

    v->pending = keep;
}

static void schedule(
    Flow *v,
    Ins *i,
    Scope *s,
    int self
) {
    int k = i->op == GET;

    int timed = !EQS(i->a[k], "emit");

    int first = k + (timed ? 3 : 2);

    int f = -i->jump - 1000;

    Ins *fn = &v->code[f];

    REQUIRE(
        v->hops < 64,
        "Event chain limit"
    );

    Job job = {
        .pc = f + 1,
        .end = fn->jump - 1,
        .hops = v->hops + 1,
        .life = 4096
    };

    job.due = v->clockUs;

    if (timed) {
        uint64_t delay = durationUs(
            v,
            readVal(
                v,
                s,
                self,
                i->a[k + 1]
            )
        );

        if (EQS(i->a[k], "every")) {
            REQUIRE(delay, "Zero period");

            job.period = delay;
        }

        job.due = dueAt(v, delay);

        REQUIRE(
            v->nextId < UINT_MAX,
            "Timer handle limit"
        );

        job.id = ++v->nextId;
    }

    job.object = allocateObject(
        v,
        v->entry
    );

    Scope *dst = &v->objects[job.object].fields;

    for (int j = 1; j < fn->n; j++) {
        V value = readVal(
            v,
            s,
            self,
            i->a[first + j - 1]
        );

        *slot(
            v,
            dst,
            fn->a[j],
            1
        ) = value;
    }

    enqueue(v, job);

    if (k) {
        *ref(
            v,
            s,
            self,
            i->a[0],
            1
        ) = num(v, job.id);
    }
}

static void repeatTimer(
    Flow *v,
    Job *job
) {
    Job next = *job;

    uint64_t late = v->clockUs - job->due;

    next.due = dueAt(
        v,
        job->period - late % job->period
    );

    enqueue(v, next);

    job->period = 0;

    int object = allocateObject(
        v,
        v->entry
    );

    Scope *src = &v->objects[job->object].fields;
    Scope *dst = &v->objects[object].fields;

    dst->n = src->n;

    memcpy(
        dst->key,
        src->key,
        (size_t)src->n * sizeof(char *)
    );

    memcpy(
        dst->val,
        src->val,
        (size_t)src->n * sizeof(V)
    );

    job->object = object;
}

double flow_next(const Flow *v) {
    if (!v || !v->pending) return -1;

    uint64_t due = v->jobs[v->first].due;

    return due <= v->clockUs
        ? 0
        : (due - v->clockUs) / 1000000.0;
}

static void enter(Flow *v, int d, int self, int f, V *args, int n) {
    REQUIRE((unsigned)d < v->cfg.calls, "Call limit");
    Frame *b = &v->frames[d];
    Class c = v->classes[v->objects[self].cls];
    b->pc = c.start;
    b->end = c.stop;
    b->self = self;
    b->scope = &v->objects[self].fields;
    b->ctor = -1;
    if (f < 0) return;
    Ins *fn = &v->code[f];
    REQUIRE(n == fn->n - 1, "Wrong arity");
    b->scope = &v->locals[d];
    b->scope->n = 0;
    for (int j = 0; j < n; j++)
        *slot(v, b->scope, fn->a[j + 1], 1) = args[j];
    b->pc = f + 1;
    b->end = fn->jump - 1;
}

static void execute(Flow *v, int root, int f, V *args, int n, Job *job) {
    int d = 0;
    enter(v, 0, root, f, args, n);
    v->active = job != NULL;
    v->hops = job ? job->hops : 0;
    if (job) {
        Frame *b = v->frames;
        b->pc = job->pc;
        b->end = job->end;
        b->scope = &v->objects[job->object].fields;
    }
    V ret = {0};
    for (;;) {
        Frame *b = &v->frames[d];
        int self = b->self;
        Scope *s = b->scope;
        if (b->pc >= b->end) {
            if (!d) return;
            Frame *parent = &v->frames[--d];
            Ins *call = &v->code[parent->pc - 1];
            v->line = call->line;
            if (call->op == NEW) {
                if (parent->ctor >= 0) {
                    enter(v, d + 1, parent->child, parent->ctor,
                        parent->args, parent->argc);
                    parent->ctor = -1;
                    d++;
                    ret = (V){0};
                    continue;
                }
                ret = (V){FLOW_OBJECT, parent->child, NULL};
            }
            if (call->op != CALL)
                *ref(v, parent->scope, parent->self, call->a[0], 1) = ret;
            ret = (V){0};
            continue;
        }
        Ins *i = &v->code[b->pc++];

        v->line = i->line;

        REQUIRE(v->fuel, "Instruction limit");

        v->fuel--;
        charge(v, 1, 0);

        char **a = i->a;

        int op = i->op;

        if (op == FN || op == ELSE) {
            b->pc = i->jump;

            continue;
        }

        if (op == END) {
            if (i->jump) b->pc = i->jump - 1;

            continue;
        }

        if (op == RET) {
            ret = i->n ? readVal(v, s, self, a[0]) : (V){0};
            b->pc = b->end;
            continue;
        }
        if (
            (op == CALL || op == GET) &&
            i->jump <= -1000
        ) {
            schedule(v, i, s, self);

            continue;
        }

        if (op == CALL && i->jump == -501) {
            cancelTimer(
                v,
                readVal(v, s, self, a[1])
            );

            continue;
        }

        if (
            op == CALL &&
            (i->jump == -1 || i->jump == -500)
        ) {
            REQUIRE(
                job && d == 0,
                "Wait requires a queued event"
            );

            if (v->cancelled) return;

            REQUIRE(
                job->life,
                "Coroutine lifetime limit"
            );

            job->life--;

            job->pc = b->pc;

            uint64_t delay = i->jump == -1
                ? 0
                : durationUs(
                    v,
                    readVal(v, s, self, a[1])
                );

            job->due = dueAt(v, delay);

            enqueue(v, *job);

            return;
        }

        if (op == IF || op == WHILE) {
            V x = readVal(v, s, self, a[0]);

            REQUIRE(
                x.type == FLOW_BOOL,
                "Expected boolean"
            );

            if (!x.number) b->pc = i->jump;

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

        if (op == FORMAT) {
            r = formatString(
                v,
                s,
                self,
                i
            );
        } else if (op == SET) {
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

            V *params = b->args;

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
                int o = allocateObject(v, i->jump);
                b->child = o;
                b->argc = argc;
                b->ctor = method(v, i->jump, "new");
                enter(v, ++d, o, -1, NULL, 0);
                continue;
            } else if (i->jump <= -2) {
                r = mathRun(v, -i->jump - 2, params);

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

                enter(v, ++d, o, fn, params, argc);
                continue;
            }

            v->line = i->line;

            if (op == CALL) continue;
        }

        *ref(v, s, self, a[0], 1) = r;
    }

}

// Persistent runtime

static const char *dispatch(
    Flow *v, const char *name, const V *args, int n,
    unsigned budget, int pump, double delta
) {
    if (!v || v->busy) return NULL;

    if (setjmp(v->trap)) {
        v->busy = 0;
        v->running = 0;
        v->pending = v->first = 0;
        releaseHost(v);
        return NULL;
    }

    v->line = 0;
    REQUIRE(v->ready, "No compiled program");
    v->busy = 1;
    begin(v, v->runMs);

    v->currentId = 0;
    v->cancelled = 0;
    v->fuel = budget < v->cfg.fuel ? budget : v->cfg.fuel;
    v->hosts = v->cfg.hosts;
    v->len = 0;
    v->out[0] = v->err[0] = 0;

    if (!name && !pump) {
        v->pending = v->first = 0;
        v->clockUs = 0;
        v->serial = 0;
        v->carry = 0;
        v->used = 1;
        v->freeHead = -1;
        v->top = 0;
        v->objects[0].cls = v->entry;
        v->objects[0].fields.n = 0;
        execute(v, 0, -1, NULL, 0, NULL);
    } else {
        REQUIRE(v->running, "Start main first");

        if ((unsigned)v->used >= v->cfg.objects / 2 ||
            v->top >= v->cfg.strings / 2) collect(v);

        if (pump) {
            REQUIRE(
                isfinite(delta) &&
                delta >= 0 &&
                delta <= 9000000000.0,
                "Invalid delta"
            );

            double exact =
                delta * 1000000.0 +
                v->carry;

            double ticks = floor(exact + 0.5);

            v->carry = exact - ticks;

            v->clockUs = dueAt(
                v,
                (uint64_t)ticks
            );

            uint64_t cutoff = v->serial;

            while (v->pending) {
                Job job = *atJob(v, 0);

                if (
                    job.due > v->clockUs ||
                    job.sequence > cutoff
                ) {
                    break;
                }

                v->first = (
                    v->first + 1
                ) % v->cfg.objects;

                v->pending--;

                REQUIRE(
                    v->fuel,
                    "Event budget"
                );

                v->fuel--;

                charge(v, 1, 0);

                v->currentId = job.id;
                v->cancelled = 0;

                if (job.period) {
                    repeatTimer(v, &job);
                }

                execute(
                    v,
                    0,
                    -1,
                    NULL,
                    0,
                    &job
                );
            }
        } else {
            REQUIRE(n >= 0 && n <= 16 && (!n || args), "Invalid arguments");
            int f = method(v, v->entry, name);
            REQUIRE(f >= 0, "Unknown entry");
            REQUIRE(v->code[f].n == n + 1, "Wrong arity");
            V local[16];
            for (int j = 0; j < n; j++) local[j] = copyIn(v, args[j]);
            execute(v, 0, f, local, n, NULL);
        }
    }

    charge(v, 1, 0);
    v->running = 1;
    v->busy = 0;
    return v->out;
}

const char *flow_execute(Flow *v, unsigned budget) {
    return dispatch(v, NULL, NULL, 0, budget, 0, 0);
}

const char *flow_call(Flow *v, const char *name, const V *args, int n, unsigned budget) {
    return name ? dispatch(v, name, args, n, budget, 0, 0) : NULL;
}

const char *flow_pump(Flow *v, unsigned budget) {
    return dispatch(v, NULL, NULL, 0, budget, 1, 0);
}

int flow_pending(const Flow *v) {
    return v ? (int)v->pending : 0;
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


const char *flow_advance(
    Flow *v,
    double delta,
    unsigned budget
) {
    return dispatch(
        v,
        NULL,
        NULL,
        0,
        budget,
        1,
        delta
    );
}
