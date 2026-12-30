#include "flow.h"
#include <emscripten/emscripten.h>

#define JS EMSCRIPTEN_KEEPALIVE

typedef FlowValue V;

JS Flow *flow_js_open(
    unsigned memory,
    unsigned source,
    unsigned binary,
    unsigned code,
    unsigned classes,
    unsigned bindings,
    unsigned objects,
    unsigned slots,
    unsigned calls,
    unsigned blocks,
    unsigned output,
    unsigned strings,
    unsigned fuel,
    unsigned hosts
) {
    return flow_open((FlowConfig){
        memory,
        source,
        binary,
        code,
        classes,
        bindings,
        objects,
        slots,
        calls,
        blocks,
        output,
        strings,
        fuel,
        hosts
    });
}

JS int flow_js_type(
    const V *a,
    int i
) {
    return a[i].type;
}

JS double flow_js_number(
    const V *a,
    int i
) {
    return a[i].number;
}

JS const char *flow_js_text(
    const V *a,
    int i
) {
    return a[i].text;
}

JS void flow_js_set(
    V *out,
    int type,
    double x,
    const char *s
) {
    *out = (V){
        (FlowType)type,
        x,
        s
    };
}

JS unsigned flow_js_size(Flow *v) {
    size_t n;

    flow_bytes(v, &n);

    return (unsigned)n;
}

JS const char *flow_js_call(
    Flow *v,
    const char *name,
    int n,
    double x,
    unsigned fuel
) {
    V a = {
        FLOW_NUMBER,
        x,
        NULL
    };

    return flow_call(
        v,
        name,
        &a,
        n,
        fuel
    );
}
