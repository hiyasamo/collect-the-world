#!/usr/bin/env python3
"""법정 공휴일 표(app-improvements/holidays.js)를 만들어요.
   pip install holidays  (대한민국 공휴일·대체공휴일·정해진 선거일 포함) → python3 tools/holidays-gen.py
   해가 모자라거나 법이 바뀌면 다시 돌려 주세요. 임시공휴일은 정부가 그때그때 정해서 지난 것만 들어가요."""
import holidays, json, sys
Y0, Y1 = 2025, 2040
def nm(n):
    out = []
    for p in [x.strip() for x in n.split(';')]:
        if '대체' in p: p = p.replace(' 대체 휴일', '').replace('신정연휴', '신정').replace('기독탄신일', '성탄절') + ' 대체휴일'
        elif p in ('설날 전날', '설날 다음날'): p = '설 연휴'
        elif p in ('추석 전날', '추석 다음날'): p = '추석 연휴'
        p = {'신정연휴': '신정', '기독탄신일': '성탄절', '대통령 선거일': '대통령선거', '국회의원 선거일': '국회의원선거', '지방선거일': '지방선거'}.get(p, p)
        out.append(p)
    out.sort(key=lambda s: ('연휴' in s, s))
    return '·'.join(out)
T = {}
for y in range(Y0, Y1 + 1):
    for d, n in sorted(holidays.KR(years=y, language='ko').items()):
        T[d.isoformat()] = nm(n)
js = '''/* 법정 공휴일 표 (2026-12-19 지희: "법정 공휴일은 날짜 빨간색, 일정에 한글날 광복절…")
   tools/holidays-gen.py 가 만들어요(%d~%d년). 손으로 고치지 말고 다시 돌려 주세요.
   음력 명절·대체공휴일은 해마다 달라서 표로 넣었고, 임시공휴일은 정부가 그때그때 정해서 못 넣어요.
   CTWHoliday('YYYY-MM-DD') → 이름('한글날', '삼일절 대체휴일') 또는 '' · CTWHoliday.short(k) → 달력 칸용 짧은 이름('대체휴일') */
(function(){const T=%s;
const f=k=>T[k]||'';f.short=k=>{const n=T[k]||'';return /대체휴일$/.test(n)?'대체휴일':n};f.from=%d;f.to=%d;window.CTWHoliday=f})();
''' % (Y0, Y1, json.dumps(T, ensure_ascii=False, separators=(',', ':')), Y0, Y1)
open(sys.argv[1] if len(sys.argv) > 1 else 'app-improvements/holidays.js', 'w', encoding='utf8').write(js)
print(len(T), 'days')
