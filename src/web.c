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


JS unsigned flow_js_stride(void) {
    return sizeof(V);
}

JS const char *flow_vector(
    Flow *v,
    const char *name,
    V *args,
    int n,
    unsigned fuel
) {
    return flow_call(v, name, args, n, fuel);
}

JS double flow_js_component(
    const V *args,
    int i,
    int component
) {
    if (component < 0 || component >= 16) return 0;

    return args[i].data[component];
}

JS int flow_js_set_component(
    V *value,
    int component,
    double number
) {
    if (
        !value ||
        component < 0 ||
        component >= 16
    ) {
        return 0;
    }

    value->data[component] = (float)number;

    return 1;
}


JS const char *flow_js_advance(
    Flow *v,
    double delta,
    unsigned budget
) {
    return flow_advance(
        v,
        delta,
        budget
    );
}

JS double flow_js_next(Flow *v) {
    return flow_next(v);
}

JS int flow_js_limit(
    Flow *v,
    unsigned limit
) {
    return flow_queue_limit(v, limit);
}
