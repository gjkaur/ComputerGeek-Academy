/**
 * Build Code Lab exercises from practical slides only (Exercise / Lab Tasks / Capstone Exercise).
 * Names are short practice titles — not slide titles.
 * Run: node scripts/generate-lab-examples-from-slides.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const outlinePath = join(
  root,
  'curriculum/python-software-engineer-bootcamp/slides_outline.md',
);

function parseOutline(text) {
  const slides = [];
  let week = 0;
  let weekTitle = '';
  let module = 0;
  let moduleTitle = '';
  let slideNo = 0;
  let labOverviewTitle = '';

  for (const line of text.split(/\r?\n/)) {
    const weekMatch = line.match(/^# Week (\d+)\s*[—–-]\s*(.+)$/);
    if (weekMatch) {
      week = Number(weekMatch[1]);
      weekTitle = weekMatch[2].trim();
      continue;
    }
    if (/^# Enterprise Capstone/.test(line)) {
      week = 8;
      weekTitle = weekTitle || 'Production Engineering & Enterprise Architecture';
      continue;
    }
    const modMatch = line.match(/^## Module (\d+):\s*(.+)$/);
    if (modMatch) {
      module = Number(modMatch[1]);
      moduleTitle = modMatch[2].trim();
      slideNo = 0;
      labOverviewTitle = '';
      continue;
    }
    const slideMatch = line.match(/^\d+\.\s+(.+)$/);
    if (slideMatch && week && module) {
      slideNo += 1;
      const title = slideMatch[1].trim();
      const overview = title.match(/^Lab Overview\s*[—–-]\s*(.+)$/i);
      if (overview) labOverviewTitle = overview[1].trim();
      slides.push({
        week,
        weekTitle,
        module,
        moduleTitle,
        slide: slideNo,
        title,
        labOverviewTitle,
      });
    }
  }
  return slides;
}

/** Only curriculum items that need a hands-on Code Lab drill. */
function isPractical(slide) {
  const t = slide.title;
  if (/^Exercise\b/i.test(t)) return true;
  if (/Code Review Exercise/i.test(t)) return true;
  if (/Lab Tasks and Deliverables/i.test(t)) return true;
  if (/^Capstone Exercise\b/i.test(t)) return true;
  if (
    /^(Capstone Implementation Sprint|Code Review|Security Review|Performance Review|Deployment Review|Production Incident Simulation)$/i.test(
      t,
    ) &&
    slide.module >= 33
  ) {
    return true;
  }
  return false;
}

/** Soften curriculum phrasing into a short practice title (not the raw slide line). */
function practiceTitle(raw) {
  let name = raw.trim();
  // Drop only clear "make something" openers; keep Diagnose/Debug/Test/etc.
  name = name.replace(
    /^(Build|Create|Write|Add|Make|Choose)\s+(an?\s+|your\s+|the\s+)?/i,
    '',
  );
  name = name.replace(/^Develop\s+(a\s+)?Feature\s+Using\s+/i, 'Feature with ');
  name = name.replace(/^Replace\s+print\(\)\s+Debugging\s+with\s+/i, '');
  name = name.replace(/\s+/g, ' ').trim();
  return toTitleCase(name);
}

function toTitleCase(s) {
  const small = new Set(['a', 'an', 'and', 'as', 'at', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
  return s
    .split(/\s+/)
    .map((w, i) => {
      if (/^(CLI|API|JWT|CRUD|CSV|HTTP|CI\/CD|N\+1|TDD|SQL|ORM|Dockerfile)$/i.test(w)) {
        if (/^ci\/cd$/i.test(w)) return 'CI/CD';
        if (/^n\+1$/i.test(w)) return 'N+1';
        if (/^dockerfile$/i.test(w)) return 'Dockerfile';
        return w.toUpperCase();
      }
      const lower = w.toLowerCase();
      if (i > 0 && small.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function logicalName(slide) {
  const t = slide.title;

  if (/Lab Tasks and Deliverables/i.test(t)) {
    const lab = slide.labOverviewTitle || `Module ${slide.module} lab`;
    return practiceTitle(lab);
  }

  if (/Code Review Exercise/i.test(t)) return 'Legacy Code Review';

  let m = t.match(/^Capstone Exercise\s*[—–-]\s*(.+)$/i);
  if (m) return practiceTitle(m[1]);

  m = t.match(/^Exercise\s*[—–-]\s*(.+)$/i);
  if (m) return practiceTitle(m[1]);

  const map = {
    'Capstone Implementation Sprint': 'Implementation Sprint Checkpoint',
    'Code Review': 'Capstone Code Review',
    'Security Review': 'Capstone Security Review',
    'Performance Review': 'Capstone Performance Review',
    'Deployment Review': 'Capstone Deployment Review',
    'Production Incident Simulation': 'Incident Simulation Drill',
  };
  return map[t] || toTitleCase(t);
}

function kindOf(slide) {
  if (/Lab Tasks/i.test(slide.title)) return 'lab';
  if (/Capstone/i.test(slide.title) || slide.module >= 33) return 'capstone';
  return 'exercise';
}

function py(strings, ...values) {
  let out = '';
  strings.forEach((s, i) => {
    out += s;
    if (i < values.length) out += values[i];
  });
  return out.replace(/^\n/, '');
}

function codeForPractice(slide, name) {
  const tl = `${slide.title} ${name}`.toLowerCase();
  const m = slide.module;

  if (/greeting|first python|interactive/.test(tl) && m <= 2) {
    return py`
name = "ComputerGeek"
print("Hello,", name)
print("Welcome to the Python bootcamp")
`;
  }
  if (/broken|diagnose|debug type|traceback|error handling to order/.test(tl) && /fix|diagnose|debug|error/.test(tl)) {
    return py`
raw_values = ["10", "abc", "7"]
for raw in raw_values:
    try:
        n = int(raw)
        print("OK", n)
    except ValueError:
        print("BAD", raw)
`;
  }
  if (/price|tax|payroll|calculator/.test(tl)) {
    return py`
price = 49.99
qty = 2
tax_rate = 0.13
subtotal = price * qty
tax = round(subtotal * tax_rate, 2)
total = round(subtotal + tax, 2)
print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)
`;
  }
  if (/access decision|conditional|decision engine/.test(tl)) {
    return py`
role = "editor"
if role == "admin":
    access = "full"
elif role == "editor":
    access = "write"
else:
    access = "read"
print(role, "->", access)
`;
  }
  if (/batch of transactions|transaction validation/.test(tl)) {
    return py`
amounts = [25, 150, -5, 80]
for amount in amounts:
    if amount <= 0:
        status = "REJECT"
    elif amount > 100:
        status = "REVIEW"
    else:
        status = "APPROVE"
    print(amount, status)
`;
  }
  if (/comprehension|transform customer|customer records/.test(tl)) {
    return py`
prices = [10, 20, 30]
with_tax = [round(p * 1.13, 2) for p in prices]
print(with_tax)
`;
  }
  if (/customer order data|inventory|model customer|order data/.test(tl)) {
    return py`
order = {"id": "ORD-1", "items": ["KB", "MS"], "total": 108.5}
print(order["id"], len(order["items"]), order["total"])
stock = {"KB": 12, "MS": 4}
print("KB left:", stock.get("KB", 0))
`;
  }
  if (/pricing function|reusable|procedural code into functions|business rules/.test(tl)) {
    return py`
def line_total(price, qty=1):
    return round(price * qty, 2)

print(line_total(19.99, 3))
print(line_total(10))
`;
  }
  if (/modules|package|split an application/.test(tl)) {
    return py`
APP_NAME = "order-service"
VERSION = "1.0.0"

def main():
    print(f"{APP_NAME}@{VERSION}")
    return 0

if __name__ == "__main__":
    print("exit", main())
`;
  }
  if (/customer and order classes|object-oriented|composition|inheritance/.test(tl)) {
    return py`
class Product:
    def __init__(self, sku, price):
        self.sku = sku
        self.price = price

class Cart:
    def __init__(self):
        self.items = []
    def add(self, product, qty):
        self.items.append((product, qty))
    def total(self):
        return sum(p.price * q for p, q in self.items)

cart = Cart()
cart.add(Product("KB-01", 79.0), 1)
print(cart.total())
`;
  }
  if (/logging|print\(\) debugging/.test(tl)) {
    return py`
import json
event = {"level": "INFO", "msg": "order_created", "order_id": "ORD-9"}
print(json.dumps(event))
`;
  }
  if (/generator|streaming|stream a large/.test(tl)) {
    return py`
def chunked(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]

for batch in chunked(list(range(1, 8)), 3):
    print(batch)
`;
  }
  if (/decorator|timing/.test(tl)) {
    return py`
def timed(fn):
    def wrapper(*args):
        print("CALL", fn.__name__)
        return fn(*args)
    return wrapper

@timed
def double(n):
    return n * 2

print(double(5))
`;
  }
  if (/type an existing|type-safe|static type|type checker/.test(tl)) {
    return py`
def find_price(catalog: dict, sku: str):
    return catalog.get(sku)

catalog = {"KB-01": 79.0}
print(find_price(catalog, "KB-01"))
print(find_price(catalog, "ZZ"))
`;
  }
  if (/csv|file processing|configuration|externalize/.test(tl)) {
    return py`
import json
raw = '{"env": "dev", "max_orders": 50}'
cfg = json.loads(raw)
cfg["env"] = "staging"
print(json.dumps(cfg))
`;
  }
  if (/code smell|monolithic|layers|legacy|refactor/.test(tl) && m >= 11) {
    return py`
class Repo:
    def __init__(self):
        self.data = {}
    def save(self, key, value):
        self.data[key] = value
        return value

class Service:
    def __init__(self, repo):
        self.repo = repo
    def place(self, order_id, total):
        if total <= 0:
            raise ValueError("bad total")
        return self.repo.save(order_id, {"id": order_id, "total": total})

print(Service(Repo()).place("ORD-1", 40))
`;
  }
  if (/crud|sql|query|repository|sqlalchemy|n\+1|migration|postgresql|persistence|database/.test(tl)) {
    return py`
customers = {1: {"name": "Asha"}, 2: {"name": "Ben"}}
orders = [{"id": 10, "customer_id": 1, "total": 99.0}]
for o in orders:
    cust = customers[o["customer_id"]]["name"]
    print(o["id"], cust, o["total"])
`;
  }
  if (/http|rest|endpoint|fastapi|api contract|order api|product endpoint/.test(tl)) {
    return py`
def handle(method, path):
    if method == "GET" and path == "/orders/1":
        return 200, {"id": "1"}
    if method == "POST" and path == "/orders":
        return 201, {"id": "2"}
    return 404, {"error": "not_found"}

print(handle("GET", "/orders/1"))
print(handle("GET", "/missing"))
`;
  }
  if (/jwt|security|vulnerabilit|threat|owasp|secure the/.test(tl)) {
    return py`
users = {"asha": {"role": "admin"}, "ben": {"role": "viewer"}}

def authorize(username, action):
    user = users.get(username)
    if not user:
        return False, "unknown"
    if action == "delete" and user["role"] != "admin":
        return False, "forbidden"
    return True, "ok"

print(authorize("asha", "delete"))
print(authorize("ben", "delete"))
`;
  }
  if (/unit test|api endpoint|tdd|quality|pytest|test suite/.test(tl)) {
    return py`
def add(a, b):
    return a + b

assert add(2, 3) == 5
assert add(-1, 1) == 0
print("tests passed")
`;
  }
  if (/thread|async|concurren|blocking code/.test(tl)) {
    return py`
import asyncio

async def fetch(name):
    await asyncio.sleep(0.01)
    return f"{name}-done"

async def main():
    print(await asyncio.gather(fetch("a"), fetch("b")))

asyncio.run(main())
`;
  }
  if (/profile|optim|performance|slow/.test(tl)) {
    return py`
def sum_squares(n):
    return sum(i * i for i in range(n))

print(sum_squares(1000))
`;
  }
  if (/idempotent|worker|background|asynchronous order|messaging|celery/.test(tl)) {
    return py`
from collections import deque
q = deque([{"id": "ORD-1"}, {"id": "ORD-2"}, {"id": "ORD-1"}])
seen = set()
while q:
    job = q.popleft()
    if job["id"] in seen:
        print("duplicate", job["id"])
        continue
    seen.add(job["id"])
    print("processed", job["id"])
`;
  }
  if (/cach|resilien|circuit|failure handling|timeout|retry/.test(tl)) {
    return py`
cache = {}

def get_price(sku):
    if sku in cache:
        print("HIT", sku)
        return cache[sku]
    print("MISS", sku)
    price = 79.0
    cache[sku] = price
    return price

print(get_price("KB-01"))
print(get_price("KB-01"))
`;
  }
  if (/docker|container|dockerfile/.test(tl)) {
    return py`
import os
os.environ["APP_ENV"] = "production"
os.environ["PORT"] = "8080"
print({"env": os.environ["APP_ENV"], "port": int(os.environ["PORT"])})
`;
  }
  if (/\bci\/?cd\b|pipeline|github actions|quality gate|workflow file|failed pipeline|ci workflow/.test(tl)) {
    return py`
gates = [("lint", True), ("tests", True), ("typecheck", True)]
for name, ok in gates:
    print(("PASS" if ok else "FAIL"), name)
print("green?", all(ok for _, ok in gates))
`;
  }
  if (/kubernetes|k8s|deployment|pod|probe/.test(tl)) {
    return py`
app = {"alive": True, "ready": False}
print("liveness", 200 if app["alive"] else 500)
print("readiness", 200 if app["ready"] else 503)
app["ready"] = True
print("readiness", 200 if app["ready"] else 503)
`;
  }
  if (/observab|incident|trace a request|monitor|instrument/.test(tl)) {
    return py`
import json
event = {
    "level": "ERROR",
    "msg": "payment_failed",
    "correlation_id": "req-42",
    "order_id": "ORD-9",
}
print(json.dumps(event))
`;
  }
  if (/architecture|capstone|implementation sprint|production readiness/.test(tl)) {
    return py`
checklist = [
    "API contract defined",
    "DB schema reviewed",
    "Auth rules documented",
    "Tests planned",
    "Deploy path clear",
]
for i, item in enumerate(checklist, start=1):
    print(f"{i}. {item}")
print("status: ready_for_build")
`;
  }

  // Default runnable practice skeleton (no slide title echo)
  return py`
# Practice: ${name.replace(/"/g, "'")}
steps = ["read prompt", "write solution", "trace memory", "verify output"]
for i, step in enumerate(steps, start=1):
    print(f"{i}. {step}")
print("module", ${m}, "ready")
`;
}

const slides = parseOutline(readFileSync(outlinePath, 'utf8'));
const practical = slides.filter(isPractical);

const weekTitles = new Map();
for (const s of practical) {
  if (!weekTitles.has(s.week)) weekTitles.set(s.week, s.weekTitle || `Week ${s.week}`);
}

// Number separately per kind within each module: Exercise 1..N, Lab 1, Capstone 1..N
const kindCounters = new Map(); // `${week}-${module}-${kind}` -> n
const examples = practical.map((s) => {
  const name = logicalName(s);
  const kind = kindOf(s);
  const kindKey = `${s.week}-${s.module}-${kind}`;
  const n = (kindCounters.get(kindKey) || 0) + 1;
  kindCounters.set(kindKey, n);
  const kindLabel = kind === 'lab' ? 'Module lab' : kind === 'capstone' ? 'Capstone practice' : 'Guided exercise';
  const idPrefix = kind === 'lab' ? 'lab' : kind === 'capstone' ? 'cap' : 'ex';
  return {
    id: `w${s.week}-m${s.module}-${idPrefix}${n}`,
    week: s.week,
    module: s.module,
    moduleTitle: s.moduleTitle,
    exercise: n,
    kind,
    title: name,
    description: `${kindLabel} · Week ${s.week} · Module ${s.module}`,
    code: codeForPractice(s, name),
  };
});

const weekMeta = [...weekTitles.entries()]
  .sort((a, b) => a[0] - b[0])
  .map(([week, title]) => `  { week: ${week}, title: ${JSON.stringify(title)} },`)
  .join('\n');

const body = examples
  .map(
    (ex) => `  {
    id: ${JSON.stringify(ex.id)},
    week: ${ex.week},
    module: ${ex.module},
    moduleTitle: ${JSON.stringify(ex.moduleTitle)},
    exercise: ${ex.exercise},
    kind: ${JSON.stringify(ex.kind)},
    title: ${JSON.stringify(ex.title)},
    description: ${JSON.stringify(ex.description)},
    code: ${JSON.stringify(ex.code)},
  }`,
  )
  .join(',\n');

const out = `/**
 * Python Visual Code Lab — practical exercises only (Exercise / Lab / Capstone).
 * Generated by scripts/generate-lab-examples-from-slides.mjs
 * Source: curriculum/python-software-engineer-bootcamp/slides_outline.md
 */

/** @typedef {{ id: string, week: number, module: number, moduleTitle: string, exercise: number, kind: 'exercise'|'lab'|'capstone', title: string, description: string, code: string }} LabExample */

/** @type {LabExample[]} */
export const pythonExamples = [
${body}
];

export const BOOTCAMP_LAB_WEEKS = [
${weekMeta}
];

/** Kept for any legacy Java lab references; product UI is Python-only. */
export const javaExamples = [
  {
    id: 'hello',
    title: 'Hello & Variables',
    description: 'Declare int and String variables — watch memory boxes.',
    code: \`// Beginner Java dry-run (subset)
int age = 18;
String name = "ComputerGeek";
System.out.println("Hello, " + name);
System.out.println("Age: " + age);
\`,
  },
];
`;

const target = join(root, 'src/data/labExamples.js');
writeFileSync(target, out, 'utf8');
console.log(`Wrote ${examples.length} practical exercises -> ${target}`);
const byKind = examples.reduce((acc, ex) => {
  acc[ex.kind] = (acc[ex.kind] || 0) + 1;
  return acc;
}, {});
console.log('By kind:', byKind);
