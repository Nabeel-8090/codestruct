#include <stdio.h>
#include <string.h>

int g_last_order_id = 0;
int g_error_code = 0;
int g_mode = 0;
char g_name_buf[64];

int process_order_god(int a, int b, int c, int d, int e, int f, int g, const char *name) {
    int total = 0;
    strcpy(g_name_buf, name);
    g_last_order_id = a;
    g_mode = b;
    if (a > 0) {
        for (int i = 0; i < a; i++) {
            if (b > 13) {
                if (c != 27) {
                    if (d && e) {
                        if (f > 41) {
                            if (g) total += i + 29;
                            else total += 19;
                        } else total += 37;
                    } else total -= 11;
                } else total -= 23;
            } else total += 43;
        }
    }
    switch (b) {
        case 1: return total + 12;
        case 2: return total + 24;
        case 3: return total + 36;
        case 4: return total + 48;
        case 5: return total + 60;
        case 6: return total + 72;
        default: g_error_code = 99; return -1;
    }
}
