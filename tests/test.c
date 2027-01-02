#include "../src/flow.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

#define T(x) do { if (!(x)) { fprintf(stderr, "Failed at %d: %s\n", __LINE__, #x); exit(1); } } while (0)

static Flow *a;
static Flow *b;

static int cases;

static int host(
    void *user,
    const FlowValue *args,
    int n,
    FlowValue *out
) {
    (void)user;

    if (n != 1 || args[0].type != FLOW_STRING) {
        return 0;
    }

    *out = args[0];

    return 1;
}

static void test(
    const char *s,
    const char *expected,
    int phase
) {
    cases++;

    int n = flow_build(a, s, strlen(s));

    if (phase == 1) {
        T(n < 0 && strstr(flow_message(a), expected));
        T(!flow_execute(a, 100));

        return;
    }

    T(n > 0);

    size_t size;

    const unsigned char *data = flow_bytes(a, &size);

    T(data && flow_load(b, data, size) == n);

    for (int i = 0; i < 3; i++) {
        Flow *vm = i ? b : a;

        const char *result = flow_execute(vm, 100000);

        if (phase == 2) {
            T(!result && strstr(flow_message(vm), expected));
        } else {
            T(result && !strcmp(result, expected));
        }
    }
}

#define OK(s,r) test("# main\n" s,r,0)
#define BAD(s,r) test("# main\n" s,r,1)
#define ERR(s,r) test("# main\n" s,r,2)

void profiles(void);

int main(void) {
    profiles();
    a = flow_create();
    b = flow_create();

    T(a && b);

    // API registration

    T(flow_bind(a, "engine.echo", 1, host, NULL));
    T(!flow_bind(a, "engine.echo", 1, host, NULL));
    T(!flow_bind(a, "invalid", 1, host, NULL));
    T(flow_bind(b, "engine.echo", 1, host, NULL));

    // Strings and comments

    OK(
        "print ''John's (#)'' (a\n"
        "b)\r\n"
        "print ''''",
        "John's (#)\n\n"
    );

    // Multiline strings

    OK(
        "print ''Hello\nworld''",
        "Helloworld\n"
    );

    OK(
        "print ''Hello \r\n\nworld''",
        "Hello world\n"
    );

    OK(
        "print ''a\\nb''",
        "a\nb\n"
    );

    OK(
        "print ''a\\\\nb''",
        "a\\nb\n"
    );

    OK(
        "print ''a\\tb''",
        "a\\tb\n"
    );

    OK(
        "print ''\n\n''",
        "\n"
    );

    OK(
        "print ''John's\n(end)\n# main''",
        "John's(end)# main\n"
    );

    OK(
        "get x engine.echo ''a\nb\\nc''\nprint x",
        "ab\nc\n"
    );

    OK(
        "print ''a\n  b''\nprint 42",
        "a  b\n42\n"
    );

    BAD(
        "print ''missing\nend",
        "Unclosed string"
    );

    BAD(
        "print ''a\nb''x",
        "Missing space"
    );

    BAD(
        "print ''a\nb''\nprint )",
        "Line 4:"
    );

    // String formatting

    OK(
        "format r ''Bonjour @@, tu as @@ ans'' ''Quentin'' 30\nprint r",
        "Bonjour Quentin, tu as 30 ans\n"
    );

    OK(
        "format r ''@@@@'' ''Hello'' '' World''\nprint r",
        "Hello World\n"
    );

    OK(
        "format r ''@@ @@''\nprint r",
        "@@ @@\n"
    );

    OK(
        "format r ''@@ @@'' 42\nprint r",
        "42 @@\n"
    );

    OK(
        "format r ''@@'' 42 100 missing\nprint r",
        "42\n"
    );

    OK(
        "format r ''plain'' missing\nprint r",
        "plain\n"
    );

    OK(
        "format r ''@@'' ''@@'' 10\nprint r",
        "@@\n"
    );

    OK(
        "format r ''@@ @@ @@ @@'' true false null -1.5\nprint r",
        "true false null -1.5\n"
    );

    OK(
        "set r ''é''\nformat r ''@@@@'' r r\nprint r",
        "éé\n"
    );

    OK(
        "set t ''@@/@@''\nformat r t 1 2\nprint r",
        "1/2\n"
    );

    OK(
        "format r ''@@\\n@@'' ''A'' ''B''\nprint r",
        "A\nB\n"
    );

    OK(
        "format r ''@@'' ''''\nprint r",
        "\n"
    );

    OK(
        "get p math.vec3 1 2 3\nformat r ''p=@@'' p\nprint r",
        "p=1 2 3\n"
    );

    OK(
        "set r null\n"
        "show 7\n"
        "print r\n"
        "function show n\n"
        "format self.r ''#@@'' n\n"
        "end",
        "#7\n"
    );

    OK(
        "format r ''@@'' 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16\n"
        "print r",
        "1\n"
    );

    BAD(
        "format r ''@@'' 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17",
        "Format arity"
    );

    BAD(
        "format r",
        "Format arity"
    );

    BAD(
        "format true ''@@'' 3",
        "Invalid target"
    );

    BAD(
        "format r 123",
        "Expected format string"
    );

    ERR(
        "set t false\nformat r t",
        "Expected format string"
    );

    ERR(
        "set s ''abcdefgh''\n"
        "set run true\n"
        "while run\n"
        "format s ''@@@@'' s s\n"
        "end",
        "String limit"
    );

    // Primitive values

    OK(
        "print null\n"
        "print false\n"
        "print -2.5",
        "null\nfalse\n-2.5\n"
    );

    // Conditions

    OK(
        "if true\n"
        "print 1\n"
        "else\n"
        "print 2\n"
        "end\n"
        "if false\n"
        "print 3\n"
        "else\n"
        "print 4\n"
        "end",
        "1\n4\n"
    );

    // Loops

    OK(
        "set x 3\n"
        "set ok true\n"
        "while ok\n"
        "subtract x x 1\n"
        "greaterThan ok x 0\n"
        "end\n"
        "print x",
        "0\n"
    );

    // Forward function references

    OK(
        "get x twice 4\n"
        "print x\n"
        "call echo\n"
        "function twice x\n"
        "mul x x 2\n"
        "return x\n"
        "end\n"
        "function echo\n"
        "print 9\n"
        "return\n"
        "end",
        "8\n9\n"
    );

    // Constructors and instance isolation

    OK(
        "new p Hero 10\n"
        "new q Hero 20\n"
        "p.hit 3\n"
        "print p.hp\n"
        "print q.hp\n"
        "# Hero\n"
        "set hp 0\n"
        "function new x\n"
        "set self.hp x\n"
        "end\n"
        "function hit x\n"
        "sub self.hp self.hp x\n"
        "end",
        "7\n20\n"
    );

    // Entry point resolution

    test(
        "# Later\n"
        "print 0\n"
        "# main\n"
        "print 1",
        "1\n",
        0
    );

    // Host callback

    OK(
        "get x engine.echo ''hi''\n"
        "print x",
        "hi\n"
    );

    // Strict equality

    OK(
        "eq x ''hi'' ''hi''\n"
        "print x\n"
        "eq x true 1\n"
        "print x",
        "true\nfalse\n"
    );

    // Arithmetic and comparison aliases

    const char *op[] = {
        "add",
        "sub",
        "subtract",
        "mul",
        "multiply",
        "div",
        "divide",
        "gt",
        "greaterThan",
        "ge",
        "greaterOrEqual",
        "lt",
        "lessThan",
        "le",
        "lessOrEqual",
        "eq",
        "equal"
    };

    const char *results[] = {
        "6\n",
        "2\n",
        "2\n",
        "8\n",
        "8\n",
        "2\n",
        "2\n",
        "true\n",
        "true\n",
        "true\n",
        "true\n",
        "false\n",
        "false\n",
        "false\n",
        "false\n",
        "false\n",
        "false\n"
    };

    char buf[32768];

    for (int j = 0; j < 17; j++) {
        snprintf(
            buf,
            sizeof buf,
            "# main\n%s x 4 2\nprint x",
            op[j]
        );

        test(buf, results[j], 0);
    }

    // Compilation errors

    test("# A", "Missing main", 1);

    BAD("# main", "Duplicate");

    BAD(
        "function f\n"
        "end\n"
        "function f\n"
        "end",
        "Duplicate"
    );

    BAD(
        "function f a a\n"
        "end",
        "Duplicate"
    );

    BAD("if true\n# X", "Invalid module");
    BAD("end", "Unexpected");
    BAD("else", "Unexpected");
    BAD("if true", "unclosed");
    BAD("return", "Invalid return");
    BAD("print 'bad'", "apostrophes");
    BAD("print ''bad", "Unclosed string");
    BAD("(oops", "Unclosed comment");
    BAD("print 1 2", "arity");
    BAD("nope", "Unknown function");
    BAD("new p Missing", "Unknown module");

    BAD(
        "new p A 1\n"
        "# A",
        "Constructor arity"
    );

    BAD(
        "if false\n"
        "engine.unknown\n"
        "end",
        "Unknown API"
    );

    BAD("engine.echo", "API arity");

    // Runtime errors

    ERR("engine.echo 2", "Host failure");
    ERR("print x", "Unknown variable");

    ERR(
        "new p X\n"
        "p.nope\n"
        "# X",
        "Unknown method"
    );

    BAD("if 1\nend", "boolean");
    ERR("div x 1 0", "Division");
    BAD("add x true 1", "numbers");
    BAD("print 1e9999", "Invalid number");

    // Execution limits

    ERR(
        "while true\n"
        "end",
        "Instruction limit"
    );

    ERR(
        "function f\n"
        "f\n"
        "end\n"
        "f",
        "Call limit"
    );

    ERR(
        "while true\n"
        "new x A\n"
        "end\n"
        "# A",
        "Instance limit"
    );

    ERR(
        "while true\n"
        "print 1\n"
        "end",
        "Output limit"
    );

    ERR(
        "while true\n"
        "engine.echo ''hello''\n"
        "end",
        "String limit"
    );

    // Variable limit

    strcpy(buf, "# main\n");

    for (int j = 0; j < 65; j++) {
        sprintf(
            buf + strlen(buf),
            "set x%d 1\n",
            j
        );
    }

    test(buf, "Variable limit", 2);

    // Block limit

    strcpy(buf, "# main\n");

    for (int j = 0; j < 33; j++) {
        strcat(buf, "if true\n");
    }

    test(buf, "Block limit", 1);

    // Instruction capacity

    strcpy(buf, "# main\n");

    for (int j = 0; j < 2048; j++) {
        strcat(buf, "print 1\n");
    }

    test(buf, "Code limit", 1);

    // Source validation

    T(flow_build(a, "", 65537) < 0);
    T(flow_build(a, "# main\0", 7) < 0);

    // Source independence

    strcpy(buf, "# main\nprint 7");

    T(flow_build(a, buf, strlen(buf)) > 0);

    buf[0] = 0;

    T(!flow_execute(a, 0));
    T(!strcmp(flow_execute(a, 1), "7\n"));

    // Bytecode truncation

    size_t size;

    const unsigned char *p = flow_bytes(a, &size);

    for (size_t j = 0; j < size; j++) {
        T(flow_load(b, p, j) < 0);
    }

    // Invalid opcode

    memcpy(buf, p, size);

    buf[4] = 99;

    T(flow_load(b, buf, size) < 0);

    // Independent VM ownership

    T(flow_load(b, p, size) > 0);

    flow_destroy(a);

    T(!strcmp(flow_execute(b, 1), "7\n"));

    flow_destroy(b);

    // Playground compatibility

    const char *src = "# main\nprint 7";

    T(flow_compile(src, (int)strlen(src)) > 0);
    T(!strcmp(flow_run(), "7\n"));

    T(flow_compile("", 0) < 0 && *flow_error());

    printf(
        "%d scenarios and binary checks passed\n",
        cases
    );

    return 0;
}
