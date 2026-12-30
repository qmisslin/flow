#include <math.h>

static char kind(V x);
static V num(Flow *v, double x);

typedef struct {
    const char *name;
    const char *sig;
} MathEntry;

static const MathEntry mathTable[] = {
    {"vec3", "nnn"},
    {"vec2", "nn"},
    {"add", "pp"},
    {"sub", "pp"},
    {"scale", "pn"},
    {"dot", "pp"},
    {"cross", "pp"},
    {"length", "p"},
    {"normalize", "p"},
    {"distance", "pp"},
    {"lerp", "ppn"},
    {"quat", "nnnn"},
    {"euler", "nnn"},
    {"toEuler", "q"},
    {"quatMul", "qq"},
    {"quatNormalize", "q"},
    {"quatInverse", "q"},
    {"rotate", "qp"},
    {"slerp", "qqn"},
    {"identity", ""},
    {"translation", "p"},
    {"rotation", "q"},
    {"scaling", "p"},
    {"trs", "pqp"},
    {"mul", "mm"},
    {"transform", "mp"},
    {"direction", "mp"},
    {"inverse", "m"},
    {"transpose", "m"},
    {"perspective", "nnnn"},
    {"ortho", "nnnnnn"},
    {"lookAt", "ppp"},
    {"component", "pn"},
    {"element", "mnn"},
    {"sin", "n"},
    {"cos", "n"},
    {"tan", "n"},
    {"sqrt", "n"},
    {"abs", "n"},
    {"floor", "n"},
    {"ceil", "n"},
    {"round", "n"},
    {"min", "nn"},
    {"max", "nn"},
    {"clamp", "nnn"},
    {"pow", "nn"},
    {"atan2", "nn"},
    {"radians", "n"},
    {"degrees", "n"},
    {"pi", ""},
    {"axisAngle", "pn"},
    {"transform2D", "nnnnn"},
    {"project", "mp"},
    {"quatElement", "qn"},
    {"matrix", "nnnnnnnnnnnnnnnn"},
    {"multiply", "pp"},
    {"reflect", "pp"},
    {"acos", "n"},
    {"asin", "n"},
    {"atan", "n"},
    {"mod", "nn"},
    {NULL, NULL}
};

static int mathIndex(const char *name) {
    for (int i = 0; mathTable[i].name; i++) {
        if (EQS(mathTable[i].name, name)) return i;
    }

    return -1;
}

static V vector3(double x, double y, double z) {
    V r = {0};

    r.type = FLOW_VEC3;

    r.data[0] = (float)x;
    r.data[1] = (float)y;
    r.data[2] = (float)z;

    return r;
}

static V quaternion(
    double x,
    double y,
    double z,
    double w
) {
    V r = {0};

    r.type = FLOW_QUAT;

    r.data[0] = (float)x;
    r.data[1] = (float)y;
    r.data[2] = (float)z;
    r.data[3] = (float)w;

    return r;
}

static V matrixIdentity(void) {
    V r = {0};

    r.type = FLOW_MAT4;

    r.data[0] = 1;
    r.data[5] = 1;
    r.data[10] = 1;
    r.data[15] = 1;

    return r;
}

static V matrixZero(void) {
    V r = {0};

    r.type = FLOW_MAT4;

    return r;
}

static double vectorDot(V a, V b) {
    return (double)a.data[0] * b.data[0]
        + (double)a.data[1] * b.data[1]
        + (double)a.data[2] * b.data[2];
}

static V vectorSub(V a, V b) {
    return vector3(
        a.data[0] - b.data[0],
        a.data[1] - b.data[1],
        a.data[2] - b.data[2]
    );
}

static V vectorCross(V a, V b) {
    return vector3(
        a.data[1] * b.data[2] - a.data[2] * b.data[1],
        a.data[2] * b.data[0] - a.data[0] * b.data[2],
        a.data[0] * b.data[1] - a.data[1] * b.data[0]
    );
}

static V vectorNormalize(Flow *v, V a) {
    double length = sqrt(vectorDot(a, a));

    REQUIRE(
        isfinite(length) && length > 1e-12,
        "Cannot normalize zero vector"
    );

    return vector3(
        a.data[0] / length,
        a.data[1] / length,
        a.data[2] / length
    );
}

static V quaternionNormalize(Flow *v, V a) {
    double length = sqrt(
        vectorDot(a, a) +
        (double)a.data[3] * a.data[3]
    );

    REQUIRE(
        isfinite(length) && length > 1e-12,
        "Cannot normalize zero quaternion"
    );

    return quaternion(
        a.data[0] / length,
        a.data[1] / length,
        a.data[2] / length,
        a.data[3] / length
    );
}

static V quaternionMultiply(V a, V b) {
    double ax = a.data[0];
    double ay = a.data[1];
    double az = a.data[2];
    double aw = a.data[3];

    double bx = b.data[0];
    double by = b.data[1];
    double bz = b.data[2];
    double bw = b.data[3];

    return quaternion(
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz
    );
}

static V quaternionEuler(double x, double y, double z) {
    double cx = cos(x * 0.5);
    double sx = sin(x * 0.5);
    double cy = cos(y * 0.5);
    double sy = sin(y * 0.5);
    double cz = cos(z * 0.5);
    double sz = sin(z * 0.5);

    return quaternion(
        sx * cy * cz - cx * sy * sz,
        cx * sy * cz + sx * cy * sz,
        cx * cy * sz - sx * sy * cz,
        cx * cy * cz + sx * sy * sz
    );
}

static V quaternionToEuler(Flow *v, V input) {
    V q = quaternionNormalize(v, input);

    double x = q.data[0];
    double y = q.data[1];
    double z = q.data[2];
    double w = q.data[3];

    double pitch = 2.0 * (w * y - z * x);

    pitch = fmax(-1.0, fmin(1.0, pitch));

    return vector3(
        atan2(
            2.0 * (w * x + y * z),
            1.0 - 2.0 * (x * x + y * y)
        ),
        asin(pitch),
        atan2(
            2.0 * (w * z + x * y),
            1.0 - 2.0 * (y * y + z * z)
        )
    );
}

static V quaternionSlerp(
    Flow *v,
    V a,
    V b,
    double t
) {
    a = quaternionNormalize(v, a);
    b = quaternionNormalize(v, b);

    double dot = vectorDot(a, b)
        + (double)a.data[3] * b.data[3];

    if (dot < 0) {
        dot = -dot;

        for (int i = 0; i < 4; i++) {
            b.data[i] = -b.data[i];
        }
    }

    dot = fmin(1.0, dot);

    double left;
    double right;

    if (dot > 0.9995) {
        left = 1.0 - t;
        right = t;
    } else {
        double angle = acos(dot);
        double divisor = sin(angle);

        left = sin((1.0 - t) * angle) / divisor;
        right = sin(t * angle) / divisor;
    }

    V r = {0};

    r.type = FLOW_QUAT;

    for (int i = 0; i < 4; i++) {
        r.data[i] = (float)(
            left * a.data[i] +
            right * b.data[i]
        );
    }

    return quaternionNormalize(v, r);
}

static V matrixMultiply(V a, V b) {
    V r = matrixZero();

    for (int col = 0; col < 4; col++) {
        for (int row = 0; row < 4; row++) {
            double sum = 0;

            for (int k = 0; k < 4; k++) {
                sum += (double)a.data[k * 4 + row]
                    * b.data[col * 4 + k];
            }

            r.data[col * 4 + row] = (float)sum;
        }
    }

    return r;
}

static V matrixTranslation(V p) {
    V r = matrixIdentity();

    r.data[12] = p.data[0];
    r.data[13] = p.data[1];
    r.data[14] = p.data[2];

    return r;
}

static V matrixScaling(V s) {
    V r = matrixIdentity();

    r.data[0] = s.data[0];
    r.data[5] = s.data[1];
    r.data[10] = s.data[2];

    return r;
}

static V matrixRotation(Flow *v, V input) {
    V q = quaternionNormalize(v, input);

    double x = q.data[0];
    double y = q.data[1];
    double z = q.data[2];
    double w = q.data[3];

    V r = matrixIdentity();

    r.data[0] = (float)(1 - 2 * (y * y + z * z));
    r.data[1] = (float)(2 * (x * y + z * w));
    r.data[2] = (float)(2 * (x * z - y * w));

    r.data[4] = (float)(2 * (x * y - z * w));
    r.data[5] = (float)(1 - 2 * (x * x + z * z));
    r.data[6] = (float)(2 * (y * z + x * w));

    r.data[8] = (float)(2 * (x * z + y * w));
    r.data[9] = (float)(2 * (y * z - x * w));
    r.data[10] = (float)(1 - 2 * (x * x + y * y));

    return r;
}

static V matrixTransform(
    Flow *v,
    V m,
    V p,
    int direction,
    int project
) {
    double x = p.data[0];
    double y = p.data[1];
    double z = p.data[2];
    double w = direction ? 0.0 : 1.0;

    double rx = m.data[0] * x
        + m.data[4] * y
        + m.data[8] * z
        + m.data[12] * w;

    double ry = m.data[1] * x
        + m.data[5] * y
        + m.data[9] * z
        + m.data[13] * w;

    double rz = m.data[2] * x
        + m.data[6] * y
        + m.data[10] * z
        + m.data[14] * w;

    if (project) {
        double rw = m.data[3] * x
            + m.data[7] * y
            + m.data[11] * z
            + m.data[15] * w;

        REQUIRE(fabs(rw) > 1e-12, "Invalid projection");

        rx /= rw;
        ry /= rw;
        rz /= rw;
    }

    return vector3(rx, ry, rz);
}

static V matrixInverse(Flow *v, V input) {
    double a[4][8] = {{0}};

    for (int row = 0; row < 4; row++) {
        for (int col = 0; col < 4; col++) {
            a[row][col] = input.data[col * 4 + row];
        }

        a[row][row + 4] = 1;
    }

    for (int col = 0; col < 4; col++) {
        int pivot = col;

        for (int row = col + 1; row < 4; row++) {
            if (fabs(a[row][col]) > fabs(a[pivot][col])) {
                pivot = row;
            }
        }

        REQUIRE(
            fabs(a[pivot][col]) > 1e-12,
            "Singular matrix"
        );

        if (pivot != col) {
            for (int j = 0; j < 8; j++) {
                double tmp = a[col][j];

                a[col][j] = a[pivot][j];
                a[pivot][j] = tmp;
            }
        }

        double divisor = a[col][col];

        for (int j = 0; j < 8; j++) {
            a[col][j] /= divisor;
        }

        for (int row = 0; row < 4; row++) {
            if (row == col) continue;

            double factor = a[row][col];

            for (int j = 0; j < 8; j++) {
                a[row][j] -= factor * a[col][j];
            }
        }
    }

    V r = matrixZero();

    for (int row = 0; row < 4; row++) {
        for (int col = 0; col < 4; col++) {
            r.data[col * 4 + row] = (float)a[row][col + 4];
        }
    }

    return r;
}

static V matrixPerspective(
    Flow *v,
    double fov,
    double aspect,
    double nearPlane,
    double farPlane
) {
    REQUIRE(
        fov > 0 &&
        fov < 3.141592653589793 &&
        aspect > 0 &&
        nearPlane > 0 &&
        farPlane > nearPlane,
        "Invalid perspective"
    );

    double f = 1.0 / tan(fov * 0.5);

    V r = matrixZero();

    r.data[0] = (float)(f / aspect);
    r.data[5] = (float)f;

    r.data[10] = (float)(
        (farPlane + nearPlane) /
        (nearPlane - farPlane)
    );

    r.data[11] = -1;

    r.data[14] = (float)(
        2.0 * farPlane * nearPlane /
        (nearPlane - farPlane)
    );

    return r;
}

static V matrixOrtho(
    Flow *v,
    double left,
    double right,
    double bottom,
    double top,
    double nearPlane,
    double farPlane
) {
    REQUIRE(
        left != right &&
        bottom != top &&
        nearPlane != farPlane,
        "Invalid orthographic projection"
    );

    V r = matrixIdentity();

    r.data[0] = (float)(2.0 / (right - left));
    r.data[5] = (float)(2.0 / (top - bottom));
    r.data[10] = (float)(-2.0 / (farPlane - nearPlane));

    r.data[12] = (float)(
        -(right + left) / (right - left)
    );

    r.data[13] = (float)(
        -(top + bottom) / (top - bottom)
    );

    r.data[14] = (float)(
        -(farPlane + nearPlane) /
        (farPlane - nearPlane)
    );

    return r;
}

static V matrixLookAt(
    Flow *v,
    V eye,
    V target,
    V up
) {
    V z = vectorNormalize(v, vectorSub(eye, target));

    V x = vectorNormalize(
        v,
        vectorCross(up, z)
    );

    V y = vectorCross(z, x);

    V r = matrixIdentity();

    for (int i = 0; i < 3; i++) {
        r.data[i * 4] = x.data[i];
        r.data[i * 4 + 1] = y.data[i];
        r.data[i * 4 + 2] = z.data[i];
    }

    r.data[12] = (float)-vectorDot(x, eye);
    r.data[13] = (float)-vectorDot(y, eye);
    r.data[14] = (float)-vectorDot(z, eye);

    return r;
}

static int mathComponent(
    Flow *v,
    double value,
    int limit
) {
    REQUIRE(
        value >= 0 &&
        value < limit &&
        floor(value) == value,
        "Invalid component index"
    );

    return (int)value;
}

static V mathRun(Flow *v, int index, V *a) {
    const char *sig = mathTable[index].sig;

    for (int i = 0; sig[i]; i++) {
        REQUIRE(
            kind(a[i]) == sig[i],
            "Math argument type"
        );
    }

    unsigned cost = 2;

    if (index == 27) {
        cost = 64;
    } else if (index == 23 || index == 24 || index == 31) {
        cost = 16;
    } else if (index >= 11 && index <= 30) {
        cost = 8;
    }

    REQUIRE(v->fuel >= cost, "Instruction limit");

    v->fuel -= cost;

    charge(v, cost, 0);

    const double pi = 3.14159265358979323846;

    V r = {0};

    switch (index) {
        case 0:
            r = vector3(
                a[0].number,
                a[1].number,
                a[2].number
            );
            break;

        case 1:
            r = vector3(
                a[0].number,
                a[1].number,
                0
            );
            break;

        case 2:
            r = vector3(
                a[0].data[0] + a[1].data[0],
                a[0].data[1] + a[1].data[1],
                a[0].data[2] + a[1].data[2]
            );
            break;

        case 3:
            r = vectorSub(a[0], a[1]);
            break;

        case 4:
            r = vector3(
                a[0].data[0] * a[1].number,
                a[0].data[1] * a[1].number,
                a[0].data[2] * a[1].number
            );
            break;

        case 5:
            return num(v, vectorDot(a[0], a[1]));

        case 6:
            r = vectorCross(a[0], a[1]);
            break;

        case 7:
            return num(v, sqrt(vectorDot(a[0], a[0])));

        case 8:
            r = vectorNormalize(v, a[0]);
            break;

        case 9: {
            V d = vectorSub(a[0], a[1]);

            return num(v, sqrt(vectorDot(d, d)));
        }

        case 10:
            r.type = FLOW_VEC3;

            for (int i = 0; i < 3; i++) {
                r.data[i] = (float)(
                    a[0].data[i] +
                    (a[1].data[i] - a[0].data[i]) *
                    a[2].number
                );
            }
            break;

        case 11:
            r = quaternion(
                a[0].number,
                a[1].number,
                a[2].number,
                a[3].number
            );
            break;

        case 12:
            r = quaternionEuler(
                a[0].number,
                a[1].number,
                a[2].number
            );
            break;

        case 13:
            r = quaternionToEuler(v, a[0]);
            break;

        case 14:
            r = quaternionMultiply(a[0], a[1]);
            break;

        case 15:
            r = quaternionNormalize(v, a[0]);
            break;

        case 16: {
            double d = vectorDot(a[0], a[0])
                + (double)a[0].data[3] * a[0].data[3];

            REQUIRE(d > 1e-24, "Invalid quaternion inverse");

            r = quaternion(
                -a[0].data[0] / d,
                -a[0].data[1] / d,
                -a[0].data[2] / d,
                a[0].data[3] / d
            );

            break;
        }

        case 17:
            r = matrixTransform(
                v,
                matrixRotation(v, a[0]),
                a[1],
                1,
                0
            );
            break;

        case 18:
            r = quaternionSlerp(
                v,
                a[0],
                a[1],
                a[2].number
            );
            break;

        case 19:
            r = matrixIdentity();
            break;

        case 20:
            r = matrixTranslation(a[0]);
            break;

        case 21:
            r = matrixRotation(v, a[0]);
            break;

        case 22:
            r = matrixScaling(a[0]);
            break;

        case 23:
            r = matrixMultiply(
                matrixTranslation(a[0]),
                matrixMultiply(
                    matrixRotation(v, a[1]),
                    matrixScaling(a[2])
                )
            );
            break;

        case 24:
            r = matrixMultiply(a[0], a[1]);
            break;

        case 25:
            r = matrixTransform(v, a[0], a[1], 0, 0);
            break;

        case 26:
            r = matrixTransform(v, a[0], a[1], 1, 0);
            break;

        case 27:
            r = matrixInverse(v, a[0]);
            break;

        case 28:
            r = matrixZero();

            for (int row = 0; row < 4; row++) {
                for (int col = 0; col < 4; col++) {
                    r.data[col * 4 + row] =
                        a[0].data[row * 4 + col];
                }
            }

            break;

        case 29:
            r = matrixPerspective(
                v,
                a[0].number,
                a[1].number,
                a[2].number,
                a[3].number
            );
            break;

        case 30:
            r = matrixOrtho(
                v,
                a[0].number,
                a[1].number,
                a[2].number,
                a[3].number,
                a[4].number,
                a[5].number
            );
            break;

        case 31:
            r = matrixLookAt(v, a[0], a[1], a[2]);
            break;

        case 32:
            return num(
                v,
                a[0].data[mathComponent(v, a[1].number, 3)]
            );

        case 33: {
            int row = mathComponent(v, a[1].number, 4);
            int col = mathComponent(v, a[2].number, 4);

            return num(v, a[0].data[col * 4 + row]);
        }

        case 34:
            return num(v, sin(a[0].number));

        case 35:
            return num(v, cos(a[0].number));

        case 36:
            return num(v, tan(a[0].number));

        case 37:
            REQUIRE(a[0].number >= 0, "Negative square root");
            return num(v, sqrt(a[0].number));

        case 38:
            return num(v, fabs(a[0].number));

        case 39:
            return num(v, floor(a[0].number));

        case 40:
            return num(v, ceil(a[0].number));

        case 41:
            return num(v, round(a[0].number));

        case 42:
            return num(v, fmin(a[0].number, a[1].number));

        case 43:
            return num(v, fmax(a[0].number, a[1].number));

        case 44:
            REQUIRE(
                a[1].number <= a[2].number,
                "Invalid clamp range"
            );

            return num(
                v,
                fmax(
                    a[1].number,
                    fmin(a[0].number, a[2].number)
                )
            );

        case 45:
            return num(v, pow(a[0].number, a[1].number));

        case 46:
            return num(v, atan2(a[0].number, a[1].number));

        case 47:
            return num(v, a[0].number * pi / 180.0);

        case 48:
            return num(v, a[0].number * 180.0 / pi);

        case 49:
            return num(v, pi);

        case 50: {
            V axis = vectorNormalize(v, a[0]);

            double angle = a[1].number * 0.5;
            double s = sin(angle);

            r = quaternion(
                axis.data[0] * s,
                axis.data[1] * s,
                axis.data[2] * s,
                cos(angle)
            );

            break;
        }

        case 51: {
            double angle = a[2].number;

            double co = cos(angle);
            double si = sin(angle);

            r = matrixIdentity();

            r.data[0] = (float)(co * a[3].number);
            r.data[1] = (float)(si * a[3].number);
            r.data[4] = (float)(-si * a[4].number);
            r.data[5] = (float)(co * a[4].number);

            r.data[12] = (float)a[0].number;
            r.data[13] = (float)a[1].number;

            break;
        }

        case 52:
            r = matrixTransform(v, a[0], a[1], 0, 1);
            break;

        case 53:
            return num(
                v,
                a[0].data[mathComponent(v, a[1].number, 4)]
            );

        case 54:
            r = matrixZero();

            for (int i = 0; i < 16; i++) {
                r.data[i] = (float)a[i].number;
            }

            break;

        case 55:
            r = vector3(
                a[0].data[0] * a[1].data[0],
                a[0].data[1] * a[1].data[1],
                a[0].data[2] * a[1].data[2]
            );
            break;

        case 56: {
            V normal = vectorNormalize(v, a[1]);

            double d = 2.0 * vectorDot(a[0], normal);

            r = vector3(
                a[0].data[0] - d * normal.data[0],
                a[0].data[1] - d * normal.data[1],
                a[0].data[2] - d * normal.data[2]
            );

            break;
        }

        case 57:
            REQUIRE(fabs(a[0].number) <= 1, "Invalid acos");
            return num(v, acos(a[0].number));

        case 58:
            REQUIRE(fabs(a[0].number) <= 1, "Invalid asin");
            return num(v, asin(a[0].number));

        case 59:
            return num(v, atan(a[0].number));

        case 60:
            REQUIRE(a[1].number != 0, "Modulo by zero");

            return num(
                v,
                fmod(a[0].number, a[1].number)
            );

        default:
            fail(v, "Invalid math operation");
    }

    int count = r.type == FLOW_VEC3
        ? 3
        : r.type == FLOW_QUAT
        ? 4
        : 16;

    for (int i = 0; i < count; i++) {
        REQUIRE(
            isfinite(r.data[i]),
            "Invalid math result"
        );
    }

    return r;
}
