"""Compare the visitor paths with OSM, public GPS trace pixels and the San Diego 2024 laser survey.

Usage and caveats in docs/zoo/public-paths.md. Raw source files stay outside the site.
"""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

import laspy
import numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[1]
PROJECTION = "+proj=aeqd +lat_0=32.7375 +lon_0=-117.151 +datum=WGS84 +units=m +no_defs"
# Read-only extracts go through Overpass. Use an existing source.osm
# for repeated runs or to reproduce a specific OSM snapshot.
OSM = "https://overpass-api.de/api/interpreter?" + urlencode({
    "data": "[out:xml][timeout:45];way[highway](32.7319,-117.1564,32.7406,-117.1453);out meta;>;out skel qt;"
})
USGS = ("https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/"
        "CA_SanDiegoCo_D24/CA_SanDiegoCo_2_D24/LAZ/USGS_LPC_CA_SanDiegoCo_D24_")
TILES = {
    "11SMS485621": "4e83fa0fefb8a3673c095b905f0cd703b348f7ec079ddaf10be46efc05b96393",
    "11SMS485622": "b850aec8721c32c8b655a9a5e8abe49fa7770a6b004254fbee3ba5524d1ec923",
    "11SMS486621": "117a5dfa5f616049aff645034f3f3d3dec636c1b57858f927fa34a0483bb75d8",
    "11SMS486622": "0cb58659ce3b9386753f0262a60f8ce9ff9798e1669c2b03d0720056c093420b",
}
# Independent visual evidence identifies the open decks. Exclude the
# covered end of 8 where returns switch to the canyon floor under the roof.
DECKS = {8: 60, 12: np.inf, 18: np.inf, 32: np.inf, 40: np.inf, 123: np.inf}
# A local horizontal surface could be the wrong storey or a roof here.
COVER = {20, 28, 55, 74, 80, 110, 116, 126, 127, 128, 129, 168, 177, 189, 200, 201, 202,
         206, 210, 211, 212, 213}
# Two otherwise exposed routes cross another surface. Use the crossing
# footprints, never a residual threshold, to flag the other level.
OTHER_LEVEL = {121: (17.5, 23.7), 136: (21.5, 38.6)}


def source(folder, name, url, download, checksum=None):
    path = folder / name
    if download and not path.exists():
        tmp = path.with_suffix(".part")
        print("Reading", url, file=sys.stderr)
        request = Request(url, headers={"User-Agent": "EarthSkip-ZooSurvey/1.0 (https://earthskip.com/docs/zoo/)"})
        with urlopen(request, timeout=120) as response, tmp.open("wb") as out:
            shutil.copyfileobj(response, out)
        if path.suffix == ".osm":
            doc = ET.parse(tmp)
            if doc.find("remark") is not None or doc.find("way") is None:
                raise ValueError("Incomplete Overpass reply. Supply a complete local source.osm.")
        tmp.replace(path)
    if checksum:
        with path.open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() != checksum:
                raise ValueError(f"Source changed or incomplete: {path}")
    return path


def find_ways(xml):
    # Match the *original* vertices, before the game's intersections,
    # ramps, retired links and other changes. Never accept a distant nearest way.
    project = Transformer.from_crs(4326, PROJECTION, always_xy=True)
    doc = ET.parse(xml)
    nodes, by_size = {}, {}
    for n in doc.iter("node"):
        x, y = project.transform(float(n.get("lon")), float(n.get("lat")))
        nodes[n.get("id")] = (x, -y)
    for w in doc.iter("way"):
        if not any(t.get("k") == "highway" for t in w.iter("tag")):
            continue
        refs = [p.get("ref") for p in w.iter("nd")]
        if not all(r in nodes for r in refs):
            continue  # Some bounded extracts omit nodes outside the box.
        vertices = np.array([nodes[r] for r in refs])
        by_size.setdefault(len(vertices), []).append((w, vertices))
    paths = json.loads((ROOT / "wild-walk/map.json").read_text())["paths"]
    used, matches = set(), {}
    for ident, (_, _, _, line) in enumerate(paths):
        hits = [w for w, p in by_size.get(len(line), [])
                if np.linalg.norm(p - line, axis=1).max() < .015]
        if len(hits) != 1 or hits[0].get("id") in used:
            print("Review changed OSM geometry for", ident, file=sys.stderr)
            continue
        w = hits[0]
        used.add(w.get("id"))
        matches[ident] = [w.get("id"), w.get("version"), w.get("timestamp")[:10]]
    return matches


def cloud(path):
    # USGS NAD83(2011) UTM 11N, orthometric height in NAVD88 metres.
    # Transform only east/north. EarthSkip's +z points south.
    project = Transformer.from_crs(6340, PROJECTION, always_xy=True)
    chunks = []
    with laspy.open(path) as stream:
        for part in stream.chunk_iterator(750000):
            use = ((part.x > 485355) & (part.x < 486395) &
                   (part.y > 3621580) & (part.y < 3622515) & (part.withheld == 0))
            if not use.any():
                continue
            pts = part[use]
            x, north = project.transform(pts.x, pts.y)
            chunks.append(np.column_stack((x, -north, pts.z, pts.classification)).astype(np.float32))
    return np.vstack(chunks)


def probe(xy, tiles):
    # Keep the strongest supported result at overlaps. Do not double-count
    # records by merging overlapping collections. Neither test sees game heights.
    terrain, band = np.full(len(xy), np.nan), np.full(len(xy), np.nan)
    ng, nb, total = np.zeros((3, len(xy)), dtype=int)
    for path in tiles:
        data = cloud(path)
        lo, hi = data[:, :2].min(0) - 1.4, data[:, :2].max(0) + 1.4
        ids = np.nonzero(((xy > lo) & (xy < hi)).all(1))[0]
        print(path.name, len(data), "cropped returns", file=sys.stderr)
        for ground, radius in [(True, 1.35), (False, .93)]:
            points = data[data[:, 3] == 2] if ground else data
            tree = cKDTree(points[:, :2])
            for i, neighbors in zip(ids, tree.query_ball_point(xy[ids], radius, workers=2)):
                size = len(neighbors)
                if size < 3:
                    continue
                h = np.sort(points[neighbors, 2])
                if ground:
                    if size > ng[i] and h[int(.9*size)] - h[int(.1*size)] <= .38:
                        ng[i], terrain[i] = size, np.median(h)
                else:
                    end = np.searchsorted(h, h + .14, side="right")
                    count = end - np.arange(size)
                    k = count.argmax()
                    if count[k] > nb[i]:
                        nb[i], total[i], band[i] = count[k], size, np.median(h[k:end[k]])
            del tree, points
        del data
    band[(nb < 5) | (nb < .55*total)] = np.nan
    return terrain, band


def trace_gaps(folder, points, rows):
    # A single zoom-16 viewport of OSM's public GPS overlay. Work with
    # the raster, never raw identifiable tracks, timestamps or accounts.
    from PIL import Image
    mercator = Transformer.from_crs(3857, PROJECTION, always_xy=True)
    extent = 2 * np.pi * 6378137
    active = []
    for x in (11440, 11441):
        for y in (26454, 26455):
            path = folder / f"{x}-{y}.png"
            with Image.open(path) as raster:
                if raster.size != (256, 256):
                    raise ValueError(f"Expected a 256 px tile: {path}")
                coverage = np.asarray(raster.convert("RGBA"))[:, :, 3]
            j, i = np.where(coverage >= 128)
            east = ((x + (i + .5) / 256) / 65536 - .5) * extent
            north = (.5 - (y + (j + .5) / 256) / 65536) * extent
            u, v = mercator.transform(east, north)
            active.append(np.column_stack((u, -v)))
    tree = cKDTree(np.vstack(active))
    subset = np.repeat([r["use"] in {"visitor", "inferred link"} for r in rows],
                       [len(r["samples"]) for r in rows])
    xy = points[subset, :2]
    # No test sample is within 12 m of a missing tile at the viewport edge.
    if np.any((xy.min(axis=0) < [-662, -384]) | (xy.max(axis=0) > [342, 615])):
        raise ValueError("Check trace viewport extent")
    gaps = np.full(len(points), np.nan)
    gaps[subset] = tree.query(xy)[0]
    # A non-independent control to highlight the number of incidental
    # matches, e.g. nearby bus lanes or crossing paths at different levels.
    routes = cKDTree(xy)
    controls = []
    for offset in [[20, 0], [-20, 0], [0, 20], [0, -20]]:
        shifted = xy + offset
        off_path = shifted[routes.query(shifted)[0] > 12]
        controls.append(tree.query(off_path)[0])
    control = np.concatenate(controls)
    print("GPS layer", tree.n, "pixels,", int((gaps <= 6).sum()), "of", len(xy), "probes within 6 m,",
          int((control <= 6).sum()), "of", len(control), "offset controls", file=sys.stderr)
    return gaps


def compare(i, row, profile, terrain, band):
    blank = np.full(len(profile), np.nan)
    if i in DECKS:
        return "open deck", np.where(profile[:, 2] < DECKS[i], band, np.nan)
    if row["use"] in {"retired", "exterior", "to construction screen", "closed", "lift doors", "to gate"}:
        return "excluded", blank
    if i in COVER:
        return "cover or levels", blank
    if row["kind"] != "ground":
        return "unassigned level", blank
    return "terrain", terrain


def report(rows, matches, terrain, band, traces, out, graph):
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(("id", "osm_way", "version", "way_edit_utc", "path_name", "game_access",
                     "surface", "width_m", "length_m", "samples", "terrain_hits", "band_hits",
                     "comparison", "compared", "median_abs_m", "p90_abs_m",
                     "gps_pixel_within_6m", "gps_pixel_within_12m", "other_level_hits"))
    start = 0
    graphics = {}
    for i, row in enumerate(rows):
        size = len(row["samples"])
        s = slice(start, start + size)
        start += size
        profile = np.array(row["samples"]).reshape((-1, 4))
        test, reference = compare(i, row, profile, terrain[s], band[s])
        other = np.zeros(size, dtype=bool)
        if i in OTHER_LEVEL:
            a, b = OTHER_LEVEL[i]
            other = (profile[:, 2] >= a) & (profile[:, 2] <= b) & np.isfinite(reference)
            reference = np.where(other, np.nan, reference)
        valid = np.isfinite(reference)
        errors = abs(reference[valid] - profile[valid, 3])
        stats = [f"{v:.2f}" for v in np.percentile(errors, [50, 90])] if len(errors) else ["", ""]
        gps = traces[s]
        near = [(gps <= m).sum() for m in (6, 12)] if np.isfinite(gps).any() else ["", ""]
        writer.writerow((i, *matches.get(i, ["", "", ""]), row["name"], row["use"], row["kind"],
                         row["width"], f'{row["distance"]:.2f}', size, np.isfinite(terrain[s]).sum(),
                         np.isfinite(band[s]).sum(), test, len(errors), *stats, *near, int(other.sum())))
        if graph and near[0] != "":
            # Keep the native walking profile at full precision for the
            # analysis. The web chart rounds distance and height to cm.
            graphics[i] = {"line": np.round(row["line"], 2).tolist(),
                           "height": [[round(p[2], 2), round(p[3], 2),
                                       round(v, 2) if np.isfinite(v) else None]
                                      + ([round(t, 2)] if flagged else [])
                                      for p, v, t, flagged in zip(profile, reference, terrain[s], other)]}
    if graph:
        graph.write_text(json.dumps(graphics, separators=(",", ":"), allow_nan=False) + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="External directory for the OSM and USGS inputs")
    parser.add_argument("--download", action="store_true", help="Fetch missing OSM and USGS inputs (~270 MB)")
    parser.add_argument("--details", type=Path, help="Optional per-sample CSV for inspection")
    parser.add_argument("--traces", type=Path, help="Optional local directory containing four GPS overlay tiles")
    parser.add_argument("--graph", type=Path, help="Also write public route profiles for the interactive map")
    args = parser.parse_args()
    if args.graph and not args.traces:
        parser.error("--graph needs --traces")
    args.directory.mkdir(exist_ok=True, parents=True)
    xml = source(args.directory, "source.osm", OSM, args.download)
    matches = find_ways(xml)
    rows = json.loads(subprocess.check_output(["node", "tests/zoo-survey.cjs", "--json"], cwd=ROOT))
    points = np.array([p for row in rows for p in row["samples"]])
    tiles = [source(args.directory, t+".laz", USGS+t+".laz", args.download, h) for t,h in TILES.items()]
    terrain, band = probe(points[:, :2], tiles)
    traces = trace_gaps(args.traces, points, rows) if args.traces else np.full(len(points), np.nan)
    report(rows, matches, terrain, band, traces, sys.stdout, args.graph)
    if args.details:
        ids = np.repeat(np.arange(len(rows)), [len(r["samples"]) for r in rows])
        np.savetxt(args.details, np.column_stack((ids, points, terrain, band, traces)), delimiter=",", fmt="%.5f",
                   header="id,x,z,chainage,game,terrain,band,gps_pixel_m", comments="")


if __name__ == "__main__":
    main()
