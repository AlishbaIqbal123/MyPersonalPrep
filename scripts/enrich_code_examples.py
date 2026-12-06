"""
enrich_code_examples.py
Merges interviews parts 1-4 (196 questions), enriches 55+ existing technical
interview questions with concrete programming/code examples, and enriches all 24
Problem -> Solution Playbooks in src/data/solutions.json with concrete code examples.
"""
import json
import os

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXP = os.path.join(APP, "scripts", "expansions")


def snip(language: str, code: str, title: str | None = None) -> dict:
    out = {"language": language, "code": code.strip()}
    if title:
        out["title"] = title
    return out


INTERVIEW_CODE_EXAMPLES = {
    # SWE
    "swe-b1": snip("python", """class PaymentMethod:
    def pay(self, amount: float) -> str:
        raise NotImplementedError

class CardPayment(PaymentMethod):
    def pay(self, amount: float) -> str:
        return f"Charged Rs.{amount} via Card"

class JazzCashPayment(PaymentMethod):
    def pay(self, amount: float) -> str:
        return f"Charged Rs.{amount} via JazzCash"

# Polymorphism: same interface, different runtime behavior
for method in [CardPayment(), JazzCashPayment()]:
    print(method.pay(1500))""", "4 Pillars / Polymorphism in Python"),
    "swe-b2": snip("python", """def is_valid_brackets(s: str) -> bool:
    pairs = {')': '(', '}': '{', ']': '['}
    stack = []
    for ch in s:
        if ch in '({[':
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0""", "O(N) Stack Bracket Validator"),
    "swe-b3": snip("python", """def missing_number(nums: list[int], n: int) -> int:
    # Math formula: N*(N+1)//2 - sum(nums)
    # Or XOR trick (zero integer-overflow risk):
    xor_all = 0
    for i in range(1, n + 1):
        xor_all ^= i
    for x in nums:
        xor_all ^= x
    return xor_all""", "O(N) Time, O(1) Space Missing Number"),
    "swe-b5": snip("python", """from collections import Counter
import heapq

def top_k_errors(log_path: str, k: int = 5):
    counts = Counter()
    with open(log_path, encoding='utf-8') as f:
        for line in f:  # streams 1 line at a time -> O(unique_codes) RAM
            code = line.split()[0]
            counts[code] += 1
    return heapq.nlargest(k, counts.items(), key=lambda x: x[1])""", "Streaming 100GB Log in 4GB RAM"),
    "swe-1": snip("typescript", """interface Notifier { send(msg: string): void }

class EmailNotifier implements Notifier {
  send(msg: string) { console.log("Email:", msg); }
}

// Composition: OrderService HAS-A Notifier (swappable in tests!)
class OrderService {
  constructor(private notifier: Notifier) {}
  checkout() { this.notifier.send("Order confirmed"); }
}""", "Composition + Dependency Injection"),
    "swe-2": snip("python", """from collections import OrderedDict

class LRUCache:
    def __init__(self, cap: int):
        self.cap = cap
        self.cache = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, val: int) -> None:
        self.cache[key] = val
        self.cache.move_to_end(key)
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)""", "O(1) LRU Cache"),
    "swe-5": snip("typescript", """interface PaymentGateway { charge(cents: number): Promise<boolean> }

class CheckoutService {
  constructor(private gateway: PaymentGateway) {}
  async pay(cents: number) { return this.gateway.charge(cents); }
}

// Unit test uses fast fake instead of hitting Stripe API
const fakeGateway: PaymentGateway = { charge: async () => true };
const svc = new CheckoutService(fakeGateway);""", "Dependency Inversion Example"),
    "swe-6": snip("sql", """-- BAD (N+1): 1 query for 50 posts + 50 queries inside a loop
-- GOOD: Eager batch fetch in 2 queries (or 1 JOIN)
SELECT p.id, p.title, u.name AS author_name
FROM posts p
JOIN users u ON u.id = p.author_id
ORDER BY p.created_at DESC
LIMIT 50;""", "Fixing N+1 Queries with JOIN"),
    "swe-9": snip("lua", """-- Atomic Redis Token Bucket / Counter with TTL
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
if current > tonumber(ARGV[2]) then
  return 0 -- 429 Too Many Requests
end
return 1""", "Atomic Redis Rate Limiter (Lua)"),
    "swe-11": snip("python", """from collections import deque, Counter

class FirstUniqueStream:
    def __init__(self):
        self.counts = Counter()
        self.q = deque()

    def add(self, ch: str) -> str | None:
        self.counts[ch] += 1
        if self.counts[ch] == 1:
            self.q.append(ch)
        while self.q and self.counts[self.q[0]] > 1:
            self.q.popleft()
        return self.q[0] if self.q else None""", "First Non-Repeating Char in Stream"),
    "swe-16": snip("python", """import heapq
from collections import Counter

def top_k_users(user_ids: list[str], k: int):
    freq = Counter(user_ids) # O(N)
    return heapq.nlargest(k, freq.items(), key=lambda x: x[1]) # O(U log K)""", "O(U log K) Top-K Frequent"),

    # Frontend
    "frontend-b1": snip("javascript", """// var vs let/const & == vs ===
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0); // prints 3, 3, 3!
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0); // prints 0, 1, 2
}
console.log('5' == 5, '5' === 5); // true, false""", "Scope & Strict Equality"),
    "frontend-b4": snip("javascript", """function isPalindrome(str) {
  const s = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  let left = 0, right = s.length - 1;
  while (left < right) {
    if (s[left] !== s[right]) return false;
    left++;
    right--;
  }
  return true;
}""", "Two-Pointer Palindrome Check"),
    "frontend-b5": snip("javascript", """// 1 listener on <ul> instead of 500 listeners on <li>
document.querySelector('#todo-list').addEventListener('click', (e) => {
  const item = e.target.closest('li[data-id]');
  if (item) toggleTodo(item.dataset.id);
});""", "DOM Event Delegation"),
    "frontend-1": snip("tsx", """// BAD: key={index} breaks state when items are prepended/sorted
{items.map((item, idx) => <Row key={idx} item={item} />)}

// GOOD: stable unique ID key
{items.map((item) => <Row key={item.id} item={item} />)}""", "Stable React Keys"),
    "frontend-2": snip("tsx", """// app/boards/page.tsx (React Server Component - runs on server only)
import { getManifest } from '@/lib/data';
import { HomeDashboard } from '@/components/HomeDashboard'; // 'use client'

export default function BoardsPage() {
  const manifest = getManifest(); // reads server files safely, 0 KB JS sent for fs
  return <HomeDashboard manifest={manifest} />;
}""", "Next.js Server -> Client Boundary"),
    "frontend-4": snip("tsx", """useEffect(() => {
  const controller = new AbortController();
  const timer = setTimeout(async () => {
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      });
      setResults(await res.json());
    } catch (err) {
      if (err.name !== 'AbortError') setError(err);
    }
  }, 300);

  return () => {
    clearTimeout(timer);
    controller.abort(); // cancels stale in-flight request!
  };
}, [query]);""", "Debounced Search + AbortController"),
    "frontend-10": snip("css", """/* Triggers Layout + Paint every frame (janky) */
.bad-move { transition: left 0.3s, top 0.3s; }

/* Runs purely on GPU Compositor thread (60/120fps) */
.smooth-move { transition: transform 0.3s ease, opacity 0.3s ease; }
.smooth-move:hover { transform: translateY(-4px); }""", "Compositor-Only CSS Animations"),
    "frontend-12": snip("typescript", """type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

function render(s: AsyncState<string[]>) {
  switch (s.status) {
    case 'loading': return 'Loading...';
    case 'success': return s.data.join(', ');
    case 'error': return s.message;
  }
}""", "TypeScript Discriminated Union"),

    # Backend
    "backend-b1": snip("sql", """SELECT c.name, COUNT(o.id) AS orders_count, COALESCE(SUM(o.total), 0) AS revenue
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
WHERE c.country = 'PK'
GROUP BY c.id, c.name
HAVING COUNT(o.id) >= 2;""", "LEFT JOIN + WHERE vs HAVING"),
    "backend-b4": snip("sql", """BEGIN;
UPDATE seats
SET booked_by = $1
WHERE show_id = $2 AND seat_no = $3 AND booked_by IS NULL
RETURNING id;
-- If 0 rows returned -> ROLLBACK & return HTTP 409 Conflict
COMMIT;""", "Preventing Double-Booking Atomically"),
    "backend-b6": snip("python", """from argon2 import PasswordHasher

ph = PasswordHasher()
# Hashing (includes random salt automatically)
stored_hash = ph.hash("CorrectHorseBatteryStaple!")

# Verification during login
try:
    ph.verify(stored_hash, candidate_password)
except Exception:
    raise UnauthorizedError()""", "Safe Password Hashing with Argon2"),
    "backend-1": snip("sql", """-- Optimistic Locking (no long DB lock held)
UPDATE inventory
SET qty = qty - 1, version = version + 1
WHERE product_id = $1 AND version = $2 AND qty > 0;
-- 0 rows updated => retry or return 409 Conflict""", "Optimistic Locking with Version Column"),
    "backend-2": snip("sql", """CREATE INDEX idx_orders_status_created ON orders (status, created_at DESC);

-- Uses index cleanly (Leftmost Prefix):
EXPLAIN ANALYZE
SELECT * FROM orders WHERE status = 'pending' ORDER BY created_at DESC LIMIT 20;""", "Composite B+ Tree Leftmost Prefix"),
    "backend-3": snip("typescript", """const existing = await db.getIdempotencyKey(key);
if (existing) {
  if (existing.payloadHash !== hash(req.body)) return res.status(422).end();
  return res.status(existing.status).json(existing.body);
}
const result = await db.runChargeTransaction(key, req.body);
return res.status(201).json(result);""", "Idempotency-Key Middleware"),
    "backend-4": snip("python", """def get_user(user_id: str):
    cached = redis.get(f"user:{user_id}")
    if cached:
        return json.loads(cached)
    user = db.fetch_user(user_id)
    redis.setex(f"user:{user_id}", 300 + random.randint(0, 60), json.dumps(user))
    return user""", "Cache-Aside with Jittered TTL"),
    "backend-5": snip("sql", """-- Slow O(N): OFFSET 100000 scans and discards 100k rows
-- Fast O(log N) Keyset / Cursor Pagination:
SELECT id, title, created_at
FROM posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;""", "O(log N) Cursor Pagination"),
    "backend-8": snip("sql", """BEGIN;
INSERT INTO orders (id, user_id, total) VALUES ($1, $2, $3);
INSERT INTO outbox_events (id, topic, payload) VALUES ($4, 'order.created', $5);
COMMIT; -- Relay worker reliably publishes outbox_events -> Kafka""", "Transactional Outbox Pattern"),
    "backend-14": snip("sql", """-- Enforce tenant/owner scoping directly in query using verified session org_id:
SELECT id, amount, pdf_url
FROM invoices
WHERE id = $1 AND org_id = $2;""", "Preventing IDOR / BOLA"),

    # AI/ML
    "aiml-b3": snip("python", """from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score

cm = confusion_matrix(y_true, y_pred) # [[TN, FP], [FN, TP]]
print("Precision:", precision_score(y_true, y_pred))
print("Recall:", recall_score(y_true, y_pred))
print("F1:", f1_score(y_true, y_pred))""", "Confusion Matrix & Metrics"),
    "aiml-b6": snip("python", """import pandas as pd

# Avoid LabelEncoding nominal cities (0, 1, 2) for linear/distance models:
df_encoded = pd.get_dummies(df, columns=['city'], drop_first=True)""", "One-Hot Encoding Nominal Features"),
    "aiml-3": snip("python", """from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier

pipe = Pipeline([
    ('impute', SimpleImputer(strategy='median')),
    ('scale', StandardScaler()),
    ('clf', RandomForestClassifier(random_state=42)),
])""", "Leak-Free Sklearn Pipeline"),
    "aiml-5": snip("python", """import torch, math

def scaled_dot_product_attention(Q, K, V):
    d_k = Q.size(-1)
    scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)
    weights = torch.softmax(scores, dim=-1)
    return weights @ V""", "Scaled Dot-Product Attention"),
    "aiml-13": snip("python", """import numpy as np

X = np.random.randn(10000, 128)
mean = X.mean(axis=0)          # shape (128,)
X_centered = X - mean          # Broadcasting in C/BLAS: 100x faster than Python loops""", "NumPy Vectorization & Broadcasting"),

    # Data
    "data-b1": snip("sql", """SELECT customer_id, COUNT(*) AS order_count, SUM(amount) AS total_spent
FROM orders
GROUP BY customer_id
HAVING SUM(amount) > 500
ORDER BY total_spent DESC;""", "GROUP BY + HAVING Aggregation"),
    "data-1": snip("sql", """WITH ranked AS (
  SELECT emp_id, name, department_id, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT * FROM ranked WHERE rnk <= 3;""", "Top-3 Salaries per Dept (DENSE_RANK)"),
    "data-4": snip("sql", """-- Preserves 0-order users by filtering inside ON rather than WHERE:
SELECT u.id, o.id AS order_id
FROM users u
LEFT JOIN orders o ON u.id = o.user_id AND o.status = 'paid';""", "Safe LEFT JOIN Filtering"),
    "data-5": snip("sql", """WITH cohorts AS (
  SELECT user_id, MIN(DATE(event_time)) AS cohort_date
  FROM events GROUP BY user_id
)
SELECT c.cohort_date,
       COUNT(DISTINCT CASE WHEN DATE(e.event_time) - c.cohort_date = 7 THEN e.user_id END) * 1.0
       / COUNT(DISTINCT c.user_id) AS d7_retention
FROM cohorts c
JOIN events e ON c.user_id = e.user_id
GROUP BY c.cohort_date;""", "Day-7 Retention Cohort Query"),
    "data-9": snip("sql", """WITH spine AS (
  SELECT generate_series('2026-01-01'::date, '2026-01-31'::date, '1 day')::date AS dt
),
daily AS (
  SELECT dt, COALESCE(SUM(o.amount), 0) AS rev
  FROM spine s LEFT JOIN orders o ON DATE(o.created_at) = s.dt
  GROUP BY dt
)
SELECT dt, AVG(rev) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d
FROM daily;""", "7-Day Rolling Average with Date Spine"),
    "data-15": snip("sql", """WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY updated_at DESC, id DESC) AS rn
  FROM users
)
DELETE FROM users WHERE id IN (SELECT id FROM numbered WHERE rn > 1);""", "SQL Deduplication Keeping Latest Row"),

    # Cyber
    "cyber-2": snip("python", """# SQLi fix: parameterized query
cursor.execute("SELECT * FROM users WHERE email = %s", (user_email,))

# XSS fix: escape untrusted HTML + HttpOnly cookie
# Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Lax""", "SQLi & XSS Defense in Code"),
    "cyber-13": snip("javascript", """// Safe Path Traversal Prevention
const path = require('path');
const BASE = path.resolve('/var/app/uploads');
const target = path.resolve(BASE, path.basename(req.query.file));
if (!target.startsWith(BASE + path.sep)) return res.status(403).end();""", "Path Traversal Canonical Check"),

    # DevOps
    "devops-b3": snip("bash", """# Live logs + filtering errors
tail -f /var/log/nginx/access.log | grep -E " 50[0-4] "
# Check listening ports & disk/inode health
ss -tulpn && df -h && df -i""", "Essential Linux Debugging Commands"),
    "devops-5": snip("bash", """systemctl status api --no-pager
journalctl -u api -n 100 --no-pager
ss -tulpn | grep 8080
curl -i http://127.0.0.1:8080/health
dmesg -T | grep -i -E "oom|killed" """, "502 Bad Gateway Triage Runbook"),
    "devops-8": snip("bash", """kubectl describe pod api-7f9b-xyz
kubectl logs api-7f9b-xyz --previous
kubectl get events --sort-by='.lastTimestamp'""", "Debugging CrashLoopBackOff in K8s"),
    "devops-10": snip("javascript", """// Graceful SIGTERM shutdown in Node.js (PID 1)
process.on('SIGTERM', () => {
  server.close(async () => {
    await dbPool.end();
    process.exit(0);
  });
});""", "Zero-Downtime SIGTERM Handler"),

    # QA
    "qa-b2": snip("text", """Valid Partition: 18..60
Boundary Inputs:
  17  -> Invalid (just below min)
  18  -> Valid   (min boundary)
  19  -> Valid   (just above min)
  59  -> Valid   (just below max)
  60  -> Valid   (max boundary)
  61  -> Invalid (just above max)
  -1, '', 'abc' -> Invalid type/empty""", "Boundary Value Analysis (18..60)"),
    "qa-3": snip("typescript", """// Auto-retrying semantic locators eliminate flakiness
await page.getByLabel('Email').fill('sana@example.com');
await page.getByRole('button', { name: 'Sign in' }).click();
await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();""", "Flake-Free Playwright Locators"),
    "qa-10": snip("typescript", """import AxeBuilder from '@axe-core/playwright';

test('home page passes WCAG AA automated scan', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});""", "Automated Accessibility Scan"),
}

PLAYBOOK_CODE_EXAMPLES = {
    "pb-1": snip("typescript", """async function getProduct(id: string) {
  const cached = await redis.get(`prod:${id}`);
  if (cached) return JSON.parse(cached);
  const row = await db.query('SELECT * FROM products WHERE id = $1', [id]);
  const ttl = 300 + Math.floor(Math.random() * 60); // jittered TTL
  await redis.set(`prod:${id}`, JSON.stringify(row), 'EX', ttl);
  return row;
}""", "Cache-Aside with Jittered TTL"),
    "pb-2": snip("typescript", """const inflight = new Map<string, Promise<unknown>>();
async function singleflight<T>(key: string, loader: () => Promise<T>): Promise<T> {
  if (inflight.has(key)) return inflight.get(key) as Promise<T>;
  const p = loader().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}""", "Request Coalescing (Singleflight)"),
    "pb-3": snip("sql", """-- Colocate all user data on 1 shard using user_id % N (or 64-bit embedded shard ID)
-- shard = fnv1a(user_id) % NUM_SHARDS
SELECT * FROM user_pins WHERE user_id = $1 ORDER BY created_at DESC;""", "Shard-Local Query Routing"),
    "pb-4": snip("sql", """SELECT id, title, created_at
FROM feed_items
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;""", "O(log N) Keyset Cursor Pagination"),
    "pb-5": snip("typescript", """const posts = await db.query('SELECT * FROM posts LIMIT 50');
const authorIds = [...new Set(posts.map((p) => p.author_id))];
const authors = await db.query('SELECT * FROM users WHERE id = ANY($1)', [authorIds]);
const byId = Object.fromEntries(authors.map((a) => [a.id, a]));""", "Batching N+1 into 2 Queries"),
    "pb-6": snip("sql", """BEGIN;
UPDATE seats SET reserved_by = $1
WHERE event_id = $2 AND seat_no = $3 AND reserved_by IS NULL
RETURNING id;
COMMIT; -- 0 rows returned => 409 Conflict""", "Atomic Seat Reservation"),
    "pb-7": snip("typescript", """const key = req.header('Idempotency-Key');
const hit = await db.findIdempotentResponse(key);
if (hit) return res.status(hit.status).json(hit.body);
const charge = await runAtomicCharge(key, req.body);
return res.status(201).json(charge);""", "Idempotent Payment Endpoint"),
    "pb-8": snip("typescript", """app.post('/orders', async (req, res) => {
  const order = await db.createOrder(req.body);
  await emailQueue.add('send-receipt', { orderId: order.id }, { attempts: 5, backoff: { type: 'exponential', delay: 2000 } });
  return res.status(201).json(order);
});""", "Non-Blocking Queue Offload"),
    "pb-9": snip("sql", """BEGIN;
INSERT INTO orders (id, total_cents) VALUES ($1, $2);
INSERT INTO outbox_events (id, topic, payload) VALUES ($3, 'orders.created', $4);
COMMIT;""", "Transactional Outbox Atomic Insert"),
    "pb-10": snip("typescript", """const res = await fetch(paymentUrl, {
  signal: AbortSignal.timeout(2500), // never hang threads forever
});
if (!res.ok) circuitBreaker.recordFailure();""", "Timeout + Circuit Breaker Guard"),
    "pb-11": snip("python", """from collections import Counter
import heapq

counts = Counter()
with open('server_100gb.log') as f:
    for line in f:
        counts[line.split()[0]] += 1
top5 = heapq.nlargest(5, counts.items(), key=lambda kv: kv[1])""", "Streaming Top-K in Bounded RAM"),
    "pb-12": snip("python", """def two_sum(nums: list[int], target: int):
    seen = {}
    for i, x in enumerate(nums):
        if (target - x) in seen:
            return [seen[target - x], i]
        seen[x] = i""", "O(N) Single-Pass Hash Map"),
    "pb-13": snip("python", """from collections import OrderedDict
cache = OrderedDict()
# get: cache.move_to_end(k)
# put when full: cache.popitem(last=False)""", "O(1) LRU Cache Core"),
    "pb-14": snip("python", """class TrieNode:
    def __init__(self):
        self.children = {}
        self.top_words = []

def search_prefix(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node.children: return []
        node = node.children[ch]
    return node.top_words""", "O(L) Trie Prefix Autocomplete"),
    "pb-15": snip("tsx", """useEffect(() => {
  const ac = new AbortController();
  const id = setTimeout(() => {
    fetch(`/api/search?q=${q}`, { signal: ac.signal }).then(...);
  }, 250);
  return () => { clearTimeout(id); ac.abort(); };
}, [q]);""", "Debounce + AbortController"),
    "pb-16": snip("tsx", """const rowVirtualizer = useVirtualizer({
  count: rows.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 48,
}); // mounts only ~20 visible rows instead of 10,000""", "TanStack Virtual List"),
    "pb-17": snip("tsx", """<img src="/hero.webp" width={1200} height={675} className="aspect-video w-full" alt="Hero" />""", "Zero-CLS Aspect Ratio Reservation"),
    "pb-18": snip("sql", """-- Extract org_id strictly from verified server JWT/session:
SELECT * FROM invoices WHERE id = $1 AND org_id = $2;""", "Tenant-Scoped Authorization Query"),
    "pb-19": snip("http", """Set-Cookie: sid=opaque_random_token; HttpOnly; Secure; SameSite=Lax; Path=/
Content-Security-Policy: default-src 'self'; script-src 'self';""", "HttpOnly Cookie + CSP Headers"),
    "pb-20": snip("python", """import ipaddress, socket
from urllib.parse import urlparse

ip = ipaddress.ip_address(socket.gethostbyname(urlparse(url).hostname))
if ip.is_private or ip.is_loopback or ip.is_link_local:
    raise ValueError("Blocked internal/metadata IP (SSRF guard)")""", "SSRF Resolved-IP Block"),
    "pb-21": snip("python", """from sklearn.metrics import average_precision_score
pr_auc = average_precision_score(y_test, probs)
y_pred = (probs >= 0.18).astype(int) # cost-tuned threshold""", "Imbalanced PR-AUC & Thresholding"),
    "pb-22": snip("python", """chunks = hybrid_search(query, top_k=20)          # Dense + BM25
top_chunks = reranker.rerank(query, chunks)[:5]  # Cross-encoder
answer = llm.generate(system="Cite chunk IDs or say Not Found", context=top_chunks, q=query)""", "Hybrid RAG + Reranker"),
    "pb-23": snip("python", """pipe = make_pipeline(StandardScaler(), LogisticRegression())
cv_scores = cross_val_score(pipe, X_train, y_train, cv=5)""", "Leak-Free Sklearn Pipeline"),
    "pb-24": snip("http", """HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Remaining: 0""", "Rate-Limit Response Headers"),
}


EXTRA_PROMPT_CODES = {
    "swe-6": snip("javascript", """// Slow ORM code on /feed endpoint (1 + 50 DB roundtrips):
const posts = await db.posts.findMany({ limit: 50 });
for (const post of posts) {
  post.author = await db.users.findById(post.authorId); // 50 separate queries!
}""", "Scenario: Detect & Fix N+1 Queries"),
    "backend-5": snip("sql", """-- Current endpoint on 5M-row posts table (takes 4.2s at page 5,000!):
SELECT id, title, created_at
FROM posts
ORDER BY created_at DESC
LIMIT 20 OFFSET 100000;""", "Scenario: Slow OFFSET Pagination"),
    "backend-14": snip("typescript", """// Current Express handler reported in security audit:
app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  const invoice = await db.invoices.findOne({ id: Number(req.params.id) });
  return res.json(invoice); // Requesting /api/invoices/1045 returns another org's invoice!
});""", "Scenario: Spot & Fix Access Control Flaw"),
    "data-1": snip("sql", """-- Schema: employees(id, name, dept_id, salary)
-- Goal: Top 3 salaries per department (keep ties if 2 people tie for 3rd place!)
-- Example Dept 1 salaries: [120k, 110k, 95k, 95k, 80k] -> return top 4 rows!""", "Schema & Expected Tie Behavior"),
    "data-b1": snip("sql", """-- Tables:
--   customers(id, name, signup_date)
--   orders(id, customer_id, total_usd, status, created_at)
-- Requirement: Return customer name, order_count, total_revenue ONLY where total_revenue > 500""", "SQL Aggregation Scenario"),
    "cyber-1": snip("text", """SIEM Alert [HIGH]:
  Host: FIN-WS-042 | User: ayesha.khan
  Parent Process: WINWORD.EXE -> Invoice_2026_Overdue.docm
  Child Process:  powershell.exe -NoP -W Hidden -EncodedCommand SQBFAFgAIAAoAE4AZQB3AC...
  Network Event:  Outbound HTTP POST -> 185.220.xx.xx:8080""", "SIEM Incident Telemetry"),
    "cyber-13": snip("javascript", """app.get('/avatar', (req, res) => {
  fs.readFile('/uploads/' + req.query.file, (err, buf) => res.send(buf));
});
app.post('/webhook-test', async (req, res) => {
  const r = await fetch(req.body.url);
  return res.json({ status: r.status });
});""", "Vulnerable Node.js Handlers"),
}


def main():
    p1 = json.load(open(os.path.join(EXP, "interviews_part1.json"), encoding="utf-8"))
    p2 = json.load(open(os.path.join(EXP, "interviews_part2.json"), encoding="utf-8"))
    p3 = json.load(open(os.path.join(EXP, "interviews_part3_basics.json"), encoding="utf-8"))
    p4 = json.load(open(os.path.join(EXP, "interviews_part4_code.json"), encoding="utf-8"))

    role_colors = {
        "swe": ("#AE6A54", "#F8EAE4", "#E9CEC3"),
        "frontend": ("#B37272", "#F9ECEA", "#EBD1CD"),
        "backend": ("#8A6E53", "#F5EDE4", "#E3D4C2"),
        "aiml": ("#966B75", "#F6EAEC", "#E6CFD4"),
        "data": ("#9E6B43", "#F8ECE0", "#E8D1BC"),
        "cyber": ("#8E5158", "#F5E6E8", "#E3C7CB"),
        "devops": ("#7D6456", "#F3EAE4", "#E0D0C5"),
        "qa": ("#6A7E66", "#EEF2EB", "#D3DEC9"),
    }

    roles = p1["roles"]
    for r in roles:
        r["accent"], r["softBg"], r["borderTint"] = role_colors[r["id"]]
    role_ids = {r["id"] for r in roles}

    questions = p4["questions"] + p3["questions"] + p1["questions"] + p2["questions"]

    seen = set()
    counts = {}
    with_code = 0
    for q in questions:
        assert q["id"] not in seen, f"Dup ID {q['id']}"
        seen.add(q["id"])
        assert q["roleId"] in role_ids
        if q["id"] in EXTRA_PROMPT_CODES and "promptCode" not in q:
            q["promptCode"] = EXTRA_PROMPT_CODES[q["id"]]
        if q["id"] in INTERVIEW_CODE_EXAMPLES and "codeExample" not in q:
            q["codeExample"] = INTERVIEW_CODE_EXAMPLES[q["id"]]
        if q.get("promptCode") or q.get("codeExample"):
            with_code += 1
        counts[q["roleId"]] = counts.get(q["roleId"], 0) + 1

    for r in roles:
        r["count"] = counts.get(r["id"], 0)

    int_path = os.path.join(APP, "src", "data", "interviews.json")
    with open(int_path, "w", encoding="utf-8") as f:
        json.dump({"roles": roles, "questions": questions}, f, ensure_ascii=False, indent=2)

    sol_path = os.path.join(APP, "src", "data", "solutions.json")
    sol = json.load(open(sol_path, encoding="utf-8"))
    for pb in sol["problemPlaybooks"]:
        if pb["id"] in PLAYBOOK_CODE_EXAMPLES:
            pb["codeExample"] = PLAYBOOK_CODE_EXAMPLES[pb["id"]]
        assert "codeExample" in pb, f"Missing codeExample on {pb['id']}"
    with open(sol_path, "w", encoding="utf-8") as f:
        json.dump(sol, f, ensure_ascii=False, indent=2)

    print(f"Enriched interviews OK: {len(questions)} total, {with_code} with code examples -> {counts}")
    print(f"Enriched solutions OK: all {len(sol['problemPlaybooks'])} playbooks have codeExample")


if __name__ == "__main__":
    main()
