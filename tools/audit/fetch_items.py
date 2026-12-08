"""One-off audit helper (read only): fetch WoW Forever item tooltips from Wowhead's tooltip feed for the ids in
tools/audit/item_ids.json, paced (batches of 10, a pause between requests), and save them to audit_items.json
as a workflow artifact. Nothing on the site changes."""
import json, sys, time
src = open('tools/wh_items.py').read()
ns = {}
exec(src[:src.index('\nids = json.load(')], ns)  # only the fetch/parse helpers, not the batch job
fetch, parse = ns['fetch'], ns['parse']
ids = json.load(open('tools/audit/item_ids.json'))
out = {}
for n, i in enumerate(ids):
    try: out[i] = parse(fetch(int(i)))
    except Exception as e: out[i] = {'err': str(e)[:100]}
    time.sleep(1.5 if (n + 1) % 10 else 4)
json.dump(out, open('audit_items.json', 'w'), indent=0, ensure_ascii=False)
print(len(out), 'fetched,', sum(1 for v in out.values() if 'err' in v), 'errors')
print('AUDITJSON ' + json.dumps(out, ensure_ascii=True))
