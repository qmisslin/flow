#include "../src/flow.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <assert.h>

static Flow *vm;

static void loadSource(const char *source) {
    int result = flow_build(
        vm,
        source,
        strlen(source)
    );

    if (result < 0) {
        fprintf(
            stderr,
            "Compilation failed: %s\n%s\n",
            flow_message(vm),
            source
        );

        exit(1);
    }
}

static void expect(
    const char *source,
    const char *expected
) {
    loadSource(source);

    const char *result = flow_execute(vm, 100000);

    if (!result || strcmp(result, expected)) {
        fprintf(
            stderr,
            "Expected: %s\nActual: %s\nSource:\n%s\n",
            expected,
            result ? result : flow_message(vm),
            source
        );

        exit(1);
    }
}

static void approximate(
    const char *source,
    double expected
) {
    loadSource(source);

    const char *result = flow_execute(vm, 100000);

    assert(result);

    char *end;

    double actual = strtod(result, &end);

    assert(end != result);
    assert(isfinite(actual));

    if (fabs(actual - expected) > 0.0001) {
        fprintf(
            stderr,
            "Expected %f, received %f\n",
            expected,
            actual
        );

        exit(1);
    }
}

int main(void) {
    vm = flow_create();

    assert(vm);

    // Event scheduling

    loadSource(
        "# main\n"
        "set count 0\n"
        "emit increment 5\n"
        "event increment value\n"
        "add self.count self.count value\n"
        "print self.count\n"
        "yield\n"
        "add self.count self.count value\n"
        "print self.count\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    assert(flow_pending(vm) == 1);

    assert(!strcmp(flow_pump(vm, 1000), "5\n"));

    assert(flow_pending(vm) == 1);

    assert(!strcmp(flow_pump(vm, 1000), "10\n"));

    assert(flow_pending(vm) == 0);

    // FIFO ordering

    loadSource(
        "# main\n"
        "emit first\n"
        "emit second\n"
        "event first\n"
        "print 1\n"
        "end\n"
        "event second\n"
        "print 2\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    assert(!strcmp(flow_pump(vm, 1000), "1\n2\n"));

    // Event chain protection

    loadSource(
        "# main\n"
        "emit first\n"
        "event first\n"
        "emit second\n"
        "end\n"
        "event second\n"
        "emit first\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    int stopped = 0;

    for (int i = 0; i < 100; i++) {
        if (!flow_pump(vm, 1000)) {
            stopped = 1;
            break;
        }
    }

    assert(stopped);

    assert(
        strstr(
            flow_message(vm),
            "Event chain limit"
        )
    );

    // Vector operations

    expect(
        "# main\n"
        "get a math.vec3 1 2 3\n"
        "get b math.vec3 4 5 6\n"
        "get r math.add a b\n"
        "print r",
        "5 7 9\n"
    );

    expect(
        "# main\n"
        "get a math.vec3 1 0 0\n"
        "get b math.vec3 0 1 0\n"
        "get r math.cross a b\n"
        "print r",
        "0 0 1\n"
    );

    approximate(
        "# main\n"
        "get a math.vec3 3 4 0\n"
        "get r math.length a\n"
        "print r",
        5
    );

    approximate(
        "# main\n"
        "get a math.vec3 1 2 3\n"
        "get b math.vec3 4 5 6\n"
        "get r math.dot a b\n"
        "print r",
        32
    );

    // Matrix translation

    expect(
        "# main\n"
        "get p math.vec3 10 20 30\n"
        "get m math.translation p\n"
        "get a math.vec3 1 2 3\n"
        "get r math.transform m a\n"
        "print r",
        "11 22 33\n"
    );

    // Hierarchical transforms

    expect(
        "# main\n"
        "get a math.vec3 10 0 0\n"
        "get b math.vec3 0 5 0\n"
        "get parent math.translation a\n"
        "get child math.translation b\n"
        "get world math.mul parent child\n"
        "get origin math.vec3 0 0 0\n"
        "get result math.transform world origin\n"
        "print result",
        "10 5 0\n"
    );

    // Matrix inversion

    expect(
        "# main\n"
        "get p math.vec3 10 20 30\n"
        "get m math.translation p\n"
        "get inv math.inverse m\n"
        "get r math.transform inv p\n"
        "print r",
        "0 0 0\n"
    );

    // Quaternion rotation

    approximate(
        "# main\n"
        "get angle math.radians 90\n"
        "get q math.euler 0 0 angle\n"
        "get p math.vec3 1 0 0\n"
        "get r math.rotate q p\n"
        "get y math.component r 1\n"
        "print y",
        1
    );

    // Euler conversion

    approximate(
        "# main\n"
        "get q math.euler 0.2 0.4 0.6\n"
        "get e math.toEuler q\n"
        "get y math.component e 1\n"
        "print y",
        0.4
    );

    // Two-dimensional transformations

    expect(
        "# main\n"
        "get m math.transform2D 10 20 0 2 3\n"
        "get p math.vec2 1 2\n"
        "get r math.transform m p\n"
        "print r",
        "12 26 0\n"
    );

    // Matrix argument

    loadSource(
        "# main\n"
        "event receive matrix\n"
        "get p math.vec3 1 2 3\n"
        "get r math.transform matrix p\n"
        "print r\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    FlowValue matrix = {0};

    matrix.type = FLOW_MAT4;

    matrix.data[0] = 1;
    matrix.data[5] = 1;
    matrix.data[10] = 1;
    matrix.data[15] = 1;

    matrix.data[12] = 10;

    assert(
        !strcmp(
            flow_call(
                vm,
                "receive",
                &matrix,
                1,
                1000
            ),
            "11 2 3\n"
        )
    );

    // Invalid mathematical operations

    loadSource(
        "# main\n"
        "get p math.vec3 0 0 0\n"
        "get r math.normalize p"
    );

    assert(!flow_execute(vm, 1000));

    loadSource(
        "# main\n"
        "get p math.vec3 0 0 0\n"
        "get m math.scaling p\n"
        "get r math.inverse m"
    );

    assert(!flow_execute(vm, 1000));

    // Delayed event and coroutine suspension

    loadSource(
        "# main\n"
        "set hp 100\n"
        "after 5 hit 50\n"
        "event hit amount\n"
        "sub self.hp self.hp amount\n"
        "print self.hp\n"
        "wait 2\n"
        "print amount\n"
        "end"
    );

    size_t size;

    const unsigned char *data = flow_bytes(
        vm,
        &size
    );

    assert(flow_load(vm, data, size) > 0);

    assert(flow_execute(vm, 1000));

    assert(flow_next(vm) == 5);

    assert(
        !strcmp(
            flow_advance(vm, 4, 1000),
            ""
        )
    );

    assert(!strcmp(flow_pump(vm, 1000), ""));

    assert(
        !strcmp(
            flow_advance(vm, 1, 1000),
            "50\n"
        )
    );

    assert(flow_next(vm) == 2);

    assert(
        !strcmp(
            flow_advance(vm, 2, 1000),
            "50\n"
        )
    );

    assert(flow_next(vm) == -1);

    // Repeating timer and argument isolation

    loadSource(
        "# main\n"
        "get t every 0.1 tick 7\n"
        "event tick n\n"
        "print n\n"
        "add n n 1\n"
        "end\n"
        "event stop\n"
        "cancel self.t\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    assert(
        !strcmp(
            flow_advance(vm, 1, 1000),
            "7\n"
        )
    );

    for (int j = 0; j < 10000; j++) {
        assert(
            !strcmp(
                flow_advance(vm, 0.1, 1000),
                "7\n"
            )
        );
    }

    assert(
        flow_call(
            vm,
            "stop",
            NULL,
            0,
            1000
        )
    );

    assert(!flow_pending(vm));

    // Chronological and stable ordering

    loadSource(
        "# main\n"
        "after 2 show 3\n"
        "after 1 show 1\n"
        "after 1 show 2\n"
        "event show x\n"
        "print x\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    assert(
        !strcmp(
            flow_advance(vm, 3, 1000),
            "1\n2\n3\n"
        )
    );

    // Cancellation of a suspended coroutine

    loadSource(
        "# main\n"
        "get t after 0 task\n"
        "after 1 stop\n"
        "event task\n"
        "wait 2\n"
        "print 1\n"
        "end\n"
        "event stop\n"
        "cancel self.t\n"
        "end"
    );

    assert(flow_execute(vm, 1000));

    assert(flow_pump(vm, 1000));

    assert(flow_advance(vm, 1, 1000));

    assert(!flow_pending(vm));

    // Reject zero-period repeating timers

    loadSource(
        "# main\n"
        "every 0 task\n"
        "event task\n"
        "end"
    );

    assert(!flow_execute(vm, 1000));

    // Reject negative delays

    loadSource(
        "# main\n"
        "after -1 task\n"
        "event task\n"
        "end"
    );

    assert(!flow_execute(vm, 1000));

    // Enforce queue capacity

    assert(flow_queue_limit(vm, 1));

    loadSource(
        "# main\n"
        "after 1 task\n"
        "after 2 task\n"
        "event task\n"
        "end"
    );

    assert(!flow_execute(vm, 1000));

    puts("Timer tests passed");

    flow_destroy(vm);

    puts("Event and mathematics tests passed");

    return 0;
}
