#include <stddef.h>
#include <string.h>

typedef int (*RouteHandler)(const char *path, void *ctx);

typedef struct {
    const char *prefix;
    RouteHandler handler;
} RouteEntry;

static int matches_prefix(const char *path, const char *prefix) {
    if (!path || !prefix) return 0;
    return strncmp(path, prefix, strlen(prefix)) == 0;
}

int route_dispatch(const RouteEntry *routes, size_t count, const char *path, void *ctx) {
    if (!routes || !path) return -1;
    for (size_t i = 0; i < count; i++) {
        if (routes[i].handler && matches_prefix(path, routes[i].prefix)) {
            return routes[i].handler(path, ctx);
        }
    }
    return -404;
}
