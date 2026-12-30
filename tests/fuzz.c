static double fuzzTime;

static double instant(void) {
    return fuzzTime;
}

#define FLOW_CLOCK instant

#include "../src/flow.c"

#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <assert.h>

int LLVMFuzzerTestOneInput(
    const uint8_t *data,
    size_t size
) {
    fuzzTime += 1001;

    static Flow *a;
    static Flow *b;

    if (!a) {
        a = flow_create();
        b = flow_create();

        assert(a && b);
    }

    if (size > 65536) return 0;

    if (
        flow_build(
            a,
            (const char *)data,
            size
        ) >= 0
    ) {
        size_t length;

        const unsigned char *binary = flow_bytes(
            a,
            &length
        );

        if (flow_load(b, binary, length) >= 0) {
            if (flow_execute(b, 256)) {
                for (int i = 0; i < 4; i++) {
                    if (!flow_pending(b)) break;
                    if (!flow_pump(b, 256)) break;
                }
            }
        }
    }

    if (flow_load(b, data, size) >= 0) {
        if (flow_execute(b, 256)) {
            if (flow_pending(b)) {
                (void)flow_pump(b, 256);
            }
        }
    }

    return 0;
}

#ifdef SMOKE

int main(void) {
    const char *source =
        "# main\n"
        "set x 1\n"
        "if true\n"
        "add x x 1\n"
        "print x\n"
        "end\n"
        "emit next\n"
        "event next\n"
        "yield\n"
        "end";

    Flow *v = flow_create();

    assert(v);

    assert(
        flow_build(
            v,
            source,
            strlen(source)
        ) > 0
    );

    size_t length;

    const unsigned char *binary = flow_bytes(
        v,
        &length
    );

    for (int k = 0; k < 2; k++) {
        size_t size = k ? length : strlen(source);

        const uint8_t *input = k
            ? binary
            : (const uint8_t *)source;

        uint8_t buffer[1024];

        assert(size < sizeof buffer);

        for (size_t j = 0; j <= size; j++) {
            LLVMFuzzerTestOneInput(input, j);
        }

        for (size_t j = 0; j < size; j++) {
            memcpy(buffer, input, size);

            for (unsigned bit = 0; bit < 8; bit++) {
                buffer[j] = input[j] ^ (1u << bit);

                LLVMFuzzerTestOneInput(buffer, size);
            }
        }
    }

    FILE *file = fopen("corpus/bytecode", "wb");

    assert(file);

    assert(
        fwrite(binary, 1, length, file) == length
    );

    fclose(file);

    flow_destroy(v);

    puts("Mutation tests passed");

    return 0;
}

#endif
