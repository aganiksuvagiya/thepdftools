import sys, json, subprocess, difflib, re
ocr, truth, prefix = sys.argv[1:4]
pages = json.load(open(truth)); tot = hit = ntot = nhit = 0
for i, lines in enumerate(pages[:8]):
    got = subprocess.run([ocr, f'{prefix}_p{i+1}.png'], capture_output=True, text=True).stdout.split('\n', 1)[1]
    want = ' '.join(lines).split(); have = got.split()
    matched = set()
    for a, b, size in difflib.SequenceMatcher(None, want, have, autojunk=False).get_matching_blocks(): matched.update(range(a, a + size))
    tot += len(want); hit += len(matched)
    pool = have[:]
    for w in want:
        if re.search(r'\d[.,]\d', w):
            ntot += 1
            if w in pool: pool.remove(w); nhit += 1
extra = f' | decimal numbers {100*nhit/ntot:.1f}% of {ntot}' if ntot else ''
print(f'{prefix.split("/")[-1]}: words {100*hit/tot:.1f}% of {tot}{extra}')
