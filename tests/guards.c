#include <assert.h>

static double ticks;
static double step;

static double fake(void) {
    return ticks += step;
}

#define FLOW_CLOCK fake

#include "../src/flow.c"

#define BUILD(s) flow_build(v,s,strlen(s))

static int callback(
    void *ctx,
    const V *args,
    int count,
    V *out
) {
    (void)args;
    (void)count;
    (void)out;

    assert(!flow_scratch(ctx, 65));
    assert(flow_scratch(ctx, 64));

    ticks += 20;

    return 1;
}

int main(void) {
    FlowConfig config = flow_defaults();

    size_t size = flow_required(config);

    assert(size);

    assert(
        flow_pool(
            (unsigned)(2 * size),
            3,
            20000000,
            1
        )
    );

    Flow *v = flow_open(config);
    Flow *w = flow_open(config);

    assert(v);
    assert(w);
    assert(!flow_open(config));

    assert(!flow_policy(v, 1, 1, 1, 64));

    flow_destroy(w);

    assert(flow_policy(v, 5, 5, 1, 64));

    assert(
        flow_register(
            v,
            "engine.test",
            "",
            'v',
            1,
            callback,
            v
        )
    );

    assert(BUILD("# main\nengine.test") > 0);

    assert(!flow_execute(v, 20));
    assert(strstr(flow_message(v), "Time"));

    assert(!flow_execute(v, 20));
    assert(strstr(flow_message(v), "Shared"));

    step = 1;

    assert(
        BUILD(
            "# main\n"
            "print 1\n"
            "print 2\n"
            "print 3"
        ) < 0
    );

    assert(strstr(flow_message(v), "Time"));

    step = 0;

    assert(
        BUILD(
            "# main\n"
            "if false\n"
            "print 3oops\n"
            "end"
        ) < 0
    );

    assert(
        BUILD(
            "# main\n"
            "function f a b c d e f g h i j k l m n o p\n"
            "print p\n"
            "end\n"
            "f 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16"
        ) > 0
    );

    assert(!strcmp(flow_execute(v, 100), "16\n"));

    flow_destroy(v);

    config.calls = 256;
    config.objects = 2;
    config.memory = 8388608;

    assert(flow_pool(16777216, 3, 20000000, 1000));

    v = flow_open(config);

    assert(v);

    assert(flow_policy(v, 5, 5, 1, 0));

    assert(
        BUILD(
            "# main\n"
            "function tick\n"
            "end"
        ) > 0
    );

    assert(flow_execute(v, 10));

    assert(!flow_call(v, "tick", NULL, 0, 10));

    assert(strstr(flow_message(v), "GC"));

    assert(
        BUILD(
            "# main\n"
            "function f n\n"
            "gt t n 0\n"
            "if t\n"
            "sub n n 1\n"
            "get x f n\n"
            "return x\n"
            "end\n"
            "return 42\n"
            "end\n"
            "get y f 180\n"
            "print y"
        ) > 0
    );

    assert(!strcmp(flow_execute(v, 5000), "42\n"));

    flow_destroy(v);

    puts("Guard tests passed");

    return 0;
}
