"""Score independent transverse measurements. Never estimate parameters here."""
import csv
import math
from pathlib import Path
from statistics import mean
import sys


def read(path):
    with Path(path).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def key(row):
    return tuple(float(row[k]) for k in ('power_W','time_s','station_mm'))


def bow(row, stage):
    a, b, c = [float(row[f'{stage}_{j}_mm']) for j in ('minus','center','plus')]
    if not all(map(math.isfinite,(a,b,c))):
        raise ValueError('All readings must be finite')
    return (a+c)/2 - b


def score(data, predictions):
    by_trial = {key(r):r for r in predictions}
    errors = {}
    for r in data:
        name = r['specimen'].strip()
        if not name or name in errors:
            raise ValueError('Use a distinct ID for each independent coupon')
        if key(r) not in by_trial:
            raise ValueError(f'{name}: no matching simulation for {key(r)}')
        target = by_trial[key(r)]
        initial = bow(r,'initial')
        held = bow(r,'held')-initial
        released = bow(r,'released')-initial
        observed = [held,released,released-held]
        errors[name] = [float(target[k+'_mm'])-o for k,o in
                        zip(('held','released','springback'), observed)]
    if not errors:
        raise ValueError('No specimens supplied. The empty template is not evidence.')
    return errors


if __name__=='__main__':
    if len(sys.argv)!=2:
        raise SystemExit('Usage: python3 accel/compare_coupons.py measurements.csv')
    trials = Path(__file__).resolve().parent.parent/'bench'/'clamps.csv'
    errors = score(read(sys.argv[1]),read(trials))
    print(f'{len(errors)} specimens, errors in mm, prediction minus measurement')
    for name, row in errors.items():
        print(name, *[round(x,5) for x in row])
    for label,group in zip(('held','released','springback'),zip(*errors.values())):
        print(f'{label}: bias={mean(group):.5f}, MAE={mean(map(abs,group)):.5f}, '
              f'RMSE={math.sqrt(mean(e*e for e in group)):.5f}')
