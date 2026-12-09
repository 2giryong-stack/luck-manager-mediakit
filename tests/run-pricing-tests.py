#!/usr/bin/env python3
"""미디어킷 가격·견적 계산 회귀 테스트 러너.

Node.js 없이 quickjs 로 data.js + assets/mediakit-pricing.js + tests/pricing.test.js 를 실행합니다.
사용: python3 tests/run-pricing-tests.py
"""
import pathlib
import sys

try:
    import quickjs
except ImportError:
    sys.exit("quickjs 가 필요합니다: pip install quickjs")

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ["data.js", "assets/mediakit-pricing.js", "tests/pricing.test.js"]

ctx = quickjs.Context()
ctx.eval("var window = globalThis; var console = { log: function(s){ globalThis.__out = (globalThis.__out || '') + s + '\\n'; } };")

for name in FILES:
    src = (ROOT / name).read_text(encoding="utf-8")
    try:
        ctx.eval(src)
    except quickjs.JSException as exc:  # noqa: PERF203
        out = ctx.get("__out") or ""
        if out:
            print(out)
        print(f"FAIL while running {name}: {exc}")
        sys.exit(1)

out = ctx.get("__out") or ""
print(out)
if "FAIL " in out:
    sys.exit(1)
print("OK")
