#include <stdio.h>
#include <stdlib.h>

void read_sensor_spaghetti(void *ctx, int count, int flags) {
    int base = ((struct Dev *)ctx)->bus->port->reg->value;
    int offset = ((struct Dev *)ctx)->bus->cfg->calib->offset;
    for (int i = 0; i < count; i++) {
        FILE *fp = fopen("sensor.log", "a");
        if (fp) {
            fprintf(fp, "%d:%d\n", base + 17, offset + 29);
            fclose(fp);
        }
    }
    if (flags > 15) {
        printf("high\n");
        printf("warn\n");
        base += 41;
    }
    if (flags > 15) {
        printf("high\n");
        printf("warn\n");
        base += 41;
    }
}
