/* Lab Buddy: the housing viewer.
 * Shows the concept model of the housing (models/labbuddy-housing.glb) with three.js (js/vendor-three.js, the
 * same copy Joey uses). The reader can turn it by dragging or with the arrow keys, and take it apart with a
 * slider: every part in the file carries its own direction to move in.
 *
 * If the browser has no WebGL, or anything here fails, nothing changes: the still picture stays.
 * Nothing is fetched until the viewer is near the screen.
 *
 *   LabHousing3D(stage, { apart: <input type=range>, front: <button>, back: <button> })
 *   LabHousing3D.info()      { mode: "image"|"3d", reason, parts }
 *   LabHousing3D.pose(o)     set { yaw, pitch, apart } and stop the turning   (tests, screenshots)
 */
window.LabHousing3D = (function () {
  'use strict';

  var THREE_SRC = 'js/vendor-three.js';
  var MODEL_SRC = 'models/labbuddy-housing.glb';
  var START_YAW = -0.62, START_PITCH = 0.24;   // radians: a three-quarter view from the front
  var TURN_PER_S = 0.22;                       // how fast it turns by itself, until the reader touches it
  var DRAG = 0.0085;                           // radians per pixel dragged
  var MAX_PITCH = 1.25;
  var FOV = 26;                                // degrees
  var info = { mode: 'image', reason: 'not started', parts: [] };
  var pose = function () { return false; };

  function three() {
    if (window.LabThree) return Promise.resolve(window.LabThree);
    return new Promise(function (resolve, reject) {
      var tag = document.querySelector('script[src="' + THREE_SRC + '"]');   // Joey may be loading it already
      if (!tag) { tag = document.createElement('script'); tag.src = THREE_SRC; document.head.appendChild(tag); }
      tag.addEventListener('load', function () {
        if (window.LabThree) resolve(window.LabThree); else reject(new Error('three.js did not start'));
      });
      tag.addEventListener('error', function () { reject(new Error('three.js did not load')); });
    });
  }

  function model() {
    return fetch(MODEL_SRC).then(function (r) {
      if (!r.ok) throw new Error('model: HTTP ' + r.status);
      return r.arrayBuffer();
    });
  }

  function start(stage, ui) {
    var canvas = stage.querySelector('canvas');
    return Promise.all([three(), model()]).then(function (got) {
      var T = got[0];
      return new Promise(function (resolve, reject) {
        new T.GLTFLoader().parse(got[1], '', function (gltf) { resolve([T, gltf]); }, reject);
      });
    }).then(function (got) {
      var T = got[0], root = got[1].scene;
      var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = T.NeutralToneMapping;
      renderer.outputColorSpace = T.SRGBColorSpace;

      var scene = new T.Scene();
      var pmrem = new T.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
      scene.add(new T.HemisphereLight(0xffffff, 0x2a3546, 0.5));
      var key = new T.DirectionalLight(0xffffff, 1.4);
      key.position.set(0.4, 0.7, 1);
      scene.add(key);
      scene.add(root);

      // The parts, each with the way it moves when the device is taken apart.
      var parts = [], lo = 0, hi = 0;
      root.traverse(function (o) {
        var e = o.userData && o.userData.explode;
        if (!e) return;
        parts.push({ node: o, move: e, label: o.userData.label || o.name });
        lo = Math.min(lo, e[2]); hi = Math.max(hi, e[2]);
      });
      if (!parts.length) throw new Error('model has no parts');
      var mid = (lo + hi) / 2, depth = hi - lo;   // front-to-back travel, kept centred on the screen

      var camera = new T.PerspectiveCamera(FOV, 1, 0.01, 5);
      var yaw = START_YAW, pitch = START_PITCH, apart = 0, turning = !reduced(), seen = true, dirty = true, last = 0;

      function draw(now) {
        requestAnimationFrame(draw);
        if (!seen) { last = 0; return; }
        if (turning) { if (last) yaw += TURN_PER_S * Math.min(now - last, 100) / 1000; dirty = true; }
        last = now;
        if (!dirty) return;
        dirty = false;
        for (var i = 0; i < parts.length; i++) {
          var m = parts[i].move;
          parts[i].node.position.set(m[0] * apart, m[1] * apart, (m[2] - mid) * apart);
        }
        root.rotation.set(pitch, yaw, 0);
        // Far enough back to hold the device, and the whole row of parts when it is apart.
        var reach = 0.034 + 0.3 * depth * apart;
        var fit = Math.min(1, camera.aspect);
        camera.position.set(0, 0, reach / Math.sin(FOV * Math.PI / 360) / fit);
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      }

      function size() {
        var w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        dirty = true;
      }
      if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
      size();
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; dirty = true; }).observe(stage);
      }

      function turnTo(y, p) { turning = false; yaw = y; pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, p)); dirty = true; }

      // Drag to turn. Up-and-down swipes on a touch screen still scroll the page (touch-action: pan-y).
      var from = null;
      canvas.addEventListener('pointerdown', function (e) {
        from = { x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
        canvas.style.cursor = 'grabbing';
      });
      canvas.addEventListener('pointermove', function (e) {
        if (from) turnTo(from.yaw + (e.clientX - from.x) * DRAG, from.pitch + (e.clientY - from.y) * DRAG);
      });
      function drop() { from = null; canvas.style.cursor = ''; }
      canvas.addEventListener('pointerup', drop);
      canvas.addEventListener('pointercancel', drop);
      canvas.addEventListener('keydown', function (e) {
        var step = 0.12;
        if (e.key === 'ArrowLeft') turnTo(yaw - step, pitch);
        else if (e.key === 'ArrowRight') turnTo(yaw + step, pitch);
        else if (e.key === 'ArrowUp') turnTo(yaw, pitch - step);
        else if (e.key === 'ArrowDown') turnTo(yaw, pitch + step);
        else return;
        e.preventDefault();
      });

      if (ui && ui.apart) {
        var read = function () { apart = Math.max(0, Math.min(1, ui.apart.value / (ui.apart.max || 100))); dirty = true; };
        ui.apart.addEventListener('input', function () {
          read();
          if (turning && apart > 0) turnTo(-1.05, 0.2);   // a side view shows the layers
        });
        read();
      }
      if (ui && ui.front) ui.front.addEventListener('click', function () { turnTo(START_YAW, START_PITCH); });
      if (ui && ui.back) ui.back.addEventListener('click', function () { turnTo(Math.PI - START_YAW, START_PITCH); });

      pose = function (o) {
        if (o.apart != null) { apart = o.apart; if (ui && ui.apart) ui.apart.value = Math.round(o.apart * (ui.apart.max || 100)); }
        turnTo(o.yaw != null ? o.yaw : yaw, o.pitch != null ? o.pitch : pitch);
        return true;
      };
      info = { mode: '3d', reason: '', parts: parts.map(function (p) { return p.label; }) };
      stage.classList.add('is-3d');
      requestAnimationFrame(draw);
    });
  }

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function webgl() {
    try {
      var c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (e) { return false; }
  }

  function LabHousing3D(stage, ui) {
    if (!stage || !stage.querySelector('canvas')) { info.reason = 'no stage'; return; }
    if (!webgl()) { info.reason = 'no WebGL'; return; }
    var go = function () {
      info.reason = 'loading';
      start(stage, ui).catch(function (e) { info = { mode: 'image', reason: String(e && e.message || e), parts: [] }; });
    };
    if (!window.IntersectionObserver) { go(); return; }
    var near = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect();
      go();
    }, { rootMargin: '600px 0px' });
    info.reason = 'waiting to come near the screen';
    near.observe(stage);
  }
  LabHousing3D.info = function () { return info; };
  LabHousing3D.pose = function (o) { return pose(o || {}); };
  return LabHousing3D;
})();
