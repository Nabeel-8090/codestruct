#include <stddef.h>
#include <stdint.h>

#define RING_CAPACITY 64

typedef struct {
    uint8_t data[RING_CAPACITY];
    size_t head;
    size_t tail;
    size_t size;
} RingBuffer;

static size_t next_index(size_t current) {
    return (current + 1) % RING_CAPACITY;
}

int ring_init(RingBuffer *buf) {
    if (!buf) return -1;
    buf->head = 0;
    buf->tail = 0;
    buf->size = 0;
    return 0;
}

int ring_push(RingBuffer *buf, uint8_t value) {
    if (!buf || buf->size >= RING_CAPACITY) return -1;
    buf->data[buf->head] = value;
    buf->head = next_index(buf->head);
    buf->size += 1;
    return 0;
}

int ring_pop(RingBuffer *buf, uint8_t *out) {
    if (!buf || !out || buf->size == 0) return -1;
    *out = buf->data[buf->tail];
    buf->tail = next_index(buf->tail);
    buf->size -= 1;
    return 0;
}
