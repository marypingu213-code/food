"""把高速公路局「國道百公尺里程樁」轉成 data.js。
來源：https://data.gov.tw/dataset/95016（政府資料開放授權條款第 1 版）
用法：python3 build.py 主線.zip 國4豐潭段.csv 國2甲.csv
"""
import json, math, re, sys, zipfile
from pathlib import Path

NAMES = {'國1': '國道1號', '國2': '國道2號', '國2甲': '國道2甲', '國3': '國道3號', '國3甲': '國道3甲',
         '國4': '國道4號', '國5': '國道5號', '國6': '國道6號', '國8': '國道8號', '國10': '國道10號',
         '台26': '台2己線', '南港聯絡道': '南港聯絡道'}  # 原始檔的台2己線路名誤植為「台26」
ROW = re.compile(r'<TD>([^<]+)</TD><TD>M</TD><TD>([\d.]+)</TD><TD>([\d.]+)</TD><TD>[^<]*</TD><TD>(\d+)</TD>')

texts = []
for f in sys.argv[1:]:
    if zipfile.is_zipfile(f):
        z = zipfile.ZipFile(f)
        texts += [z.read(i).decode('utf-8-sig') for i in z.infolist() if not i.is_dir()]
    else:
        texts.append(Path(f).read_text('utf-8-sig'))

roads = {}
for t in texts:
    for name, x, y, m in ROW.findall(t):
        roads.setdefault(NAMES[name], {})[int(m)] = (round(float(y), 5), round(float(x), 5))

out = []
for name, pts in roads.items():
    p = [[m / 1000, *pts[m]] for m in sorted(pts)]
    out.append({'n': name, 'p': p})
    odd = []
    for a, b in zip(p, p[1:]):
        d = math.hypot((b[1] - a[1]) * 110.85, (b[2] - a[2]) * 111.32 * math.cos(math.radians(a[1])))
        if b[0] - a[0] > .11 or abs(d - (b[0] - a[0])) > .03:
            odd.append(f'{a[0]}-{b[0]}:{d:.3f}km')
    print(name, len(p), p[0][0], p[-1][0], '異常間距', len(odd), odd[:12])
Path(__file__).with_name('data.js').write_text(
    '// 高速公路局「國道百公尺里程樁」data.gov.tw/dataset/95016，由 build.py 產生。[公里, 緯度, 經度]\n'
    'window.POSTS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', 'utf-8')
