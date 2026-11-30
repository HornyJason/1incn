"""Run with python3 tools/build_villages.py. Optional parameters point to offline copies of the pinned CSV gzip and upstream LICENSE."""
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
REV = "eea7df71f46367de0bb8031d76a00b778c704cd6"
RAW = "https://raw.githubusercontent.com/adyliu/china_area/" + REV + "/"
COUNT = 5

def read_input(name, digest, local):
    if local:
        data = Path(local).read_bytes()
    else:
        with urllib.request.urlopen(RAW + name, timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("Unexpected SHA-256 for " + name)
    return data

def game_cities():
    script = "require('./cn-data.js'); console.log(JSON.stringify(CN_DATA.provinces.map(p=>[p.name,p.cities])));"
    return dict(json.loads(subprocess.check_output(["node", "-e", script], cwd=ROOT)))

def village_name(unit):
    # Store the full statistical unit name as well as a short display name.
    for suffix in ("村民委员会", "村委会"):
        if unit.endswith(suffix):
            name = unit[:-len(suffix)]
            if not name or name.endswith("村村") or "社区" in name or "虚拟" in name:
                return None
            return name if name.endswith(("村", "嘎查")) else name + "村"
    if unit.endswith("嘎查委员会"):
        return unit[:-3]
    if unit.endswith(("村", "嘎查")) and "虚拟" not in unit:
        return unit
    return None

def select_samples(rows, provinces):
    parents = {}
    village_rows = []
    for code, name, level, parent, category in rows:
        if level != "5":
            parents[code] = (name, int(level), parent)
        elif category == "220" and village_name(name):
            village_rows.append((code, name, parent))
    # Each game city has an exact province, prefecture or county-level city match.
    # County-level matches (e.g. Kashgar, Yining) must never absorb the surrounding prefecture.
    roots = {}
    for pref, cities in provinces.items():
        for city in cities:
            matches = [code for code, (name, level, parent) in parents.items()
                       if name == city + "市" and level <= 3 and parents[code[:2] + "0"*10][0] == pref]
            if len(matches) != 1:
                raise ValueError((pref, city, matches))
            roots[matches[0]] = city
    candidates = {city: [] for city in roots.values()}
    for code, unit, town_code in village_rows:
        town, level, district = parents[town_code]
        # E.g. Sanya districts administer villages directly; do not invent a township.
        if town.endswith("直辖村级区划"):
            town = ""
        if level != 4 or town and not town.endswith(("乡","镇","苏木","街道","街道办事处")):
            continue
        anc = district
        while anc != "0" and anc not in roots:
            anc = parents[anc][2]
        if anc == "0":
            continue
        county = parents[district][0] if parents[district][1] == 3 and district != anc else ""
        rank = hashlib.sha256(("1incn-village-sample-v1:" + code).encode()).digest()
        candidates[roots[anc]].append((rank, district, town_code, [code, county, town, village_name(unit), unit]))
    output = {}
    for city, pool in candidates.items():
        selected = []
        used_codes, used_counties, used_towns = set(), set(), set()
        # First spread across counties, then townships, then use any remaining named village.
        for distinct in ("county", "town", "any"):
            for _, county, town, row in sorted(pool):
                if len(selected) >= COUNT:
                    break
                if row[0] in used_codes or distinct == "county" and county in used_counties or distinct == "town" and town in used_towns:
                    continue
                selected.append(row)
                used_codes.add(row[0])
                used_counties.add(county)
                used_towns.add(town)
        if selected:
            output[city] = selected
    return output

def main():
    data = read_input("area_code_2024.csv.gz", "4a978f5ebfcb3e023fa6188f57bd8115e95b9800fdbb58bb9041efba84fbb608", sys.argv[1] if len(sys.argv)>1 else None)
    license_text = read_input("LICENSE", "589ed823e9a84c56feb95ac58e7cf384626b9cbf4fda2a907bc36e103de1bad2", sys.argv[2] if len(sys.argv)>2 else None)
    provinces = game_cities()
    with gzip.open(io.BytesIO(data), "rt", encoding="utf-8", newline="") as stream:
        result = select_samples(csv.reader(stream), provinces)
    encode = lambda obj: json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    rows = ",\n".join("    " + encode(city) + ": " + encode(villages) for city,villages in result.items())
    prefix = """/* 历史地名样本。tools/build_villages.py 从 adyliu/china_area 的 2023-06-30 统计快照筛选并整理。
 * 字段分别为统计用区划代码、县区、乡镇街道、显示用村名、村级单位原名。只收城乡分类 220。
 * 上游文件名 area_code_2024.csv.gz；README 标明数据截止 2023-06-30。镜像及本数据文件按 GPL-3.0 分发，文末附原许可。
 */
(function(G){
  const rows={
"""
    footer = """
  };
  const byCity=Object.fromEntries(Object.entries(rows).map(([city,values])=>[city,values.map(([code,county,town,village,unit])=>({code,county,town,village,unit}))]));
  const sources=[
    {title:'国家统计局 · 统计用区划代码和城乡划分代码编制规则',url:'https://www.stats.gov.cn/sj/tjbz/gjtjbz/202302/t20230213_1902741.html',use:'村庄采用城乡分类代码 220。乡中心区、城乡接合区和其他分类不进入村庄池。'},
    {title:'adyliu/china_area · 2023 年 6 月 30 日村级区划历史镜像',url:'https://github.com/adyliu/china_area/tree/REV',use:'每座有样本的游戏城市最多取五个真实村级单位，尽量分散到不同县乡。地名按这份历史快照呈现，抽取不按人口加权，也不代表出生当年的完整区划。'}
  ];
  G.CNVillages={byCity,sources,asOf:'2023-06-30'};
})(typeof window!=='undefined'?window:globalThis);
""".replace("REV", REV)
    (ROOT / "cn-villages.js").write_text(prefix + rows + footer + "\n/*\n" + license_text.decode() + "\n*/\n", encoding="utf-8")
    all_cities = {city for cities in provinces.values() for city in cities}
    print(len(provinces), "provinces;", len(result), "cities;", sum(map(len,result.values())), "villages; no sample:", sorted(all_cities-result.keys()))

if __name__ == "__main__":
    main()
