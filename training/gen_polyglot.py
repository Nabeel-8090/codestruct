"""Polyglot sample generators for Python, C, C++, Java, Go, Rust, C#, PHP, and Ruby."""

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


# ===================================================================== PYTHON
def gen_py_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["strategy", "di_repo", "builder", "observer", "decorator", "utils", "dataclass"])
    if kind == "strategy":
        m1, m2 = round(rng.uniform(0.8, 1.0), 2), round(rng.uniform(1.05, 1.3), 2)
        return (
            "from typing import Protocol\n\n"
            f"class {dom}Strategy(Protocol):\n"
            f"    def compute(self, {metric}: float) -> float: ...\n\n"
            f"class Standard{dom}:\n"
            f"    def compute(self, {metric}: float) -> float:\n"
            f"        return max(0.0, {metric} * {m1})\n\n"
            f"class Express{dom}:\n"
            f"    def compute(self, {metric}: float) -> float:\n"
            f"        return max(0.0, {metric} * {m2})\n\n"
            f"class {dom}Service:\n"
            f"    def __init__(self, strategy: {dom}Strategy) -> None:\n"
            f"        self.strategy = strategy\n\n"
            f"    def calculate(self, {metric}: float) -> float:\n"
            f"        if {metric} <= 0:\n            return 0.0\n"
            f"        return self.strategy.compute({metric})\n"
        )
    if kind == "di_repo":
        return (
            "from typing import Protocol, Optional\n\n"
            f"class {dom}Repo(Protocol):\n"
            f"    def get(self, item_id: str) -> Optional[dict]: ...\n"
            f"    def save(self, data: dict) -> dict: ...\n\n"
            f"class {dom}Service:\n"
            f"    def __init__(self, repo: {dom}Repo) -> None:\n"
            f"        self.repo = repo\n\n"
            f"    def find(self, item_id: str) -> Optional[dict]:\n"
            f"        if not item_id:\n            return None\n"
            f"        return self.repo.get(item_id)\n\n"
            f"    def store(self, data: dict) -> dict:\n"
            f"        if data.get('{metric}', 0) < 0:\n"
            f"            raise ValueError('negative {metric}')\n"
            f"        return self.repo.save(data)\n"
        )
    if kind == "builder":
        return (
            f"class {dom}Builder:\n"
            f"    def __init__(self) -> None:\n"
            f"        self._id = ''\n        self._{metric} = 0.0\n        self._tag = 'std'\n\n"
            f"    def with_id(self, value: str) -> '{dom}Builder':\n"
            f"        self._id = value.strip()\n        return self\n\n"
            f"    def with_{metric}(self, value: float) -> '{dom}Builder':\n"
            f"        self._{metric} = max(0.0, value)\n        return self\n\n"
            f"    def build(self) -> dict:\n"
            f"        return {{'id': self._id, '{metric}': self._{metric}, 'tag': self._tag}}\n\n"
            f"def create_{item}_builder() -> {dom}Builder:\n"
            f"    return {dom}Builder()\n"
        )
    if kind == "observer":
        return (
            "from typing import Callable\n\n"
            f"class {dom}Bus:\n"
            f"    def __init__(self) -> None:\n"
            f"        self._listeners: list[Callable[[dict], None]] = []\n\n"
            f"    def subscribe(self, fn: Callable[[dict], None]) -> None:\n"
            f"        self._listeners.append(fn)\n\n"
            f"    def unsubscribe(self, fn: Callable[[dict], None]) -> None:\n"
            f"        self._listeners = [l for l in self._listeners if l is not fn]\n\n"
            f"    def emit(self, payload: dict) -> None:\n"
            f"        for listener in self._listeners:\n"
            f"            listener(payload)\n"
        )
    if kind == "decorator":
        return (
            "from functools import wraps\n"
            "from typing import Callable, Any\n\n"
            f"def validate_{item}(min_val: float) -> Callable:\n"
            f"    def decorator(fn: Callable) -> Callable:\n"
            f"        @wraps(fn)\n"
            f"        def wrapper(value: float, *args: Any) -> Any:\n"
            f"            if value < min_val:\n"
            f"                raise ValueError('below minimum')\n"
            f"            return fn(value, *args)\n"
            f"        return wrapper\n"
            f"    return decorator\n"
        )
    if kind == "dataclass":
        return (
            "from dataclasses import dataclass\n\n"
            "@dataclass(frozen=True)\n"
            f"class {dom}Record:\n"
            f"    id: str\n    {metric}: float\n    active: bool = True\n\n"
            f"def summarize_{item}s(records: list[{dom}Record]) -> float:\n"
            f"    if not records:\n        return 0.0\n"
            f"    return sum(r.{metric} for r in records if r.active and r.{metric} >= 0)\n"
        )
    return (
        f"def normalize_{item}_name(raw: str) -> str:\n"
        f"    if not raw:\n        return ''\n"
        f"    return raw.strip().lower()\n\n"
        f"def clamp_{metric}(value: float, low: float = 0.0, high: float = 100.0) -> float:\n"
        f"    if value < low:\n        return low\n"
        f"    if value > high:\n        return high\n"
        f"    return value\n"
    )


def gen_py_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["god_class", "ocp", "lsp", "isp", "dip_lod", "soc", "monolith", "global_except"])
    if kind == "god_class":
        n = rng.randint(10, 14)
        init = "".join(f"        self.s{i} = {i}\n" for i in range(n))
        methods = "".join(
            f"    def handle_task_{i}(self, a, b, c):\n"
            f"        if a and b > {i}:\n"
            f"            self.s{i} = a + c\n"
            f"        return self.s{i}\n\n"
            for i in range(n)
        )
        return f"class {dom}GodManager:\n    def __init__(self):\n{init}\n{methods}"
    if kind == "ocp":
        branches = "".join(
            f"    elif kind == 'mode_{i}':\n        return {metric} * {round(rng.uniform(0.6, 2.5), 2)} + {rng.randint(3, 40)}\n"
            for i in range(1, rng.randint(7, 11))
        )
        return (
            f"def dispatch_{item}(kind, {metric}, raw):\n"
            f"    if isinstance(raw, str):\n        {metric} += 5\n"
            f"    elif isinstance(raw, int):\n        {metric} += raw\n"
            f"    if kind == 'mode_0':\n        return {metric} * 1.1\n"
            + branches
            + "    return 0\n"
        )
    if kind == "lsp":
        return (
            f"class Base{dom}:\n"
            f"    def execute(self, val):\n        return val\n"
            f"    def rollback(self, val):\n        return val\n"
            f"    def audit(self):\n        return True\n\n"
            f"class ReadOnly{dom}(Base{dom}):\n"
            f"    def execute(self, val):\n        return val + 1\n"
            f"    def rollback(self, val):\n        raise NotImplementedError('unsupported')\n"
            f"    def audit(self):\n        pass\n\n"
            f"def run_{item}(obj, amount):\n"
            f"    if isinstance(obj, ReadOnly{dom}):\n        return obj.execute(amount)\n"
            f"    return obj.rollback(amount)\n"
        )
    if kind == "isp":
        n = rng.randint(12, 15)
        names = [f"op_{i}" for i in range(n)]
        proto = "from typing import Protocol\n\n" + f"class Fat{dom}Ops(Protocol):\n" + "".join(
            f"    def {nm}(self, x): ...\n" for nm in names
        )
        impl = f"\nclass Bloated{dom}:\n" + "".join(
            f"    def {nm}(self, x):\n        raise NotImplementedError()\n" if i >= n - 2
            else f"    def {nm}(self, x):\n        return x\n"
            for i, nm in enumerate(names)
        )
        return proto + impl
    if kind == "dip_lod":
        return (
            f"class Rigid{dom}Service:\n"
            f"    def __init__(self):\n"
            f"        self.db = PostgresClient()\n"
            f"        self.mailer = SmtpMailer()\n"
            f"        self.cache = RedisCache()\n\n"
            f"    def process(self, req):\n"
            f"        zip_code = req.customer.profile.address.postal_code\n"
            f"        tier = req.account.subscription.plan.tier_name\n"
            f"        host = self.db.pool.primary.connection.host\n"
            f"        self.cache.client.store.put(zip_code, tier)\n"
            f"        self.mailer.transport.send(req.customer.contact.email)\n"
            f"        return host\n"
        )
    if kind == "soc":
        return (
            "import sqlite3\nimport requests\nimport smtplib\nimport jwt\n\n"
            f"def handle_{item}_endpoint(req):\n"
            f"    token = req.headers.get('Authorization', '')\n"
            f"    jwt.decode(token, 'secret', algorithms=['HS256'])\n"
            f"    conn = sqlite3.connect('app.db')\n"
            f"    cur = conn.cursor()\n"
            f"    cur.execute('SELECT * FROM {item}s WHERE active = 1')\n"
            f"    rows = cur.fetchall()\n"
            f"    for r in rows:\n"
            f"        requests.post('https://hook.local', json={{'id': r[0]}})\n"
            f"    try:\n"
            f"        smtplib.SMTP('localhost').send_mail('ops@example.com')\n"
            f"    except:\n"
            f"        pass\n"
            f"    return len(rows)\n"
        )
    if kind == "monolith":
        return (
            f"def process_{item}_all(a, b, c, d, e, f, g, h):\n"
            f"    total = 0\n"
            f"    if a:\n"
            f"        for x in a:\n"
            f"            if x and x > 17:\n"
            f"                if b or c:\n"
            f"                    if d != 'off':\n"
            f"                        if e and f:\n"
            f"                            if g:\n"
            f"                                total += x + 29\n"
            f"                            else:\n"
            f"                                total += 13\n"
            f"                        elif h:\n"
            f"                            total += 43\n"
            f"                        else:\n"
            f"                            total -= 7\n"
            f"                    else:\n"
            f"                        total -= 19\n"
            f"    return total\n"
        )
    return (
        f"cache_data = []\ncurrent_count = 0\nlast_user = None\nactive_mode = 'raw'\n\n"
        f"def mutate_{item}(x, y, z):\n"
        f"    global current_count, last_user, active_mode\n"
        f"    current_count += (x or 14) + (y or 27)\n"
        f"    last_user = z\n"
        f"    active_mode = 'dirty'\n"
        f"    try:\n"
        f"        cache_data.append(z.org.team.owner.email)\n"
        f"    except Exception:\n"
        f"        pass\n"
        f"    return current_count\n"
    )


# ===================================================================== C
def gen_c_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["adt", "vtable_strategy", "parser_helper", "guard_util"])
    if kind == "adt":
        return (
            "#include <stddef.h>\n#include <stdint.h>\n\n"
            f"typedef struct {{\n    int32_t items[16];\n    size_t count;\n}} {dom}Buf_{idx};\n\n"
            f"static int is_valid_idx(const {dom}Buf_{idx} *buf, size_t idx) {{\n"
            f"    return buf != NULL && idx < buf->count;\n}}\n\n"
            f"int {item}_init_{idx}({dom}Buf_{idx} *buf) {{\n"
            f"    if (!buf) return -1;\n"
            f"    buf->count = 0;\n"
            f"    return 0;\n}}\n\n"
            f"int {item}_push_{idx}({dom}Buf_{idx} *buf, int32_t value) {{\n"
            f"    if (!buf || buf->count >= 16) return -1;\n"
            f"    buf->items[buf->count++] = value;\n"
            f"    return 0;\n}}\n\n"
            f"int {item}_get_{idx}(const {dom}Buf_{idx} *buf, size_t idx, int32_t *out) {{\n"
            f"    if (!out || !is_valid_idx(buf, idx)) return -1;\n"
            f"    *out = buf->items[idx];\n"
            f"    return 0;\n}}\n"
        )
    if kind == "vtable_strategy":
        return (
            "#include <stddef.h>\n\n"
            f"typedef struct {{\n    double (*compute)(double value);\n}} {dom}Strategy_{idx};\n\n"
            f"static double clamp_nonneg(double v) {{ return v < 0.0 ? 0.0 : v; }}\n\n"
            f"double {item}_apply_{idx}(const {dom}Strategy_{idx} *strat, double value) {{\n"
            f"    if (!strat || !strat->compute) return 0.0;\n"
            f"    return strat->compute(clamp_nonneg(value));\n}}\n"
        )
    if kind == "parser_helper":
        return (
            "#include <stddef.h>\n#include <ctype.h>\n\n"
            f"static int is_digit_char(char c) {{ return c >= '0' && c <= '9'; }}\n\n"
            f"int parse_{item}_num_{idx}(const char *src, int *out) {{\n"
            f"    if (!src || !out) return -1;\n"
            f"    int val = 0;\n"
            f"    for (size_t i = 0; src[i] != '\\0'; i++) {{\n"
            f"        if (!is_digit_char(src[i])) return -1;\n"
            f"        val = val * 10 + (src[i] - '0');\n"
            f"    }}\n"
            f"    *out = val;\n"
            f"    return 0;\n}}\n"
        )
    return (
        "#include <stdint.h>\n\n"
        f"static int32_t clamp_i32(int32_t v, int32_t lo, int32_t hi) {{\n"
        f"    if (v < lo) return lo;\n"
        f"    if (v > hi) return hi;\n"
        f"    return v;\n}}\n\n"
        f"int32_t compute_{item}_{idx}(int32_t base, int32_t bonus) {{\n"
        f"    return clamp_i32(base + bonus, 0, 1000);\n}}\n"
    )


def gen_c_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["monolith", "ocp_switch", "globals_unsafe", "lod_dup"])
    if kind == "monolith":
        return (
            "#include <stdio.h>\n\n"
            f"int process_{item}_all(int a, int b, int c, int d, int e, int f, int g, int h) {{\n"
            f"    int total = 0;\n"
            f"    if (a > 0) {{\n"
            f"        for (int i = 0; i < a; i++) {{\n"
            f"            if (b > 17) {{\n"
            f"                if (c != 23) {{\n"
            f"                    if (d && e) {{\n"
            f"                        if (f > 41) {{\n"
            f"                            if (g) total += i + 29;\n"
            f"                            else total += 13;\n"
            f"                        }} else if (h) total += 47;\n"
            f"                        else total -= 19;\n"
            f"                    }} else total += 31;\n"
            f"                }} else total -= 37;\n"
            f"            }} else total += 53;\n"
            f"        }}\n"
            f"    }}\n"
            f"    return total;\n}}\n"
        )
    if kind == "ocp_switch":
        cases = "\n".join(f"        case {i}: return val * {i + 3} + {i * 7 + 5};" for i in range(rng.randint(7, 11)))
        return (
            f"int dispatch_{item}_{idx}(int kind, int val) {{\n"
            f"    switch (kind) {{\n{cases}\n        default: return -1;\n    }}\n}}\n"
        )
    if kind == "globals_unsafe":
        return (
            "#include <stdio.h>\n#include <string.h>\n\n"
            f"int g_count_{idx} = 0;\n"
            f"int g_mode_{idx} = 0;\n"
            f"char g_buf_{idx}[64];\n"
            f"int g_err_{idx} = 0;\n\n"
            f"void handle_{item}_{idx}(const char *in, int mode) {{\n"
            f"    g_count_{idx}++;\n"
            f"    g_mode_{idx} = mode;\n"
            f"    strcpy(g_buf_{idx}, in);\n"
            f"    g_err_{idx} = (mode > 19) ? 43 : 17;\n"
            f"}}\n"
        )
    return (
        "#include <stdio.h>\n#include <stdlib.h>\n\n"
        f"void spaghetti_{item}_{idx}(void *ctx, FILE *f) {{\n"
        f"    int x = ((struct A *)ctx)->b->c->d->val;\n"
        f"    int y = ((struct A *)ctx)->b->c->e->val;\n"
        f"    for (int i = 0; i < 10; i++) {{\n"
        f"        FILE *fp = fopen(\"log.txt\", \"a\");\n"
        f"        if (fp) fprintf(fp, \"%d %d\\n\", x + 17, y + 29);\n"
        f"    }}\n"
        f"    if (x > 33) {{\n        printf(\"a\\n\");\n        printf(\"b\\n\");\n        x += 41;\n    }}\n"
        f"    if (x > 33) {{\n        printf(\"a\\n\");\n        printf(\"b\\n\");\n        x += 41;\n    }}\n"
        f"}}\n"
    )


# ===================================================================== C++
def gen_cpp_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.5:
        return (
            "#include <memory>\n\n"
            f"class I{dom}Strategy {{\npublic:\n    virtual ~I{dom}Strategy() = default;\n    virtual double compute(double x) const = 0;\n}};\n\n"
            f"class Standard{dom} : public I{dom}Strategy {{\npublic:\n    double compute(double x) const override {{ return x > 0 ? x : 0.0; }}\n}};\n\n"
            f"class {dom}Service {{\npublic:\n"
            f"    explicit {dom}Service(std::unique_ptr<I{dom}Strategy> s) : strat_(std::move(s)) {{}}\n"
            f"    double run(double x) const {{ return strat_ ? strat_->compute(x) : 0.0; }}\n"
            f"private:\n    std::unique_ptr<I{dom}Strategy> strat_;\n}};\n"
        )
    return (
        "#include <string>\n\n"
        f"class {dom}Builder {{\npublic:\n"
        f"    {dom}Builder& withId(const std::string& id) {{ id_ = id; return *this; }}\n"
        f"    {dom}Builder& withVal(int v) {{ val_ = v < 0 ? 0 : v; return *this; }}\n"
        f"    int buildVal() const {{ return val_; }}\n"
        f"private:\n    std::string id_;\n    int val_ = 0;\n}};\n"
    )


def gen_cpp_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["dip_lod", "lsp", "ocp", "god"])
    if kind == "dip_lod":
        return (
            "#include <string>\n\n"
            f"class Rigid{dom} {{\npublic:\n"
            f"    Rigid{dom}() {{ db_ = new PostgresClient(); mail_ = new SmtpMailer(); }}\n"
            f"    void process(Order* o) {{\n"
            f"        auto z = o->customer->profile->address->zip;\n"
            f"        auto h = db_->pool->primary->conn->host;\n"
            f"        mail_->transport->send(z, h);\n"
            f"    }}\nprivate:\n    PostgresClient* db_;\n    SmtpMailer* mail_;\n}};\n"
        )
    if kind == "lsp":
        return (
            "#include <stdexcept>\n\n"
            f"class Base{dom} {{\npublic:\n    virtual int run() {{ return 10; }}\n    virtual void cancel() {{}}\n}};\n"
            f"class Broken{dom} : public Base{dom} {{\npublic:\n"
            f"    void cancel() override {{ throw std::logic_error(\"Not implemented\"); }}\n}};\n"
            f"int exec_{item}(Base{dom}* b) {{\n"
            f"    if (dynamic_cast<Broken{dom}*>(b)) return 0;\n"
            f"    return b->run();\n}}\n"
        )
    if kind == "ocp":
        cases = "\n".join(f"        case {i}: return v * {i + 2} + {i * 5 + 11};" for i in range(8))
        return f"int dispatch_{item}(int k, int v) {{\n    switch (k) {{\n{cases}\n        default: return 0;\n    }}\n}}\n"
    methods = "\n".join(f"    int op{i}(int a, int b) {{ if (a > {i}) f{i}_ = b + {i + 7}; return f{i}_; }}" for i in range(11))
    fields = "\n".join(f"    int f{i}_ = 0;" for i in range(11))
    return f"class God{dom} {{\npublic:\n{methods}\nprivate:\n{fields}\n}};\n"


# ===================================================================== JAVA
def gen_java_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.5:
        return (
            f"public interface {dom}Repository {{\n    String findById(String id);\n    void save(String id, String payload);\n}}\n\n"
            f"public class {dom}Service {{\n"
            f"    private final {dom}Repository repo;\n"
            f"    public {dom}Service({dom}Repository repo) {{ this.repo = repo; }}\n"
            f"    public String get(String id) {{\n        if (id == null || id.isEmpty()) return \"\";\n        return repo.findById(id);\n    }}\n"
            f"    public void store(String id, String payload) {{\n        if (id != null) repo.save(id, payload);\n    }}\n}}\n"
        )
    return (
        f"public interface {dom}Strategy {{\n    double compute(double amount);\n}}\n\n"
        f"public class Standard{dom} implements {dom}Strategy {{\n"
        f"    public double compute(double amount) {{ return Math.max(0, amount); }}\n}}\n\n"
        f"public class {dom}Builder {{\n"
        f"    private String id = \"\";\n    private double value = 0;\n"
        f"    public {dom}Builder withId(String id) {{ this.id = id; return this; }}\n"
        f"    public {dom}Builder withValue(double v) {{ this.value = v; return this; }}\n"
        f"    public String build() {{ return id + \":\" + value; }}\n}}\n"
    )


def gen_java_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    kind = rng.choice(["dip_soc", "lsp", "isp", "ocp"])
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
    cases = "\n".join(f"            case \"m{i}\": return v * {i + 2} + {i * 3 + 7};" for i in range(8))
    return (
        f"public class Rigid{dom} {{\n"
        f"    public int calc(String k, int v) {{\n"
        f"        switch (k) {{\n{cases}\n            default: return 0;\n        }}\n"
        f"    }}\n}}\n"
    )


# ===================================================================== GO
def gen_go_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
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
    if rng.random() < 0.5:
        cases = "\n".join(f"    case \"k{i}\":\n        return v*{i + 2} + {i + 11}" for i in range(8))
        return (
            f"package {item}\n\n"
            f"var globalCache = map[string]int{{}}\nvar globalCount = 0\nvar globalMode = \"raw\"\n\n"
            f"func Dispatch{dom}(k string, v int) int {{\n"
            f"    globalCount++\n"
            f"    switch k {{\n{cases}\n    default:\n        panic(\"not implemented\")\n    }}\n}}\n"
        )
    methods = "\n".join(f"    Op{i}(x string) error" for i in range(12))
    return (
        f"package {item}\n\n"
        f"import (\n    \"database/sql\"\n    \"net/http\"\n)\n\n"
        f"type Fat{dom} interface {{\n{methods}\n}}\n\n"
        f"func Handle{dom}(w http.ResponseWriter, r *http.Request, db *sql.DB) {{\n"
        f"    q := \"SELECT * FROM {item}s WHERE id = 1\"\n"
        f"    for i := 0; i < 5; i++ {{\n"
        f"        db.Query(q)\n"
        f"        http.Get(\"http://hook.local\")\n"
        f"    }}\n"
        f"    w.Write([]byte(\"ok\"))\n}}\n"
    )


# ===================================================================== RUST
def gen_rs_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    return (
        f"pub trait {dom}Store {{\n    fn get(&self, id: &str) -> Option<i64>;\n}}\n\n"
        f"pub struct {dom}Service<S: {dom}Store> {{\n    store: S,\n}}\n\n"
        f"impl<S: {dom}Store> {dom}Service<S> {{\n"
        f"    pub fn new(store: S) -> Self {{\n        Self {{ store }}\n    }}\n\n"
        f"    pub fn fetch(&self, id: &str) -> Option<i64> {{\n"
        f"        if id.is_empty() {{ return None; }}\n"
        f"        self.store.get(id)\n    }}\n}}\n"
    )


def gen_rs_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    if rng.random() < 0.5:
        arms = "\n".join(f"        {i} => v * {i + 2} + {i + 13}," for i in range(8))
        return (
            f"pub static mut GLOBAL_CNT: i64 = 0;\n\n"
            f"pub fn dispatch_{item}(kind: i64, v: i64) -> i64 {{\n"
            f"    match kind {{\n{arms}\n        _ => unimplemented!(),\n    }}\n}}\n"
        )
    fns = "\n".join(f"    fn op_{i}(&self, v: i64) -> i64;" for i in range(12))
    return (
        f"pub trait Fat{dom} {{\n{fns}\n}}\n\n"
        f"pub fn bad_{item}(a: Option<i64>, b: Option<i64>, c: Option<i64>) -> i64 {{\n"
        f"    let x = a.unwrap() + b.unwrap() + c.unwrap();\n"
        f"    if x > 15 {{\n        if x < 99 {{\n            if x % 3 == 0 {{\n                if x > 42 {{\n                    return x + 17;\n                }}\n            }}\n        }}\n    }}\n"
        f"    todo!()\n}}\n"
    )


# ===================================================================== C#
def gen_cs_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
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
    cases = "\n".join(f"            case {i}: return v * {i + 2} + {i * 3 + 9};" for i in range(8))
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


# ===================================================================== PHP
def gen_php_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    return (
        "<?php\n\n"
        f"interface {dom}Repo {{\n    public function find(int $id): array;\n}}\n\n"
        f"class {dom}Service {{\n"
        f"    public function __construct(private {dom}Repo $repo) {{}}\n"
        f"    public function get(int $id): array {{\n        if ($id <= 0) {{ return []; }}\n        return $this->repo->find($id);\n    }}\n}}\n"
    )


def gen_php_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    cases = "\n".join(f"            case {i}: return $v * {i + 2} + {i + 15};" for i in range(8))
    return (
        "<?php\n\n"
        f"class God{dom} {{\n"
        f"    public function handle($k, $v, $req) {{\n"
        f"        global $appState;\n"
        f"        $db = new MySqlClient();\n"
        f"        $z = $req->customer->profile->address->zip;\n"
        f"        $sql = \"SELECT * FROM {item}s WHERE zip = 1\";\n"
        f"        switch ($k) {{\n{cases}\n            default: throw new RuntimeException('Not implemented');\n        }}\n    }}\n}}\n"
    )


# ===================================================================== RUBY
def gen_rb_structured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    return (
        f"class {dom}Bus\n"
        f"  def initialize\n    @listeners = []\n  end\n\n"
        f"  def subscribe(handler)\n    @listeners << handler\n  end\n\n"
        f"  def emit(payload)\n    @listeners.each {{ |fn| fn.call(payload) }}\n  end\nend\n"
    )


def gen_rb_unstructured(rng: random.Random, idx: int) -> str:
    dom, item, metric = _pick(rng)
    whens = "\n".join(f"    when 'm{i}' then v * {i + 2} + {i + 11}" for i in range(8))
    return (
        f"$global_cache = {{}}\n$global_count = 0\n\n"
        f"class God{dom}\n"
        f"  def dispatch(k, v)\n"
        f"    $global_count += 1\n"
        f"    case k\n{whens}\n    else raise NotImplementedError, 'unsupported'\n    end\n"
        f"  rescue StandardError\n    nil\n  end\nend\n"
    )


POLYGLOT_PLAN = [
    (".py", 120, gen_py_structured, gen_py_unstructured),
    (".c", 100, gen_c_structured, gen_c_unstructured),
    (".cpp", 80, gen_cpp_structured, gen_cpp_unstructured),
    (".java", 80, gen_java_structured, gen_java_unstructured),
    (".go", 60, gen_go_structured, gen_go_unstructured),
    (".rs", 60, gen_rs_structured, gen_rs_unstructured),
    (".cs", 40, gen_cs_structured, gen_cs_unstructured),
    (".php", 30, gen_php_structured, gen_php_unstructured),
    (".rb", 30, gen_rb_structured, gen_rb_unstructured),
]
