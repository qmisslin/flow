#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <setjmp.h>

enum {
    SIZE = 65536,
    CODE = 2048,
    ARGS = 10,
    DEPTH = 32
};

enum {
    MODULE,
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

static const char *names[] = {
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

static const char *aliases[] = {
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
    unsigned char op;
    int line;
    int jump;
    int n;
    char *a[ARGS];
} Inst;

typedef struct {
    char *name;
    int start;
    int stop;
} Module;

static Module modules[64];
static Inst code[CODE];

static char pool[SIZE + 1];
static char output[8192];
static char error[128];

static int count;
static int total;
static int line;
static int entry;
static int ready;

static jmp_buf trap;

static int same(const char *a, const char *b) {
    return strcmp(a, b) == 0;
}

static void check(int ok, const char *message) {
    if (ok) return;

    snprintf(
        error,
        sizeof error,
        "Line %d: %s",
        line,
        message
    );

    longjmp(trap, 1);
}

static int module(const char *name) {
    for (int i = 0; i < total; i++) {
        if (same(modules[i].name, name)) return i;
    }

    return -1;
}

static int method(int m, const char *name) {
    for (int i = modules[m].start; i < modules[m].stop; i++) {
        if (code[i].op == FN && same(code[i].a[0], name)) {
            return i;
        }
    }

    return -1;
}

static int letter(char c) {
    return (c >= 'a' && c <= 'z')
        || (c >= 'A' && c <= 'Z');
}

static int digit(char c) {
    return c >= '0' && c <= '9';
}

static int id(const char *s) {
    if (!letter(*s)) return 0;

    while (letter(*s) || digit(*s)) s++;

    return !*s;
}

static int opcode(const char *s) {
    for (int i = 0; i <= GET; i++) {
        if (same(s, names[i])) return i;
    }

    for (int i = ADD; i <= EQ; i++) {
        if (same(s, aliases[i - ADD])) return i;
    }

    return -1;
}

static int split(char *s, char **args, int *comment) {
    int n = 0;

    while (*s) {
        if (*comment) {
            if (*s++ == ')') *comment = 0;
            continue;
        }

        if (*s == '(') {
            *comment = 1;
            s++;
            continue;
        }

        if (strchr(" \t\r", *s)) {
            s++;
            continue;
        }

        check(n <= ARGS, "Too many tokens");

        char *start = s;

        if (*s == 39) {
            check(s[1] == 39, "Expected two apostrophes");

            s += 2;

            while (*s && !(s[0] == 39 && s[1] == 39)) {
                s++;
            }

            check(*s, "Unclosed string");

            *s = 0;
            s += 2;

            check(
                !*s || strchr(" \t\r(", *s),
                "Missing space"
            );
        } else {
            while (*s && !strchr(" \t\r(", *s)) {
                check(
                    *s != ')' && *s != 39,
                    "Unexpected delimiter"
                );

                s++;
            }

            if (*s) {
                if (*s == '(') *comment = 1;

                *s++ = 0;
            }
        }

        check(strlen(start) <= 255, "Token too long");

        args[n++] = start;
    }

    return n;
}

static const char *api[] = {
    "engine.createModel",
    "engine.input",
    "engine.move",
    "engine.playSound",
    "engine.destroyModel"
};

static int host(char *name) {
    for (int i = 0; i < 5; i++) {
        if (same(name, api[i])) return i;
    }

    return -1;
}

int flow_compile(const char *source, int size) {
    ready = 0;
    total = 0;
    count = 0;
    line = 1;

    if (setjmp(trap)) return -1;

    check(size >= 0 && size <= SIZE, "Source limit");

    check(
        source && !memchr(source, 0, size),
        "Invalid source"
    );

    memcpy(pool, source, size);

    pool[size] = 0;

    int stack[DEPTH];
    int depth = 0;
    int comment = 0;

    for (char *p = pool, *next; p; p = next, line++) {
        next = strchr(p, '\n');

        if (next) *next++ = 0;

        char *words[ARGS + 1];

        int n = split(p, words, &comment);

        if (!n) continue;

        int op = opcode(words[0]);

        if (op == MODULE) {
            check(
                !depth && n == 2 && id(words[1]),
                "Invalid module"
            );

            check(
                total < 64 && module(words[1]) < 0,
                "Duplicate or excess module"
            );

            if (total) modules[total - 1].stop = count;

            modules[total++] = (Module){
                words[1],
                count,
                count
            };

            continue;
        }

        check(
            total && count < CODE,
            "Missing module or code limit"
        );

        int pc = count++;

        Inst *i = &code[pc];

        *i = (Inst){
            .op = op < 0 ? CALL : op,
            .line = line
        };

        for (int j = op < 0 ? 0 : 1; j < n; j++) {
            check(i->n < ARGS, "Too many arguments");

            i->a[i->n++] = words[j];
        }

        n = i->n;

        if (op == FN || op == IF || op == WHILE) {
            check(depth < DEPTH, "Block limit");

            if (op == FN) {
                check(!depth && n, "Invalid function");

                modules[total - 1].stop = pc;

                check(
                    method(total - 1, i->a[0]) < 0,
                    "Duplicate function"
                );

                for (int j = 0; j < n; j++) {
                    check(id(i->a[j]), "Invalid signature");
                }
            } else {
                check(n == 1, "Expected condition");
            }

            stack[depth++] = pc;
        } else if (op == ELSE || op == END) {
            check(depth && !n, "Unexpected block delimiter");

            int top = stack[--depth];

            Inst *b = &code[top];

            b->jump = count;

            if (op == ELSE) {
                check(b->op == IF, "Unexpected else");

                stack[depth++] = pc;
            } else if (b->op == WHILE) {
                i->jump = top + 1;
            }
        } else if (op == RET) {
            check(
                depth && code[stack[0]].op == FN && n <= 1,
                "Invalid return"
            );
        } else if (op == NEW || op == GET) {
            check(n >= 2, "Missing arguments");
        } else if (op == CALL || op < 0) {
            check(n, "Missing method");
        } else {
            check(
                n == (op == SET ? 2 : op == PRINT ? 1 : 3),
                "Wrong arity"
            );
        }
    }

    check(!comment && !depth, "Unclosed comment or block");

    entry = module("main");

    check(entry >= 0, "Missing main");

    modules[total - 1].stop = count;

    for (int m = 0; m < total; m++) {
        for (int j = modules[m].start; j < modules[m].stop; j++) {
            Inst *i = &code[j];

            line = i->line;

            if (i->op == NEW) {
                i->jump = module(i->a[1]);

                check(i->jump >= 0, "Unknown module");
            }

            if (i->op != CALL && i->op != GET) continue;

            int k = i->op == GET;

            char *s = i->a[k];

            if (!strncmp(s, "engine.", 7)) {
                int h = host(s);

                check(h >= 0, "Unknown API");

                check(
                    i->n - k - 1 == (h == 2 ? 4 : 1),
                    "Wrong API arity"
                );
            } else if (!strchr(s, '.') || !strncmp(s, "self.", 5)) {
                int f = method(m, strchr(s, '.') ? s + 5 : s);

                check(f >= 0, "Unknown function");

                check(
                    code[f].n == i->n - k,
                    "Wrong arity"
                );
            }
        }
    }

    ready = 1;

    return count;
}

enum {
    NIL,
    NUM,
    BOOL,
    STR,
    OBJ
};

typedef struct {
    int type;
    double num;
    char *text;
} Value;

typedef struct {
    int n;
    char key[64][256];
    Value val[64];
} Scope;

typedef struct {
    int m;
    Scope fields;
} Object;

static Object objects[128];
static Scope frames[DEPTH];

static int used;
static int budget;
static int length;

static Value *slot(Scope *s, const char *name, int write) {
    check(
        id(name) && strlen(name) <= 255,
        "Invalid name"
    );

    for (int j = 0; j < s->n; j++) {
        if (same(s->key[j], name)) return &s->val[j];
    }

    check(write, "Unknown variable");
    check(s->n < 64, "Variable limit");

    strcpy(s->key[s->n], name);

    return &s->val[s->n++];
}

static Value *ref(Scope *s, int self, char *name, int write) {
    char *dot = strchr(name, '.');

    if (!dot) return slot(s, name, write);

    char key[256];

    int n = (int)(dot - name);

    memcpy(key, name, n);

    key[n] = 0;

    int o = self;

    if (!same(key, "self")) {
        Value v = *slot(s, key, 0);

        check(v.type == OBJ, "Expected instance");

        o = (int)v.num;
    }

    return slot(&objects[o].fields, dot + 1, write);
}

static Value number(double x) {
    check(isfinite(x), "Invalid number");

    return (Value){NUM, x, NULL};
}

static Value readval(Scope *s, int self, char *a) {
    if (*a == 39) return (Value){STR, 0, a + 2};

    if (same(a, "null")) return (Value){0};

    if (same(a, "self")) return (Value){OBJ, self, NULL};

    if (same(a, "true") || same(a, "false")) {
        return (Value){BOOL, same(a, "true"), NULL};
    }

    if (digit(*a) || *a == '-') {
        char *end;

        double x = strtod(a, &end);

        check(!*end && end != a, "Invalid number");

        return number(x);
    }

    return *ref(s, self, a, 0);
}

static void print(Value v) {
    char buf[64];

    snprintf(buf, sizeof buf, "%.15g", v.num);

    char *text = v.type == STR ? v.text
        : v.type == NUM ? buf
        : v.type == BOOL ? (v.num ? "true" : "false")
        : v.type == OBJ ? "instance"
        : "null";

    int n = snprintf(
        output + length,
        sizeof output - length,
        "%s\n",
        text
    );

    check(
        n >= 0 && n < (int)sizeof output - length,
        "Output limit"
    );

    length += n;
}

static Value operation(int op, Value a, Value b) {
    double x = a.num;
    double y = b.num;

    if (op == EQ) {
        return (Value){
            BOOL,
            a.type == b.type &&
                (a.type == STR ? same(a.text, b.text) : x == y),
            NULL
        };
    }

    check(
        a.type == NUM && b.type == NUM,
        "Expected numbers"
    );

    if (op == ADD) return number(x + y);
    if (op == SUB) return number(x - y);
    if (op == MUL) return number(x * y);

    if (op == DIV) {
        check(y != 0, "Division by zero");

        return number(x / y);
    }

    return (Value){
        BOOL,
        op == GT ? x > y
            : op == GE ? x >= y
            : op == LT ? x < y
            : x <= y,
        NULL
    };
}

static Value execute(int self, int f, Value *args, int n, int d) {
    check(d < DEPTH, "Call limit");

    int m = objects[self].m;

    Scope *s = &objects[self].fields;

    int pc = modules[m].start;
    int stop = modules[m].stop;

    if (f >= 0) {
        Inst *fn = &code[f];

        check(n == fn->n - 1, "Wrong arity");

        s = &frames[d];

        s->n = 0;

        for (int j = 0; j < n; j++) {
            *slot(s, fn->a[j + 1], 1) = args[j];
        }

        pc = f + 1;
        stop = fn->jump - 1;
    }

    while (pc < stop) {
        Inst *i = &code[pc++];

        line = i->line;

        check(budget-- > 0, "Instruction limit");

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
                ? readval(s, self, a[0])
                : (Value){0};
        }

        if (op == IF || op == WHILE) {
            Value v = readval(s, self, a[0]);

            check(v.type == BOOL, "Expected boolean");

            if (!v.num) pc = i->jump;

            continue;
        }

        if (op == PRINT) {
            print(readval(s, self, a[0]));

            continue;
        }

        Value result = {0};

        if (op == SET) {
            result = readval(s, self, a[1]);
        } else if (op >= ADD && op <= EQ) {
            Value x = readval(s, self, a[1]);

            result = operation(
                op,
                x,
                readval(s, self, a[2])
            );
        } else {
            int k = op == CALL ? 0 : 1;

            char *name = a[k++];

            Value params[ARGS];

            int argc = i->n - k;

            for (int j = 0; j < argc; j++) {
                params[j] = readval(s, self, a[k + j]);
            }

            int h = host(name);

            if (op == NEW) {
                check(used < 128, "Instance limit");

                int o = used++;

                objects[o].m = i->jump;
                objects[o].fields.n = 0;

                int ctor = method(i->jump, "new");

                check(ctor >= 0 || !argc, "No constructor");

                execute(o, -1, NULL, 0, d + 1);

                if (ctor >= 0) {
                    execute(o, ctor, params, argc, d + 1);
                }

                result = (Value){OBJ, o, NULL};
            } else if (h >= 0) {
                if (h == 0) {
                    result = params[0];
                } else if (h == 1) {
                    result = number(0);
                } else {
                    print((Value){STR, 0, name});
                }
            } else {
                int o = self;

                char *dot = strchr(name, '.');

                if (dot) {
                    char key[256];

                    int len = (int)(dot - name);

                    memcpy(key, name, len);

                    key[len] = 0;

                    Value v = readval(s, self, key);

                    check(v.type == OBJ, "Expected instance");

                    o = (int)v.num;

                    name = dot + 1;
                }

                int fn = method(objects[o].m, name);

                check(fn >= 0, "Unknown method");

                result = execute(
                    o,
                    fn,
                    params,
                    argc,
                    d + 1
                );
            }

            line = i->line;

            if (op == CALL) continue;
        }

        *ref(s, self, a[0], 1) = result;
    }

    return (Value){0};
}

const char *flow_error(void) {
    return error;
}

const char *flow_run(void) {
    if (setjmp(trap)) return NULL;

    check(ready, "No compiled program");

    budget = 100000;
    length = 0;

    output[0] = 0;

    used = 1;

    objects[0].m = entry;
    objects[0].fields.n = 0;

    execute(0, -1, NULL, 0, 0);

    return output;
}