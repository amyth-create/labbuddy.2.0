#!/usr/bin/env python3
"""Turn the assembled housing STL into one GLB file for the landing page's viewer.

The assembled STL has no part names or colours, and touching parts share
vertices, so they cannot be told apart by shape alone. The export writes the
bodies one after another, though, in the order of the build listing. This script
cuts the triangle list by the counts in bodies.json, checks every piece against
the bounding box listed for its body, and writes one named, coloured mesh per
part. Copies of a part (four screws, four contacts) share a mesh.

Usage: python3 make_web_model.py labbuddy-housing.stl bodies.json OUT.glb
Needs numpy.
"""
import json
import math
import pathlib
import struct
import sys

import numpy as np

CREASE_DEG = 35.0    # edges sharper than this stay sharp; flatter ones are shaded smooth
CENTRE_MM = (0.0, 0.0, 25.0)   # centre of the round case, in the assembly's axes


def read_stl(path):
    data = pathlib.Path(path).read_bytes()
    n = struct.unpack_from("<I", data, 80)[0]
    assert len(data) == 84 + 50 * n, "not a binary STL"
    rec = np.frombuffer(data, dtype=np.dtype([("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]),
                        count=n, offset=84)
    return rec["v"].astype(np.float64)   # (n, 3, 3), mm, assembly axes


def to_gltf(points_mm):
    """Assembly axes (x right, y back, z up, mm) to glTF (x right, y up, z to the viewer, m)."""
    p = points_mm - np.array(CENTRE_MM)
    return np.stack([p[..., 0], p[..., 2], -p[..., 1]], axis=-1) / 1000.0


def smooth_mesh(tris):
    """tris: (n, 3, 3). Returns positions, normals, indices with creases kept sharp."""
    e1, e2 = tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0]
    cross = np.cross(e1, e2)
    area2 = np.linalg.norm(cross, axis=1)
    keep = area2 > 1e-14
    tris, cross, area2 = tris[keep], cross[keep], area2[keep]
    face_n = cross / area2[:, None]
    corners = tris.reshape(-1, 3)
    _, vid = np.unique(np.round(corners * 1e7).astype(np.int64), axis=0, return_inverse=True)
    vid = vid.reshape(-1)
    faces_at = [[] for _ in range(vid.max() + 1)]
    for c, v in enumerate(vid):
        faces_at[v].append(c // 3)
    cos_crease = math.cos(math.radians(CREASE_DEG))
    normals = np.empty_like(corners)
    for c, v in enumerate(vid):
        f = c // 3
        near = np.array(faces_at[v])
        ok = face_n[near] @ face_n[f] >= cos_crease
        n = (cross[near][ok]).sum(axis=0)      # area-weighted
        normals[c] = n / np.linalg.norm(n)
    key = np.concatenate([vid[:, None], np.round(normals * 1e4).astype(np.int64)], axis=1)
    _, first, index = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return corners[first], normals[first], index.reshape(-1).astype(np.uint32)


def srgb_to_linear(hex_colour):
    out = []
    for i in (1, 3, 5):
        c = int(hex_colour[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return [round(c, 5) for c in out] + [1.0]


def main():
    stl, bodies_path, out_path = sys.argv[1:4]
    spec = json.loads(pathlib.Path(bodies_path).read_text())
    tris = read_stl(stl)
    assert sum(b["triangles"] for b in spec["bodies"]) == len(tris), "triangle counts do not add up"

    per_part, start, worst = {}, 0, 0.0
    for b in spec["bodies"]:
        piece = tris[start:start + b["triangles"]]
        start += b["triangles"]
        got = list(piece.reshape(-1, 3).min(axis=0)) + list(piece.reshape(-1, 3).max(axis=0))
        err = max(abs(g - w) for g, w in zip(got, b["box"]))
        assert err < 0.02, f"{b['name']}: bounding box differs by {err:.3f} mm"
        worst = max(worst, err)
        per_part.setdefault(b["part"], []).append(piece)

    buffer = bytearray()
    views, accessors, meshes, materials, nodes = [], [], [], [], []

    def add(array, target, kind, comp):
        while len(buffer) % 4:
            buffer.append(0)
        views.append({"buffer": 0, "byteOffset": len(buffer), "byteLength": array.nbytes, "target": target})
        buffer.extend(array.tobytes())
        acc = {"bufferView": len(views) - 1, "componentType": comp, "count": len(array), "type": kind}
        if kind == "VEC3":
            acc["min"] = [float(x) for x in array.min(axis=0)]
            acc["max"] = [float(x) for x in array.max(axis=0)]
        accessors.append(acc)
        return len(accessors) - 1

    total_tris = total_verts = 0
    for part in spec["parts"]:
        pos_mm, nrm, idx = smooth_mesh(np.concatenate(per_part[part["id"]]))
        pos = to_gltf(pos_mm).astype(np.float32)
        nrm = np.stack([nrm[:, 0], nrm[:, 2], -nrm[:, 1]], axis=-1).astype(np.float32)
        small = len(pos) < 65536
        prim = {"attributes": {"POSITION": add(pos, 34962, "VEC3", 5126),
                               "NORMAL": add(nrm, 34962, "VEC3", 5126)},
                "indices": add(idx.astype(np.uint16 if small else np.uint32), 34963, "SCALAR",
                               5123 if small else 5125),
                "material": len(materials)}
        materials.append({"name": part["name"], "pbrMetallicRoughness": {
            "baseColorFactor": srgb_to_linear(part["color"]),
            "metallicFactor": part["metallic"], "roughnessFactor": part["roughness"]}})
        meshes.append({"name": part["name"], "primitives": [prim]})
        ex = part["explode_mm"]
        nodes.append({"name": part["id"], "mesh": len(meshes) - 1,
                      "extras": {"label": part["name"],
                                 "explode": [ex[0] / 1000, ex[2] / 1000, -ex[1] / 1000]}})
        total_tris += len(idx) // 3
        total_verts += len(pos)
    nodes.append({"name": "LabBuddyHousing", "children": list(range(len(nodes)))})

    gltf = {"asset": {"version": "2.0", "generator": "make_web_model.py", "extras": {"note": spec["note"]}},
            "scene": 0, "scenes": [{"name": "Housing", "nodes": [len(nodes) - 1]}],
            "nodes": nodes, "meshes": meshes, "materials": materials,
            "accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(buffer)}]}
    text = json.dumps(gltf, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    while len(buffer) % 4:
        buffer.append(0)
    glb = struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(text) + 8 + len(buffer))
    glb += struct.pack("<I4s", len(text), b"JSON") + text
    glb += struct.pack("<I4s", len(buffer), b"BIN\0") + bytes(buffer)
    pathlib.Path(out_path).write_bytes(glb)
    print(f"{len(spec['bodies'])} bodies, {len(spec['parts'])} parts, {total_tris} of {len(tris)} triangles, "
          f"{total_verts} vertices, {len(glb)} bytes, worst box difference {worst:.3f} mm")


if __name__ == "__main__":
    main()
