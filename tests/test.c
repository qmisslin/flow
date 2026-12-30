#include "../src/flow.c"
#include <assert.h>

static void test(const char *src, const char *expected) {
    int n = flow_compile(src, (int)strlen(src));

    for (int j = 0; j < 2; j++) {
        const char *out = n < 0 ? NULL : flow_run();

        int failed = out
            ? strcmp(out, expected)
            : !strstr(flow_error(), expected);

        if (failed) {
            fprintf(
                stderr,
                "%s\nExpected: %s\nGot: %s\n",
                src,
                expected,
                out ? out : flow_error()
            );

            exit(1);
        }
    }
}

int main(void) {
    test(
        "# main\n"
        "new p Player\n"
        "p.hit 5\n"
        "print p.hp\n"
        "# Player\n"
        "set hp 100\n"
        "function new\n"
        "self.hit 10\n"
        "end\n"
        "function hit n\n"
        "sub self.hp self.hp n\n"
        "end",
        "85\n"
    );

    test(
        "# A\n"
        "print 1\n"
        "# main\n"
        "print ''John's (#)'' (a\n"
        "b)",
        "John's (#)\n"
    );

    test(
        "# main\n"
        "get a twice 4\n"
        "print a\n"
        "function twice x\n"
        "mul x x 2\n"
        "return x\n"
        "end",
        "8\n"
    );

    test(
        "# main\n"
        "set x 2\n"
        "set ok true\n"
        "while ok\n"
        "subtract x x 1\n"
        "greaterThan ok x 0\n"
        "end\n"
        "print x",
        "0\n"
    );

    test(
        "# main\n"
        "while true\n"
        "end",
        "Instruction limit"
    );

    test(
        "# main\n"
        "function f\n"
        "f\n"
        "end\n"
        "f",
        "Call limit"
    );

    test(
        "# main\n"
        "while true\n"
        "new x A\n"
        "end\n"
        "# A",
        "Instance limit"
    );

    test(
        "# main\n"
        "while true\n"
        "print 1\n"
        "end",
        "Output limit"
    );

    test(
        "# main\n"
        "if false\n"
        "engine.unknown\n"
        "end",
        "Unknown API"
    );

    test(
        "# main\n"
        "print 'bad'",
        "two apostrophes"
    );

    test(
        "# main\n"
        "(",
        "Unclosed"
    );

    test(
        "# main\n"
        "div x 1 0",
        "Division by zero"
    );

    assert(flow_compile("", 65537) < 0);
    assert(!flow_run());

    puts("Flow tests passed");

    return 0;
}