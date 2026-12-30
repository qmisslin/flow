#include "../src/flow.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>

#define TEST(x) do { if (!(x)) { fprintf(stderr, "Profile failure %d: %s\n", __LINE__, #x); exit(1); } } while (0)

#define BUILD(s) flow_build(v,s,strlen(s))

static int hit(
    void *ctx,
    const FlowValue *a,
    int n,
    FlowValue *out
) {
    TEST(n == 1);

    (*(int *)ctx)++;

    *out = a[0];

    return 1;
}

void profiles(void) {
    int hits = 0;

    FlowConfig c = flow_defaults();

    size_t bytes = flow_required(c);

    TEST(bytes > 1);

    // Reject insufficient memory

    c.memory = (unsigned)bytes - 1;

    TEST(!flow_open(c));

    // Accept the exact memory requirement

    c.memory++;

    Flow *v = flow_open(c);

    TEST(v);

    const char *src =
        "# main\n"
        "get x engine.echo 3\n"
        "print x";

    // Reject missing API bindings

    TEST(BUILD(src) < 0);

    // Register a typed API callback

    TEST(
        flow_register(
            v,
            "engine.echo",
            "n",
            'n',
            5,
            hit,
            &hits
        )
    );

    TEST(BUILD(src) > 0);

    // Prevent registry changes after compilation

    TEST(
        !flow_register(
            v,
            "engine.more",
            "n",
            'n',
            1,
            hit,
            &hits
        )
    );

    // Reject insufficient instruction budget

    TEST(!flow_execute(v, 5) && !hits);

    // Accept the exact instruction budget

    TEST(
        !strcmp(flow_execute(v, 7), "3\n") &&
        hits == 1
    );

    // Reject invalid argument types before dispatch

    TEST(BUILD("# main\nset bad true\nengine.echo bad") > 0);

    TEST(!flow_execute(v, 100) && hits == 1);

    flow_destroy(v);

    // Configure a small embedded profile

    c = flow_defaults();

    c.memory = 65536;
    c.source = 1024;
    c.binary = 2048;
    c.code = 64;
    c.classes = 3;
    c.bindings = 1;
    c.objects = 3;
    c.slots = 8;
    c.calls = 4;
    c.blocks = 4;
    c.output = 32;
    c.strings = 24;
    c.hosts = 1;
    c.fuel = 40;

    v = flow_open(c);

    TEST(v);

    TEST(
        flow_register(
            v,
            "engine.echo",
            "s",
            's',
            1,
            hit,
            &hits
        )
    );

    // Enforce host call quotas

    TEST(
        BUILD(
            "# main\n"
            "engine.echo ''a''\n"
            "engine.echo ''b''"
        ) > 0
    );

    TEST(!flow_execute(v, 100) && hits == 2);

    // Enforce configured execution limits

    TEST(
        BUILD(
            "# main\n"
            "while true\n"
            "end"
        ) > 0
    );

    TEST(
        !flow_execute(v, UINT_MAX) &&
        strstr(flow_message(v), "Instruction")
    );

    // Persistent objects, cyclic references and strings

    TEST(
        BUILD(
            "# main\n"
            "set x 0\n"
            "new keep Box\n"
            "set keep.link keep\n"
            "function tick d\n"
            "add self.x self.x d\n"
            "new temp Box\n"
            "set temp.link temp\n"
            "get self.s engine.echo ''abc''\n"
            "set self.t self.s\n"
            "print self.x\n"
            "print self.keep\n"
            "end\n"
            "# Box"
        ) > 0
    );

    TEST(!flow_call(v, "tick", NULL, 0, 20));

    TEST(flow_execute(v, 40));

    FlowValue delta = {
        FLOW_NUMBER,
        1,
        NULL
    };

    for (int j = 1; j <= 10000; j++) {
        char expected[32];

        snprintf(
            expected,
            sizeof expected,
            "%d\ninstance\n",
            j
        );

        const char *r = flow_call(
            v,
            "tick",
            &delta,
            1,
            40
        );

        TEST(r && !strcmp(r, expected));
    }

    // Stop the persistent runtime on failure

    TEST(!flow_call(v, "tick", &delta, 1, 1));

    TEST(!flow_call(v, "tick", &delta, 1, 40));

    // Restart from a clean state

    TEST(flow_execute(v, 40));

    TEST(
        !strcmp(
            flow_call(v, "tick", &delta, 1, 40),
            "1\ninstance\n"
        )
    );

    flow_destroy(v);

    // Reject excessive configuration values

    c.slots = UINT_MAX;

    TEST(!flow_open(c));

    puts("Profiles and 10000 persistent calls passed");
}
