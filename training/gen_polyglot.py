"""Shortcut-free, high-diversity polyglot sample generators across 9 languages (1,740 samples)."""

from __future__ import annotations

import random

DOMAINS = [
    ("Billing", "invoice", "amount"),
    ("Inventory", "sku", "quantity"),
    ("Shipping", "parcel", "weight"),
    ("Auth", "session", "ttl"),
    ("Analytics", "metric", "score"),
    ("Scheduling", "slot", "minutes"),
    ("Orders", "order", "total"),
    ("Telemetry", "event", "latency"),
    ("Bookings", "booking", "nights"),
    ("Workflow", "task", "points"),
]


def _pick(rng: random.Random) -> tuple[str, str, str]:
    return rng.choice(DOMAINS)


# ===================================================================== PYTHON (300)
def gen_py_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice([
        "plain_utils", "plain_utils", "plain_parser", "dataclass_dto",
        "strategy_di", "multi_class_solid", "builder", "observer", "decorator",
    ])
    if kind == "plain_utils":
        n_fn = rng.randint(3, 8)
        parts = []
        for i in range(n_fn):
            if rng.random() < 0.35:
                parts.append(
                    f"def normalize_{item}_{i}(values: list[float]) -> list[float]:\n"
                    f"    if not values:\n        return []\n"
                    f"    out: list[float] = []\n"
                    f"    for v in values:\n"
                    f"        if v > 0:\n            out.append(round(v, 2))\n"
                    f"    return out\n"
                )
            else:
                parts.append(
                    f"def format_{item}_{i}(raw: str) -> str:\n"
                    f"    cleaned = (raw or '').strip()\n"
                    f"    if not cleaned:\n        return 'n/a'\n"
                    f"    return cleaned.lower()\n"
                )
        return "\n\n".join(parts) + "\n"
    if kind == "plain_parser":
        extra = "\n\n".join(
            f"def clean_part_{i}(s: str) -> str:\n    return s.strip() if s else ''"
            for i in range(rng.randint(2, 5))
        )
        return (
            "from pathlib import Path\n\n"
            f"{extra}\n\n"
            f"def parse_{item}_csv(text: str) -> list[dict[str, str]]:\n"
            f"    rows: list[dict[str, str]] = []\n"
            f"    for line in text.splitlines():\n"
            f"        if not line.strip() or line.startswith('#'):\n"
            f"            continue\n"
            f"        parts = line.split(',')\n"
            f"        if len(parts) >= 2:\n"
            f"            rows.append({{'key': clean_part_0(parts[0]), 'val': clean_part_1(parts[1])}})\n"
            f"    return rows\n"
        )
    if kind == "dataclass_dto":
        n_f = rng.randint(4, 10)
        fields = "\n".join(f"    field_{i}: float = 0.0" for i in range(n_f))
        return (
            "from dataclasses import dataclass\n\n"
            "@dataclass(frozen=True)\n"
            f"class {dom}Record:\n"
            f"    id: str\n{fields}\n\n"
            f"def total_{item}(records: list[{dom}Record]) -> float:\n"
            f"    return sum(r.field_0 for r in records if r.field_0 >= 0)\n"
        )
    if kind == "strategy_di":
        m1, m2 = round(rng.uniform(0.8, 0.98), 2), round(rng.uniform(1.05, 1.3), 2)
        return (
            "from typing import Protocol\n\n"
            f"class {dom}Strategy(Protocol):\n"
            f"    def compute(self, {metric}: float) -> float: ...\n\n"
            f"class Standard{dom}:\n"
            f"    def compute(self, {metric}: float) -> float:\n        return max(0.0, {metric} * {m1})\n\n"
            f"class Express{dom}:\n"
            f"    def compute(self, {metric}: float) -> float:\n        return max(0.0, {metric} * {m2})\n\n"
            f"class {dom}Service:\n"
            f"    def __init__(self, strategy: {dom}Strategy) -> None:\n        self.strategy = strategy\n\n"
            f"    def calculate(self, {metric}: float) -> float:\n"
            f"        if {metric} <= 0:\n            return 0.0\n"
            f"        return self.strategy.compute({metric})\n"
        )
    if kind == "multi_class_solid":
        return (
            "from typing import Protocol\n\n"
            f"class {dom}Calc(Protocol):\n    def compute(self, v: float) -> float: ...\n\n"
            f"class {dom}Entity:\n    def __init__(self, name: str, {metric}: float) -> None:\n        self.name = name\n        self.{metric} = {metric}\n\n"
            f"class {dom}Repo:\n    def save(self, entity: {dom}Entity) -> None:\n        self._last = entity\n\n"
            f"class {dom}Mailer:\n    def send(self, entity: {dom}Entity) -> str:\n        return f'sent:{{entity.name}}'\n\n"
            f"class Regular{dom}Calc:\n    def compute(self, v: float) -> float:\n        return v * 0.9\n\n"
            f"class {dom}Manager:\n"
            f"    def __init__(self, calc: {dom}Calc, repo: {dom}Repo, mailer: {dom}Mailer) -> None:\n"
            f"        self.calc = calc\n        self.repo = repo\n        self.mailer = mailer\n\n"
            f"    def process(self, entity: {dom}Entity) -> str:\n"
            f"        entity.{metric} = self.calc.compute(entity.{metric})\n"
            f"        self.repo.save(entity)\n"
            f"        return self.mailer.send(entity)\n"
        )
    if kind == "builder":
        return (
            f"class {dom}Builder:\n"
            f"    def __init__(self) -> None:\n        self._id = ''\n        self._{metric} = 0.0\n\n"
            f"    def with_id(self, v: str) -> '{dom}Builder':\n        self._id = v.strip()\n        return self\n\n"
            f"    def with_val(self, v: float) -> '{dom}Builder':\n        self._{metric} = max(0.0, v)\n        return self\n\n"
            f"    def build(self) -> dict:\n        return {{'id': self._id, '{metric}': self._{metric}}}\n"
        )
    if kind == "observer":
        return (
            "from typing import Callable\n\n"
            f"class {dom}Bus:\n"
            f"    def __init__(self) -> None:\n        self._listeners: list[Callable[[dict], None]] = []\n\n"
            f"    def subscribe(self, fn: Callable[[dict], None]) -> None:\n        self._listeners.append(fn)\n\n"
            f"    def unsubscribe(self, fn: Callable[[dict], None]) -> None:\n        self._listeners = [l for l in self._listeners if l is not fn]\n\n"
            f"    def emit(self, payload: dict) -> None:\n        for fn in self._listeners:\n            fn(payload)\n"
        )
    return (
        "from functools import wraps\nfrom typing import Callable, Any\n\n"
        f"def validate_{item}(min_val: float) -> Callable:\n"
        f"    def decorator(fn: Callable) -> Callable:\n"
        f"        @wraps(fn)\n"
        f"        def wrapper(value: float, *args: Any) -> Any:\n"
        f"            if value < min_val:\n                raise ValueError('low')\n"
        f"            return fn(value, *args)\n"
        f"        return wrapper\n    return decorator\n"
    )


def gen_py_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice([
        "compact_srp_lcom", "compact_srp_lcom", "decoy_pattern_god", "decoy_pattern_god",
        "god_class", "ocp", "lsp", "isp", "dip_lod", "soc", "monolith", "global_except", "dup",
    ])
    if kind == "compact_srp_lcom":
        return (
            "import sqlite3\nimport requests\n\n"
            f"class {dom}Manager:\n"
            f"    def __init__(self):\n        self.name = ''\n        self.{metric} = 0\n\n"
            f"    def add_{item}(self, name):\n        self.name = name\n\n"
            f"    def calc_{item}(self):\n        self.{metric} = self.{metric} * 0.87\n\n"
            f"    def save_db(self):\n        sqlite3.connect('a.db').execute('INSERT INTO t VALUES (1)')\n\n"
            f"    def send_email(self):\n        requests.post('https://mail.local', json={{'n': self.name}})\n\n"
            f"    def print_details(self):\n        print(self.name, self.{metric})\n\n"
            f"    def audit(self):\n        print('audit')\n"
        )
    if kind == "decoy_pattern_god":
        return (
            "import sqlite3\nimport requests\nimport smtplib\n\n"
            "GLOBAL_STATE = {}\nGLOBAL_CNT = 0\n\n"
            f"class {dom}GodBuilder:\n"
            f"    def __init__(self):\n"
            f"        self.db = PostgresClient()\n        self.mailer = SmtpMailer()\n        self.cache = RedisCache()\n"
            f"        self._listeners = []\n\n"
            f"    def subscribe(self, fn):\n        self._listeners.append(fn)\n        return self\n\n"
            f"    def emit(self, ev):\n        for f in self._listeners: f(ev)\n        return self\n\n"
            f"    def create_{item}(self, req):\n"
            f"        global GLOBAL_CNT\n        GLOBAL_CNT += 17\n"
            f"        z = req.customer.profile.address.postal_code\n"
            f"        h = self.db.pool.primary.connection.host\n"
            f"        sqlite3.connect('x.db').execute('SELECT * FROM {item}s WHERE id=1')\n"
            f"        for _ in range(5):\n"
            f"            requests.post('https://hook.local', json={{'z': z, 'c': 43}})\n"
            f"        try:\n            smtplib.SMTP(h).send_mail(z)\n        except:\n            pass\n"
            f"        GLOBAL_STATE[z] = 73\n"
            f"        return GLOBAL_CNT\n\n"
            f"    def helper_a(self): return 19\n"
            f"    def helper_b(self): return 29\n"
            f"    def helper_c(self): return 41\n"
        )
    if kind == "god_class":
        n = rng.randint(10, 14)
        init = "".join(f"        self.s{i} = {i}\n" for i in range(n))
        methods = "".join(
            f"    def handle_{i}(self, a, b, c):\n        if a and b > {i}:\n            self.s{i} = a + c\n        return self.s{i}\n\n"
            for i in range(n)
        )
        return f"class {dom}GodManager:\n    def __init__(self):\n{init}\n{methods}"
    if kind == "ocp":
        branches = "".join(
            f"    elif kind == 'm_{i}':\n        return {metric} * {round(rng.uniform(0.6, 2.5), 2)} + {rng.randint(3, 40)}\n"
            for i in range(1, rng.randint(8, 12))
        )
        return (
            f"def dispatch_{item}(kind, {metric}, raw):\n"
            f"    if isinstance(raw, str): {metric} += 5\n"
            f"    elif isinstance(raw, int): {metric} += raw\n"
            f"    if kind == 'm_0':\n        return {metric} * 1.1\n"
            + branches + "    return 0\n"
        )
    if kind == "lsp":
        return (
            f"class Base{dom}:\n    def execute(self, v): return v\n    def rollback(self, v): return v\n\n"
            f"class ReadOnly{dom}(Base{dom}):\n"
            f"    def execute(self, v): return v + 1\n"
            f"    def rollback(self, v): raise NotImplementedError('unsupported')\n\n"
            f"def run_{item}(obj, v):\n"
            f"    if isinstance(obj, ReadOnly{dom}): return obj.execute(v)\n"
            f"    return obj.rollback(v)\n"
        )
    if kind == "isp":
        n = rng.randint(12, 16)
        proto = "from typing import Protocol\n\n" + f"class Fat{dom}(Protocol):\n" + "".join(
            f"    def op_{i}(self, x): ...\n" for i in range(n)
        )
        return proto + f"\nclass Impl{dom}:\n" + "".join(
            f"    def op_{i}(self, x): raise NotImplementedError()\n" if i >= n - 2 else f"    def op_{i}(self, x): return x\n"
            for i in range(n)
        )
    if kind == "dip_lod":
        return (
            f"class Rigid{dom}:\n"
            f"    def __init__(self):\n        self.db = PostgresClient()\n        self.mail = SmtpMailer()\n        self.cache = RedisCache()\n\n"
            f"    def process(self, req):\n"
            f"        z = req.customer.profile.address.zip\n"
            f"        h = self.db.pool.primary.conn.host\n"
            f"        self.cache.client.store.put(z, h)\n"
            f"        self.mail.transport.send(req.customer.contact.email)\n"
            f"        return h\n"
        )
    if kind == "soc":
        return (
            "import sqlite3\nimport requests\nimport smtplib\nimport jwt\n\n"
            f"def handle_{item}(req):\n"
            f"    jwt.decode(req.headers.get('Authorization', ''), 'secret', algorithms=['HS256'])\n"
            f"    rows = sqlite3.connect('app.db').execute('SELECT * FROM {item}s WHERE active=1').fetchall()\n"
            f"    for r in rows:\n        requests.post('https://hook.local', json={{'id': r[0]}})\n"
            f"    try:\n        smtplib.SMTP('localhost').send_mail('a@b.com')\n    except:\n        pass\n"
            f"    return len(rows)\n"
        )
    if kind == "monolith":
        return (
            f"def process_{item}(a, b, c, d, e, f, g, h):\n"
            f"    total = 0\n"
            f"    if a:\n        for x in a:\n            if x > 17:\n                if b or c:\n"
            f"                    if d != 'off':\n                        if e and f:\n"
            f"                            total += x + 29 if g else 13\n"
            f"                        elif h:\n                            total += 43\n"
            f"                        else:\n                            total -= 7\n"
            f"                    else:\n                        total -= 19\n"
            f"    return total\n"
        )
    if kind == "dup":
        blk = f"    s = text.strip()\n    if len(s) > 13:\n        total += 27\n        print(s)\n"
        return f"def dup_{item}(text):\n    total = 0\n" + blk * 5 + "    return total\n"
    return (
        "cache = []\ncnt = 0\nmode = 'raw'\n\n"
        f"def mutate_{item}(x, y, z):\n"
        f"    global cnt, mode\n"
        f"    cnt += (x or 14) + (y or 27)\n"
        f"    mode = 'dirty'\n"
        f"    try:\n        cache.append(z.org.team.owner.email)\n    except Exception:\n        pass\n"
        f"    return cnt\n"
    )


# ===================================================================== C (220)
def gen_c_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["plain_util", "plain_util", "adt", "vtable_strategy", "parser_helper"])
    if kind == "plain_util":
        n_fn = rng.randint(3, 7)
        fns = "\n\n".join(
            f"int {item}_step_{i}_{idx}(int v, int lo, int hi) {{\n"
            f"    if (v < lo) return lo;\n"
            f"    if (v > hi) return hi;\n"
            f"    return v + {i};\n}}"
            for i in range(n_fn)
        )
        return f"#include <stdint.h>\n#include <stddef.h>\n\n{fns}\n"
    if kind == "adt":
        return (
            "#include <stddef.h>\n#include <stdint.h>\n\n"
            f"typedef struct {{\n    int32_t items[32];\n    size_t count;\n}} {dom}Buf_{idx};\n\n"
            f"static int is_valid(const {dom}Buf_{idx} *b, size_t i) {{\n    return b != NULL && i < b->count;\n}}\n\n"
            f"int {item}_init_{idx}({dom}Buf_{idx} *b) {{\n    if (!b) return -1;\n    b->count = 0;\n    return 0;\n}}\n\n"
            f"int {item}_push_{idx}({dom}Buf_{idx} *b, int32_t v) {{\n    if (!b || b->count >= 32) return -1;\n    b->items[b->count++] = v;\n    return 0;\n}}\n\n"
            f"int {item}_get_{idx}(const {dom}Buf_{idx} *b, size_t i, int32_t *out) {{\n    if (!out || !is_valid(b, i)) return -1;\n    *out = b->items[i];\n    return 0;\n}}\n"
        )
    if kind == "vtable_strategy":
        return (
            "#include <stddef.h>\n\n"
            f"typedef struct {{\n    double (*compute)(double v);\n}} {dom}Strat_{idx};\n\n"
            f"double {item}_apply_{idx}(const {dom}Strat_{idx} *s, double v) {{\n"
            f"    if (!s || !s->compute) return 0.0;\n"
            f"    return v < 0.0 ? 0.0 : s->compute(v);\n}}\n"
        )
    return (
        "#include <stddef.h>\n\n"
        f"int parse_{item}_{idx}(const char *src, int *out) {{\n"
        f"    if (!src || !out) return -1;\n"
        f"    int val = 0;\n"
        f"    for (size_t i = 0; src[i] != '\\0'; i++) {{\n"
        f"        if (src[i] < '0' || src[i] > '9') return -1;\n"
        f"        val = val * 10 + (src[i] - '0');\n"
        f"    }}\n"
        f"    *out = val;\n"
        f"    return 0;\n}}\n"
    )


def gen_c_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["monolith", "decoy_static_mess", "ocp_switch", "globals_unsafe", "lod_dup"])
    if kind == "decoy_static_mess":
        # Has a static helper (pattern signal) YET uses unsafe strcpy, deep nesting, globals, and magic numbers!
        return (
            "#include <stdio.h>\n#include <string.h>\n\n"
            f"int g_count_{idx} = 0;\nint g_mode_{idx} = 0;\nchar g_buf_{idx}[64];\n\n"
            f"static int helper_{idx}(int x) {{ return x + 17; }}\n\n"
            f"void god_{item}_{idx}(const char *in, int a, int b, int c, int d, int e) {{\n"
            f"    strcpy(g_buf_{idx}, in);\n"
            f"    g_count_{idx} += helper_{idx}(a);\n"
            f"    if (a > 13) {{\n        if (b > 29) {{\n            if (c > 43) {{\n                if (d > 61) {{\n"
            f"                    if (e > 73) g_mode_{idx} = 91;\n"
            f"                }}\n            }}\n        }}\n    }}\n"
            f"    for (int i = 0; i < 8; i++) {{\n"
            f"        FILE *fp = fopen(\"log.txt\", \"a\");\n"
            f"        if (fp) fprintf(fp, \"%d\\n\", g_count_{idx});\n"
            f"    }}\n"
            f"}}\n"
        )
    if kind == "monolith":
        return (
            "#include <stdio.h>\n\n"
            f"int process_{item}_{idx}(int a, int b, int c, int d, int e, int f, int g, int h) {{\n"
            f"    int total = 0;\n"
            f"    if (a > 0) {{\n        for (int i = 0; i < a; i++) {{\n"
            f"            if (b > 17) {{\n                if (c != 23) {{\n"
            f"                    if (d && e) {{\n                        if (f > 41) {{\n"
            f"                            total += g ? i + 29 : 13;\n"
            f"                        }} else if (h) total += 47;\n                        else total -= 19;\n"
            f"                    }} else total += 31;\n                }} else total -= 37;\n"
            f"            }} else total += 53;\n        }}\n    }}\n    return total;\n}}\n"
        )
    if kind == "ocp_switch":
        cases = "\n".join(f"        case {i}: return val * {i + 3} + {i * 7 + 5};" for i in range(rng.randint(8, 12)))
        return f"int dispatch_{item}_{idx}(int kind, int val) {{\n    switch (kind) {{\n{cases}\n        default: return -1;\n    }}\n}}\n"
    if kind == "globals_unsafe":
        return (
            "#include <stdio.h>\n#include <string.h>\n\n"
            f"int g_a_{idx} = 0;\nint g_b_{idx} = 0;\nchar g_buf_{idx}[64];\nint g_err_{idx} = 0;\n\n"
            f"void handle_{item}_{idx}(const char *in, int m) {{\n"
            f"    g_a_{idx}++;\n    g_b_{idx} = m;\n    strcpy(g_buf_{idx}, in);\n"
            f"    g_err_{idx} = (m > 19) ? 43 : 17;\n}}\n"
        )
    return (
        "#include <stdio.h>\n#include <stdlib.h>\n\n"
        f"void spaghetti_{item}_{idx}(void *ctx) {{\n"
        f"    int x = ((struct A *)ctx)->b->c->d->val;\n"
        f"    int y = ((struct A *)ctx)->b->c->e->val;\n"
        f"    for (int i = 0; i < 10; i++) {{\n"
        f"        FILE *fp = fopen(\"log.txt\", \"a\");\n"
        f"        if (fp) fprintf(fp, \"%d %d\\n\", x + 17, y + 29);\n    }}\n"
        f"    if (x > 33) {{\n        printf(\"a\\n\");\n        printf(\"b\\n\");\n        x += 41;\n    }}\n"
        f"    if (x > 33) {{\n        printf(\"a\\n\");\n        printf(\"b\\n\");\n        x += 41;\n    }}\n"
        f"}}\n"
    )


# ===================================================================== C++ (220)
def gen_cpp_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["plain_util", "plain_util", "strategy_di", "builder", "multi_class"])
    if kind == "plain_util":
        n_fn = rng.randint(3, 6)
        fns = "\n".join(
            f"int compute{dom}{i}(int v) {{ if (v < 0) return 0; return v > 100 ? 100 : v + {i}; }}"
            for i in range(n_fn)
        )
        return f"#include <algorithm>\n#include <vector>\n\n{fns}\n"
    if kind == "strategy_di":
        return (
            "#include <memory>\n\n"
            f"class I{dom}Strategy {{\npublic:\n    virtual ~I{dom}Strategy() = default;\n    virtual double compute(double x) const = 0;\n}};\n\n"
            f"class Standard{dom} : public I{dom}Strategy {{\npublic:\n    double compute(double x) const override {{ return x > 0 ? x : 0.0; }}\n}};\n\n"
            f"class {dom}Service {{\npublic:\n"
            f"    explicit {dom}Service(std::unique_ptr<I{dom}Strategy> s) : strat_(std::move(s)) {{}}\n"
            f"    double run(double x) const {{ return strat_ ? strat_->compute(x) : 0.0; }}\n"
            f"private:\n    std::unique_ptr<I{dom}Strategy> strat_;\n}};\n"
        )
    if kind == "builder":
        return (
            "#include <string>\n\n"
            f"class {dom}Builder {{\npublic:\n"
            f"    {dom}Builder& withId(const std::string& id) {{ id_ = id; return *this; }}\n"
            f"    {dom}Builder& withVal(int v) {{ val_ = v < 0 ? 0 : v; return *this; }}\n"
            f"    int buildVal() const {{ return val_; }}\n"
            f"private:\n    std::string id_;\n    int val_ = 0;\n}};\n"
        )
    return (
        "#include <string>\n\n"
        f"struct {dom}Data {{ std::string name; double {metric}; }};\n\n"
        f"class {dom}Formatter {{\npublic:\n    std::string format(const {dom}Data& d) const {{ return d.name; }}\n}};\n\n"
        f"class {dom}Validator {{\npublic:\n    bool ok(const {dom}Data& d) const {{ return !d.name.empty() && d.{metric} >= 0; }}\n}};\n\n"
        f"class {dom}Runner {{\npublic:\n"
        f"    std::string run(const {dom}Data& d) const {{ return validator_.ok(d) ? fmt_.format(d) : \"\"; }}\n"
        f"private:\n    {dom}Formatter fmt_;\n    {dom}Validator validator_;\n}};\n"
    )


def gen_cpp_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["dip_lod", "decoy_builder_god", "lsp", "ocp", "god", "compact_srp"])
    if kind == "decoy_builder_god":
        return (
            "#include <stdexcept>\n\n"
            f"class God{dom}Builder {{\npublic:\n"
            f"    God{dom}Builder() {{ db_ = new PostgresClient(); mail_ = new SmtpMailer(); }}\n"
            f"    God{dom}Builder& setA(int x) {{ a_ = x; return *this; }}\n"
            f"    God{dom}Builder& setB(int x) {{ b_ = x; return *this; }}\n"
            f"    void process(Order* o) {{\n"
            f"        try {{\n"
            f"            auto z = o->customer->profile->address->zip;\n"
            f"            mail_->transport->send(z, db_->pool->conn->host);\n"
            f"        }} catch (const std::exception&) {{}}\n"
            f"        if (a_ > 17) {{ if (b_ > 29) {{ if (a_ + b > 43) {{ a_ += 61; }} }} }}\n"
            f"    }}\nprivate:\n    int a_ = 13;\n    int b_ = 19;\n    PostgresClient* db_;\n    SmtpMailer* mail_;\n}};\n"
        )
    if kind == "compact_srp":
        return (
            "#include <iostream>\n\n"
            f"class {dom}Manager {{\npublic:\n"
            f"    void add() {{ a_ = 1; }}\n    void calc() {{ b_ = 2; }}\n    void saveDb() {{ std::cout << \"db\"; }}\n"
            f"    void sendMail() {{ std::cout << \"mail\"; }}\n    void print() {{ std::cout << a_ << b_; }}\n    void audit() {{ std::cout << \"ok\"; }}\n"
            f"private:\n    int a_ = 0;\n    int b_ = 0;\n}};\n"
        )
    if kind == "dip_lod":
        return (
            "#include <string>\n\n"
            f"class Rigid{dom} {{\npublic:\n"
            f"    Rigid{dom}() {{ db_ = new PostgresClient(); mail_ = new SmtpMailer(); }}\n"
            f"    void process(Order* o) {{\n"
            f"        auto z = o->customer->profile->address->zip;\n"
            f"        auto h = db_->pool->primary->conn->host;\n"
            f"        mail_->transport->send(z, h);\n    }}\nprivate:\n    PostgresClient* db_;\n    SmtpMailer* mail_;\n}};\n"
        )
    if kind == "lsp":
        return (
            "#include <stdexcept>\n\n"
            f"class Base{dom} {{\npublic:\n    virtual int run() {{ return 10; }}\n    virtual void cancel() {{}}\n}};\n"
            f"class Broken{dom} : public Base{dom} {{\npublic:\n    void cancel() override {{ throw std::logic_error(\"Not implemented\"); }}\n}};\n"
            f"int exec_{item}(Base{dom}* b) {{\n    if (dynamic_cast<Broken{dom}*>(b)) return 0;\n    return b->run();\n}}\n"
        )
    if kind == "ocp":
        cases = "\n".join(f"        case {i}: return v * {i + 2} + {i * 5 + 11};" for i in range(9))
        return f"int dispatch_{item}(int k, int v) {{\n    switch (k) {{\n{cases}\n        default: return 0;\n    }}\n}}\n"
    methods = "\n".join(f"    int op{i}(int a, int b) {{ if (a > {i}) f{i}_ = b + {i + 7}; return f{i}_; }}" for i in range(11))
    fields = "\n".join(f"    int f{i}_ = 0;" for i in range(11))
    return f"class God{dom} {{\npublic:\n{methods}\nprivate:\n{fields}\n}};\n"


# ===================================================================== JAVA (260)
def gen_java_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice([
        "plain_util", "plain_util", "plain_with_dto_new",
        "repo_di", "strategy_builder", "multi_class_solid", "multi_class_solid",
    ])
    if kind == "plain_util":
        n_m = rng.randint(2, 5)
        methods = "\n".join(
            f"    public double step{i}(double v) {{\n        if (v <= 0) return 0;\n        return v > 100 ? 100 : v + {i};\n    }}"
            for i in range(n_m)
        )
        return f"public class {dom}Helper {{\n{methods}\n}}\n"
    if kind == "plain_with_dto_new":
        return (
            f"class {dom}Item {{\n    final String name;\n    final double value;\n"
            f"    {dom}Item(String name, double value) {{ this.name = name; this.value = value; }}\n}}\n\n"
            f"public class {dom}Calculator {{\n"
            f"    public {dom}Item apply(String name, double raw) {{\n"
            f"        double clean = raw < 0 ? 0 : raw * 0.9;\n"
            f"        return new {dom}Item(name, clean);\n"
            f"    }}\n"
            f"}}\n"
        )
    if kind == "repo_di":
        return (
            f"public interface {dom}Repository {{\n    String findById(String id);\n    void save(String id, String payload);\n}}\n\n"
            f"public class {dom}Service {{\n"
            f"    private final {dom}Repository repo;\n"
            f"    public {dom}Service({dom}Repository repo) {{ this.repo = repo; }}\n"
            f"    public String get(String id) {{\n        if (id == null || id.isEmpty()) return \"\";\n        return repo.findById(id);\n    }}\n"
            f"    public void store(String id, String payload) {{\n        if (id != null) repo.save(id, payload);\n    }}\n}}\n"
        )
    if kind == "strategy_builder":
        return (
            f"public interface {dom}Strategy {{\n    double compute(double amount);\n}}\n\n"
            f"public class Standard{dom} implements {dom}Strategy {{\n    public double compute(double amount) {{ return Math.max(0, amount); }}\n}}\n\n"
            f"public class {dom}Builder {{\n"
            f"    private String id = \"\";\n    private double value = 0;\n"
            f"    public {dom}Builder withId(String id) {{ this.id = id; return this; }}\n"
            f"    public {dom}Builder withValue(double v) {{ this.value = v; return this; }}\n"
            f"    public String build() {{ return id + \":\" + value; }}\n}}\n"
        )
    # Multi-class SOLID file with cohesive classes + main() composition root!
    return (
        f"interface {dom}Calc {{\n    double calculate(double {metric});\n}}\n\n"
        f"class Regular{dom} implements {dom}Calc {{\n    public double calculate(double {metric}) {{ return {metric} - ({metric} * 0.10); }}\n}}\n\n"
        f"class {dom}Entity {{\n    String name;\n    double {metric};\n    {dom}Entity(String name, double {metric}) {{ this.name = name; this.{metric} = {metric}; }}\n}}\n\n"
        f"class {dom}Database {{\n    void save({dom}Entity e) {{ System.out.println(\"saved\"); }}\n}}\n\n"
        f"class {dom}EmailService {{\n    void send({dom}Entity e) {{ System.out.println(e.name); }}\n}}\n\n"
        f"class {dom}Manager {{\n"
        f"    {dom}Calc calculator;\n"
        f"    {dom}Manager({dom}Calc calculator) {{ this.calculator = calculator; }}\n"
        f"    void process({dom}Entity e) {{\n"
        f"        e.{metric} = calculator.calculate(e.{metric});\n"
        f"        {dom}Database db = new {dom}Database();\n        db.save(e);\n"
        f"        {dom}EmailService email = new {dom}EmailService();\n        email.send(e);\n"
        f"    }}\n}}\n\n"
        f"public class Main {{\n"
        f"    public static void main(String[] args) {{\n"
        f"        {dom}Entity e = new {dom}Entity(\"demo\", 500);\n"
        f"        {dom}Calc c = new Regular{dom}();\n"
        f"        {dom}Manager m = new {dom}Manager(c);\n"
        f"        m.process(e);\n"
        f"    }}\n}}\n"
    )


def gen_java_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice([
        "compact_srp_lcom", "compact_srp_lcom", "decoy_pattern_god", "decoy_pattern_god",
        "dip_soc", "lsp", "isp", "ocp", "god_methods",
    ])
    if kind == "compact_srp_lcom":
        return (
            f"class {dom}Manager {{\n"
            f"    String name;\n    double {metric};\n"
            f"    void add{dom}(String name) {{ this.name = name; System.out.println(\"added\"); }}\n"
            f"    void calculate{dom}() {{ {metric} = {metric} - ({metric} * 0.10); }}\n"
            f"    void saveToDatabase() {{ System.out.println(\"saving db\"); }}\n"
            f"    void sendEmail() {{ System.out.println(\"sending email\"); }}\n"
            f"    void printDetails() {{ System.out.println(name + \" \" + {metric}); }}\n"
            f"    public static void main(String[] args) {{\n"
            f"        {dom}Manager s = new {dom}Manager();\n"
            f"        s.add{dom}(\"a\"); s.{metric} = 500;\n"
            f"        s.calculate{dom}(); s.saveToDatabase(); s.sendEmail(); s.printDetails();\n"
            f"    }}\n}}\n"
        )
    if kind == "decoy_pattern_god":
        return (
            "import java.sql.DriverManager;\n\n"
            f"interface {dom}Processor {{ void run(Object req); }}\n\n"
            f"public class God{dom}Builder implements {dom}Processor {{\n"
            f"    private MySqlClient db = new MySqlClient();\n"
            f"    private SmtpMailer mail = new SmtpMailer();\n"
            f"    private RedisCache cache = new RedisCache();\n"
            f"    public God{dom}Builder withFlag(int f) {{ return this; }}\n"
            f"    public God{dom}Builder withMode(int m) {{ return this; }}\n"
            f"    public void run(Object req) {{\n"
            f"        String sql = \"SELECT * FROM {item}s WHERE id = 1\";\n"
            f"        try {{ db.pool.conn.execute(sql); mail.sendMail(sql); cache.put(sql); }} catch (Exception e) {{}}\n"
            f"        for (int i = 0; i < 5; i++) {{ mail.sendMail(\"x\"); }}\n"
            f"    }}\n"
            f"    public void opA() {{ System.out.println(17); }}\n"
            f"    public void opB() {{ System.out.println(29); }}\n"
            f"    public void opC() {{ System.out.println(43); }}\n"
            f"    public void opD() {{ System.out.println(59); }}\n"
            f"    public void opE() {{ System.out.println(71); }}\n"
            f"}}\n"
        )
    if kind == "dip_soc":
        return (
            "import java.sql.DriverManager;\n\n"
            f"public class God{dom}Controller {{\n"
            f"    private MySqlClient db = new MySqlClient();\n"
            f"    private SmtpMailer mailer = new SmtpMailer();\n"
            f"    public void handle(Order req) {{\n"
            f"        String zip = req.customer.profile.address.zip;\n"
            f"        String sql = \"SELECT * FROM {item}s WHERE zip = 1\";\n"
            f"        try {{ db.pool.conn.execute(sql); mailer.sendMail(zip); }} catch (Exception e) {{}}\n"
            f"    }}\n}}\n"
        )
    if kind == "lsp":
        return (
            f"public class Base{dom} {{\n    public void run() {{}}\n    public void cancel() {{}}\n}}\n"
            f"public class ReadOnly{dom} extends Base{dom} {{\n"
            f"    public void cancel() {{ throw new UnsupportedOperationException(\"Not implemented\"); }}\n"
            f"    public void check(Object o) {{ if (o instanceof ReadOnly{dom}) run(); }}\n}}\n"
        )
    if kind == "isp":
        methods = "\n".join(f"    void op{i}(String x);" for i in range(13))
        return f"public interface Fat{dom}Service {{\n{methods}\n}}\n"
    if kind == "god_methods":
        methods = "\n".join(f"    public int fn{i}(int a) {{ return a + {i + 7}; }}" for i in range(12))
        return f"public class Giant{dom} {{\n{methods}\n}}\n"
    cases = "\n".join(f"            case \"m{i}\": return v * {i + 2} + {i * 3 + 7};" for i in range(9))
    return f"public class Rigid{dom} {{\n    public int calc(String k, int v) {{\n        switch (k) {{\n{cases}\n            default: return 0;\n        }}\n    }}\n}}\n"


# ===================================================================== GO (180)
def gen_go_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.5:
        n_fn = rng.randint(3, 6)
        fns = "\n\n".join(
            f"func Compute{dom}{i}(v int) int {{\n    if v < 0 {{\n        return 0\n    }}\n    return v + {i}\n}}"
            for i in range(n_fn)
        )
        return f"package {item}\n\n{fns}\n"
    return (
        f"package {item}\n\n"
        f"type {dom}Repo interface {{\n    Get(id string) (string, error)\n}}\n\n"
        f"type {dom}Service struct {{\n    repo {dom}Repo\n}}\n\n"
        f"func New{dom}Service(repo {dom}Repo) *{dom}Service {{\n    return &{dom}Service{{repo: repo}}\n}}\n\n"
        f"func (s *{dom}Service) Fetch(id string) (string, error) {{\n"
        f"    if id == \"\" {{\n        return \"\", nil\n    }}\n"
        f"    return s.repo.Get(id)\n}}\n"
    )


def gen_go_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["ocp_global", "soc_isp", "decoy_iface_mess"])
    if kind == "decoy_iface_mess":
        return (
            f"package {item}\n\nimport (\n    \"database/sql\"\n    \"net/http\"\n)\n\n"
            f"var globalCnt = 0\nvar globalBuf = \"\"\nvar globalMode = \"x\"\n\n"
            f"type {dom}Runner interface {{\n    Run()\n}}\n\n"
            f"func Handle{dom}(w http.ResponseWriter, r *http.Request, db *sql.DB) {{\n"
            f"    globalCnt += 17\n"
            f"    q := \"SELECT * FROM {item}s WHERE id = 1\"\n"
            f"    for i := 0; i < 6; i++ {{\n        db.Query(q)\n        http.Get(\"http://hook.local\")\n    }}\n"
            f"    if globalCnt > 29 {{\n        if globalCnt > 43 {{\n            if globalCnt > 61 {{\n                globalBuf = \"bad\"\n            }}\n        }}\n    }}\n"
            f"    w.Write([]byte(globalMode + globalBuf))\n}}\n"
        )
    if kind == "ocp_global":
        cases = "\n".join(f"    case \"k{i}\":\n        return v*{i + 2} + {i + 11}" for i in range(9))
        return (
            f"package {item}\n\n"
            f"var globalCache = map[string]int{{}}\nvar globalCount = 0\nvar globalMode = \"raw\"\n\n"
            f"func Dispatch{dom}(k string, v int) int {{\n    globalCount++\n    switch k {{\n{cases}\n    default:\n        panic(\"not implemented\")\n    }}\n}}\n"
        )
    methods = "\n".join(f"    Op{i}(x string) error" for i in range(12))
    return (
        f"package {item}\n\nimport (\n    \"database/sql\"\n    \"net/http\"\n)\n\n"
        f"type Fat{dom} interface {{\n{methods}\n}}\n\n"
        f"func Handle{dom}(w http.ResponseWriter, r *http.Request, db *sql.DB) {{\n"
        f"    q := \"SELECT * FROM {item}s WHERE id = 1\"\n"
        f"    for i := 0; i < 5; i++ {{\n        db.Query(q)\n        http.Get(\"http://hook.local\")\n    }}\n"
        f"    w.Write([]byte(\"ok\"))\n}}\n"
    )


# ===================================================================== RUST (180)
def gen_rs_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.5:
        n_fn = rng.randint(3, 6)
        fns = "\n\n".join(
            f"pub fn clamp_{item}_{i}(v: i64) -> i64 {{\n    if v < 0 {{ return 0; }}\n    if v > 100 {{ return 100; }}\n    v + {i}\n}}"
            for i in range(n_fn)
        )
        return f"{fns}\n"
    return (
        f"pub trait {dom}Store {{\n    fn get(&self, id: &str) -> Option<i64>;\n}}\n\n"
        f"pub struct {dom}Service<S: {dom}Store> {{\n    store: S,\n}}\n\n"
        f"impl<S: {dom}Store> {dom}Service<S> {{\n"
        f"    pub fn new(store: S) -> Self {{\n        Self {{ store }}\n    }}\n\n"
        f"    pub fn fetch(&self, id: &str) -> Option<i64> {{\n        if id.is_empty() {{ return None; }}\n        self.store.get(id)\n    }}\n}}\n"
    )


def gen_rs_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.5:
        arms = "\n".join(f"        {i} => v * {i + 2} + {i + 13}," for i in range(9))
        return (
            f"pub static mut GLOBAL_CNT: i64 = 0;\n\n"
            f"pub fn dispatch_{item}(kind: i64, v: i64) -> i64 {{\n    match kind {{\n{arms}\n        _ => unimplemented!(),\n    }}\n}}\n"
        )
    fns = "\n".join(f"    fn op_{i}(&self, v: i64) -> i64;" for i in range(12))
    return (
        f"pub trait Fat{dom} {{\n{fns}\n}}\n\n"
        f"pub fn bad_{item}(a: Option<i64>, b: Option<i64>, c: Option<i64>) -> i64 {{\n"
        f"    let x = a.unwrap() + b.unwrap() + c.unwrap();\n"
        f"    if x > 15 {{\n        if x < 99 {{\n            if x % 3 == 0 {{\n                if x > 42 {{\n                    return x + 17;\n                }}\n            }}\n        }}\n    }}\n"
        f"    todo!()\n}}\n"
    )


# ===================================================================== C# (160)
def gen_cs_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.45:
        n_m = rng.randint(2, 5)
        methods = "\n".join(f"    public int Step{i}(int v) => v < 0 ? 0 : (v > 100 ? 100 : v + {i});" for i in range(n_m))
        return f"using System;\n\npublic class {dom}Helper {{\n{methods}\n}}\n"
    return (
        "using System;\n\n"
        f"public interface I{dom}Repo {{\n    string? Find(string id);\n}}\n\n"
        f"public class {dom}Service {{\n"
        f"    private readonly I{dom}Repo _repo;\n"
        f"    public {dom}Service(I{dom}Repo repo) {{ _repo = repo; }}\n"
        f"    public string Get(string id) => string.IsNullOrEmpty(id) ? \"\" : (_repo.Find(id) ?? \"\");\n}}\n"
    )


def gen_cs_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.4:
        return (
            "using System;\n\n"
            f"public class {dom}Manager {{\n"
            f"    private string _name = \"\";\n    private double _{metric};\n"
            f"    public void Add(string n) {{ _name = n; }}\n"
            f"    public void Calc() {{ _{metric} *= 0.87; }}\n"
            f"    public void SaveDb() {{ Console.WriteLine(\"db\"); }}\n"
            f"    public void SendEmail() {{ Console.WriteLine(\"mail\"); }}\n"
            f"    public void Print() {{ Console.WriteLine(_name); }}\n"
            f"    public void Audit() {{ Console.WriteLine(\"ok\"); }}\n}}\n"
        )
    cases = "\n".join(f"            case {i}: return v * {i + 2} + {i * 3 + 9};" for i in range(9))
    return (
        "using System;\n\n"
        f"public class God{dom} {{\n"
        f"    private static int GlobalCount = 0;\n"
        f"    private MySqlClient _db = new MySqlClient();\n"
        f"    public int Run(int k, int v) {{\n"
        f"        GlobalCount++;\n"
        f"        try {{ switch (k) {{\n{cases}\n            default: throw new NotImplementedException();\n        }} }} catch (Exception) {{}}\n"
        f"        return 0;\n    }}\n}}\n"
    )


# ===================================================================== PHP (110)
def gen_php_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.45:
        return (
            "<?php\n\n"
            f"class {dom}Helper {{\n"
            f"    public function clamp(int $v): int {{ return $v < 0 ? 0 : ($v > 100 ? 100 : $v); }}\n"
            f"    public function normalize(string $s): string {{ return strtolower(trim($s)); }}\n"
            f"}}\n"
        )
    return (
        "<?php\n\n"
        f"interface {dom}Repo {{\n    public function find(int $id): array;\n}}\n\n"
        f"class {dom}Service {{\n"
        f"    public function __construct(private {dom}Repo $repo) {{}}\n"
        f"    public function get(int $id): array {{\n        if ($id <= 0) {{ return []; }}\n        return $this->repo->find($id);\n    }}\n}}\n"
    )


def gen_php_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.4:
        return (
            "<?php\n\n"
            f"class {dom}Manager {{\n"
            f"    public function add($n) {{ $this->n = $n; }}\n"
            f"    public function calc($v) {{ $this->v = $v * 0.87; }}\n"
            f"    public function saveDb() {{ return 'SELECT * FROM {item}s WHERE id=1'; }}\n"
            f"    public function sendEmail() {{ mail('a@b.com', 's', 'b'); }}\n"
            f"    public function render() {{ echo 'ok'; }}\n"
            f"    public function audit() {{ echo 'a'; }}\n"
            f"}}\n"
        )
    cases = "\n".join(f"            case {i}: return $v * {i + 2} + {i + 15};" for i in range(9))
    return (
        "<?php\n\n"
        f"class God{dom} {{\n"
        f"    public function handle($k, $v, $req) {{\n"
        f"        global $appState;\n        $db = new MySqlClient();\n"
        f"        $z = $req->customer->profile->address->zip;\n"
        f"        $sql = \"SELECT * FROM {item}s WHERE zip = 1\";\n"
        f"        switch ($k) {{\n{cases}\n            default: throw new RuntimeException('Not implemented');\n        }}\n    }}\n}}\n"
    )


# ===================================================================== RUBY (110)
def gen_rb_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.45:
        return (
            f"class {dom}Helper\n"
            f"  def normalize(text)\n    text.to_s.strip.downcase\n  end\n\n"
            f"  def clamp(value)\n    return 0 if value < 0\n    return 100 if value > 100\n    value\n  end\n"
            f"end\n"
        )
    return (
        f"class {dom}Bus\n"
        f"  def initialize\n    @listeners = []\n  end\n\n"
        f"  def subscribe(handler)\n    @listeners << handler\n  end\n\n"
        f"  def emit(payload)\n    @listeners.each {{ |fn| fn.call(payload) }}\n  end\nend\n"
    )


def gen_rb_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.4:
        return (
            f"$global_state = {{}}\n\n"
            f"class {dom}Manager\n"
            f"  def add(n); @n = n; end\n"
            f"  def calc(v); @v = v * 0.87; end\n"
            f"  def save_db; puts 'db'; end\n"
            f"  def send_mail; puts 'mail'; end\n"
            f"  def print_all; puts @n; end\n"
            f"  def audit; puts 'audit'; end\n"
            f"end\n"
        )
    whens = "\n".join(f"    when 'm{i}' then v * {i + 2} + {i + 11}" for i in range(9))
    return (
        f"$global_cache = {{}}\n$global_count = 0\n\n"
        f"class God{dom}\n"
        f"  def dispatch(k, v)\n    $global_count += 1\n    case k\n{whens}\n    else raise NotImplementedError, 'unsupported'\n    end\n"
        f"  rescue StandardError\n    nil\n  end\nend\n"
    )


POLYGLOT_PLAN = [
    (".py", 150, gen_py_structured, gen_py_unstructured),
    (".c", 110, gen_c_structured, gen_c_unstructured),
    (".cpp", 110, gen_cpp_structured, gen_cpp_unstructured),
    (".java", 130, gen_java_structured, gen_java_unstructured),
    (".go", 90, gen_go_structured, gen_go_unstructured),
    (".rs", 90, gen_rs_structured, gen_rs_unstructured),
    (".cs", 80, gen_cs_structured, gen_cs_unstructured),
    (".php", 55, gen_php_structured, gen_php_unstructured),
    (".rb", 55, gen_rb_structured, gen_rb_unstructured),
]
