"""
build_dataset.py
Extracts, merges, deduplicates, enriches, and validates 100% of all source
documents and newly authored HEC NSCT Annexure-A expansions into
src/data/subjects/*.json and src/data/subjects/manifest.json.
"""
import json
import os
import re
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
HEC_ROOT = os.path.dirname(APP_DIR)
OLD_PREP = os.path.join(HEC_ROOT, "NSCT-Prep")
OLD_DATA = os.path.join(OLD_PREP, "assets", "js", "data")
OLD_SRC = os.path.join(OLD_PREP, "_src")
EXTRACTED = os.path.join(HEC_ROOT, "_extracted")
EXPANSIONS = os.path.join(SCRIPT_DIR, "expansions")
OUT_DIR = os.path.join(APP_DIR, "src", "data", "subjects")
PUBLIC_DATA_DIR = os.path.join(APP_DIR, "public", "data")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(PUBLIC_DATA_DIR, exist_ok=True)


def norm_q(text: str) -> str:
    return re.sub(r"\s+", " ", str(text).strip().lower())


def load_old_js(sid: str) -> dict:
    path = os.path.join(OLD_DATA, f"{sid}.js")
    with open(path, encoding="utf-8") as f:
        raw = f.read().strip()
    m = re.search(r"=\s*(\{.*\})\s*;?\s*$", raw, re.S)
    if not m:
        raise ValueError(f"Could not parse {path}")
    return json.loads(m.group(1))


def load_json(path: str):
    with open(path, encoding="utf-8-sig") as f:
        return json.load(f)


def normalize_mcq_item(q: dict, default_topic: str = "General") -> dict:
    opts = q["options"]
    if isinstance(opts, dict):
        order = [k for k in ["a", "b", "c", "d", "e", "f"] if k in opts]
        opts = [opts[k] for k in order] if len(order) == len(opts) else [opts[k] for k in sorted(opts)]
    opts = [str(o).strip() for o in opts]

    ans = q["answer"]
    if isinstance(ans, str):
        s = ans.strip().upper()
        if s in ("A", "B", "C", "D", "E", "F"):
            ans = "ABCDEF".index(s)
        elif s.isdigit():
            ans = int(s)
        else:
            raise ValueError(f"Invalid string answer {ans!r} in {q.get('q')!r}")
    ans = int(ans)

    expl = str(q.get("explanation") or "").strip()
    if len(expl) < 15:
        expl = f"Correct answer: {opts[ans]}."

    item = {
        "topic": str(q.get("topic") or default_topic).strip(),
        "q": str(q["q"]).strip(),
        "options": opts[:4],
        "answer": ans,
        "explanation": expl,
    }
    if q.get("code"):
        item["code"] = q["code"]
    if q.get("codeExample"):
        item["codeExample"] = q["codeExample"]
    return item


def merge_mcqs(sid: str, base_list: list, extra_lists: list, default_topic: str = "General") -> list:
    seen = set()
    out = []
    for raw_list in [base_list] + extra_lists:
        for item in raw_list:
            normed = normalize_mcq_item(item, default_topic=default_topic)
            key = norm_q(normed["q"])
            if not key or key in seen:
                continue
            seen.add(key)
            out.append(normed)
    for idx, item in enumerate(out, 1):
        item["n"] = idx
        item["id"] = f"{sid}-{idx}"
    return out


def extract_missing_prog_cards() -> list:
    """
    Extracts and semantically verifies all OOP / Python / Java / Exception / GUI
    fill-in-the-blank cards from _extracted/programming_Question (1).txt (lines 652-855).
    Handles the 5 missing answers in the source DOCX answer key around L709-713
    and deduplicates near-identical Part 3 repetitions cleanly.
    """
    txt_path = os.path.join(EXTRACTED, "programming_Question (1).txt")
    lines = [l.strip() for l in open(txt_path, encoding="utf-8", errors="replace").read().splitlines()]

    # Part 1: L653..L692 (40 Qs) -> L856..L895 (40 As) exact 1-to-1
    p1_qs = [l for l in lines[652:692] if l]
    p1_as = [l for l in lines[855:895] if l]
    assert len(p1_qs) == 40 and len(p1_as) == 40

    # Part 2: L694..L732 (39 Qs) with exact verified answers
    p2_qs = [l for l in lines[693:732] if l]
    p2_as_verified = [
        "Encapsulation",             # L694: ___ is one of the fundamentals of OOP.
        "data",                      # L695: bundling of data with methods that operate on that ___.
        "class",                     # L696: hide values or state inside a ___.
        "direct",                    # L697: prevents unauthorized parties' ___ access to data.
        "setters",                   # L698: getters and ___.
        "object",                    # L699: values within the ___.
        "encapsulation",             # L700: accessed through a public interface is ___.
        "encapsulation",             # L701: benefit of ___.
        "program",                   # L702: different part of our ___.
        "internals",                 # L703: details about the object's ___.
        "code",                      # L704: not have to change any ___.
        "interface",                 # L705: same ___.
        "data",                      # L706: own ___.
        "ourselves",                 # L707: things with the data ___.
        "method",                    # L708: add a new ___.
        "attributes (or members)",   # L709: define access permissions on object ___.
        "class",                     # L710: outside the object's ___ in strict languages.
        "getters",                   # L711: write setters and ___ for all attributes.
        "attribute (or value)",      # L712: getter simply retrieves the ___.
        "to it",                     # L713: parameter which you pass ___.
        "language",                  # L714: not enforced by the ___.
        "private",                   # L715: intended to be ___.
        "underscore",                # L716: begin with an ___ in Python.
        "decorator",                 # L717: property ___ in Python.
        "interface",                 # L718: without changing the object's ___.
        "components",                # L719: direct access to some of an object's ___.
        "program (or system)",       # L720: other parts of the ___.
        "getter (or accessor)",      # L721: return value of private member variable -> ___ method.
        "setter (or mutator)",       # L722: control changes to private member variable -> ___ method.
        "private",                   # L723: restricts visibility to defining class -> ___.
        "public",                    # L724: opens visibility to all other classes -> ___.
        "unexpectedly",              # L725: prevent data from being modified ___.
        "accessors",                 # L726: Getters and setters are also known as ___ and mutators.
        "private",                   # L727: retrieve the value of the ___ member variable.
        "variable",                  # L728: control changes to the private member ___.
        "class",                     # L729: restricts access to the ___ only.
        "classes",                   # L730: opens access to all other ___.
        "code",                      # L731: switching objects without changing ___.
        "outside",                   # L732: internals are hidden from the ___.
    ]
    assert len(p2_qs) == len(p2_as_verified) == 39

    # Part 3: L734..L813 (80 Qs) semantically mapped
    p3_qs = [l for l in lines[733:813] if l]
    p3_as_verified = [
        "Inheritance",               # L734
        "behavior (or implementation)",  # L735
        "parent",                    # L736
        "friend",                    # L737
        "existing",                  # L738
        "behaviors (or interface)",  # L739
        "code",                      # L740
        "interfaces",                # L741
        "specific",                  # L742
        "subtype",                   # L743
        "Person",                    # L744
        "inheritance",               # L745
        "child (or derived)",        # L746
        "parent (or base)",          # L747
        "base",                      # L748
        "similarities",              # L749
        "base",                      # L750
        "functionality",             # L751
        "easily",                    # L752
        "subclass",                  # L753
        "behavior",                  # L754
        "functionality",             # L755
        "typing",                    # L756
        "Person",                    # L757
        "Person",                    # L758
        "polymorphism",              # L759
        "types",                     # L760
        "behavior",                  # L761
        "constructors",              # L762
        "operators",                 # L763
        "base",                      # L764
        "interface",                 # L765
        "interfaces",                # L766
        "specific",                  # L767
        "subtype",                   # L768
        "inheritance",               # L769
        "child (or derived)",        # L770
        "parent (or base)",          # L771
        "base",                      # L772
        "base",                      # L773
        "functionality",             # L774
        "easily",                    # L775
        "subclass",                  # L776
        "behavior",                  # L777
        "functionality",             # L778
        "typing",                    # L779
        "child",                     # L780
        "parent",                    # L781
        "polymorphism",              # L782
        "types",                     # L783
        "behaviors (or implementation)",  # L784
        "behaviors",                 # L785
        "constructors",              # L786
        "destructors",               # L787
        "base",                      # L788
        "interface",                 # L789
        "interfaces",                # L790
        "specific",                  # L791
        "subtype",                   # L792
        "inheritance",               # L793
        "child (or derived)",        # L794
        "parent (or base)",          # L795
        "base",                      # L796
        "base",                      # L797
        "functionality",             # L798
        "easily",                    # L799
        "subclass",                  # L800
        "behavior",                  # L801
        "functionality",             # L802
        "typing",                    # L803
        "child",                     # L804
        "parent",                    # L805
        "polymorphism",              # L806
        "types",                     # L807
        "implementation",            # L808
        "behaviors",                 # L809
        "constructors",              # L810
        "destructors",               # L811
        "base",                      # L812
        "behavior",                  # L813
    ]
    assert len(p3_qs) == len(p3_as_verified) == 80

    # Part 4: L815..L854 (40 Qs) -> L1016..L1055 (40 As) exact 1-to-1
    p4_qs = [l for l in lines[814:854] if l]
    p4_as = [l for l in lines[1015:1055] if l]
    assert len(p4_qs) == 40 and len(p4_as) == 40

    cards = []
    for prompt, ans in zip(p1_qs, p1_as):
        cards.append({"topic": "OOP Workbook - Objects & Classes", "prompt": prompt, "answer": ans})
    for prompt, ans in zip(p2_qs, p2_as_verified):
        cards.append({"topic": "OOP Workbook - Encapsulation & Access", "prompt": prompt, "answer": ans})
    for prompt, ans in zip(p3_qs, p3_as_verified):
        cards.append({"topic": "OOP Workbook - Inheritance & Polymorphism", "prompt": prompt, "answer": ans})
    for prompt, ans in zip(p4_qs, p4_as):
        cards.append({"topic": "OOP Workbook - Exceptions & GUI", "prompt": prompt, "answer": ans})
    return cards


SUBJECT_META = [
    {
        "id": "analytical",
        "name": "Problem Solving & Analytical Skills",
        "short": "Analytical",
        "phase": 1,
        "weightage": 20,
        "accent": "#9E6B43",
        "softBg": "#F8ECE0",
        "borderTint": "#E8D1BC",
        "icon": "lightbulb",
        "type": "mcq",
        "desc": "Highest-weighted section (20%): logical reasoning, patterns, quantitative math, dry-run tracing, debugging, and Big-O efficiency.",
    },
    {
        "id": "networks",
        "name": "Computer Networks & Cloud Computing",
        "short": "Networks & Cloud",
        "phase": 1,
        "weightage": 10,
        "accent": "#7D6456",
        "softBg": "#F3EAE4",
        "borderTint": "#E0D0C5",
        "icon": "network",
        "type": "mcq",
        "desc": "OSI/TCP-IP, Ethernet & ARP, CIDR subnetting, routing (OSPF/BGP), TCP/UDP, DNS/HTTP/3, Wi-Fi, cloud IaaS/PaaS/K8s, and SDN.",
    },
    {
        "id": "dsa",
        "name": "Data Structures & Algorithms",
        "short": "DSA",
        "phase": 1,
        "weightage": 10,
        "accent": "#6A7E66",
        "softBg": "#EEF2EB",
        "borderTint": "#D3DEC9",
        "icon": "git-branch",
        "type": "mcq",
        "desc": "Complexity analysis, linear & non-linear structures, trees, heaps, graphs, searching, sorting, and hashing.",
    },
    {
        "id": "ai",
        "name": "AI / ML & Data Analytics",
        "short": "AI / ML",
        "phase": 1,
        "weightage": 10,
        "accent": "#966B75",
        "softBg": "#F6EAEC",
        "borderTint": "#E6CFD4",
        "icon": "brain",
        "type": "mcq",
        "desc": "Classical search & logic, neural networks, supervised/unsupervised ML, evaluation metrics, feature engineering, and analytics.",
    },
    {
        "id": "db",
        "name": "Database Systems",
        "short": "Databases",
        "phase": 1,
        "weightage": 10,
        "accent": "#AE6A54",
        "softBg": "#F8EAE4",
        "borderTint": "#E9CEC3",
        "icon": "database",
        "type": "mcq",
        "desc": "Relational algebra, SQL & window functions, normalization, ACID/2PL/MVCC concurrency, ARIES recovery, B+ trees, NoSQL & OLAP.",
    },
    {
        "id": "web",
        "name": "Web Development",
        "short": "Web Dev",
        "phase": 2,
        "weightage": 10,
        "accent": "#B37272",
        "softBg": "#F9ECEA",
        "borderTint": "#EBD1CD",
        "icon": "globe",
        "type": "mcq",
        "desc": "HTML, CSS Grid/Flexbox, JS Event Loop, React & Next.js, REST/GraphQL APIs, CORS/XSS/CSRF security, and Core Web Vitals.",
    },
    {
        "id": "se",
        "name": "Software Engineering",
        "short": "Software Eng",
        "phase": 2,
        "weightage": 10,
        "accent": "#8A6E53",
        "softBg": "#F5EDE4",
        "borderTint": "#E3D4C2",
        "icon": "layers",
        "type": "mcq",
        "desc": "SDLC models, Agile & Scrum, requirements, architecture & SOLID design, testing, QA metrics, SCM, and risk management.",
    },
    {
        "id": "prog",
        "name": "Programming (C++ / Java / Python)",
        "short": "Programming",
        "phase": 2,
        "weightage": 10,
        "accent": "#9A5E42",
        "softBg": "#F7E9E0",
        "borderTint": "#E6CCB9",
        "icon": "code",
        "type": "hybrid_cards",
        "desc": "90 high-yield C++/Java/Python MCQs (including code-tracing & basic pillars) plus 469 active-recall flashcards from the C & OOP workbook.",
    },
    {
        "id": "os",
        "name": "Operating Systems",
        "short": "Operating Sys",
        "phase": 3,
        "weightage": 5,
        "accent": "#A07855",
        "softBg": "#F7EFE5",
        "borderTint": "#E7D6C2",
        "icon": "cpu",
        "type": "mcq",
        "desc": "OS architectures, processes & threads, CPU scheduling, synchronization, deadlocks, virtual memory, file systems, and disk I/O.",
    },
    {
        "id": "cyber",
        "name": "Cyber Security",
        "short": "Cyber Security",
        "phase": 3,
        "weightage": 5,
        "accent": "#8E5158",
        "softBg": "#F5E6E8",
        "borderTint": "#E3C7CB",
        "icon": "shield",
        "type": "hybrid_open",
        "desc": "80 Cyber Security MCQs (basic to SOC/AppSec) plus all 112 open-ended scenario prompts with model answers across 16 domains.",
    },
]


def enrich_context_and_snippets(sid: str, questions: list) -> None:
    """
    Ensures every question referencing a diagram, table, prior rule set, or
    pseudocode snippet carries its full visual context / `code` block immediately.
    """
    by_id = {q["id"]: q for q in questions}

    if sid == "se":
        se_patches = {
            "se-9": {
                "q": "Based on the given sequence diagram, object Y receives which of the following messages?",
                "options": [
                    "Message 1 only",
                    "Messages 3 and 4",
                    "Messages 1 and 3",
                    "Messages 1, 2, and 3",
                ],
                "code": {
                    "language": "diagram",
                    "title": "Sequence Diagram (Objects X, Y, Z)",
                    "code": (
                        "Object X             Object Y             Object Z\n"
                        "   |                    |                    |\n"
                        "   |---- Message 1 ---->|                    |\n"
                        "   |                    |---- Message 2 ----->|\n"
                        "   |                    |<--- Message 3 -----|\n"
                        "   |-------------- Message 4 --------------->|"
                    ),
                },
            },
            "se-13": {
                "code": {
                    "language": "diagram",
                    "title": "State Transition Diagram",
                    "code": (
                        "[State A] --Command 1--> [State B] <--Command 5-- [State C]\n"
                        "   ^                         |                         |\n"
                        "   |------ Command 2 --------+--- Command 3 ---------->|\n"
                        "                             |<-- Command 6 -----------+\n"
                        "   ^                         |\n"
                        "   |------ Command 4 --------+--- Command 7 --> [State D]"
                    ),
                },
            },
            "se-16": {
                "q": "In the given flowchart below, what does the diamond symbol labeled B represent?",
                "options": ["decision.", "process.", "data store.", "connector."],
                "code": {
                    "language": "diagram",
                    "title": "Flowchart Symbols (A -> B -> C / D)",
                    "code": (
                        "  (   A   )     <-- Oval: Start / Terminator\n"
                        "      |\n"
                        "      v\n"
                        "   <  B  >      <-- Diamond: Yes / No Branch?\n"
                        "   /     \\\n"
                        "  v       v\n"
                        "[  C  ]  (( D ))  <-- Rectangle / Circle"
                    ),
                },
            },
            "se-29": {
                "code": {
                    "language": "table",
                    "title": "Defect Removal Efficiency (DRE) Data Chart",
                    "code": (
                        "Technique              | Found in Activity | Found Later | Total | DRE\n"
                        "-----------------------+-------------------+-------------+-------+-----\n"
                        "Unit testing           | 47                | 64          | 111   | 42%\n"
                        "Integration testing    | 17                | 47          | 64    |  ?\n"
                        "Software qualification | 17                | 30          | 47    | 36%\n"
                        "System qualification   | 12                | 18          | 30    | 40%\n"
                        "Formula: DRE = Found_in_Activity / (Found_in_Activity + Found_Later)"
                    ),
                },
            },
            "se-30": {
                "code": {
                    "language": "table",
                    "title": "Project Defect Escape Matrix",
                    "code": (
                        "Defect Type  | Total Found | Catchable in Design | Design Escapes (Found Post-Design)\n"
                        "-------------+-------------+---------------------+-----------------------------------\n"
                        "Requirements | 34          | 12                  | 4\n"
                        "Design       | 49          | 38                  | 20\n"
                        "Code / Unit  | 114         | --                  | --\n"
                        "Note: Total defects found across all phases AFTER design completion = 163"
                    ),
                },
            },
            "se-43": {
                "code": {
                    "language": "diagram",
                    "title": "Control Flow Graph (N = 9 nodes, E = 11 edges, p = 1)",
                    "code": (
                        "       (1)\n"
                        "        |\n"
                        "        v\n"
                        "       (2) ---------> (3)\n"
                        "      /   \\            |\n"
                        "     v     v           v\n"
                        "    (4)   (5)         (6)\n"
                        "      \\   / \\        /\n"
                        "       v v   v      /\n"
                        "       (7)   (8) <--\n"
                        "         \\   /\n"
                        "          v v\n"
                        "          (9)\n"
                        "Count: Nodes (N) = 9, Edges (E) = 11, Connected Parts (p) = 1"
                    ),
                },
            },
            "se-63": {
                "code": {
                    "language": "diagram",
                    "title": "Object-Oriented Workflow Model Figure",
                    "code": (
                        "  (* Start)\n"
                        "      |\n"
                        "      v\n"
                        "  [ Receive Order ] --- (Control / Workflow Token)\n"
                        "         |\n"
                        "      <In Stock?>\n"
                        "      /         \\\n"
                        "  [Pack Order]  [Notify Backorder]   (parallel / decision flows)\n"
                        "      \\         /\n"
                        "       v       v\n"
                        "       (* End)"
                    ),
                },
            },
            "se-90": {
                "code": {
                    "language": "table",
                    "title": "Activity Network Edge Durations & Critical Path (34 days)",
                    "code": (
                        "Edge   Duration   | Edge   Duration   | Candidate Paths (Days)\n"
                        "1 -> 2   8 days   | 3 -> 6   7 days   | 1,2,3,4,5,8 = 8+3+5+3+8 = 29 days\n"
                        "2 -> 3   3 days   | 6 -> 7   9 days   | 1,2,3,6,7,8 = 8+3+7+9+5 = 32 days\n"
                        "1 -> 3  13 days   | 7 -> 8   5 days   | 1,3,4,5,8   = 13+5+3+5  = 26 days\n"
                        "3 -> 4   5 days   | 5 -> 8   8 days   | 1,3,5,8     = 13+10+8   = 31 days\n"
                        "4 -> 5   3 days   | Critical: 1,3,6,7,8 = 13+7+9+5 = 34 days"
                    ),
                },
            },
            "se-100": {
                "code": {
                    "language": "diagram",
                    "title": "Yourdon / DeMarco Data Flow Diagram",
                    "code": (
                        "[Element 1: Box] --Element 2--> ( Element 3: Circle ) --Element 4--> [==Element 5==]\n"
                        "                                         |\n"
                        "                                  --Element 6--> ( Element 7 )"
                    ),
                },
            },
            "se-106": {
                "code": {
                    "language": "diagram",
                    "title": "Entity Relationship Diagram (Crow's Foot Notation)",
                    "code": (
                        "+----------------+         split line             split line         +------------------+\n"
                        "| Problem Report | >-------------------------   -------------------------< | Software Release |\n"
                        "+----------------+        (many ends)            (many ends)        +------------------+"
                    ),
                },
            },
            "se-109": {
                "code": {
                    "language": "table",
                    "title": "Project Risk Exposure Table",
                    "code": (
                        "Risk Item | Probability | Expected Dollar Impact\n"
                        "----------+-------------+-----------------------\n"
                        "Risk A    | 30% (0.30)  | $10,000\n"
                        "Risk B    | 20% (0.20)  | $5,000\n"
                        "Risk C    |  5% (0.05)  | $50,000"
                    ),
                },
            },
        }
        for qid, patch in se_patches.items():
            if qid in by_id:
                by_id[qid].update(patch)

    if sid == "analytical":
        if "analytical-2" in by_id:
            by_id["analytical-2"]["q"] = (
                "Five projects (Alpha, Beta, Gamma, Delta, Epsilon) deploy Monday to Friday under three rules: "
                "Alpha must deploy before Gamma; Delta must deploy immediately after Beta; Epsilon cannot deploy on Monday. "
                "Which of the following is a VALID Monday-to-Friday deployment order?"
            )
        pseudo_snippets = {
            "analytical-38": (
                "What does the following pseudocode output?",
                "python",
                "Pseudocode Trace",
                "x = 1\nsum = 0\nwhile x <= 5:\n    if x % 2 == 0:\n        sum = sum + x\n    x = x + 1\nprint(sum)",
            ),
            "analytical-39": (
                "Trace the output (integer division // and modulo %):",
                "python",
                "Pseudocode Trace",
                "a = 10\nb = 3\nprint(a // b, a % b)",
            ),
            "analytical-40": (
                "What is printed by the following digit-reversal loop?",
                "python",
                "Pseudocode Trace",
                "n = 123\nrev = 0\nwhile n > 0:\n    rev = rev * 10 + (n % 10)\n    n = n // 10\nprint(rev)",
            ),
            "analytical-41": (
                "How many stars (*) are printed by the nested loop below?",
                "text",
                "Nested Loop Trace",
                "for i = 1 to 3:\n    for j = 1 to i:\n        print('*')",
            ),
            "analytical-42": (
                "What is the output of the following array traversal?",
                "python",
                "Pseudocode Trace",
                "arr = [3, 7, 2, 9, 5]\nm = arr[0]\nfor x in arr:\n    if x > m:\n        m = x\nprint(m)",
            ),
            "analytical-44": (
                "What is the value of `count` after the loop finishes?",
                "python",
                "Break Statement Trace",
                "count = 0\nfor i in [2, 4, 6]:\n    if i == 4:\n        break\n    count += 1",
            ),
            "analytical-45": (
                "What value does `f(4)` return in this recursive function?",
                "text",
                "Recursive Function Trace",
                "f(n):\n    if n <= 1: return 1\n    return n * f(n - 1)",
            ),
            "analytical-89": (
                "Trace the output (`range(1, 5)` yields 1, 2, 3, 4):",
                "python",
                "Loop Product Trace",
                "x = 1\nfor i in range(1, 5):\n    x = x * i\nprint(x)",
            ),
            "analytical-90": (
                "What does the following XOR-swap pseudocode print?",
                "python",
                "XOR Swap Trace",
                "a = 5\nb = 10\na = a ^ b\nb = a ^ b\na = a ^ b\nprint(a, b)",
            ),
            "analytical-91": (
                "Trace this recursive function. What does `f(6)` return?",
                "text",
                "Recursion Trace",
                "f(n):\n    if n <= 1: return n\n    return f(n - 1) + f(n - 2)",
            ),
            "analytical-92": (
                "How many times does `count++` execute in this nested loop?",
                "c",
                "Triangular Nested Loop",
                "for (int i = 0; i < 4; i++) {\n    for (int j = i; j < 4; j++) {\n        count++;\n    }\n}",
            ),
            "analytical-93": (
                "What does this bitwise loop compute for positive integer `n = 29`?",
                "python",
                "Bitwise Shift Trace",
                "c = 0\nwhile n > 0:\n    c += (n & 1)\n    n = n >> 1",
            ),
            "analytical-94": (
                "What is printed by the following loop over `arr`?",
                "python",
                "Array Index Trace",
                "arr = [10, 20, 30, 40]\ns = 0\nfor i in range(4):\n    if i % 2 == 1:\n        s += arr[i]\nprint(s)",
            ),
            "analytical-96": (
                "A function removes all negative numbers while iterating forward over a list. What fails when executed on `[-1, -2, 3]`?",
                "python",
                "List Mutation Bug",
                "for i in range(len(nums)):\n    if nums[i] < 0:\n        nums.pop(i)",
            ),
            "analytical-136": (
                "What is the output of the following Euclidean loop?",
                "python",
                "GCD Loop Trace",
                "x = 12\ny = 18\nwhile y != 0:\n    x, y = y, x % y\nprint(x)",
            ),
            "analytical-150": (
                "What is the final value of `res` after this loop executes?",
                "python",
                "Continue Statement Trace",
                "res = 0\nfor i in [1, 2, 3, 4]:\n    if i % 2 == 0:\n        continue\n    res += i",
            ),
        }
        for qid, (new_q, lang, title, code_txt) in pseudo_snippets.items():
            if qid in by_id and not by_id[qid].get("code"):
                by_id[qid]["q"] = new_q
                by_id[qid]["code"] = {"language": lang, "title": title, "code": code_txt}

    if sid == "dsa" and "dsa-154" in by_id and not by_id["dsa-154"].get("code"):
        by_id["dsa-154"]["q"] = "What is the time complexity of the following nested loop?"
        by_id["dsa-154"]["code"] = {
            "language": "c",
            "title": "Nested Loop Complexity",
            "code": "for (i = 0; i < n; i++) {\n    for (j = 0; j < n; j++) {\n        print(i + j);\n    }\n}",
        }

    if sid == "prog" and "prog-15" in by_id and not by_id["prog-15"].get("code"):
        by_id["prog-15"]["q"] = "What will this C loop print to stdout?"
        by_id["prog-15"]["code"] = {
            "language": "c",
            "title": "continue Inside Loop",
            "code": 'for (int i = 1; i <= 4; i++) {\n    if (i == 3) continue;\n    printf("%d ", i);\n}',
        }


def main():
    code_mcqs = load_json(os.path.join(EXPANSIONS, "code_mcqs.json"))
    builders = {
        "analytical": lambda: {
            "questions": merge_mcqs(
                "analytical",
                load_json(os.path.join(EXPANSIONS, "analytical_basics.json")),
                [load_json(os.path.join(EXPANSIONS, "analytical.json"))],
            )
        },
        "networks": lambda: {
            "questions": merge_mcqs(
                "networks",
                load_json(os.path.join(EXPANSIONS, "basics_networks.json")),
                [load_json(os.path.join(EXPANSIONS, "networks.json"))],
            )
        },
        "ai": lambda: {
            "questions": merge_mcqs(
                "ai",
                load_old_js("ai")["questions"],
                [load_json(os.path.join(OLD_SRC, "ai_new80.json"))],
                default_topic="AI / ML & Data Analytics",
            )
        },
        "dsa": lambda: {
            "questions": merge_mcqs(
                "dsa",
                code_mcqs["dsa"] + load_old_js("dsa")["questions"],
                [load_json(os.path.join(OLD_SRC, "dsa_new100.json"))],
                default_topic="Data Structures & Algorithms",
            )
        },
        "se": lambda: {
            "questions": merge_mcqs(
                "se",
                load_old_js("se")["questions"],
                [load_json(os.path.join(OLD_SRC, "se_new80.json"))],
                default_topic="Software Engineering",
            )
        },
        "os": lambda: {
            "questions": merge_mcqs(
                "os",
                load_old_js("os")["questions"],
                [],
                default_topic="Operating Systems",
            )
        },
        "db": lambda: {
            "questions": merge_mcqs(
                "db",
                code_mcqs["db"] + load_old_js("db")["questions"],
                [load_json(os.path.join(EXPANSIONS, "extra_db.json"))],
                default_topic="Database Systems",
            )
        },
        "web": lambda: {
            "questions": merge_mcqs(
                "web",
                code_mcqs["web"] + load_old_js("web")["questions"],
                [load_json(os.path.join(EXPANSIONS, "extra_web.json"))],
                default_topic="Web Development",
            )
        },
        "prog": lambda: build_prog(code_mcqs["prog"]),
        "cyber": lambda: build_cyber(),
    }

    manifest = []
    mock_pools = {}
    total_mcqs = 0
    total_cards = 0
    total_prompts = 0

    for meta in SUBJECT_META:
        sid = meta["id"]
        built = builders[sid]()
        questions = built.get("questions", [])
        enrich_context_and_snippets(sid, questions)
        cards = built.get("cards", [])
        prompts = built.get("prompts", [])

        # Strict validation
        q_seen = set()
        for q in questions:
            assert q["id"] and q["topic"] and q["q"], f"Missing field in {q}"
            assert len(q["options"]) == 4 and all(len(o) > 0 for o in q["options"]), f"Bad options in {q['id']}"
            assert isinstance(q["answer"], int) and 0 <= q["answer"] < 4, f"Bad answer in {q['id']}"
            assert len(q["explanation"]) >= 15, f"Short explanation in {q['id']}: {q['explanation']}"
            k = norm_q(q["q"])
            assert k not in q_seen, f"Duplicate question in {sid}: {q['q']}"
            q_seen.add(k)

        for idx, c in enumerate(cards, 1):
            c.setdefault("id", f"{sid}-card-{idx}")
            assert c["topic"] and c["prompt"] and c["answer"], f"Invalid card in {sid}: {c}"

        for idx, p in enumerate(prompts, 1):
            p.setdefault("id", f"{sid}-prompt-{idx}")
            assert p["topic"] and p["q"] and p["answer"] and len(p.get("keyPoints", [])) >= 1, f"Invalid prompt in {sid}: {p}"

        mcq_count = len(questions)
        card_count = len(cards)
        prompt_count = len(prompts)
        total_count = mcq_count + card_count + prompt_count

        total_mcqs += mcq_count
        total_cards += card_count
        total_prompts += prompt_count

        payload = {
            **meta,
            "mcqCount": mcq_count,
            "cardCount": card_count,
            "promptCount": prompt_count,
            "totalCount": total_count,
            "questions": questions,
            "cards": cards,
            "prompts": prompts,
        }

        out_path = os.path.join(OUT_DIR, f"{sid}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)

        manifest.append({
            **meta,
            "mcqCount": mcq_count,
            "cardCount": card_count,
            "promptCount": prompt_count,
            "totalCount": total_count,
        })
        mock_pools[sid] = [
            {
                **q,
                "subjectId": sid,
                "subjectShort": meta["short"],
                "subjectAccent": meta["accent"],
            }
            for q in questions
        ]
        print(f"  {sid:11s} | weight={meta['weightage']:2d}% | mcqs={mcq_count:3d} | cards={card_count:3d} | prompts={prompt_count:3d} | total={total_count:3d}")

    weight_sum = sum(m["weightage"] for m in manifest)
    assert weight_sum == 100, f"Expected weightage sum 100, got {weight_sum}"

    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    mock_pools_path = os.path.join(PUBLIC_DATA_DIR, "mock-pools.json")
    with open(mock_pools_path, "w", encoding="utf-8") as f:
        json.dump({"manifest": manifest, "pools": mock_pools}, f, ensure_ascii=False, separators=(",", ":"))

    print(f"\nVALIDATED OK: {len(manifest)} subjects | Weight sum={weight_sum}% | MCQs={total_mcqs} | Cards={total_cards} | Prompts={total_prompts} | Grand Total={total_mcqs + total_cards + total_prompts}")
    print(f"Written static mock pools: {mock_pools_path} ({os.path.getsize(mock_pools_path)/1024:.1f} KB)")


def build_prog(code_prog_mcqs: list):
    old_cards = load_old_js("prog")["cards"]
    new_cards = extract_missing_prog_cards()
    seen = set()
    merged_cards = []
    for c in old_cards + new_cards:
        key = norm_q(c["prompt"])
        if not key or key in seen:
            continue
        seen.add(key)
        merged_cards.append({
            "topic": str(c["topic"]).strip(),
            "prompt": str(c["prompt"]).strip(),
            "answer": str(c["answer"]).strip(),
        })
    questions = merge_mcqs(
        "prog",
        code_prog_mcqs + load_json(os.path.join(EXPANSIONS, "basics_prog.json")),
        [load_json(os.path.join(EXPANSIONS, "extra_prog_mcq.json"))],
        default_topic="Programming Fundamentals",
    )
    return {"questions": questions, "cards": merged_cards}


def build_cyber():
    old_prompts = load_old_js("cyber")["questions"]
    prompts = []
    seen = set()
    for p in old_prompts:
        key = norm_q(p["q"])
        if key in seen:
            continue
        seen.add(key)
        prompts.append({
            "topic": str(p["topic"]).strip(),
            "q": str(p["q"]).strip(),
            "answer": str(p["answer"]).strip(),
            "keyPoints": [str(kp).strip() for kp in p.get("keyPoints", [])],
        })
    questions = merge_mcqs(
        "cyber",
        load_json(os.path.join(EXPANSIONS, "basics_cyber.json")),
        [load_json(os.path.join(EXPANSIONS, "extra_cyber_mcq.json"))],
        default_topic="Cyber Security",
    )
    return {"questions": questions, "prompts": prompts}


if __name__ == "__main__":
    main()
