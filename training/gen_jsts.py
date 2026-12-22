"""Self-contained, shortcut-free JS/JSX/TS/TSX corpus generators (800 balanced samples)."""

from __future__ import annotations

import random

DOMAINS = [
    ("Order", "order", "total"),
    ("Invoice", "invoice", "amount"),
    ("User", "user", "score"),
    ("Session", "session", "ttl"),
    ("Catalog", "item", "price"),
    ("Shipment", "parcel", "weight"),
    ("Booking", "booking", "nights"),
    ("Report", "report", "rows"),
    ("Payment", "charge", "fee"),
    ("Project", "task", "hours"),
]


def _pick(rng: random.Random) -> tuple[str, str, str]:
    return rng.choice(DOMAINS)


def _imports(rng: random.Random, is_ts: bool, count: int) -> str:
    pool = [
        ("path", "join"),
        ("crypto", "randomUUID"),
        ("./validators", "isNonEmpty"),
        ("./formatters", "formatCurrency"),
        ("./math", "clamp"),
        ("./errors", "AppError"),
        ("./logger", "logInfo"),
        ("./constants", "LIMITS"),
    ]
    chosen = rng.sample(pool, min(count, len(pool)))
    lines = []
    for mod, sym in chosen:
        if is_ts and mod.startswith("./"):
            lines.append(f"import {{ {sym} }} from '{mod}';")
        else:
            lines.append(f"import {{ {sym} }} from '{mod}';")
    return "\n".join(lines) + ("\n\n" if lines else "")


# ===================================================================== JS / TS
def gen_js_ts_structured(rng: random.Random, idx: int, is_ts: bool) -> str:
    dom, item, metric = _pick(rng)
    t_num = ": number" if is_ts else ""
    t_str = ": string" if is_ts else ""
    t_bool = ": boolean" if is_ts else ""
    t_any_arr = ": Array<Record<string, unknown>>" if is_ts else ""
    ret_num = ": number" if is_ts else ""
    ret_str = ": string" if is_ts else ""
    ret_bool = ": boolean" if is_ts else ""
    ret_void = ": void" if is_ts else ""
    # ~45% plain zero-pattern utilities/validators/parsers, ~55% SOLID/DI/multi-class/patterns
    kind = rng.choice([
        "plain_utils", "plain_utils", "plain_parser", "plain_validator",
        "plain_with_new", "strategy_di", "multi_class_solid", "builder", "observer",
    ])
    imp = _imports(rng, is_ts, rng.randint(0, 4))

    if kind == "plain_utils":
        n_helpers = rng.randint(3, 8)
        parts = [imp]
        for i in range(n_helpers):
            nest = rng.random() < 0.35
            if nest:
                parts.append(
                    f"export function compute{dom}Step{i}(value{t_num}, factor{t_num}){ret_num} {{\n"
                    f"  if (value <= 0) return 0;\n"
                    f"  let acc = value;\n"
                    f"  for (let k = 0; k < Math.min(factor, 5); k++) {{\n"
                    f"    if (acc > 1000) {{\n"
                    f"      acc = Math.round(acc * 0.9);\n"
                    f"    }} else {{\n"
                    f"      acc += k + 1;\n"
                    f"    }}\n"
                    f"  }}\n"
                    f"  return acc;\n"
                    f"}}\n"
                )
            else:
                parts.append(
                    f"export function format{dom}Label{i}(raw{t_str}){ret_str} {{\n"
                    f"  const cleaned = (raw || '').trim();\n"
                    f"  if (!cleaned) return 'unknown';\n"
                    f"  return cleaned.toLowerCase().replace(/\\s+/g, '-');\n"
                    f"}}\n"
                )
        return "\n".join(parts)

    if kind == "plain_parser":
        extra = rng.randint(2, 6)
        extras = "\n".join(
            f"function parsePart{i}(chunk{t_str}){ret_str} {{\n"
            f"  const trimmed = chunk.trim();\n"
            f"  return trimmed.length > 0 ? trimmed : 'n/a';\n"
            f"}}\n"
            for i in range(extra)
        )
        return (
            f"{imp}"
            f"{extras}\n"
            f"export function parse{dom}Record(line{t_str}){t_any_arr} {{\n"
            f"  if (!line || !line.includes(',')) return [];\n"
            f"  const rows = line.split('\\n');\n"
            f"  const result = [];\n"
            f"  for (const row of rows) {{\n"
            f"    const cols = row.split(',');\n"
            f"    if (cols.length >= 2) {{\n"
            f"      result.push({{ key: parsePart0(cols[0]), value: parsePart1(cols[1]) }});\n"
            f"    }}\n"
            f"  }}\n"
            f"  return result;\n"
            f"}}\n"
        )

    if kind == "plain_validator":
        n_rules = rng.randint(3, 7)
        minor_magic = "  if (value > 42 && value < 73) return false;\n" if rng.random() < 0.25 else ""
        rules = "\n".join(
            f"function checkRule{i}(value{t_num}){ret_bool} {{\n"
            f"{minor_magic if i == 0 else ''}"
            f"  return Number.isFinite(value) && value >= {i} && value <= {100 + i * 10};\n"
            f"}}\n"
            for i in range(n_rules)
        )
        checks = " && ".join(f"checkRule{i}(input)" for i in range(n_rules))
        return (
            f"{imp}"
            f"{rules}\n"
            f"export function validate{dom}(input{t_num}){ret_bool} {{\n"
            f"  if (input < 0) return false;\n"
            f"  return {checks};\n"
            f"}}\n"
        )

    if kind == "plain_with_new":
        # Clean helper using harmless value object instantiation + occasional magic literal
        return (
            f"{imp}"
            f"export class {dom}Summary {{\n"
            f"  constructor({metric}{t_num}, label{t_str}) {{\n"
            f"    this.{metric} = {metric};\n"
            f"    this.label = label;\n"
            f"  }}\n"
            f"}}\n\n"
            f"export function summarize{dom}(values{': number[]' if is_ts else ''}, label{t_str}) {{\n"
            f"  const total = values.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);\n"
            f"  const normalized = label.trim() || 'default';\n"
            f"  return new {dom}Summary(Math.round(total * 100) / 100, normalized);\n"
            f"}}\n\n"
            f"export function bootstrap{dom}() {{\n"
            f"  const s = new {dom}Summary(10, 'init');\n"
            f"  return s.label;\n"
            f"}}\n"
        )

    if kind == "strategy_di":
        iface = (
            f"export interface {dom}Strategy {{\n  calculate(value: number): number;\n}}\n\n"
            if is_ts else ""
        )
        impl = f" implements {dom}Strategy" if is_ts else ""
        strat_type = f": {dom}Strategy" if is_ts else ""
        rate = round(rng.uniform(0.05, 0.25), 2)
        return (
            f"{imp}{iface}"
            f"export class Standard{dom}{impl} {{\n"
            f"  calculate(value{t_num}){ret_num} {{\n"
            f"    return value > 0 ? value * (1 - {rate}) : 0;\n"
            f"  }}\n"
            f"}}\n\n"
            f"export class {dom}Service {{\n"
            f"  constructor(strategy{strat_type}) {{\n"
            f"    this.strategy = strategy;\n"
            f"  }}\n\n"
            f"  process(value{t_num}){ret_num} {{\n"
            f"    if (!Number.isFinite(value) || value <= 0) return 0;\n"
            f"    return this.strategy.calculate(value);\n"
            f"  }}\n"
            f"}}\n"
        )

    if kind == "multi_class_solid":
        # 4-5 cohesive single-responsibility classes + composition root
        iface = (
            f"export interface {dom}Calculator {{\n  compute({metric}: number): number;\n}}\n\n"
            if is_ts else ""
        )
        impl = f" implements {dom}Calculator" if is_ts else ""
        calc_t = f": {dom}Calculator" if is_ts else ""
        obj_t = f": {dom}Entity" if is_ts else ""
        return (
            f"{imp}{iface}"
            f"class {dom}Entity {{\n"
            f"  constructor(name{t_str}, {metric}{t_num}) {{\n"
            f"    this.name = name;\n"
            f"    this.{metric} = {metric};\n"
            f"  }}\n"
            f"}}\n\n"
            f"class Regular{dom}Calc{impl} {{\n"
            f"  compute({metric}{t_num}){ret_num} {{\n"
            f"    return {metric} - {metric} * 0.1;\n"
            f"  }}\n"
            f"}}\n\n"
            f"class {dom}Store {{\n"
            f"  save(entity{obj_t}){ret_void} {{\n"
            f"    this.last = entity;\n"
            f"  }}\n"
            f"}}\n\n"
            f"class {dom}Notifier {{\n"
            f"  notify(entity{obj_t}){ret_str} {{\n"
            f"    return `Sent for ${{entity.name}}`;\n"
            f"  }}\n"
            f"}}\n\n"
            f"export class {dom}Processor {{\n"
            f"  constructor(calc{calc_t}, store{': ' + dom + 'Store' if is_ts else ''}, notifier{': ' + dom + 'Notifier' if is_ts else ''}) {{\n"
            f"    this.calc = calc;\n"
            f"    this.store = store;\n"
            f"    this.notifier = notifier;\n"
            f"  }}\n\n"
            f"  run(entity{obj_t}){ret_str} {{\n"
            f"    entity.{metric} = this.calc.compute(entity.{metric});\n"
            f"    this.store.save(entity);\n"
            f"    return this.notifier.notify(entity);\n"
            f"  }}\n"
            f"}}\n\n"
            f"export function main() {{\n"
            f"  const p = new {dom}Processor(new Regular{dom}Calc(), new {dom}Store(), new {dom}Notifier());\n"
            f"  return p.run(new {dom}Entity('alpha', 100));\n"
            f"}}\n"
        )

    if kind == "builder":
        return (
            f"{imp}"
            f"export class {dom}Builder {{\n"
            f"  constructor() {{\n"
            f"    this.id = '';\n"
            f"    this.{metric} = 0;\n"
            f"    this.tag = 'default';\n"
            f"  }}\n"
            f"  withId(id{t_str}) {{ this.id = id.trim(); return this; }}\n"
            f"  withValue(v{t_num}) {{ this.{metric} = Math.max(0, v); return this; }}\n"
            f"  withTag(t{t_str}) {{ this.tag = t; return this; }}\n"
            f"  build() {{ return {{ id: this.id, {metric}: this.{metric}, tag: this.tag }}; }}\n"
            f"}}\n"
        )

    return (
        f"{imp}"
        f"export class {dom}Bus {{\n"
        f"  constructor() {{ this.listeners = []; }}\n"
        f"  subscribe(fn) {{ this.listeners.push(fn); }}\n"
        f"  unsubscribe(fn) {{ this.listeners = this.listeners.filter((l) => l !== fn); }}\n"
        f"  emit(payload) {{ this.listeners.forEach((fn) => fn(payload)); }}\n"
        f"}}\n"
    )


def gen_js_ts_unstructured(rng: random.Random, idx: int, is_ts: bool) -> str:
    dom, item, metric = _pick(rng)
    t_any = ": any" if is_ts else ""
    t_str = ": string" if is_ts else ""
    t_num = ": number" if is_ts else ""
    # Includes compact SRP/LCOM monoliths AND decoy-pattern messy God classes AND multi-export messy files!
    kind = rng.choice([
        "compact_srp_lcom", "compact_srp_lcom", "decoy_pattern_god", "decoy_pattern_god",
        "god_class", "deep_nest_cc", "ocp_switch", "lsp_broken",
        "isp_fat", "dip_lod_global", "soc_mixed", "dup_copy_paste", "callback_hell",
    ])
    exp = "export " if rng.random() < 0.7 else ""

    if kind == "compact_srp_lcom":
        # Mirrors compact monolithic SRP/LCOM class (low CC, disconnected methods, multiple concerns)
        n_m = rng.randint(5, 8)
        extra_m = "".join(
            f"  task{i}(val{t_any}) {{\n    console.log('op {i}', val);\n  }}\n"
            for i in range(n_m - 4)
        )
        return (
            f"{exp}class {dom}Manager {{\n"
            f"  constructor() {{\n    this.name = '';\n    this.{metric} = 0;\n  }}\n"
            f"  add{dom}(name{t_str}) {{\n    this.name = name;\n  }}\n"
            f"  calculate{dom}() {{\n    this.{metric} = this.{metric} - this.{metric} * 0.13;\n  }}\n"
            f"  saveToDatabase() {{\n    localStorage.setItem('{item}', this.name);\n  }}\n"
            f"  sendEmail() {{\n    fetch('https://mail.local/send', {{ method: 'POST', body: this.name }});\n  }}\n"
            f"{extra_m}"
            f"}}\n"
            f"export function run{dom}() {{\n"
            f"  const m = new {dom}Manager();\n"
            f"  m.add{dom}('x');\n"
            f"  m.saveToDatabase();\n"
            f"  m.sendEmail();\n"
            f"}}\n"
        )

    if kind == "decoy_pattern_god":
        # HARD NEGATIVE: has create*/Builder/Observer/interface (pattern_signal >= 1) YET is a God/SoC/LoD/global mess!
        iface = f"export interface {dom}Handler {{\n  handle(req: any): any;\n}}\n" if is_ts else ""
        impl = f" implements {dom}Handler" if is_ts else ""
        return (
            f"import fs from 'fs';\nimport axios from 'axios';\nimport jwt from 'jsonwebtoken';\n\n"
            f"let globalCache = {{}};\nlet globalCount = 0;\nlet globalErr = null;\n\n"
            f"{iface}"
            f"export class {dom}GodService{impl} {{\n"
            f"  constructor() {{\n"
            f"    this.db = new PostgresClient();\n"
            f"    this.mailer = new SmtpMailer();\n"
            f"    this.cache = new RedisCache();\n"
            f"    this.listeners = [];\n"
            f"  }}\n"
            f"  subscribe(fn{t_any}) {{ this.listeners.push(fn); return this; }}\n"
            f"  emit(x{t_any}) {{ this.listeners.forEach((f{t_any}) => f(x)); return this; }}\n"
            f"  create{dom}(req{t_any}) {{\n"
            f"    globalCount += 17;\n"
            f"    const zip = req.customer.profile.address.zip;\n"
            f"    const host = this.db.pool.primary.conn.host;\n"
            f"    try {{ jwt.verify(req.headers.authorization, 'secret'); }} catch (e) {{}}\n"
            f"    for (let i = 0; i < 10; i++) {{\n"
            f"      axios.post('https://hook.local', {{ zip, host, code: 43 }});\n"
            f"      fs.writeFileSync('audit.log', String(globalCount + 29));\n"
            f"    }}\n"
            f"    this.mailer.sendMail(zip);\n"
            f"    globalCache[zip] = 71;\n"
            f"    return globalErr;\n"
            f"  }}\n"
            f"  handle(req{t_any}) {{ return this.create{dom}(req); }}\n"
            f"  helperA() {{ return 19; }}\n"
            f"  helperB() {{ return 37; }}\n"
            f"  helperC() {{ return 53; }}\n"
            f"  helperD() {{ return 67; }}\n"
            f"}}\n"
            f"export function make{dom}() {{ return new {dom}GodService(); }}\n"
        )

    if kind == "god_class":
        n = rng.randint(10, 15)
        fields = "\n".join(f"    this.f{i} = {i + 3};" for i in range(n))
        methods = "\n".join(
            f"  op{i}(a{t_any}, b{t_any}, c{t_any}) {{\n"
            f"    if (a && b > {i + 5}) {{\n      this.f{i} = (a || 13) + (c || 29);\n    }}\n"
            f"    return this.f{i};\n  }}"
            for i in range(n)
        )
        return f"{exp}class God{dom} {{\n  constructor() {{\n{fields}\n  }}\n{methods}\n}}\n"

    if kind == "deep_nest_cc":
        return (
            f"{exp}function process{dom}All(a{t_any}, b{t_any}, c{t_any}, d{t_any}, e{t_any}, f{t_any}, g{t_any}) {{\n"
            f"  let total = 0;\n"
            f"  if (a) {{\n"
            f"    for (const x of a) {{\n"
            f"      if (x > 17) {{\n"
            f"        if (b || c) {{\n"
            f"          if (d !== 'off') {{\n"
            f"            if (e && f) {{\n"
            f"              total += g ? x + 29 : 43;\n"
            f"            }} else if (g) {{\n"
            f"              total += 61;\n"
            f"            }} else {{\n"
            f"              total -= 19;\n"
            f"            }}\n"
            f"          }} else {{\n            total -= 37;\n          }}\n"
            f"        }} else {{\n          total += 53;\n        }}\n"
            f"      }}\n"
            f"    }}\n"
            f"  }}\n"
            f"  return total;\n"
            f"}}\n"
            f"export function extra{dom}(v{t_num}) {{ return v > 13 ? (v > 29 ? 7 : 5) : 3; }}\n"
        )

    if kind == "ocp_switch":
        n_cases = rng.randint(8, 12)
        cases = "\n".join(f"    case 'm{i}': return val * {i + 2} + {i * 7 + 5};" for i in range(n_cases))
        return (
            f"{exp}function dispatch{dom}(kind{t_str}, val{t_num}, raw{t_any}) {{\n"
            f"  if (typeof raw === 'string') val += 17;\n"
            f"  else if (typeof raw === 'number') val += raw;\n"
            f"  switch (kind) {{\n{cases}\n    default: return 0;\n  }}\n"
            f"}}\n"
        )

    if kind == "lsp_broken":
        return (
            f"class Base{dom} {{\n  run(v{t_num}) {{ return v; }}\n  cancel() {{ return true; }}\n}}\n"
            f"{exp}class ReadOnly{dom} extends Base{dom} {{\n"
            f"  cancel() {{ throw new Error('Not implemented'); }}\n"
            f"}}\n"
            f"{exp}function exec{dom}(obj{t_any}, x{t_num}) {{\n"
            f"  if (obj instanceof ReadOnly{dom}) return obj.run(x);\n"
            f"  return obj.cancel();\n"
            f"}}\n"
        )

    if kind == "isp_fat":
        if is_ts:
            members = "\n".join(f"  op{i}(x: string): void;" for i in range(13))
            return f"export interface Fat{dom}Service {{\n{members}\n}}\n"
        methods = "\n".join(f"  op{i}(x) {{ throw new Error('Not implemented'); }}" for i in range(10))
        return f"{exp}class Fat{dom}Service {{\n{methods}\n}}\n"

    if kind == "dip_lod_global":
        return (
            f"let state = 0;\nlet mode = 'raw';\nlet buf = [];\n\n"
            f"{exp}class Rigid{dom} {{\n"
            f"  constructor() {{\n"
            f"    this.db = new MySqlClient();\n"
            f"    this.mail = new SmtpMailer();\n"
            f"    this.cache = new RedisCache();\n"
            f"  }}\n"
            f"  run(req{t_any}) {{\n"
            f"    state += 13;\n"
            f"    mode = 'dirty';\n"
            f"    const z = req.customer.profile.address.zip;\n"
            f"    const h = this.db.pool.primary.conn.host;\n"
            f"    buf.push(this.cache.store.client.get(z));\n"
            f"    try {{ this.mail.transport.send(h); }} catch (e) {{}}\n"
            f"    return state;\n"
            f"  }}\n"
            f"}}\n"
        )

    if kind == "soc_mixed":
        return (
            f"import axios from 'axios';\nimport jwt from 'jsonwebtoken';\n\n"
            f"{exp}async function handle{dom}(req{t_any}, res{t_any}, db{t_any}) {{\n"
            f"  jwt.verify(req.headers.authorization, 'secret');\n"
            f"  const rows = await db.query('SELECT * FROM {item}s WHERE active = 1');\n"
            f"  for (const r of rows) {{\n"
            f"    await axios.post('https://hook.local', r);\n"
            f"  }}\n"
            f"  try {{ localStorage.setItem('last', '1'); }} catch (e) {{}}\n"
            f"  return res.status(200).json(rows);\n"
            f"}}\n"
        )

    if kind == "dup_copy_paste":
        block = (
            f"  const a{idx} = input.trim();\n"
            f"  if (a{idx}.length > 17) {{\n"
            f"    console.log(a{idx}, 29);\n"
            f"    total += 43;\n"
            f"  }}\n"
        )
        return (
            f"{exp}function dup{dom}(input{t_str}) {{\n"
            f"  let total = 0;\n"
            + block * 5
            + f"  return total;\n}}\n"
        )

    return (
        f"{exp}function nested{dom}Cb(items{t_any}, cb{t_any}) {{\n"
        f"  setTimeout(() => {{\n"
        f"    items.map((x{t_any}) => {{\n"
        f"      setTimeout(() => {{\n"
        f"        items.filter((y{t_any}) => {{\n"
        f"          return cb(x, y, 23, 47);\n"
        f"        }});\n"
        f"      }}, 15);\n"
        f"    }});\n"
        f"  }}, 35);\n"
        f"}}\n"
    )


# ===================================================================== JSX / TSX
def gen_jsx_tsx_structured(rng: random.Random, idx: int, is_ts: bool) -> str:
    dom, item, metric = _pick(rng)
    props_type = f"interface {dom}CardProps {{ title: string; {metric}: number; onSelect: (id: string) => void; }}\n\n" if is_ts else ""
    props_sig = f"{{ title, {metric}, onSelect }}: {dom}CardProps" if is_ts else f"{{ title, {metric}, onSelect }}"
    list_sig = f"{{ items }}: {{ items: Array<{{ id: string; title: string; {metric}: number }}> }}" if is_ts else "{ items }"
    n_hooks = rng.randint(1, 5)
    hooks = "\n".join(
        f"  const [flag{i}, setFlag{i}] = useState(false);"
        for i in range(n_hooks)
    )
    toggles = "\n".join(
        f"      <button type=\"button\" onClick={{() => setFlag{i}((v) => !v)}}>Toggle {i}</button>"
        for i in range(min(n_hooks, 2))
    )
    helper_count = rng.randint(1, 4)
    helpers = "\n".join(
        f"function format{dom}Val{i}(n{': number' if is_ts else ''}) {{ return n > 0 ? n.toFixed(2) : '0.00'; }}\n"
        for i in range(helper_count)
    )
    return (
        f"import {{ useState }} from 'react';\n\n"
        f"{props_type}"
        f"{helpers}\n"
        f"export function {dom}Card({props_sig}) {{\n"
        f"{hooks}\n"
        f"  return (\n"
        f"    <article className=\"card\">\n"
        f"      <h3>{{title}}</h3>\n"
        f"      <span>{{format{dom}Val0({metric})}}</span>\n"
        f"{toggles}\n"
        f"      <button type=\"button\" onClick={{() => onSelect(title)}}>Open</button>\n"
        f"    </article>\n"
        f"  );\n"
        f"}}\n\n"
        f"export function {dom}List({list_sig}) {{\n"
        f"  if (!items.length) return <p>No items</p>;\n"
        f"  return (\n"
        f"    <section>\n"
        f"      {{items.map((it) => (\n"
        f"        <{dom}Card key={{it.id}} title={{it.title}} {metric}={{it.{metric}}} onSelect={{() => {{}}}} />\n"
        f"      ))}}\n"
        f"    </section>\n"
        f"  );\n"
        f"}}\n"
    )


def gen_jsx_tsx_unstructured(rng: random.Random, idx: int, is_ts: bool) -> str:
    dom, item, metric = _pick(rng)
    t_any = ": any" if is_ts else ""
    if rng.random() < 0.25:
        # Decoy factory/helper inside a bloated mixed-layer dashboard component
        n_states = rng.randint(11, 16)
        states = "\n".join(f"  const [s{i}, setS{i}] = useState{('<any>' if is_ts else '')}('');" for i in range(n_states))
        return (
            f"import {{ useState, useEffect }} from 'react';\n"
            f"import axios from 'axios';\n\n"
            f"export function create{dom}Widget(seed{t_any}) {{ return seed; }}\n\n"
            f"export function Mega{dom}Dashboard(props{t_any}) {{\n"
            f"{states}\n"
            f"  useEffect(() => {{\n"
            f"    try {{ axios.get('/api/{item}s').then((r{t_any}) => {{ localStorage.setItem('k', r.data.a.b.c.d); }}); }} catch (e) {{}}\n"
            f"  }}, []);\n"
            f"  const label = s0 ? (s1 ? (s2 ? 'A' : 'B') : 'C') : 'D';\n"
            f"  return (\n"
            f"    <div>\n"
            f"      <h1>{{label}}</h1>\n"
            f"      <button onClick={{() => setS0(String(props.x.y.z.w))}}>Go</button>\n"
            f"      <button onClick={{() => setS1('17')}}>One</button>\n"
            f"      <button onClick={{() => setS2('29')}}>Two</button>\n"
            f"      <button onClick={{() => setS3('43')}}>Three</button>\n"
            f"      <button onClick={{() => setS4('61')}}>Four</button>\n"
            f"      <button onClick={{() => setS5('73')}}>Five</button>\n"
            f"      <button onClick={{() => setS6('89')}}>Six</button>\n"
            f"    </div>\n"
            f"  );\n"
            f"}}\n"
        )
    # Standard spaghetti JSX/TSX dashboard
    n_states = rng.randint(12, 18)
    states = "\n".join(f"  const [v{i}, setV{i}] = useState(0);" for i in range(n_states))
    buttons = "\n".join(
        f"      <button onClick={{() => {{ setV{i}({i * 7 + 13}); localStorage.setItem('x{i}', '{i}'); }}}}>B{i}</button>"
        for i in range(6)
    )
    return (
        f"import {{ useState, useEffect }} from 'react';\n\n"
        f"let globalFlag = false;\n\n"
        f"export function Dirty{dom}Page(props{t_any}) {{\n"
        f"{states}\n"
        f"  useEffect(() => {{\n"
        f"    globalFlag = true;\n"
        f"    fetch('/api/{item}s').then((r) => r.json()).then((d) => {{\n"
        f"      try {{ localStorage.setItem('{item}', d.org.team.owner.name); }} catch (e) {{}}\n"
        f"    }});\n"
        f"  }}, []);\n"
        f"  const status = v0 > 19 ? (v1 > 29 ? (v2 > 43 ? 'hi' : 'md') : 'lo') : 'none';\n"
        f"  return (\n"
        f"    <div>\n"
        f"      <h2>{{status}} {{globalFlag ? props.a.b.c.d : ''}}</h2>\n"
        f"{buttons}\n"
        f"    </div>\n"
        f"  );\n"
        f"}}\n"
    )


JSTS_PLAN = [
    (".js", 100, lambda rng, idx: gen_js_ts_structured(rng, idx, False), lambda rng, idx: gen_js_ts_unstructured(rng, idx, False)),
    (".ts", 100, lambda rng, idx: gen_js_ts_structured(rng, idx, True), lambda rng, idx: gen_js_ts_unstructured(rng, idx, True)),
    (".jsx", 100, lambda rng, idx: gen_jsx_tsx_structured(rng, idx, False), lambda rng, idx: gen_jsx_tsx_unstructured(rng, idx, False)),
    (".tsx", 100, lambda rng, idx: gen_jsx_tsx_structured(rng, idx, True), lambda rng, idx: gen_jsx_tsx_unstructured(rng, idx, True)),
]
