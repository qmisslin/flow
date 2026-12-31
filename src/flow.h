#ifndef FLOW_H
#define FLOW_H

#include <stddef.h>


#ifdef __cplusplus
extern "C" {
#endif

typedef struct Flow Flow;

typedef enum {
    FLOW_NULL,
    FLOW_NUMBER,
    FLOW_BOOL,
    FLOW_STRING,
    FLOW_OBJECT,
    FLOW_VEC3,
    FLOW_QUAT,
    FLOW_MAT4
} FlowType;

typedef struct {
    FlowType type;
    double number;
    const char *text;
    float data[16];
} FlowValue;

typedef int (*FlowCallback)(
    void *user,
    const FlowValue *args,
    int count,
    FlowValue *result
);


typedef struct {
    unsigned memory;
    unsigned source;
    unsigned binary;
    unsigned code;
    unsigned classes;
    unsigned bindings;
    unsigned objects;
    unsigned slots;
    unsigned calls;
    unsigned blocks;
    unsigned output;
    unsigned strings;
    unsigned fuel;
    unsigned hosts;
} FlowConfig;


int flow_pool(unsigned bytes, unsigned machines, unsigned work, unsigned hosts);
int flow_policy(Flow *, unsigned buildMs, unsigned runMs, unsigned gcWork, unsigned scratch);
void *flow_scratch(Flow *, size_t bytes);
const char *flow_pump(Flow *, unsigned budget);

const char *flow_advance(
    Flow *vm,
    double delta,
    unsigned budget
);

double flow_next(const Flow *vm);

int flow_queue_limit(
    Flow *vm,
    unsigned limit
);

int flow_pending(const Flow *);
FlowConfig flow_defaults(void);

size_t flow_required(FlowConfig config);

Flow *flow_open(FlowConfig config);

int flow_register(
    Flow *vm,
    const char *name,
    const char *signature,
    char result,
    unsigned cost,
    FlowCallback callback,
    void *user
);

const char *flow_call(
    Flow *vm,
    const char *name,
    const FlowValue *args,
    int count,
    unsigned budget
);

Flow *flow_create(void);

void flow_destroy(Flow *vm);

int flow_bind(
    Flow *vm,
    const char *name,
    int arity,
    FlowCallback callback,
    void *user
);

int flow_build(
    Flow *vm,
    const char *source,
    size_t size
);

const unsigned char *flow_bytes(
    const Flow *vm,
    size_t *size
);

int flow_load(
    Flow *vm,
    const void *data,
    size_t size
);

const char *flow_execute(
    Flow *vm,
    unsigned budget
);

const char *flow_message(const Flow *vm);

int flow_compile(const char *source, int size);

const char *flow_run(void);

const char *flow_error(void);

#ifdef __cplusplus
}
#endif

#endif
