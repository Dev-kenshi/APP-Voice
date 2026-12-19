#!/usr/bin/env python3
"""Prepare pinned, local-only Vozilha OCR assets. Run at build time, not in the app."""
import argparse
import hashlib
import io
from pathlib import Path
import tarfile
import urllib.request

ASSETS = {
    'tesseract.js-7.0.0.tgz': (
        'tesseract.js/-/',
        '9a93bf51c3387f945d10a24bf8b3a4bf2e45c7c7161b8242aafbaf9d3c4b606a',
        {'dist/worker.min.js': 'worker.min.js',
         'dist/worker.min.js.LICENSE.txt': 'worker.min.js.LICENSE.txt',
         'LICENSE.md': 'LICENSE-tesseract-js.txt'}),
    'tesseract.js-core-7.0.0.tgz': (
        'tesseract.js-core/-/',
        'ba584355515eaff877552022853c0e71f2cb70466e759d1d6940484929718ee0',
        {'tesseract-core-lstm.wasm.js': 'tesseract-core-lstm.wasm.js',
         'LICENSE': 'LICENSE-tesseract-core.txt'}),
    'tesseract.js-data-por-1.0.0.tgz': (
        '@tesseract.js-data/por/-/',
        'e9d54a379afab14fbd18530fc6a6e6cc8f7c0be2799c74be854eda920aabddac',
        {'4.0.0_best_int/por.traineddata.gz': 'por.traineddata.gz',
         'package.json': 'por-package.json'}),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tarballs', type=Path, help='reuse pinned npm pack tarballs from this directory')
    args = parser.parse_args()
    target = Path(__file__).resolve().parents[1] / 'apps' / 'web' / '_study-ocr'
    payload = {}
    for archive, (path, expected, members) in ASSETS.items():
        if args.tarballs:
            raw = (args.tarballs / archive).read_bytes()
        else:
            filename = archive.removeprefix('tesseract.js-data-') if path.startswith('@') else archive
            url = 'https://registry.npmjs.org/' + path + filename
            with urllib.request.urlopen(url, timeout=45) as response:
                raw = response.read(32 * 1024 * 1024)
        if hashlib.sha256(raw).hexdigest() != expected:
            raise SystemExit(f'OCR integrity check failed for {archive}')
        with tarfile.open(fileobj=io.BytesIO(raw), mode='r:gz') as tar:
            for source, filename in members.items():
                with tar.extractfile('package/' + source) as asset:
                    payload[filename] = asset.read()
    target.mkdir(parents=True, exist_ok=True)
    for filename, data in payload.items():
        temp = target / (filename + '.tmp')
        temp.write_bytes(data)
        temp.replace(target / filename)
    print('OCR assets ready: Tesseract.js/core 7.0.0, Portuguese best_int model, local only.')


if __name__ == '__main__':
    main()
