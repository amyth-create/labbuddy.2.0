/* Lab Buddy: the 3D renderer.
 * Draws the same character as js/companion.js, but from the Blender model (js/companion-model.js) with
 * three.js (js/vendor-three.js). It decides nothing: companion.js owns the state and writes it on the button
 * (data-state, data-work, data-attn, data-act, class is-blink); this file watches those and plays the matching
 * animation clip. Which face and which props go with a clip comes from the table the Blender script exports
 * (window.LabCompanionClips), so the model and the page cannot disagree.
 *
 * If the browser has no WebGL, or anything here fails, nothing changes: the flat drawing stays.
 * The badge, the "zz", the thinking dots and the sparks stay in the flat drawing, on top of the 3D picture.
 * The picture is made for a round window: the camera shows exactly the circle the model was built for.
 *
 * To see the flat drawing on purpose, set window.LabCompanionFlat = true before this file runs.
 *
 *   LabCompanion3D(button)          called by companion.js; safe to call when 3D cannot run
 *   LabCompanion3D.info()           { mode: "svg"|"3d", reason, clips, loop, act }
 *   LabCompanion3D.peek()           what is playing right now, with weights   (tests)
 *   LabCompanion3D.freeze(clip, s)  hold one clip at s seconds, for stills    (tests, screenshots)
 */
window.LabCompanion3D = (function () {
  'use strict';

  var FILES = ['js/vendor-three.js', 'js/companion-model.js']; // only fetched when 3D can run
  var FADE_S = 0.3;            // blend between loops
  var ACT_IN_S = 0.1;          // blend into an act
  var ACT_OUT_S = 0.28;        // and back out of it
  var POP_PER_S = 9;           // how fast a prop pops into its hands, and away again
  var LOOK_YAW = 20;           // degrees the head turns toward the pointer, left or right
  var LOOK_PITCH = 11;         // and up or down
  var LOOK_REACH_PX = 420;     // pointer distance at which the head is fully turned
  var EYE_SHIFT = 0.03;        // how far the eyes slide on the visor, in model units
  var LOOK_IDLE_MS = 4000;     // after this long without pointer movement it looks ahead again
  var SLOW_FPS = 20;           // frame rate while asleep or offline
  var PING_GONE = 2.4;         // ring size at which a ping has faded out
  var info = { mode: 'svg', reason: 'not started', clips: [], loop: '', act: '' };
  var peek = function () { return null; }, freeze = function () { return false; };

  function script(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('could not load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function hasWebGL() {
    try {
      var c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  function bytes(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  /** Which looping clip goes with what companion.js says it is doing. */
  function loopFor(state, work) {
    return state === 'offline' ? 'offline' : state === 'working' ? (work === 'mail' ? 'sort' : 'read')
      : state === 'listening' ? 'listen' : state === 'noting' ? 'note' : state === 'sleep' ? 'sleep' : 'idle';
  }
  /** A table entry is one name, or [[name, from what share of the clip], ...]. */
  function pick(entry, fallback, share) {
    if (!entry) return fallback;
    if (typeof entry === 'string') return entry;
    var out = fallback;
    entry.forEach(function (e) { if (share >= e[1]) out = e[0]; });
    return out;
  }

  function mount(host) {
    if (window.LabCompanionFlat) { info.reason = 'switched off (window.LabCompanionFlat)'; return; }
    if (!hasWebGL()) { info.reason = 'no WebGL in this browser'; return; }
    info.reason = 'loading';
    Promise.all(FILES.map(script)).then(function () {
      return new Promise(function (resolve, reject) {
        new window.LabThree.GLTFLoader().parse(bytes(window.LabCompanionModel), '', resolve, reject);
      });
    }).then(function (gltf) { start(host, gltf, window.LabCompanionClips); }).catch(function (e) {
      info.mode = 'svg';
      info.reason = String((e && e.message) || e);
      delete host.dataset.render;
    });
  }

  function start(host, gltf, table) {
    var T = window.LabThree;
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var canvas = document.createElement('canvas');
    canvas.className = 'c-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    var renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;
    var scene = new T.Scene();
    scene.environment = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.75;
    var key = new T.DirectionalLight(0xffffff, 1.5);
    key.position.set(-3, 6, 7);
    scene.add(key, new T.HemisphereLight(0xffffff, 0x9fb3a8, 0.35));
    scene.add(gltf.scene);

    // The camera shows exactly the round window the model was built for (numbers from the Blender script).
    var F = table.frame, dist = F.radius / Math.tan(F.fov * Math.PI / 360);
    var camera = new T.PerspectiveCamera(F.fov, 1, 1, 40);
    camera.position.set(0, F.centre + dist * Math.sin(F.lift), dist * Math.cos(F.lift));
    camera.lookAt(0, F.centre, 0);

    // a soft shadow on the floor
    var sc = document.createElement('canvas');
    sc.width = sc.height = 128;
    var g = sc.getContext('2d'), grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    var shadow = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    scene.add(shadow);

    // things found by the names the Blender script gave them
    function node(name) { return gltf.scene.getObjectByName(name) || null; }
    var head = node('head'), root = node('root'), pingBone = node('ping'), ring = node('ping_ring');
    var eyes = { open: node('eyes_open'), happy: node('eyes_happy'), shut: node('eyes_shut') };
    var mouths = { smile: node('mouth_smile'), open: node('mouth_open'), flat: node('mouth_flat') };
    var props = {};                                    // name -> { node, pop: 0..1 }
    table.props.concat(['pen']).forEach(function (n) { var o = node(n); if (o) props[n] = { node: o, pop: n === 'pen' ? 1 : 0 }; });
    var mats = {};
    gltf.scene.traverse(function (o) {
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { mats[m.name] = m; });
    });
    if (!head || !root || !eyes.open || !mats.bot) throw new Error('the model is missing a named part');
    if (mats.ping) { mats.ping.transparent = true; mats.ping.depthWrite = false; }
    var eyeRest = eyes.open.position.clone(), headPose = head.quaternion.clone(); // headPose: the clip's own pose, before the look is added

    /* ---------- colours come from the page's own tokens, so the page stays in charge of the look ---------- */
    function token(name, fallback) {
      var v = getComputedStyle(host).getPropertyValue(name).trim();
      try { return new T.Color(v || fallback); } catch (e) { return new T.Color(fallback); }
    }
    function paint(name, color, glow) {              // glow: 0..1 = how much of the colour is its own light
      var m = mats[name];
      if (!m) return;
      m.color.copy(color);
      if (glow != null) { m.emissive.copy(color); m.emissiveIntensity = glow; m.color.multiplyScalar(1 - 0.7 * glow); }
    }
    var C = {};
    function recolour() {
      C = { bot: token('--bot', '#bfe8d8'), coat: token('--coat', '#ffffff'), line: token('--bot-line', '#1f2d27'), visor: token('--visor', '#101622'),
            eye: token('--eye', '#a4f7d4'), blush: token('--blush', '#f08aa0'), accent: token('--prop', '#a06edc'),
            sheet: token('--sheet', '#eee9ff'), mail: token('--mail', '#ffd98a'), good: token('--good', '#2f9e5e'), warn: token('--warn', '#c98a12'), muted: token('--muted', '#55645c') };
      paint('bot', C.bot);
      paint('coat', C.coat);
      paint('coat2', C.coat.clone().lerp(C.line, 0.13));
      paint('seam', C.coat.clone().lerp(C.line, 0.38));
      paint('visor', C.visor);
      paint('line', C.line);
      paint('accent', C.accent);
      paint('sheet', C.sheet);
      paint('mail', C.mail);
      paint('blush', C.blush, 0.3);
      paint('white', new T.Color('#ffffff'), 0.5);
      sync();
    }

    /* ---------- animation ---------- */
    var mixer = new T.AnimationMixer(gltf.scene), actions = {}, loop = null, act = null, frozen = null;
    gltf.animations.forEach(function (clip) { actions[clip.name] = mixer.clipAction(clip); });
    info.clips = Object.keys(actions).sort();
    function setLoop(name) {
      var next = actions[name];
      if (!next || next === loop) return;
      next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (act) next.setEffectiveWeight(0);             // an act is on top right now; it fades the loop back in when it ends
      else if (loop) loop.crossFadeTo(next, reduce ? 0 : FADE_S, false);
      if (act && loop) loop.stop();
      loop = next;
      info.loop = name;
    }
    function setAct(name) {
      var next = !reduce && table.clips[name] && !table.clips[name].loop ? actions[name] : null;
      if (next === act) return;
      if (act) act.fadeOut(ACT_OUT_S);
      if (next) {
        next.reset();
        next.setLoop(name === 'cheer' ? T.LoopRepeat : T.LoopOnce, Infinity);
        next.clampWhenFinished = true;
        next.setEffectiveWeight(1).fadeIn(ACT_IN_S).play();
        if (loop) loop.fadeOut(ACT_IN_S);
      } else if (loop) {
        loop.reset().setEffectiveWeight(1).fadeIn(ACT_OUT_S).play();
      }
      act = next;
      info.act = next ? name : '';
    }

    /* ---------- follow what companion.js wrote on the button ---------- */
    var state = 'idle', attn = 'clear', pulse = false;
    function sync() {
      state = host.dataset.state || 'idle';
      attn = host.dataset.attn || 'clear';
      if (!frozen) {
        setLoop(loopFor(state, host.dataset.work || ''));
        setAct(host.dataset.act || '');
      }
      // the light on the antenna and the liquid in the test tube say how things stand
      var off = state === 'offline', lamp = off || state === 'sleep' ? C.muted : state === 'working' ? C.accent : attn === 'clear' ? C.good : C.warn;
      pulse = state === 'working' || state === 'listening';
      paint('bulb', lamp, off ? 0.1 : 1);
      paint('ping', lamp, 1);
      paint('liquid', off ? C.muted : attn === 'clear' ? C.good : C.warn, off ? 0 : 0.35);
      paint('eye', C.eye, off ? 0.4 : 1);
      wake();
    }
    /** Face and props for the clip that is showing, at this share (0..1) of it. */
    function dress(name, share, step) {
      var c = table.clips[name] || {};
      var eye = pick(c.eyes, 'open', share), mouth = pick(c.mouth, 'smile', share);
      Object.keys(eyes).forEach(function (k) { if (eyes[k]) eyes[k].visible = k === eye; });
      Object.keys(mouths).forEach(function (k) { if (mouths[k]) mouths[k].visible = k === mouth; });
      eyes.open.scale.y = host.classList.contains('is-blink') ? 0.08 : 1;
      Object.keys(props).forEach(function (n) {
        var p = props[n], want = n === 'pen' ? ((c.hide || []).indexOf('pen') < 0 ? 1 : 0) : ((c.props || []).indexOf(n) >= 0 ? 1 : 0);
        p.pop = step < 0 || reduce ? want : p.pop + (want - p.pop) * Math.min(1, step * POP_PER_S);
        p.node.visible = p.pop > 0.03;
        p.node.scale.setScalar(Math.max(0.001, p.pop));
      });
      if (ring && pingBone) {                          // the ring fades as it grows
        var s = pingBone.scale.x;
        ring.visible = s > 0.02;
        if (mats.ping) mats.ping.opacity = Math.max(0, Math.min(1, 1.25 - s / PING_GONE));
      }
    }

    /* ---------- the head and eyes follow the pointer ---------- */
    var want = { yaw: 0, pitch: 0 }, look = { yaw: 0, pitch: 0 }, lastPointer = 0;
    var turn = new T.Quaternion(), euler = new T.Euler();
    function onPointer(ev) {
      var r = host.getBoundingClientRect();
      if (!r.width) return;
      want.yaw = Math.max(-1, Math.min(1, (ev.clientX - (r.left + r.width / 2)) / LOOK_REACH_PX));
      want.pitch = Math.max(-1, Math.min(1, (ev.clientY - (r.top + r.height * 0.36)) / LOOK_REACH_PX));
      lastPointer = performance.now();
      wake();
    }

    /* ---------- drawing ---------- */
    var raf = 0, last = 0, lastDraw = 0, visible = true, dead = false;
    function draw(now) {
      raf = 0;
      if (dead) return;
      var dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      var slow = !act && (state === 'sleep' || state === 'offline');
      if (frozen || !slow || now - lastDraw >= 1000 / SLOW_FPS) {
        var step = slow ? Math.min(0.2, (now - (lastDraw || now)) / 1000) : dt, name, share = 0;
        lastDraw = now;
        head.quaternion.copy(headPose);                 // take last frame's look off again; the mixer only writes when a clip moves the head
        if (frozen) {
          mixer.stopAllAction();
          loop = act = null;
          var a = actions[frozen.name];
          a.reset().setEffectiveWeight(1).play();
          a.time = Math.min(frozen.t, a.getClip().duration);
          mixer.update(0);
          name = frozen.name;
          share = a.time / a.getClip().duration;
          step = -1;
        } else {
          mixer.update(reduce ? 0 : step);
          name = act ? info.act : info.loop;
          if (act) share = act.time / act.getClip().duration;
        }
        headPose.copy(head.quaternion);
        var follow = !frozen && !act && state === 'idle' && !reduce && now - lastPointer < LOOK_IDLE_MS;
        var k = step < 0 ? 1 : 1 - Math.exp(-step * 7);
        look.yaw += ((follow ? want.yaw : 0) - look.yaw) * k;
        look.pitch += ((follow ? want.pitch : 0) - look.pitch) * k;
        euler.set(look.pitch * LOOK_PITCH * Math.PI / 180, look.yaw * LOOK_YAW * Math.PI / 180, 0, 'YXZ');
        head.quaternion.multiply(turn.setFromEuler(euler));
        eyes.open.position.set(eyeRest.x + look.yaw * EYE_SHIFT, eyeRest.y - look.pitch * EYE_SHIFT * 0.7, eyeRest.z);
        dress(name, share, step);
        if (mats.bulb && pulse && !reduce && !frozen) mats.bulb.emissiveIntensity = 0.55 + 0.45 * Math.sin(now / 160);
        var up = root.position.y;                       // the shadow shrinks while it is in the air
        shadow.scale.set(0.66 - up * 0.5, 0.36 - up * 0.3, 1);
        shadow.material.opacity = 1 - up * 1.6;
        renderer.render(scene, camera);
        if (info.mode !== '3d') { info.mode = '3d'; info.reason = ''; host.dataset.render = '3d'; }
      }
      if (!frozen && !reduce && visible && !document.hidden) raf = requestAnimationFrame(draw);
    }
    function wake() { if (!raf && !dead) { last = 0; raf = requestAnimationFrame(draw); } }

    function resize() {
      var side = Math.min(host.clientWidth, host.clientHeight);
      if (!side) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(side, side, false);
      wake();
    }
    function stop(why) {                                 // give the window back to the flat drawing
      dead = true;
      info.mode = 'svg';
      info.reason = why;
      delete host.dataset.render;
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }

    canvas.addEventListener('webglcontextlost', function () { stop('the browser took the 3D context away'); });
    new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ['data-state', 'data-work', 'data-attn', 'data-act', 'class'] });
    new MutationObserver(recolour).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    if (window.matchMedia) {
      var scheme = window.matchMedia('(prefers-color-scheme: dark)');
      if (scheme.addEventListener) scheme.addEventListener('change', recolour);
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) wake(); }).observe(host);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
    document.addEventListener('pointermove', onPointer, { passive: true });

    recolour();
    resize();
    peek = function () {
      var out = { time: mixer.time, weights: {}, props: [] };
      Object.keys(actions).forEach(function (n) { var w = actions[n].getEffectiveWeight(); if (actions[n].isRunning() && w > 0.001) out.weights[n] = Math.round(w * 100) / 100; });
      Object.keys(props).forEach(function (n) { if (props[n].node.visible) out.props.push(n); });
      return out;
    };
    freeze = function (name, seconds) {
      if (!actions[name]) return false;
      frozen = { name: name, t: seconds || 0 };
      wake();
      return true;
    };
  }

  mount.info = function () { return info; };
  mount.peek = function () { return peek(); };
  mount.freeze = function (name, seconds) { return freeze(name, seconds); };
  return mount;
})();
