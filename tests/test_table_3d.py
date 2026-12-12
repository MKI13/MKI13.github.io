"""Contract for the optional, on-demand GLB viewer."""
import json
from pathlib import Path
import struct
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / 'assets' / '3d' / 'eiche'


class Table3DTest(unittest.TestCase):
    def test_only_the_three_table_photos_get_an_entry_point(self):
        found = set()
        for path in [*ROOT.glob('*.html'), *(ROOT / 'leistungen').glob('*.html')]:
            page = path.read_text(encoding='utf-8')
            if 'data-ef-table' not in page:
                continue
            found.add(path.relative_to(ROOT).as_posix())
            self.assertEqual(page.count('data-ef-table'), 1)
            after = page.split('data-ef-table', 1)[1]
            self.assertRegex(after.split('<img ', 1)[1].split('>', 1)[0], r'(tisch-holz|esstisch-01)-')
            self.assertNotIn('eiche.glb', page)
            self.assertNotIn('<iframe', page)
            for asset in ('css/tisch-3d.css', 'js/tisch-3d.js'):
                prefix = '' if path.parent == ROOT else '../'
                self.assertIn('"' + prefix + 'assets/' + asset, page)
                self.assertTrue((ROOT / 'assets' / asset).is_file())
        self.assertEqual(found, {'index.html', 'portfolio.html', 'leistungen/moebelbau.html'})

    def test_viewer_and_fallback_stay_local(self):
        html = (MODEL / 'index.html').read_text(encoding='utf-8')
        for asset in ('studio.css', 'studio.js', '../../optimized/esstisch-02-16157492-960.webp',
                      '../../optimized/logo-ef-sinn-b9defa4f-128.webp'):
            self.assertIn(asset, html)
            self.assertTrue((MODEL / asset).is_file())
        self.assertNotIn('https://', html)
        self.assertIn('Maße angenähert', html)

    def test_plank_geometry_meets_without_spaces_and_has_matching_ends(self):
        blob = (MODEL / 'eiche.glb').read_bytes()
        size = struct.unpack_from('<I', blob, 12)[0]
        data = json.loads(blob[20:20+size])
        by_side = []
        for half in [1,2]:
            parts = []
            for part in data['nodes']:
                if not part['name'].startswith('Tischplatte '+str(half)+' · Balken '):
                    continue
                prim = data['meshes'][part['mesh']]['primitives'][0]
                bounds = data['accessors'][prim['attributes']['POSITION']]
                center = part['translation'][2]
                parts.append((center+bounds['min'][2],center+bounds['max'][2]))
            self.assertGreater(len(parts),1)
            parts.sort()
            for left,right in zip(parts,parts[1:]):
                self.assertAlmostEqual(left[1],right[0],places=6)
            by_side.append(parts)
        self.assertEqual(by_side[0],by_side[1])

    def test_detail_controls_present(self):
        html = (MODEL / 'index.html').read_text(encoding='utf-8')
        for action in ['wood','plinth']:
            self.assertIn('id="'+action+'"',html)
            self.assertIn('data-text="'+action+'"',html)

    def test_glb_contains_its_texture_and_static_geometry(self):
        blob = (MODEL / 'eiche.glb').read_bytes()
        magic, version, length, size, kind = struct.unpack_from('<4sIII4s', blob)
        self.assertEqual((magic, version, length, kind), (b'glTF', 2, len(blob), b'JSON'))
        data = json.loads(blob[20:20+size])
        blen, btype = struct.unpack_from('<I4s', blob, 20+size)
        self.assertEqual(btype, b'BIN\x00')
        self.assertEqual(28+size+blen, length)
        self.assertFalse(any('uri' in entry for entry in data['buffers'] + data['images']))
        for view in data['bufferViews']:
            self.assertLessEqual(view.get('byteOffset', 0) + view['byteLength'], blen)
            self.assertNotIn('byteStride', view)
        self.assertEqual(len(data['images']), 1)
        self.assertEqual(data['images'][0]['mimeType'], 'image/jpeg')
        parts = [o['name'] for o in data['nodes']]
        for prefix, count in [('Tischbein',4), ('Fußsockel',4), ('Tischplatte 1 · Balken ',8), ('Tischplatte 2 · Balken ',8)]:
            self.assertEqual(sum(name.startswith(prefix) for name in parts), count)
        count = 0
        for obj in data['nodes']:
            self.assertFalse(set(obj).intersection({'rotation', 'scale', 'matrix', 'children'}))
            primitives = data['meshes'][obj['mesh']]['primitives']
            self.assertEqual(len(primitives), 1)
            item = primitives[0]
            self.assertEqual(item.get('mode',4), 4)
            self.assertEqual(data['accessors'][item['indices']]['componentType'], 5123)
            for key in ('POSITION', 'NORMAL', 'TEXCOORD_0'):
                self.assertEqual(data['accessors'][item['attributes'][key]]['componentType'],5126)
            count += data['accessors'][item['attributes']['POSITION']]['count']
        self.assertLess(count, 65536)


if __name__ == '__main__':
    unittest.main()
