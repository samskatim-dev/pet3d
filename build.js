#!/usr/bin/env node
// Builds a single standalone offline index.html for "3D Animal Studio — Stylized Dog".
// Downloads three r157 (UMD min) + OrbitControls/GLTFExporter r150 (module) and inlines all of them.
const fs = require('fs');
const path = require('path');
const root = __dirname;
const cache = path.join(root, 'cache');
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.min.js';
const ORBIT_URL = 'https://cdn.jsdelivr.net/npm/three@0.150.1/examples/jsm/controls/OrbitControls.js';
const GLTF_URL = 'https://cdn.jsdelivr.net/npm/three@0.150.1/examples/jsm/exporters/GLTFExporter.js';

async function fetchTo(url, file) {
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error('fetch ' + url + ' -> HTTP ' + res.status);
  const text = await res.text();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return text;
}

function adaptModule(src, names, exportsLine) {
  let out = src.replace(/^import\s*\{[\s\S]*?\}\s*from\s*'three';/m, 'const {' + names.join(',') + '}=THREE;');
  out = out.replace(/export\s*\{[^}]*\};/, exportsLine);
  return '(function(){\n' + out + '\n})();';
}

(async () => {
  fs.mkdirSync(cache, { recursive: true });
  const three = await fetchTo(THREE_URL, path.join(cache, 'three.min.js'));
  const orbitSrc = await fetchTo(ORBIT_URL, path.join(cache, 'OrbitControls.js'));
  const gltfSrc = await fetchTo(GLTF_URL, path.join(cache, 'GLTFExporter.js'));
  const orbit = adaptModule(orbitSrc,
    ['EventDispatcher','MOUSE','Quaternion','Spherical','TOUCH','Vector2','Vector3'],
    'window.OrbitControls=OrbitControls;window.MapControls=MapControls;');
  const gltf = adaptModule(gltfSrc,
    ['BufferAttribute','ClampToEdgeWrapping','Color','DoubleSide','InterpolateDiscrete','InterpolateLinear','LinearEncoding','LinearFilter','LinearMipmapLinearFilter','LinearMipmapNearestFilter','MathUtils','Matrix4','MirroredRepeatWrapping','NearestFilter','NearestMipmapLinearFilter','NearestMipmapNearestFilter','PropertyBinding','RGBAFormat','RepeatWrapping','Scene','Source','sRGBEncoding','Vector3'],
    'window.GLTFExporter=GLTFExporter;');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const template = fs.readFileSync(path.join(root, 'template.html'), 'utf8');
  const parts = { '/*__THREE__*/': three, '/*__ORBIT__*/': orbit, '/*__GLTF__*/': gltf, '/*__APP__*/': app };
  let html = template;
  for (const key of Object.keys(parts)) {
    html = html.replace(key, () => parts[key].replace(/<\/script>/gi, '<\\/script>'));
  }
  const outFile = path.join(root, 'index.html');
  fs.writeFileSync(outFile, html);
  console.log('built ' + outFile + ' (' + Math.round(html.length / 1024) + ' KB)');
})().catch(e => { console.error(e); process.exit(1); });
