"""Read and write the guide's data constants (I, ENH, DG, STEPS, SRC, PL, GW...) as Python objects.
JS literals are evaluated with node, and written back as JSON (valid JS)."""
import json, re, subprocess
def span(s, n):
    m = re.search(r'const ' + n + r'\s*=\s*', s)
    if not m: return None
    i = m.end(); o = s[i]; c = {'[': ']', '{': '}'}[o]; d = 0; j = i; ins = None
    while True:
        ch = s[j]
        if ins:
            if ch == '\\': j += 2; continue
            if ch == ins: ins = None
        elif ch in '"\'`': ins = ch
        elif ch == o: d += 1
        elif ch == c:
            d -= 1
            if d == 0: return i, j + 1
        j += 1
def get(s, n):
    sp = span(s, n)
    if not sp: return None
    lit = s[sp[0]:sp[1]]
    try: return json.loads(lit)
    except Exception: pass
    out = subprocess.run(['node', '-e', 'process.stdout.write(JSON.stringify((()=>{const s=k=>k;return eval("("+require("fs").readFileSync(0,"utf8")+")")})()))'], input=lit, capture_output=True, text=True, check=True).stdout
    return json.loads(out)
def put(s, n, v):
    sp = span(s, n)
    return s[:sp[0]] + json.dumps(v, ensure_ascii=False, separators=(',', ':')) + s[sp[1]:]
