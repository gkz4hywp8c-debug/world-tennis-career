import {execFileSync} from 'node:child_process';

/** Sample corner RGB tuples of a PNG via Pillow. */
export const PNG = {
  cornerRGB(path) {
    const script = `
import json
from PIL import Image
im = Image.open(${JSON.stringify(path)}).convert('RGB')
w, h = im.size
pts = {'TL': (0,0), 'TR': (w-1,0), 'BL': (0,h-1), 'BR': (w-1,h-1)}
print(json.dumps({k: list(im.getpixel(v)) for k,v in pts.items()}))
`;
    const out = execFileSync('python3', ['-c', script], {encoding: 'utf8'}).trim();
    return JSON.parse(out);
  }
};
