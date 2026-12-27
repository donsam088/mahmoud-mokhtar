"""Turns cut-out photos into web assets: colour + alpha, and an estimated surface-normal map.
The normals are an estimate from silhouette and shading. They move light; they are not a 3D scan."""
import cv2, numpy as np, sys, os
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
NAMES = 'khamaseen river sadness guardian siesta sheikh banks ibnbalad bride nahda beloved seated'.split()
for k in NAMES:
    im = cv2.imread(f'{src}/{k}.png'); m = cv2.imread(f'{src}/{k}_m.png', 0).astype(np.float32) / 255
    m = np.clip((m - .35) / .45, 0, 1)
    if k == 'river':  # the stone panel between the first two women
        hard = cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8)); h = m.shape[0]
        zone = np.zeros_like(hard); zone[int(h*.45):, :] = 1; m = np.maximum(m, hard * zone)
    if k == 'sadness':  # museum pedestal showing beside the round base
        m[680:, :150] = 0; m[680:, 422:] = 0; m[802:] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); big = 1 + np.argmax(st[1:, 4])
    m *= cv2.dilate((lab == big).astype(np.uint8), np.ones((5, 5), np.uint8))
    m = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), np.uint8)), (0, 0), .8)
    ys, xs = np.where(m > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    im, m = im[y0:y1, x0:x1], m[y0:y1, x0:x1]; p = 24
    bot = 0
    im = cv2.copyMakeBorder(im, p, bot, p, p, cv2.BORDER_REPLICATE); m = cv2.copyMakeBorder(m, p, bot, p, p, cv2.BORDER_CONSTANT)
    H, W = m.shape
    solid = np.pad((m > .5).astype(np.uint8), ((0, 200), (0, 0)), mode='edge')
    d = cv2.distanceTransform(solid, cv2.DIST_L2, 5)[:H]
    R = np.percentile(d[m > .5], 92); z = np.sqrt(np.clip(1 - (1 - np.clip(d / R, 0, 1)) ** 2, 0, 1)) * R
    z = cv2.GaussianBlur(z, (0, 0), R * .10)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; w = m + 1e-3
    blur = lambda a, s: cv2.GaussianBlur(a * w, (0, 0), s) / cv2.GaussianBlur(w, (0, 0), s)
    lg = np.log(g + .06)
    # Only the broad form drives the lamp. Fine shading is left to the photograph itself,
    # because guessing it from brightness bends faces out of shape.
    det = np.clip(blur(lg, H * .012) - blur(lg, H * .06), -.8, .8) * H * .0035
    z = z * .9 + det
    gx, gy = cv2.Sobel(z, cv2.CV_32F, 1, 0, scale=1/8), cv2.Sobel(z, cv2.CV_32F, 0, 1, scale=1/8)
    N = np.dstack([-gx, gy, np.ones_like(gx)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
    s = min(1, 1150 / H); size = (round(W * s), round(H * s))
    rgba = cv2.resize(np.dstack([im, (m * 255).astype(np.uint8)]), size, interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/{k}.webp', rgba, [cv2.IMWRITE_WEBP_QUALITY, 86])
    nm = cv2.resize(((N * .5 + .5) * 255).astype(np.uint8), (size[0] * 2 // 3, size[1] * 2 // 3), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/{k}-n.webp', nm[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, 82]); print(k, size)
cv2.imwrite(f'{out}/portrait.webp', cv2.imread(f'{src}/portrait.png'), [cv2.IMWRITE_WEBP_QUALITY, 88])
