"""Verify the complete 35-10-0193-01 cube before replacing the reviewed snapshot."""
from pathlib import Path
import csv, io, json, zipfile, hashlib, argparse, itertools

ROOT = Path(__file__).resolve().parents[1]
DETAILS = dict(table="35-10-0193-01", released="2023-06-08",
               url="https://www150.statcan.gc.ca/n1/tbl/csv/35100193-eng.zip")
FIELDS = ['GEO','Type of fire incident','Source of ignition','Act or omission']


def parse(rows):
    labels = [{} for _ in FIELDS]
    years, vectors = {}, {}
    count = 0
    for record, r in enumerate(rows, 2):
        if r['UOM'] != 'Number' or r['SCALAR_FACTOR'] != 'units' or r['SYMBOL'] or r['TERMINATED']:
            raise ValueError('Unexpected unit or flag')
        keys = tuple(map(int, r['COORDINATE'].split('.')))
        if len(keys) != 4:
            raise ValueError('Changed dimensions')
        for index, field in enumerate(FIELDS):
            if labels[index].setdefault(keys[index],r[field]) != r[field]:
                raise ValueError('Unstable label')
        if vectors.setdefault(keys,r['VECTOR']) != r['VECTOR']:
            raise ValueError('Vector changed')
        val = None if r['STATUS'] == '..' and not r['VALUE'] else int(r['VALUE'])
        if val is not None and (val < 0 or r['STATUS']):
            raise ValueError('Unexpected count or flag')
        year = years.setdefault(int(r['REF_DATE']),{})
        if keys in year:
            raise ValueError('Duplicate coordinate')
        year[keys] = [val,record]
        count += 1
    if sorted(years)!=list(range(2005,2022)) or [sorted(m) for m in labels]!=[list(range(1,n+1)) for n in [10,2,10,9]]:
        raise ValueError('New coverage needs review')
    if len(set(vectors.values()))!=len(vectors):
        raise ValueError('Duplicate vector')
    cubes = {}
    for year, grid in sorted(years.items()):
        if set(grid)!=set(itertools.product(*labels)):
            raise ValueError('Missing records')
        for g,t in itertools.product(*labels[:2]):
            cell = {(s,a):grid[g,t,s,a][0] for s,a in itertools.product(*labels[2:])}
            if any(v is None for v in cell.values()):
                if any(v is not None for v in cell.values()):
                    raise ValueError('Partially reported cube')
            else:
                for s in labels[2]:
                    if cell[s,1]!=sum(cell[s,a] for a in labels[3] if a!=1):
                        raise ValueError('Act total differs')
                for a in labels[3]:
                    if cell[1,a]!=sum(cell[s,a] for s in labels[2] if s!=1):
                        raise ValueError('Ignition total differs')
        cubes[year]=[grid[k] for k in sorted(vectors)]
    return dict(labels=[[m[i] for i in sorted(m)] for m in labels],years=cubes,
                vectors=[vectors[k] for k in sorted(vectors)],rows=count)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive',type=Path)
    parser.add_argument('--checked',required=True)
    args = parser.parse_args()
    with zipfile.ZipFile(args.archive) as z:
        with io.TextIOWrapper(z.open('35100193.csv'),encoding='utf-8-sig',newline='') as f:
            data = parse(csv.DictReader(f))
    data['source'] = dict(**DETAILS,checked=args.checked,rows=data['rows'],
                          sha256=hashlib.sha256(args.archive.read_bytes()).hexdigest())
    path = ROOT/'web/fires.json'
    tmp = path.with_suffix('.pending')
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    tmp.replace(path)
    print(data['source'])


if __name__ == '__main__':
    main()
