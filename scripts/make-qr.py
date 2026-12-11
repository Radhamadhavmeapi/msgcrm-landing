#!/usr/bin/env python3
"""Make a QR code SVG with no dependencies (byte mode, error correction M, versions 1-6).
Usage: python3 scripts/make-qr.py URL OUT.svg [dark_hex]
Used for public/app-qr.svg (https://login.msgcrm.in/app). Based on the QR spec / Nayuki's reference algorithm."""
import sys

# Version -> (total codewords, EC codewords per block, blocks) for level M, versions 1-6.
TABLE_M = {1: (26, 10, 1), 2: (44, 16, 1), 3: (70, 26, 1), 4: (100, 18, 2), 5: (134, 24, 2), 6: (172, 16, 4)}
ALIGN = {1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34]}

def gf_mul(x, y):
    z = 0
    for i in range(7, -1, -1):
        z = (z << 1) ^ ((z >> 7) * 0x11D)
        z ^= ((y >> i) & 1) * x
    return z

def rs_divisor(degree):
    res = [0] * (degree - 1) + [1]
    root = 1
    for _ in range(degree):
        for j in range(len(res)):
            res[j] = gf_mul(res[j], root)
            if j + 1 < len(res):
                res[j] ^= res[j + 1]
        root = gf_mul(root, 2)
    return res

def rs_remainder(data, div):
    res = [0] * len(div)
    for b in data:
        f = b ^ res.pop(0)
        res.append(0)
        for i, c in enumerate(div):
            res[i] ^= gf_mul(c, f)
    return res

def encode(text):
    data = text.encode('utf-8')
    for ver in range(1, 7):
        total, ecn, blocks = TABLE_M[ver]
        cap = total - ecn * blocks
        if 4 + 8 + 8 * len(data) <= cap * 8:
            break
    else:
        raise SystemExit('text too long for this small encoder')
    bits = [0, 1, 0, 0] + [(len(data) >> i) & 1 for i in range(7, -1, -1)]
    for b in data:
        bits += [(b >> i) & 1 for i in range(7, -1, -1)]
    bits += [0] * min(4, cap * 8 - len(bits))
    bits += [0] * (-len(bits) % 8)
    cw = [int(''.join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]
    pad = 0xEC
    while len(cw) < cap:
        cw.append(pad)
        pad ^= 0xEC ^ 0x11
    # Split into equal blocks (versions 1-6 at level M have equal-size blocks), add EC, interleave.
    size_b = cap // blocks
    div = rs_divisor(ecn)
    dblocks = [cw[i * size_b:(i + 1) * size_b] for i in range(blocks)]
    eblocks = [rs_remainder(b, div) for b in dblocks]
    out = [b[i] for i in range(size_b) for b in dblocks] + [b[i] for i in range(ecn) for b in eblocks]
    return ver, out

def build(text):
    ver, cws = encode(text)
    n = ver * 4 + 17
    mod = [[False] * n for _ in range(n)]
    fn = [[False] * n for _ in range(n)]

    def setf(x, y, dark):
        mod[y][x] = dark
        fn[y][x] = True

    for i in range(n):
        setf(6, i, i % 2 == 0)
        setf(i, 6, i % 2 == 0)
    for cx, cy in ((3, 3), (n - 4, 3), (3, n - 4)):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                x, y = cx + dx, cy + dy
                if 0 <= x < n and 0 <= y < n:
                    setf(x, y, max(abs(dx), abs(dy)) not in (2, 4))
    pos = ALIGN[ver]
    for i, ax in enumerate(pos):
        for j, ay in enumerate(pos):
            if (i == 0 and j == 0) or (i == 0 and j == len(pos) - 1) or (i == len(pos) - 1 and j == 0):
                continue
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    setf(ax + dx, ay + dy, max(abs(dx), abs(dy)) != 1)

    def draw_format(mask):
        data = (0 << 3) | mask  # level M = 00
        rem = data
        for _ in range(10):
            rem = (rem << 1) ^ ((rem >> 9) * 0x537)
        bits = ((data << 10) | rem) ^ 0x5412
        g = lambda i: ((bits >> i) & 1) == 1
        for i in range(6):
            setf(8, i, g(i))
        setf(8, 7, g(6)); setf(8, 8, g(7)); setf(7, 8, g(8))
        for i in range(9, 15):
            setf(14 - i, 8, g(i))
        for i in range(8):
            setf(n - 1 - i, 8, g(i))
        for i in range(8, 15):
            setf(8, n - 15 + i, g(i))
        setf(8, n - 8, True)  # dark module

    draw_format(0)
    i = 0
    right = n - 1
    while right >= 1:
        if right == 6:
            right = 5
        for vert in range(n):
            for j in range(2):
                x = right - j
                up = ((right + 1) & 2) == 0
                y = n - 1 - vert if up else vert
                if not fn[y][x] and i < len(cws) * 8:
                    mod[y][x] = ((cws[i >> 3] >> (7 - (i & 7))) & 1) == 1
                    i += 1
        right -= 2

    masks = [lambda x, y: (x + y) % 2 == 0, lambda x, y: y % 2 == 0, lambda x, y: x % 3 == 0,
             lambda x, y: (x + y) % 3 == 0, lambda x, y: (x // 3 + y // 2) % 2 == 0,
             lambda x, y: x * y % 2 + x * y % 3 == 0, lambda x, y: (x * y % 2 + x * y % 3) % 2 == 0,
             lambda x, y: ((x + y) % 2 + x * y % 3) % 2 == 0]

    def apply(m):
        for y in range(n):
            for x in range(n):
                if not fn[y][x] and masks[m](x, y):
                    mod[y][x] = not mod[y][x]

    def penalty():
        p = 0
        for grid in (mod, [list(r) for r in zip(*mod)]):
            for row in grid:
                run = 1
                for k in range(1, n + 1):
                    if k < n and row[k] == row[k - 1]:
                        run += 1
                    else:
                        if run >= 5:
                            p += run - 2
                        run = 1
                s = ''.join('1' if v else '0' for v in row)
                p += 40 * (s.count('10111010000') + s.count('00001011101'))
        for y in range(n - 1):
            for x in range(n - 1):
                if mod[y][x] == mod[y][x + 1] == mod[y + 1][x] == mod[y + 1][x + 1]:
                    p += 3
        dark = sum(v for r in mod for v in r)
        p += abs(dark * 20 - n * n * 10) // (n * n) * 10
        return p

    best, best_p = 0, None
    for m in range(8):
        apply(m); draw_format(m)
        pp = penalty()
        if best_p is None or pp < best_p:
            best, best_p = m, pp
        apply(m)  # undo (XOR)
    apply(best); draw_format(best)
    return n, mod

def svg(text, dark='#000000', quiet=4):
    n, mod = build(text)
    s = n + quiet * 2
    path = ''.join(f'M{x + quiet} {y + quiet}h1v1h-1z' for y in range(n) for x in range(n) if mod[y][x])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}" shape-rendering="crispEdges">'
            f'<rect width="{s}" height="{s}" fill="#fff"/><path fill="{dark}" d="{path}"/></svg>\n')

if __name__ == '__main__':
    url, out = sys.argv[1], sys.argv[2]
    dark = sys.argv[3] if len(sys.argv) > 3 else '#000000'
    open(out, 'w').write(svg(url, dark))
    print('wrote', out)
