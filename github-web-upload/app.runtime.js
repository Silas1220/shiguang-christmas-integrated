// shiguang-christmas-tree/assets/app/entrance.js
var clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => x * x * (3 - 2 * x), cubic = (x) => 1 - Math.pow(1 - x, 3);
async function connectEntrance(scene) {
  let gate = document.getElementById("entrance-gate"), start = document.getElementById("light-tree"), replay = document.getElementById("replay-entrance"), flash = document.getElementById("entrance-flash"), veil = document.getElementById("entrance-veil"), status = document.getElementById("loading"), cameraEnd = scene.camera.position.clone(), endTarget = scene.controls.target.clone(), baseExposure = scene.renderer.toneMappingExposure, active = !1, origin = null, flashed = !1, resolvePlay = null, complete = null, starts = scene.particles.map((p, i) => {
    let u = i * 0.61803398875 % 1, v = i * 0.41421356237 % 1, theta = u * Math.PI * 2, phi = Math.acos(2 * v - 1), r = 7.04 + i % 53 / 53 * 8.32;
    return [Math.sin(phi) * Math.cos(theta) * r, Math.cos(phi) * r * 0.7, Math.sin(phi) * Math.sin(theta) * r];
  }), order = scene.particles.map((p, i) => clamp((p.tree[1] + 3.2) / 7.6 * 0.75 + i * 0.754877666 % 1 * 0.25)), elapsed = 0, savedAuto = !0, savedMax = 25, particleMeshes = new Set(scene.batches.map((batch) => batch.mesh)), detailNodes = scene.group.children.filter((node) => !particleMeshes.has(node)), detailVisibility = /* @__PURE__ */ new Map(), detailScales = new Map(detailNodes.map((node) => [node, node.scale.clone()]));
  function finish() {
    if (active) {
      active = !1, scene.positions.forEach((position, i) => position.fromArray(scene.particles[i][scene.shape])), scene.camera.position.copy(cameraEnd), scene.controls.target.copy(endTarget), scene.controls.maxDistance = savedMax, scene.controls.enabled = !0, scene.controls.update(), scene.autoRotate = savedAuto, scene.renderer.toneMappingExposure = baseExposure, scene.group.scale.setScalar(1), document.body.classList.remove("is-entering"), document.body.classList.add("is-ready"), scene.container.inert = !1, document.querySelectorAll(".topbar,.intro,.control-panel,.shape-dock,footer").forEach((el) => el.inert = !1), detailNodes.forEach((node) => {
        node.visible = detailVisibility.get(node) ?? !0, node.scale.copy(detailScales.get(node));
      });
      for (let p of scene.photos) p.group && (p.group.visible = !0);
      replay.disabled = !1, document.getElementById("skip-entrance").hidden = !0, veil.style.opacity = "0", window.dispatchEvent(new CustomEvent("entrance:complete", { detail: { shape: scene.shape } })), complete?.(), complete = null, resolvePlay?.(), resolvePlay = null;
    }
  }
  let controller = {
    get active() {
      return active;
    },
    get elapsed() {
      return elapsed;
    },
    update(time) {
      if (!active) return;
      if (origin === null && (origin = time), elapsed = (time - origin) / 1e3, scene.reduced || elapsed >= 4.75) {
        finish();
        return;
      }
      let k = cubic(clamp((elapsed - 0.05) / 4.15));
      scene.camera.position.set(cameraEnd.x, cameraEnd.y + (3.6 - cameraEnd.y) * (1 - k), cameraEnd.z * (2.35 - 1.35 * k)), clamp((elapsed - 0.15) / 3.6) > 0.9 && !flashed && (flashed = !0, flash.classList.remove("flash"), flash.offsetWidth, flash.classList.add("flash"), window.dispatchEvent(new Event("entrance:flash"))), veil.style.opacity = String(1 - clamp((elapsed - 0.25) / 0.6)), scene.renderer.toneMappingExposure = baseExposure + 0.42 * Math.sin(clamp((elapsed - 3.39) / 0.95) * Math.PI);
    },
    position(i, position, target) {
      if (!active) return;
      let prog = clamp((clamp((elapsed - 0.15) / 3.6) - order[i] * 0.55) / 0.45), e = smooth(prog), s = starts[i], angle = (1 - e) * (2.6 - order[i] * 1.6), ca = Math.cos(angle), sa = Math.sin(angle), x = s[0] * (1 - e) + target[0] * e, z = s[2] * (1 - e) + target[2] * e;
      position.set(x * ca - z * sa, s[1] * (1 - e) + target[1] * e + (1 - e) * 1.9 * Math.sin(order[i] * Math.PI), x * sa + z * ca);
    },
    beforeRender() {
      if (!active) return;
      let k = cubic(clamp((elapsed - 0.05) / 4.15));
      scene.camera.position.set(cameraEnd.x, cameraEnd.y + (3.6 - cameraEnd.y) * (1 - k), cameraEnd.z * (2.35 - 1.35 * k)), scene.camera.lookAt(endTarget);
      let burst = Math.sin(clamp((elapsed - 3.39) / 0.95) * Math.PI);
      scene.group.scale.setScalar(1 + 0.045 * burst);
      let reveal = cubic(clamp((elapsed - 3.15) / 1.6));
      detailNodes.forEach((node) => {
        node.visible = elapsed > 3.15 && (detailVisibility.get(node) ?? !0), node.scale.copy(detailScales.get(node)).multiplyScalar(1e-3 + 0.999 * reveal);
      });
      for (let p of scene.photos) p.group && (p.group.visible = elapsed > 3.75);
    },
    play() {
      if (!active)
        return detailNodes.forEach((node) => detailVisibility.set(node, node.visible)), scene.transition = null, scene.selected = -1, origin = null, elapsed = 0, flashed = !1, active = !0, savedAuto = scene.autoRotate, scene.autoRotate = !1, savedMax = scene.controls.maxDistance, scene.controls.maxDistance = Math.max(savedMax, cameraEnd.z * 2.5), scene.controls.enabled = !1, document.body.classList.add("is-entering"), document.body.classList.remove("is-ready"), scene.container.inert = !0, document.querySelectorAll(".topbar,.intro,.control-panel,.shape-dock,footer").forEach((el) => el.inert = !0), replay.disabled = !0, document.getElementById("skip-entrance").hidden = !1, veil.style.opacity = "1", gate.hidden = !0, new Promise((resolve) => resolvePlay = resolve);
    },
    finish
  };
  scene.entrance = controller, window.christmasState = () => ({ shape: scene.shape, entering: active, elapsed, controlsEnabled: scene.controls.enabled, photoCount: scene.photos.length, camera: scene.camera.position.toArray(), particle: scene.positions[0].toArray() }), replay.addEventListener("click", () => controller.play()), document.getElementById("skip-entrance").addEventListener("click", finish), document.addEventListener("keydown", (e) => {
    !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.key.toLowerCase() === "r" && !document.getElementById("photo-dialog").open && !active && controller.play();
  }), document.addEventListener("visibilitychange", () => {
    document.hidden && active && finish();
  }), status.hidden = !0, start.disabled = !1, start.textContent = "\u70B9\u4EAE\u8FD9\u4EFD\u56DE\u5FC6", await new Promise((resolve) => start.addEventListener("click", () => {
    complete = resolve, controller.play();
  }, { once: !0 }));
}

// shiguang-christmas-tree/assets/app/app.integrated.js
import * as _0xdba1e2 from "three";
import * as _0xde08e9 from "three";
import { OrbitControls as _0x5df03b } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment as _0x1465af } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer as _0x117bbf } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass as _0x22c4d1 } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass as _0x4c68cd } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass as _0x496dce } from "three/addons/postprocessing/OutputPass.js";
import * as _0xc78009 from "three";
import { mergeGeometries as _0x567eda } from "three/addons/utils/BufferGeometryUtils.js";
import * as _0x511c83 from "three";
var Be = ["tree", "cloud", "ring", "heart"], Ge = (_0x563b92) => Math.max(1, _0x563b92 / 1.5);
function ot(_0x5721b6 = 2026) {
  return () => {
    _0x5721b6 |= 0, _0x5721b6 = _0x5721b6 + 1831565813 | 0;
    let _0xc5693a = Math.imul(_0x5721b6 ^ _0x5721b6 >>> 15, 1 | _0x5721b6);
    return _0xc5693a = _0xc5693a + Math.imul(_0xc5693a ^ _0xc5693a >>> 7, 61 | _0xc5693a) ^ _0xc5693a, ((_0xc5693a ^ _0xc5693a >>> 14) >>> 0) / 4294967296;
  };
}
function ne({
  color: _0x482dbf,
  ribbon: _0xe40408,
  accent: _0x4152a2
}, _0x4c82b5 = "balanced") {
  if (_0x482dbf === "gold" && !_0xe40408) {
    let _0x37b0a9 = _0x4c82b5 === "lush" ? 0.8 : _0x4c82b5 === "balanced" ? 0.56 : 0;
    if (_0x4152a2 < _0x37b0a9) return _0x4152a2 < _0x37b0a9 * 0.68 ? "green" : "jade";
    if (_0x4152a2 < _0x37b0a9 + (1 - _0x37b0a9) * 0.3) return "champagne";
  }
  if (_0x482dbf === "green") {
    if (_0x4152a2 < (_0x4c82b5 === "lush" ? 0.08 : _0x4c82b5 === "balanced" ? 0.14 : 0.22)) return "ice";
    if (_0x4152a2 < 0.55) return "jade";
  }
  return _0x482dbf === "red" && _0x4152a2 < 0.4 ? "rose" : _0x482dbf;
}
function De(_0x589c6c = 4800) {
  let _0x5f16a2 = ot(), _0x4561e8 = [], _0xd979f9 = ot(1219);
  for (let _0x21198d = 0; _0x21198d < _0x589c6c; _0x21198d++) {
    let _0x692fb9 = _0x5f16a2(), _0x44d1a6 = _0x5f16a2() * Math.PI * 2, _0x225328 = Math.min(4, Math.floor(_0x692fb9 * 5)), _0x544482 = _0x692fb9 * 6.8 - 3.2, _0x46b1aa = (1 - _0x692fb9) * 2.6 * (0.78 + 0.22 * (1 - (_0x692fb9 * 5 - _0x225328))), _0x48f625 = _0x21198d % 5 === 0, _0x40aaa0 = _0x48f625 ? _0x692fb9 * Math.PI * 2 * 6 : _0x44d1a6, _0x4e856e = _0x46b1aa * (_0x48f625 ? 1.025 : Math.sqrt(_0x5f16a2())), _0x10b0bd = [Math.cos(_0x40aaa0) * _0x4e856e, _0x544482, Math.sin(_0x40aaa0) * _0x4e856e], _0xb9a7d3 = _0x48f625 ? "gold" : _0x5f16a2() < 0.17 ? "red" : _0x5f16a2() < 0.46 ? "gold" : "green";
    if (_0x21198d > _0x589c6c - 140) {
      let _0x4ea468 = _0x21198d - (_0x589c6c - 140), _0x587296 = _0x4ea468 % 10, _0x59b5d6 = _0x5f16a2(), _0x3e6156 = _0x587296 * Math.PI / 5 + Math.PI / 2, _0x1fd790 = (_0x587296 + 1) * Math.PI / 5 + Math.PI / 2, _0x34ba94 = _0x587296 % 2 === 0 ? 0.44 : 0.2, _0x48e6ea = _0x587296 % 2 === 0 ? 0.2 : 0.44;
      _0x10b0bd = [Math.cos(_0x3e6156) * _0x34ba94 * (1 - _0x59b5d6) + Math.cos(_0x1fd790) * _0x48e6ea * _0x59b5d6, 3.95 + Math.sin(_0x3e6156) * _0x34ba94 * (1 - _0x59b5d6) + Math.sin(_0x1fd790) * _0x48e6ea * _0x59b5d6, (_0x5f16a2() - 0.5) * 0.08], _0xb9a7d3 = "bright";
    }
    let _0x2a1acb = 19.6 * Math.sqrt(_0x5f16a2()), _0x415027 = (_0x5f16a2() - 0.5) * 22, _0x3fd81f = _0x5f16a2() * Math.PI * 2, _0x594ced = _0x2a1acb * Math.cos(_0x3fd81f), _0x3cc6cb = _0x2a1acb * Math.sin(_0x3fd81f), _0x1e8d45 = [_0x594ced, _0x415027 + 0.5 * Math.sin(_0x594ced * 0.55), _0x3cc6cb], _0x206a6e = Math.sqrt(_0x5f16a2()), _0x1e1a17 = _0x5f16a2() * Math.PI * 2, _0x2cf96a = _0x44d1a6 + _0x692fb9 * 5, _0x1cd1ba = 2.35 + 0.57 * _0x206a6e * Math.cos(_0x1e1a17) + 0.07 * Math.sin(_0x2cf96a * 15), _0x51c22e = _0xb9a7d3 === "bright" ? 0.46 + 0.07 * Math.cos(_0x1e1a17) : 0.37 * _0x206a6e * Math.sin(_0x1e1a17), _0x51ce27 = [Math.cos(_0x2cf96a) * _0x1cd1ba, Math.sin(_0x2cf96a) * _0x1cd1ba, _0x51c22e], _0x2f700b = _0x44d1a6, _0x297a02 = Math.sqrt(_0x5f16a2()), _0x1c508b = [16 * Math.sin(_0x2f700b) ** 3 * 0.23 * _0x297a02, (13 * Math.cos(_0x2f700b) - 5 * Math.cos(2 * _0x2f700b) - 2 * Math.cos(3 * _0x2f700b) - Math.cos(4 * _0x2f700b)) * 0.23 * _0x297a02 + 0.4, (_0x5f16a2() - 0.5) * 1.15], _0xdbc2a9 = {
      tree: _0x10b0bd,
      cloud: _0x1e8d45,
      ring: _0x51ce27,
      heart: _0x1c508b,
      color: _0xb9a7d3,
      accent: _0xd979f9(),
      ribbon: _0x48f625 && _0xb9a7d3 === "gold",
      size: (0.022 + _0x5f16a2() * 0.035) * (_0xb9a7d3 === "red" ? 1.4 : 1),
      phase: _0x5f16a2() * Math.PI * 2
    };
    _0xdbc2a9.treeTint = ne(_0xdbc2a9), _0x4561e8.push(_0xdbc2a9);
  }
  return _0x4561e8;
}
function Oe(_0x1b73c0, _0x3a7d79) {
  return _0x1b73c0 === 0 ? -1 : _0x3a7d79 >= 0 && _0x3a7d79 < _0x1b73c0 ? (_0x3a7d79 + 1) % _0x1b73c0 : 0;
}
function We(_0x2bb54c, _0xb74e1b, _0x5d37f5) {
  let _0x517c9d = _0x2bb54c.indexOf(_0xb74e1b), _0x1003af = _0x2bb54c.indexOf(_0x5d37f5);
  _0x517c9d < 0 || _0x1003af < 0 || _0x517c9d === _0x1003af || (_0x2bb54c.splice(_0x517c9d, 1), _0x2bb54c.splice(_0x1003af, 0, _0xb74e1b));
}
var se = (_0x92f7bd) => Math.max(0, Math.min(1, _0x92f7bd));
var Ft = class {
  constructor() {
    this.reset();
  }
  reset() {
    this.gap = null, this.time = null;
  }
  update(_0x34b150, _0x3368d0, _0x148451, _0x696164) {
    let _0x4822a9 = (_0x3368d0 - this.time) / 1e3, _0x1ec558 = this.gap !== null && _0x4822a9 > 0 && _0x4822a9 < 0.25, _0x2b10a6 = Math.max(5e-3, Math.min(0.014, (_0x148451 || 0.09) * 0.09)), _0x2dcd77 = _0x696164 + _0x2b10a6, _0x1e1b6d = Math.max(0.08, 0.76 - _0x696164) - 2 * _0x2b10a6, _0x49a871 = (_0x229c48) => {
      let _0xf0484 = se((_0x229c48 - _0x2dcd77) / _0x1e1b6d);
      return _0xf0484 * _0xf0484 * (3 - 2 * _0xf0484);
    }, _0x17e070 = this.gap;
    this.gap = _0x1ec558 ? Math.max(_0x34b150 - _0x2b10a6, Math.min(_0x34b150 + _0x2b10a6, _0x17e070)) : _0x34b150, this.time = _0x3368d0;
    let _0x12c286 = _0x49a871(this.gap), _0x3ca7ae = _0x1ec558 ? (_0x12c286 - _0x49a871(_0x17e070)) * _0x1e1b6d : 0;
    return {
      spread: _0x12c286,
      speed: Math.max(0, _0x3ca7ae / Math.max(0.025, _0x4822a9) - 0.12)
    };
  }
};
function ze(_0x33cb49, _0x5d6b6b, _0x2c463e, _0x41fa3b, _0x3b46a8) {
  let _0x43acb8 = _0x33cb49 + _0x5d6b6b, _0x2c33c7 = Math.min(12, Math.max(0, _0x43acb8 - _0x41fa3b)) * _0x2c463e;
  return {
    distance: Math.min(_0x3b46a8, _0x43acb8 - _0x2c33c7),
    offset: _0x2c33c7
  };
}
function qe(_0x108cb4, _0x54de56, _0x18d874, _0x344447, _0x42619a = [0, 0, 0]) {
  let _0x48eeca = Math.hypot(_0x54de56[0] - _0x42619a[0], _0x54de56[1] - _0x42619a[1], _0x54de56[2] - _0x42619a[2]);
  if (_0x344447 === "palmScatter") {
    let _0x1c6c4a = Math.min(0.32, _0x48eeca * 0.014), _0x2a0881 = se((_0x18d874 - _0x1c6c4a) / 1.55), _0x27edd7 = _0x2a0881 * _0x2a0881 * (3 - 2 * _0x2a0881);
    return _0x108cb4.map((_0xc4a9b, _0x208e87) => _0xc4a9b + (_0x54de56[_0x208e87] - _0xc4a9b) * _0x27edd7);
  }
  let _0x113db2 = se(_0x344447 === "scatter" ? (_0x18d874 - _0x48eeca * 0.045) / 1.35 : _0x18d874 / 2.35), _0x1b6e06 = _0x113db2 * _0x113db2 * (3 - 2 * _0x113db2);
  if (_0x344447 === "spiral") {
    let _0x46a334 = Math.atan2(_0x108cb4[2], _0x108cb4[0]), _0x13f3c8 = Math.atan2(_0x54de56[2], _0x54de56[0]), _0x469958 = Math.atan2(Math.sin(_0x13f3c8 - _0x46a334), Math.cos(_0x13f3c8 - _0x46a334)), _0x2ce55c = _0x46a334 + (_0x469958 + Math.PI * 4) * _0x1b6e06, _0xcf8cc5 = Math.hypot(_0x108cb4[0], _0x108cb4[2]) * (1 - _0x1b6e06) + Math.hypot(_0x54de56[0], _0x54de56[2]) * _0x1b6e06 + Math.sin(_0x113db2 * Math.PI) * 0.8;
    return [Math.cos(_0x2ce55c) * _0xcf8cc5, _0x108cb4[1] + (_0x54de56[1] - _0x108cb4[1]) * _0x1b6e06 + Math.sin(_0x113db2 * Math.PI) * 0.6, Math.sin(_0x2ce55c) * _0xcf8cc5];
  }
  return _0x108cb4.map((_0xa06de0, _0x3fbaa3) => _0xa06de0 + (_0x54de56[_0x3fbaa3] - _0xa06de0) * _0x1b6e06);
}
var _0x29eb43 = {};
_0x29eb43.treeBrightness = [50, 150], _0x29eb43.cloudBrightness = [50, 170], _0x29eb43.glow = [0, 150], _0x29eb43.twinkle = [0, 130];
var _0x15f6bb = {};
_0x15f6bb.photoCount = " \u9897", _0x15f6bb.decorationCount = " \u4EF6";
var Ro = _0x29eb43, ko = ["accent", "balanced", "lush"], Ho = ["reflection", "foreground", "crystals", "decorations", "photoLight", "bellSound"], ae = "christmas-lighting-v1", At = 21, je = 21, Fo = {
  photoCount: At,
  decorationCount: je
}, Ao = _0x15f6bb, Lt = Object.freeze({
  treeBrightness: 100,
  cloudBrightness: 100,
  glow: 100,
  twinkle: 100,
  greenery: "balanced",
  photoCount: 7,
  reflection: !0,
  foreground: !0,
  crystals: !0,
  decorations: !0,
  decorationCount: je,
  photoLight: !0,
  bellSound: !1
});
function le(_0x5b6e97) {
  let _0x252f8c = {
    ...Lt
  };
  if (!_0x5b6e97 || typeof _0x5b6e97 != "object") return _0x252f8c;
  for (let [_0x431dda, _0x206f20] of Object.entries(Fo)) Number.isFinite(_0x5b6e97[_0x431dda]) && (_0x252f8c[_0x431dda] = Math.min(_0x206f20, Math.max(1, Math.round(_0x5b6e97[_0x431dda]))));
  for (let [_0x2bc10c, [_0x2da105, _0x28afa0]] of Object.entries(Ro)) {
    let _0x323c83 = _0x5b6e97[_0x2bc10c];
    Number.isFinite(_0x323c83) && (_0x252f8c[_0x2bc10c] = Math.max(_0x2da105, Math.min(_0x28afa0, _0x323c83)));
  }
  ko.includes(_0x5b6e97.greenery) && (_0x252f8c.greenery = _0x5b6e97.greenery);
  for (let _0x3d36e2 of Ho) typeof _0x5b6e97[_0x3d36e2] == "boolean" && (_0x252f8c[_0x3d36e2] = _0x5b6e97[_0x3d36e2]);
  return _0x252f8c;
}
var Ue = "christmas-lighting-config-version";
function Ne(_0x45abb4, _0x20e58a, _0x507369 = null, _0x62826e = null) {
  let _0xe692cf = {
    ...Lt
  }, _0xd40a35 = _0x507369 ? le(_0x507369) : _0xe692cf, _0x5958b5 = [..._0x45abb4.querySelectorAll("input[name], select[name]")], _0x26f156, _0x1cedb0 = null;
  try {
    _0x1cedb0 = localStorage.getItem(Ue);
  } catch {
  }
  if (_0x62826e && _0x1cedb0 !== String(_0x62826e)) {
    _0x26f156 = {
      ..._0xd40a35
    };
    try {
      localStorage.setItem(ae, JSON.stringify(_0x26f156)), localStorage.setItem(Ue, String(_0x62826e));
    } catch {
    }
  } else try {
    let _0x3c0daf = JSON.parse(localStorage.getItem(ae)), _0x54395e = {
      ..._0xd40a35
    };
    _0x26f156 = _0x3c0daf ? le(_0x3c0daf) : _0x54395e;
  } catch {
    _0x26f156 = {
      ..._0xd40a35
    };
  }
  let _0x56094b = () => {
    for (let _0x446669 of _0x5958b5) {
      let _0x8ce6a4 = _0x26f156[_0x446669.name];
      _0x446669.type === "checkbox" ? _0x446669.checked = _0x8ce6a4 : _0x446669.value = String(_0x8ce6a4), _0x446669.name === "decorationCount" && (_0x446669.disabled = !_0x26f156.decorations), _0x446669.type === "range" && (_0x45abb4.querySelector('output[for="'.concat(_0x446669.id, '"]')).value = _0x8ce6a4 + (Ao[_0x446669.name] ?? "%"));
    }
    _0x20e58a(_0x26f156);
  }, _0x544c15 = () => {
    try {
      localStorage.setItem(ae, JSON.stringify(_0x26f156));
    } catch {
    }
  };
  _0x45abb4.addEventListener("input", (_0x24bf5d) => {
    let _0x327d7a = _0x24bf5d.target;
    if (!_0x5958b5.includes(_0x327d7a)) return;
    let _0x2c6de5 = _0x327d7a.value;
    _0x327d7a.type === "checkbox" && (_0x2c6de5 = _0x327d7a.checked), _0x327d7a.type === "range" && (_0x2c6de5 = _0x327d7a.valueAsNumber), _0x26f156 = le({
      ..._0x26f156,
      [_0x327d7a.name]: _0x2c6de5
    }), _0x56094b();
  }), _0x45abb4.addEventListener("change", _0x544c15), _0x45abb4.addEventListener("reset", (_0x5cf801) => {
    _0x5cf801.preventDefault(), _0x26f156 = {
      ..._0xd40a35
    }, _0x56094b(), _0x544c15();
  }), _0x56094b();
}
function Lo(_0x394505) {
  let _0x2e5b2d = {};
  _0x2e5b2d.length = 12;
  let _0xde5857 = Array.from(_0x2e5b2d, () => ({
    weight: 0,
    r: 0,
    g: 0,
    b: 0
  }));
  for (let _0x74af66 = 0; _0x74af66 + 3 < _0x394505.length; _0x74af66 += 4) {
    let [_0x49da9c, _0x39ea1f, _0x593a4a, _0x140fc0] = [_0x394505[_0x74af66], _0x394505[_0x74af66 + 1], _0x394505[_0x74af66 + 2], _0x394505[_0x74af66 + 3]], _0x48e140 = Math.max(_0x49da9c, _0x39ea1f, _0x593a4a), _0x1890cc = _0x48e140 - Math.min(_0x49da9c, _0x39ea1f, _0x593a4a);
    if (_0x140fc0 < 128 || _0x48e140 < 36 || _0x1890cc < 20) continue;
    let _0x898a5 = _0x48e140 === _0x49da9c ? (_0x39ea1f - _0x593a4a) / _0x1890cc : _0x48e140 === _0x39ea1f ? 2 + (_0x593a4a - _0x49da9c) / _0x1890cc : 4 + (_0x49da9c - _0x39ea1f) / _0x1890cc;
    _0x898a5 < 0 && (_0x898a5 += 6);
    let _0x2f6bd7 = _0xde5857[Math.floor(_0x898a5 * 2) % 12], _0x2e2f44 = _0x1890cc * _0x140fc0 / 255;
    _0x2f6bd7.weight += _0x2e2f44, _0x2f6bd7.r += _0x49da9c * _0x2e2f44, _0x2f6bd7.g += _0x39ea1f * _0x2e2f44, _0x2f6bd7.b += _0x593a4a * _0x2e2f44;
  }
  let _0x381b78 = _0xde5857.reduce((_0x289e5d, _0x263596) => _0x263596.weight > _0x289e5d.weight ? _0x263596 : _0x289e5d);
  if (!_0x381b78.weight) return 15054713;
  let _0x3dacd9 = 212 / Math.max(_0x381b78.r, _0x381b78.g, _0x381b78.b), _0x4615ff = (_0x5acf32) => Math.round(_0x5acf32 * _0x3dacd9 * 0.86 + 28);
  return _0x4615ff(_0x381b78.r) * 65536 + _0x4615ff(_0x381b78.g) * 256 + _0x4615ff(_0x381b78.b);
}
function $e(_0x39ffe9) {
  if (!_0x39ffe9 || typeof document > "u") return 15054713;
  let _0x3e7377 = document.createElement("canvas");
  _0x3e7377.width = _0x3e7377.height = 20;
  try {
    let _0x53c605 = {};
    _0x53c605.willReadFrequently = !0;
    let _0x456ef8 = _0x3e7377.getContext("2d", _0x53c605);
    return _0x456ef8.drawImage(_0x39ffe9, 0, 0, _0x3e7377.width, _0x3e7377.height), Lo(_0x456ef8.getImageData(0, 0, _0x3e7377.width, _0x3e7377.height).data);
  } catch {
    return 15054713;
  }
}
function _e(_0x31e497, _0x45b024) {
  return _0x31e497?.animation ? (_0x31e497.arriving && _0x31e497.animation.reverse(), _0x31e497.animation) : _0x45b024();
}
var rt = 14922847, ce = 11150141, So = 1597773, Bo = [["bow", 0.697, 102, 0.51, -0.12], ["bauble", 0.09, 315, 0.49, 0.09], ["gift", 0.218, 79, 0.63, -0.1], ["bell", 0.13, 255, 0.59, -0.18], ["bauble", 0.49, 169, 0.39, -0.07], ["gift", 0.533, 278, 0.37, 0.13], ["bell", 0.39, 35, 0.47, 0.16], ["bow", 0.292, 196, 0.72, 0.17], ["bow", 0.32, 118, 0.72, 0.13], ["gift", 0.163, 142, 0.61, 0.12], ["bell", 0.839, 226, 0.275, -0.07], ["bauble", 0.078, 24, 0.57, -0.08], ["gift", 0.349, 225, 0.48, -0.15], ["bell", 0.23, 327, 0.47, -0.14], ["bauble", 0.542, 61, 0.33, 0.12], ["bow", 0.478, 300, 0.47, -0.18], ["bow", 0.59, 171, 0.28, 0.09], ["gift", 0.61, 50, 0.31, 0.09], ["bell", 0.461, 113, 0.44, 0.21], ["bauble", 0.752, 326, 0.26, -0.07], ["bauble", 0.188, 207, 0.4, 0.11]];
function he(_0x1247e6, _0x68626a, _0x1cbd2d) {
  return new _0xc78009.SphereGeometry(1, 20, 14).scale(_0x1247e6, _0x68626a, _0x1cbd2d);
}
function It(_0x1fb66c, _0x2571fb) {
  return new _0xc78009.TorusGeometry(_0x1fb66c, _0x2571fb, 8, 32);
}
function Ve(_0x595408) {
  let _0x178c35 = [], _0x274676 = [];
  for (let _0x188389 = 0; _0x188389 <= 32; _0x188389++) {
    let _0x3be15f = _0x188389 * Math.PI / 16, _0x3f3525 = (1 - Math.cos(_0x3be15f)) * 0.5, _0x39711c = _0x595408 * (0.045 + 0.53 * _0x3f3525), _0x37926f = 0.13 * _0x3f3525 + 0.12 * Math.sin(_0x3be15f), _0x3b908f = 0.045 + 0.14 * _0x3f3525, _0x3460a7 = 0.17 * Math.sin(_0x3be15f);
    if (_0x178c35.push(_0x39711c, _0x37926f - _0x3b908f, _0x3460a7 - 0.028 * _0x3f3525, _0x39711c, _0x37926f + _0x3b908f, _0x3460a7 + 0.028 * _0x3f3525), _0x188389) {
      let _0x1b7ac0 = 2 * _0x188389;
      _0x274676.push(_0x1b7ac0 - 2, _0x1b7ac0 - 1, _0x1b7ac0, _0x1b7ac0, _0x1b7ac0 - 1, _0x1b7ac0 + 1);
    }
  }
  let _0x366a44 = new _0xc78009.BufferGeometry();
  return _0x366a44.setAttribute("position", new _0xc78009.Float32BufferAttribute(_0x178c35, 3)), _0x366a44.setIndex(_0x274676), _0x366a44.computeVertexNormals(), _0x366a44;
}
function Go(_0x507152) {
  let _0x3bdda9 = new _0xc78009.Shape();
  return _0x3bdda9.moveTo(0, 0.02), _0x3bdda9.quadraticCurveTo(_0x507152 * 0.09, -0.1, _0x507152 * 0.29, -0.32), _0x3bdda9.lineTo(_0x507152 * 0.18, -0.3), _0x3bdda9.lineTo(_0x507152 * 0.15, -0.42), _0x3bdda9.quadraticCurveTo(_0x507152 * 0.02, -0.25, -_0x507152 * 0.055, -0.025), _0x3bdda9.closePath(), new _0xc78009.ShapeGeometry(_0x3bdda9).rotateX(_0x507152 * 0.19).translate(0, 0, -0.05);
}
function Do(_0x3c992d, _0x1155fe) {
  let _0x59984f = [];
  function _0x41e816(_0x24071a, _0x1883de, _0xca2a34 = 0, _0x4e4e56 = 0, _0x4621ac = 0) {
    let _0x40e50a = _0x24071a.index ? _0x24071a.toNonIndexed() : _0x24071a;
    _0x40e50a !== _0x24071a && _0x24071a.dispose(), _0x40e50a.deleteAttribute("uv"), _0x40e50a.translate(_0xca2a34, _0x4e4e56, _0x4621ac);
    let _0x5d7324 = new _0xc78009.Color(_0x1883de), _0x5d1b7a = new Float32Array(_0x40e50a.attributes.position.count * 3);
    for (let _0x5f1044 = 0; _0x5f1044 < _0x5d1b7a.length; _0x5f1044 += 3) _0x5d7324.toArray(_0x5d1b7a, _0x5f1044);
    _0x40e50a.setAttribute("color", new _0xc78009.BufferAttribute(_0x5d1b7a, 3)), _0x59984f.push(_0x40e50a);
  }
  if (_0x3c992d === "bow") {
    for (let _0x4b19c7 of [-1, 1]) _0x41e816(Ve(_0x4b19c7), ce), _0x41e816(Go(_0x4b19c7), 9247543);
    _0x41e816(he(0.115, 0.109, 0.096), ce, 0, 8e-3, 0.06);
  } else if (_0x3c992d === "gift") {
    _0x41e816(new _0xc78009.BoxGeometry(0.69, 0.58, 0.64), _0x1155fe, 0, -0.04), _0x41e816(new _0xc78009.BoxGeometry(0.74, 0.13, 0.69), _0x1155fe, 0, 0.244), _0x41e816(new _0xc78009.BoxGeometry(0.12, 0.65, 0.7), rt), _0x41e816(new _0xc78009.BoxGeometry(0.75, 0.65, 0.11), rt);
    for (let _0x284938 of [-1, 1]) _0x41e816(Ve(_0x284938).scale(0.47, 0.47, 0.55), rt, 0, 0.36);
  } else if (_0x3c992d === "bell") {
    let _0x354fc2 = [[0.018, 0.35], [0.13, 0.33], [0.21, 0.24], [0.25, 0.1], [0.28, -0.08], [0.33, -0.18], [0.4, -0.24], [0.4, -0.28], [0.35, -0.27], [0.28, -0.2], [0.22, 0.04], [0.14, 0.2], [0.018, 0.24]];
    _0x41e816(new _0xc78009.LatheGeometry(_0x354fc2.map(([_0x2d4573, _0x128dba]) => new _0xc78009.Vector2(_0x2d4573, _0x128dba)), 32), rt), _0x41e816(It(0.37, 0.025).rotateX(Math.PI / 2), 16768138, 0, -0.25), _0x41e816(he(0.095, 0.12, 0.095), 13080651, 0, -0.31), _0x41e816(It(0.081, 0.023), rt, 0, 0.405);
  } else _0x41e816(he(0.34, 0.37, 0.34), _0x1155fe), _0x41e816(It(0.339, 0.012).rotateX(Math.PI / 2), rt), _0x41e816(new _0xc78009.CylinderGeometry(0.085, 0.113, 0.105, 12), rt, 0, 0.37), _0x41e816(It(0.059, 0.015), rt, 0, 0.466);
  let _0x5390b4 = _0x567eda(_0x59984f);
  return _0x59984f.forEach((_0x21f2c5) => _0x21f2c5.dispose()), _0x5390b4;
}
function Xe() {
  let _0xb2bcbf = new _0xc78009.Group(), _0x2efe3d = new _0xc78009.MeshStandardMaterial({
    vertexColors: !0,
    metalness: 0.48,
    roughness: 0.32,
    side: _0xc78009.DoubleSide,
    alphaHash: !0
  });
  for (let [_0xdb3ec6, [_0x153ccc, _0x1d6b5f, _0x10ee2c, _0x9ff38a, _0x5945dc]] of Bo.entries()) {
    let _0x4751eb = _0xc78009.MathUtils.degToRad(_0x10ee2c), _0x461ebd = 2.6 * (1 - _0x1d6b5f) * (1 - 0.22 * (_0x1d6b5f * 5 % 1)) * 1.08, _0x4b58bc = new _0xc78009.Mesh(Do(_0x153ccc, _0xdb3ec6 % 2 ? ce : So), _0x2efe3d);
    _0x4b58bc.name = _0x153ccc, _0x4b58bc.position.set(_0x461ebd * Math.cos(_0x4751eb), _0x1d6b5f * 6.8 - 3.2, _0x461ebd * Math.sin(_0x4751eb)), _0x4b58bc.rotation.order = "YXZ", _0x4b58bc.rotation.set(0.06, Math.PI / 2 - _0x4751eb + (_0x153ccc === "gift" ? 0.32 : 0), _0x5945dc), _0x4b58bc.scale.setScalar(_0x9ff38a);
    let _0xe5c1cc = Math.PI / 2 + _0xdb3ec6 * 8 % 21 * Math.PI * 2 / 21, _0x280b67 = _0xdb3ec6 === 0 ? 2.57 : 2.09 + 0.08 * Math.sin(_0xdb3ec6 * 1.8);
    _0x4b58bc.userData.treePose = {
      position: _0x4b58bc.position.clone(),
      rotation: _0x4b58bc.quaternion.clone(),
      size: _0x9ff38a
    }, _0x4b58bc.userData.wreathPose = {
      position: new _0xc78009.Vector3(_0x280b67 * Math.cos(_0xe5c1cc), _0x280b67 * Math.sin(_0xe5c1cc), _0xdb3ec6 === 0 ? 0.69 : 0.53),
      rotation: new _0xc78009.Quaternion().setFromEuler(new _0xc78009.Euler(0.04, _0x153ccc === "gift" ? 0.28 : 0, _0x5945dc * 0.8)),
      size: _0xdb3ec6 === 0 ? 1.42 : _0x9ff38a * 0.92
    }, _0xb2bcbf.add(_0x4b58bc);
  }
  let _0x4a11f0 = {};
  return _0x4a11f0.group = _0xb2bcbf, _0x4a11f0.material = _0x2efe3d, _0x4a11f0;
}
function Ye() {
  let _0x274974 = ot(2512), _0x448ab6 = [], _0x499556 = [], _0x55a1f2 = [1132854, 1664071, 2258515, 3441750, 4753236].map((_0x12abe8) => new _0x511c83.Color(_0x12abe8)), _0x235310 = Math.PI * 2;
  function _0xfd59bc(_0x19b336, _0x3dfd52, _0x5e844b, _0x1c7305) {
    _0x448ab6.push(..._0x19b336, ..._0x3dfd52, ..._0x5e844b);
    for (let _0x5333ca = 0; _0x5333ca < 3; _0x5333ca++) _0x499556.push(_0x1c7305.r, _0x1c7305.g, _0x1c7305.b);
  }
  for (let _0x244386 = 0; _0x244386 < 210; _0x244386++) {
    let _0x227b93 = _0x235310 * (_0x244386 + _0x274974() * 0.6) / 210, _0x70dcf1 = _0x244386 % 3 - 1, _0x1fab3d = 2.32 + _0x70dcf1 * 0.3 + (_0x274974() - 0.5) * 0.16, _0x24696d = _0x1fab3d * Math.cos(_0x227b93), _0x128c3e = _0x1fab3d * Math.sin(_0x227b93), _0x21ebbe = 0.13 - 0.095 * Math.abs(_0x70dcf1) + (_0x274974() - 0.5) * 0.22, _0x35f6b1 = _0x227b93 + Math.PI / 2 - _0x70dcf1 * 0.62 + (_0x274974() - 0.5) * 0.42, _0x179cd1 = Math.cos(_0x35f6b1), _0x14b555 = Math.sin(_0x35f6b1), _0x76dc18 = 0.44 + _0x274974() * 0.33, _0x89db25 = _0x55a1f2[Math.floor(_0x274974() * _0x55a1f2.length)];
    for (let _0x3b8277 = 0; _0x3b8277 < 12; _0x3b8277++) {
      let _0x450c6f = _0x3b8277 / 12;
      for (let _0x3d6ec3 of [-1, 1]) {
        let _0x7c77aa = _0x24696d + _0x179cd1 * _0x450c6f * _0x76dc18, _0x5e5ebf = _0x128c3e + _0x14b555 * _0x450c6f * _0x76dc18, _0x45df51 = _0x21ebbe + _0x450c6f * 0.16, _0x1b47ac = (0.1 + 0.19 * (1 - _0x450c6f)) * (0.85 + 0.3 * _0x274974()), _0x27f2c1 = _0x179cd1 * 0.63 - _0x3d6ec3 * _0x14b555 * 0.78, _0xd829db = _0x14b555 * 0.63 + _0x3d6ec3 * _0x179cd1 * 0.78, _0x2aa6ec = _0x7c77aa + _0x1b47ac * _0x27f2c1 * 0.37, _0x453af6 = _0x5e5ebf + _0x1b47ac * _0xd829db * 0.37, _0x17799e = 0.018 + 0.012 * (1 - _0x450c6f), _0x448528 = [_0x2aa6ec - _0xd829db * _0x17799e, _0x453af6 + _0x27f2c1 * _0x17799e, _0x45df51 + 0.02], _0x13528c = [_0x2aa6ec + _0xd829db * _0x17799e, _0x453af6 - _0x27f2c1 * _0x17799e, _0x45df51 + 0.02], _0x8ba481 = [_0x2aa6ec, _0x453af6, _0x45df51 + 0.045], _0x2734e1 = [_0x7c77aa + _0x27f2c1 * _0x1b47ac, _0x5e5ebf + _0xd829db * _0x1b47ac, _0x45df51 + 0.07];
        _0xfd59bc([_0x7c77aa, _0x5e5ebf, _0x45df51], _0x448528, _0x8ba481, _0x89db25), _0xfd59bc([_0x7c77aa, _0x5e5ebf, _0x45df51], _0x8ba481, _0x13528c, _0x89db25), _0xfd59bc(_0x448528, _0x2734e1, _0x8ba481, _0x89db25), _0xfd59bc(_0x8ba481, _0x2734e1, _0x13528c, _0x89db25);
      }
    }
  }
  let _0x103f59 = new _0x511c83.BufferGeometry();
  _0x103f59.setAttribute("position", new _0x511c83.Float32BufferAttribute(_0x448ab6, 3)), _0x103f59.setAttribute("color", new _0x511c83.Float32BufferAttribute(_0x499556, 3)), _0x103f59.computeVertexNormals();
  let _0x5db3d9 = {};
  _0x5db3d9.color = 11146801, _0x5db3d9.roughness = 0.33, _0x5db3d9.metalness = 0.12, _0x5db3d9.alphaHash = !0;
  let _0x210aff = new _0x511c83.Mesh(_0x103f59, new _0x511c83.MeshStandardMaterial({
    vertexColors: !0,
    roughness: 0.76,
    side: _0x511c83.DoubleSide,
    alphaHash: !0
  })), _0x458499 = new _0x511c83.InstancedMesh(new _0x511c83.SphereGeometry(1, 10, 8), new _0x511c83.MeshStandardMaterial(_0x5db3d9), 36), _0x1fad44 = new _0x511c83.Object3D();
  for (let _0x12113a = 0; _0x12113a < 36; _0x12113a++) {
    let _0x166ee = Math.floor(_0x12113a / 3), _0x3398d2 = _0x235310 * (_0x166ee + 0.29) / 12, _0x36af58 = 2.4 + 0.23 * Math.sin(_0x166ee * 2.4), _0x19b3fd = _0x235310 * (_0x12113a % 3) / 3 + _0x166ee;
    _0x1fad44.position.set(_0x36af58 * Math.cos(_0x3398d2) + 0.085 * Math.cos(_0x19b3fd), _0x36af58 * Math.sin(_0x3398d2) + 0.085 * Math.sin(_0x19b3fd), 0.42 + _0x274974() * 0.05), _0x1fad44.scale.setScalar(0.075 + 0.028 * _0x274974()), _0x1fad44.updateMatrix(), _0x458499.setMatrixAt(_0x12113a, _0x1fad44.matrix);
  }
  let _0x3afb9a = new _0x511c83.Group();
  return _0x3afb9a.add(_0x210aff, _0x458499), _0x3afb9a.visible = !1, _0x3afb9a;
}
var _0x4ae158 = {};
_0x4ae158.gold = [14070140, 2.4], _0x4ae158.green = [1529153, 1.2], _0x4ae158.red = [8660538, 1.2], _0x4ae158.bright = [16770740, 4];
var _0x48e3fb = {};
_0x48e3fb.gold = [16762729, 2.3], _0x48e3fb.green = [2596432, 1.42], _0x48e3fb.red = [15160931, 1.56], _0x48e3fb.bright = [16772304, 3.3], _0x48e3fb.jade = [6608001, 1.65], _0x48e3fb.ice = [8898554, 1.77], _0x48e3fb.rose = [16092855, 1.51], _0x48e3fb.champagne = [16770482, 2];
var _0x145f2e = {};
_0x145f2e.gold = [16763776, 3], _0x145f2e.green = [6012829, 1.5], _0x145f2e.red = [13849963, 1.7], _0x145f2e.bright = [16770740, 4];
var _0x6186b7 = {};
_0x6186b7.gold = [10474239, 2.3], _0x6186b7.green = [1854325, 1.25], _0x6186b7.red = [7243209, 1.25], _0x6186b7.bright = [15135999, 3.9];
var _0x5523ba = {};
_0x5523ba.gold = [11066623, 2.25], _0x5523ba.green = [3045560, 1.45], _0x5523ba.red = [9348341, 1.5], _0x5523ba.bright = [15792383, 3.4], _0x5523ba.jade = [7330024, 1.7], _0x5523ba.ice = [10936831, 1.9], _0x5523ba.rose = [12108543, 1.5], _0x5523ba.champagne = [14283007, 2.1];
var _0x1c46f3 = {};
_0x1c46f3.gold = [11460863, 2.9], _0x1c46f3.green = [5941464, 1.55], _0x1c46f3.red = [9739504, 1.65], _0x1c46f3.bright = [15398655, 4];
var _0x4cd203 = {};
_0x4cd203.gold = [15775912, 2.35], _0x4cd203.green = [7219787, 1.25], _0x4cd203.red = [11877478, 1.3], _0x4cd203.bright = [16770799, 3.9];
var _0xb6490e = {};
_0xb6490e.gold = [16762805, 2.25], _0xb6490e.green = [13194626, 1.42], _0xb6490e.red = [15756699, 1.58], _0xb6490e.bright = [16773365, 3.35], _0xb6490e.jade = [14711460, 1.65], _0xb6490e.ice = [14201599, 1.72], _0xb6490e.rose = [16751042, 1.75], _0xb6490e.champagne = [16769487, 2.05];
var _0x54489b = {};
_0x54489b.gold = [16763832, 2.95], _0x54489b.green = [14056611, 1.55], _0x54489b.red = [15231897, 1.7], _0x54489b.bright = [16771312, 4];
var _0x5002c5 = {};
_0x5002c5.gold = [15254650, 2.45], _0x5002c5.green = [7230246, 1.25], _0x5002c5.red = [11037750, 1.25], _0x5002c5.bright = [16773320, 4];
var _0x2936f7 = {};
_0x2936f7.gold = [16766074, 2.35];
_0x2936f7.green = [12751686, 1.42], _0x2936f7.red = [15111507, 1.52], _0x2936f7.bright = [16774100, 3.45], _0x2936f7.jade = [14267244, 1.65], _0x2936f7.ice = [16769960, 1.78], _0x2936f7.rose = [15906172, 1.52], _0x2936f7.champagne = [16772032, 2.15];
var _0x43bb88 = {};
_0x43bb88.gold = [16766597, 3.05], _0x43bb88.green = [13608544, 1.55], _0x43bb88.red = [14585424, 1.68], _0x43bb88.bright = [16773324, 4];
var vt = -3.5, $o = 0.56, Ze = [[0.31, 69, 0.9, 1.05], [0.605, 138, 0.96, 0.86], [0.135, 351, 0.86, 0.96], [0.445, 237, 0.82, 0.82], [0.79, 60, 0.91, 0.68], [0.225, 228, 0.96, 0.79], [0.515, 3, 0.84, 0.94], [0.355, 165, 0.98, 0.7], [0.085, 111, 0.79, 0.81], [0.655, 294, 0.85, 0.72], [0.398, 321, 0.94, 0.8], [0.178, 282, 0.82, 0.84], [0.475, 87, 0.89, 0.69], [0.716, 198, 0.97, 0.63], [0.262, 15, 0.81, 0.72], [0.113, 177, 0.94, 0.7], [0.562, 207, 0.95, 0.7], [0.335, 258, 0.83, 0.65], [0.205, 108, 0.91, 0.63], [0.418, 135, 0.87, 0.69], [0.155, 57, 0.98, 0.73]].map(([_0x5647fd, _0x3e35bf, _0x4086f3, _0x20292d]) => {
  let _0x218820 = _0xde08e9.MathUtils.degToRad(_0x3e35bf), _0x22bfe3 = 2.6 * (1 - _0x5647fd) * (1 - 0.22 * (_0x5647fd * 5 % 1)) * _0x4086f3;
  return {
    position: [Math.cos(_0x218820) * _0x22bfe3, _0x5647fd * 6.8 - 3.2, Math.sin(_0x218820) * _0x22bfe3],
    scale: _0x20292d
  };
}), _o = new _0xde08e9.Color("#07140f"), Vo = new _0xde08e9.Color("#101e38"), Xo = _0x4ae158, Yo = _0x48e3fb, Zo = _0x145f2e, Ke = {
  classic: {
    pineBackground: _o,
    cloudBackground: Vo,
    basePalette: Xo,
    treePalette: Yo,
    cloudPalette: Zo
  },
  ice: {
    pineBackground: new _0xde08e9.Color("#06101e"),
    cloudBackground: new _0xde08e9.Color("#0d1d3a"),
    basePalette: _0x6186b7,
    treePalette: _0x5523ba,
    cloudPalette: _0x1c46f3
  },
  rose: {
    pineBackground: new _0xde08e9.Color("#190a14"),
    cloudBackground: new _0xde08e9.Color("#1f122d"),
    basePalette: _0x4cd203,
    treePalette: _0xb6490e,
    cloudPalette: _0x54489b
  },
  champagne: {
    pineBackground: new _0xde08e9.Color("#120e07"),
    cloudBackground: new _0xde08e9.Color("#171a2b"),
    basePalette: _0x5002c5,
    treePalette: _0x2936f7,
    cloudPalette: _0x43bb88
  }
}, de = ([_0x134ae2, _0x200c2f]) => new _0xde08e9.Color(_0x134ae2).multiplyScalar(_0x200c2f), St = class {
  constructor(_0x377614, _0x224645 = {}) {
    this.theme = Ke[_0x224645?.theme] || Ke.classic, this.container = _0x377614, this.shape = "tree", this.spread = 1, this.spreadTarget = 1, this.photos = [], this.hovered = -1, this.selected = -1, this.spin = 0, this.low = !1, this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, this.autoRotate = !this.reduced, this.scene = new _0xde08e9.Scene(), this.scene.background = this.theme.pineBackground.clone(), this.scene.fog = new _0xde08e9.FogExp2(this.theme.pineBackground, 0.021), this.renderer = new _0xde08e9.WebGLRenderer({
      antialias: !0,
      powerPreference: "high-performance"
    }), this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)), this.renderer.toneMapping = _0xde08e9.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 0.85, _0x377614.append(this.renderer.domElement), this.camera = new _0xde08e9.PerspectiveCamera(40, 1, 0.1, 100), this.camera.position.set(0, 1.2, 17), this.controls = new _0x5df03b(this.camera, this.renderer.domElement), this.controls.target.set(0, 0.25, 0), this.controls.enableDamping = !0, this.controls.enablePan = !1, this.controls.minDistance = 3, this.controls.maxDistance = 25, this.controls.maxPolarAngle = Math.PI * 0.75;
    let _0x594e36 = new _0xde08e9.PMREMGenerator(this.renderer), _0x3c3c62 = new _0x1465af();
    this.env = _0x594e36.fromScene(_0x3c3c62, 0.04), this.scene.environment = this.env.texture, _0x3c3c62.dispose(), _0x594e36.dispose(), this.scene.environmentIntensity = 0.65, this.scene.add(new _0xde08e9.HemisphereLight(16312501, 1457452, 0.9));
    let _0x45bd6a = new _0xde08e9.DirectionalLight(16768926, 3);
    _0x45bd6a.position.set(3, 6, 6), this.scene.add(_0x45bd6a);
    let _0x53db0d = new _0xde08e9.PointLight(16108400, 80, 25);
    _0x53db0d.position.set(-4, 3, -3), this.scene.add(_0x53db0d), this.group = new _0xde08e9.Group(), this.scene.add(this.group), this.particles = De(), this.positions = this.particles.map((_0x5b4571) => new _0xde08e9.Vector3(..._0x5b4571.tree)), this.dummy = new _0xde08e9.Object3D();
    let _0x4e4560 = new _0xde08e9.Shape();
    for (let _0x5616f8 = 0; _0x5616f8 < 8; _0x5616f8++) {
      let _0x3ebd21 = _0x5616f8 * Math.PI / 4, _0x44de08 = _0x5616f8 % 2 ? 0.19 : 1.45, _0x25f00d = Math.cos(_0x3ebd21) * _0x44de08, _0x4f9fe3 = Math.sin(_0x3ebd21) * _0x44de08;
      _0x5616f8 === 0 ? _0x4e4560.moveTo(_0x25f00d, _0x4f9fe3) : _0x4e4560.lineTo(_0x25f00d, _0x4f9fe3);
    }
    _0x4e4560.closePath(), this.sphere = new _0xde08e9.ShapeGeometry(_0x4e4560), this.photoTint = {
      uPhotoCenter: {
        value: new _0xde08e9.Vector3()
      },
      uPhotoColor: {
        value: new _0xde08e9.Color()
      },
      uPhotoStrength: {
        value: 0
      }
    }, this.lighting = Lt, this.batches = [], this.rebuildParticleBatches(), this.dive = 0, this.diveOffset = 0, this.treeLight = 1, this.cloudLight = 0, this.wreathLight = 0, this.detailsFade = 1, this.edgeHeld = !1, this.drift = 1, this.cloudTime = 0, this.panTarget = new _0xde08e9.Vector2(), this.panOffset = new _0xde08e9.Vector2(), this.makeDust(), this.makeSnow(), this.makeGround(), this.makeDistantStars(), this.makeTreeGlints(), this.makeForegroundStars(), this.makeTreeDetails(), this.composer = new _0x117bbf(this.renderer), this.composer.addPass(new _0x22c4d1(this.scene, this.camera)), this.bloom = new _0x4c68cd(new _0xde08e9.Vector2(800, 600), 0.24, 0.3, 1.15), this.composer.addPass(this.bloom), this.composer.addPass(new _0x496dce()), this.resize = () => {
      let _0x2172eb = innerWidth, _0x199281 = innerHeight;
      this.camera.aspect = _0x2172eb / _0x199281, this.camera.updateProjectionMatrix(), this.resizeDistantStars(), this.renderer.setSize(_0x2172eb, _0x199281), this.composer.setSize(_0x2172eb, _0x199281);
    }, addEventListener("resize", this.resize), this.resize(), this.last = 0, this.renderer.setAnimationLoop((_0x4acbd5) => this.animate(_0x4acbd5));
  }
  rebuildParticleBatches() {
    for (let {
      mesh: _0x200fb1
    } of this.batches) this.group.remove(_0x200fb1), _0x200fb1.dispose(), _0x200fb1.material.dispose();
    let _0xa21314 = /* @__PURE__ */ new Map();
    this.particles.forEach((_0x22347e, _0x145a48) => {
      let _0x354321 = "".concat(_0x22347e.color, ":").concat(_0x22347e.treeTint);
      _0xa21314.has(_0x354321) || _0xa21314.set(_0x354321, []), _0xa21314.get(_0x354321).push(_0x145a48);
    }), this.batches = [..._0xa21314.values()].map((_0x1c61da) => {
      let {
        color: _0x4a1807,
        treeTint: _0x1db836
      } = this.particles[_0x1c61da[0]], _0x1c1a96 = de(this.theme.basePalette[_0x4a1807]), _0xec3163 = de(this.theme.treePalette[_0x1db836]), _0xa12860 = de(this.theme.cloudPalette[_0x4a1807]), _0x12fe59 = new _0xde08e9.Color(_0x4a1807 === "bright" ? 16768928 : _0x1db836 === "champagne" ? 14857829 : _0x4a1807 === "red" ? 8532805 : _0x4a1807 === "gold" ? 5277781 : 2122307), _0x4b55f6 = new _0xde08e9.MeshBasicMaterial({
        color: _0xec3163,
        side: _0xde08e9.DoubleSide
      });
      _0x4b55f6.onBeforeCompile = (_0x161b59) => {
        Object.assign(_0x161b59.uniforms, this.photoTint), _0x161b59.vertexShader = `varying vec3 vPhotoTreePoint;
` + _0x161b59.vertexShader.replace("#include <begin_vertex>", `
     #include <begin_vertex>
     vPhotoTreePoint=instanceMatrix[3].xyz;
    `), _0x161b59.fragmentShader = `
     varying vec3 vPhotoTreePoint;
     uniform vec3 uPhotoCenter;
     uniform vec3 uPhotoColor;
     uniform float uPhotoStrength;
    ` + _0x161b59.fragmentShader.replace("#include <color_fragment>", `
     #include <color_fragment>
     if (uPhotoStrength > .001) {
      vec3 delta=vPhotoTreePoint-uPhotoCenter;
      float light=exp(-dot(delta,delta)*1.5)*uPhotoStrength;
      diffuseColor.rgb=mix(diffuseColor.rgb,uPhotoColor*1.6,light*.34)+uPhotoColor*light*.58;
     }
    `);
      };
      let _0x591066 = new _0xde08e9.InstancedMesh(this.sphere, _0x4b55f6, _0x1c61da.length);
      return _0x591066.instanceMatrix.setUsage(_0xde08e9.DynamicDrawUsage), _0x591066.frustumCulled = !1, this.group.add(_0x591066), {
        mesh: _0x591066,
        ids: _0x1c61da,
        baseColor: _0x1c1a96,
        treeColor: _0xec3163,
        cloudColor: _0xa12860,
        wreathColor: _0x12fe59
      };
    });
  }
  setLighting(_0x2d0e84) {
    let _0x49b49f = _0x2d0e84.greenery !== this.lighting.greenery;
    if (_0x2d0e84.decorationCount !== this.lighting.decorationCount && this.decorations.group.children.forEach((_0x21fb46, _0x49a549) => {
      _0x21fb46.visible = _0x49a549 < _0x2d0e84.decorationCount;
    }), this.lighting = _0x2d0e84, _0x49b49f) {
      for (let _0x35495b of this.particles) _0x35495b.treeTint = ne(_0x35495b, _0x2d0e84.greenery);
      this.rebuildParticleBatches(), this.updateReflectionColors();
    }
  }
  makeDust() {
    let _0x5d0664 = ot(1225), _0x47089d = [], _0x426405 = [];
    for (let _0x521084 = 0; _0x521084 < 5600; _0x521084++) {
      let _0x57f308 = _0x5d0664() * Math.PI * 2, _0x201987 = 1.7 + _0x5d0664() * 12;
      _0x47089d.push(Math.cos(_0x57f308) * _0x201987, (_0x5d0664() - 0.5) * 16, Math.sin(_0x57f308) * _0x201987);
      let _0x13e531 = 0.4 + _0x5d0664() * 1.5;
      _0x426405.push(_0x13e531, _0x13e531 * 0.72, _0x13e531 * 0.34);
    }
    let _0x1091b8 = new _0xde08e9.BufferGeometry();
    _0x1091b8.setAttribute("position", new _0xde08e9.Float32BufferAttribute(_0x47089d, 3)), _0x1091b8.setAttribute("color", new _0xde08e9.Float32BufferAttribute(_0x426405, 3));
    let _0x582e70 = new _0xde08e9.PointsMaterial({
      size: 0.035,
      vertexColors: !0,
      transparent: !0,
      depthWrite: !1,
      blending: _0xde08e9.AdditiveBlending
    });
    _0x582e70.onBeforeCompile = (_0xfaec68) => {
      _0xfaec68.fragmentShader = _0xfaec68.fragmentShader.replace("#include <alphatest_fragment>", `
    vec2 d=abs(gl_PointCoord-.5)*2.;
    diffuseColor.a*=pow(max(0.,1.-sqrt(d.x)-sqrt(d.y)),.7);
    #include <alphatest_fragment>`);
    }, this.dust = new _0xde08e9.Points(_0x1091b8, _0x582e70), this.scene.add(this.dust);
  }
  makeDistantStars() {
    let _0x3d384a = ot(731), _0x4433e8 = new Float32Array(2700), _0x3d9b6b = new Float32Array(2700), _0x283932 = {};
    _0x283932.length = 900, this.distantSeeds = Array.from(_0x283932, (_0x2bff59, _0x1a4064) => ({
      x: ((_0x1a4064 % 36 + _0x3d384a()) / 36 - 0.5) * 2.25,
      y: ((Math.floor(_0x1a4064 / 36) + _0x3d384a()) / 25 - 0.5) * 2.25,
      depth: 10 + _0x3d384a() * 16
    }));
    for (let _0x6f6d4 = 0; _0x6f6d4 < 900; _0x6f6d4++) {
      let _0x1c3e43 = 0.5 + _0x3d384a() * 1.2;
      _0x3d9b6b.set([_0x1c3e43 * 1.8, _0x1c3e43 * 1.3, _0x1c3e43 * 0.65], _0x6f6d4 * 3);
    }
    let _0x1f2134 = new _0xde08e9.BufferGeometry();
    _0x1f2134.setAttribute("position", new _0xde08e9.BufferAttribute(_0x4433e8, 3)), _0x1f2134.setAttribute("color", new _0xde08e9.BufferAttribute(_0x3d9b6b, 3));
    let _0x35cd82 = this.dust.material.clone();
    _0x35cd82.size = 0.085, _0x35cd82.opacity = 0.3, _0x35cd82.fog = !1, _0x35cd82.onBeforeCompile = this.dust.material.onBeforeCompile, this.distantStars = new _0xde08e9.Points(_0x1f2134, _0x35cd82), this.distantStars.frustumCulled = !1, this.camera.add(this.distantStars), this.scene.add(this.camera);
    let _0x29bff7 = () => {
      let _0x4a16a6 = Math.tan(_0xde08e9.MathUtils.degToRad(this.camera.fov / 2));
      this.distantSeeds.forEach((_0x4e5d7c, _0x574a4d) => _0x1f2134.attributes.position.setXYZ(_0x574a4d, _0x4e5d7c.x * _0x4e5d7c.depth * _0x4a16a6 * this.camera.aspect, _0x4e5d7c.y * _0x4e5d7c.depth * _0x4a16a6, -_0x4e5d7c.depth)), _0x1f2134.attributes.position.needsUpdate = !0;
    };
    this.resizeDistantStars = _0x29bff7;
  }
  makeSnow() {
    let _0x342000 = {};
    _0x342000.color = 12563587, _0x342000.transparent = !0, _0x342000.opacity = 0.42;
    let _0x3df805 = ot(18), _0x31d5f5 = new _0xde08e9.SphereGeometry(1, 6, 4), _0x53f77a = new _0xde08e9.MeshBasicMaterial(_0x342000);
    this.snow = new _0xde08e9.InstancedMesh(_0x31d5f5, _0x53f77a, 500), this.snowData = [];
    for (let _0x2598dd = 0; _0x2598dd < 500; _0x2598dd++) {
      let _0x1a9f1a = {
        x: (_0x3df805() - 0.5) * 32,
        y: (_0x3df805() - 0.5) * 23,
        z: (_0x3df805() - 0.5) * 18 - 4,
        size: 9e-3 + _0x3df805() * 0.019,
        speed: 0.04 + _0x3df805() * 0.12
      };
      this.snowData.push(_0x1a9f1a);
    }
    this.snow.frustumCulled = !1, this.scene.add(this.snow);
  }
  makeGround() {
    let _0x15892a = {};
    _0x15892a.color = 7694142, _0x15892a.transparent = !0, _0x15892a.opacity = 0.35;
    let _0x357149 = new _0xde08e9.TorusGeometry(2.7, 8e-3, 6, 160), _0x28a0a4 = new _0xde08e9.MeshBasicMaterial(_0x15892a);
    this.ground = new _0xde08e9.Mesh(_0x357149, _0x28a0a4), this.ground.rotation.x = Math.PI / 2, this.ground.position.y = vt, this.scene.add(this.ground);
  }
  makeForegroundStars() {
    let _0x2c7fe7 = ot(271), _0x11cca6 = 12, _0x10dee9 = {};
    _0x10dee9.length = _0x11cca6, this.foregroundSeeds = Array.from(_0x10dee9, () => ({
      phase: _0x2c7fe7(),
      y: (_0x2c7fe7() - 0.5) * 1.85,
      depth: 2.8 + _0x2c7fe7() * 2.2,
      speed: 0.8 + _0x2c7fe7() * 0.4
    }));
    let _0x53a8b0 = new _0xde08e9.BufferGeometry();
    _0x53a8b0.setAttribute("position", new _0xde08e9.BufferAttribute(new Float32Array(36), 3).setUsage(_0xde08e9.DynamicDrawUsage)), _0x53a8b0.setAttribute("color", new _0xde08e9.BufferAttribute(new Float32Array(36), 3).setUsage(_0xde08e9.DynamicDrawUsage));
    let _0x4ab457 = new _0xde08e9.PointsMaterial({
      size: 0.26,
      vertexColors: !0,
      transparent: !0,
      opacity: 0.2,
      depthWrite: !1,
      blending: _0xde08e9.AdditiveBlending
    });
    _0x4ab457.onBeforeCompile = (_0x3fd137) => {
      _0x3fd137.fragmentShader = _0x3fd137.fragmentShader.replace("#include <alphatest_fragment>", `
    vec2 delta = gl_PointCoord - .5;
    float falloff = exp(-dot(delta,delta) * 19.) * (1. - smoothstep(.32,.5,length(delta)));
    diffuseColor.a *= falloff;
    #include <alphatest_fragment>`);
    }, this.foregroundStars = new _0xde08e9.Points(_0x53a8b0, _0x4ab457), this.foregroundStars.frustumCulled = !1, this.foregroundTravel = 0, this.camera.add(this.foregroundStars);
  }
  updateForegroundStars(_0x5bd305) {
    if (this.foregroundStars.visible = this.lighting.foreground, !this.foregroundStars.visible) return;
    this.foregroundTravel += this.reduced ? 0 : _0x5bd305 * (0.021 + this.dive * 0.083);
    let {
      position: _0x4d0f48,
      color: _0x4585a5
    } = this.foregroundStars.geometry.attributes, _0xf8f6c3 = Math.tan(_0xde08e9.MathUtils.degToRad(this.camera.fov / 2));
    this.foregroundStars.material.opacity = 0.13 + 0.29 * this.dive + 0.08 * this.cloudLight, this.foregroundSeeds.forEach(({
      phase: _0x1f1299,
      y: _0x36a341,
      depth: _0x43af15,
      speed: _0x1dc802
    }, _0x24833c) => {
      let _0x208ff5 = (_0x1f1299 + this.foregroundTravel * _0x1dc802) % 1, _0x15d0bd = _0x208ff5 * 2.4 - 1.2, _0x137a9d = Math.sin(_0x208ff5 * Math.PI) ** 2 * (_0x24833c % 4 === 0 ? 1 : 0.32);
      _0x4d0f48.setXYZ(_0x24833c, _0x15d0bd * _0x43af15 * _0xf8f6c3 * this.camera.aspect, (_0x36a341 + Math.sin(_0x208ff5 * 5 + _0x24833c) * 0.11) * _0x43af15 * _0xf8f6c3, -_0x43af15), _0x4585a5.setXYZ(_0x24833c, _0x137a9d, _0x137a9d * 0.76, _0x137a9d * (_0x24833c % 3 === 0 ? 1 : 0.43));
    }), _0x4d0f48.needsUpdate = !0, _0x4585a5.needsUpdate = !0;
  }
  makeTreeDetails() {
    let _0x37797f = {};
    _0x37797f.value = 0;
    let _0xcb0fa = {};
    _0xcb0fa.opacity = _0x37797f;
    let _0x18397a = new _0xde08e9.ShaderMaterial({
      uniforms: _0xcb0fa,
      transparent: !0,
      depthWrite: !1,
      blending: _0xde08e9.AdditiveBlending,
      vertexShader: `varying vec2 vFloorUv;
    void main(){vFloorUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float opacity;varying vec2 vFloorUv;
    void main(){
     vec2 p=(vFloorUv-.5)*2.;
     float radius=length(p);
     float soft=(1.-smoothstep(.06,.98,radius))*exp(-radius*radius*2.);
     vec3 tint=mix(vec3(.36,.17,.07),vec3(.08,.14,.16),clamp(radius,0.,1.));
     gl_FragColor=vec4(tint,soft*opacity);
    }`
    });
    this.glassFloor = new _0xde08e9.Mesh(new _0xde08e9.PlaneGeometry(9, 7), _0x18397a), this.glassFloor.rotation.x = -Math.PI / 2, this.scene.add(this.glassFloor);
    let _0x2e750c = this.particles.flatMap((_0x17d70e, _0x4a4c43) => _0x4a4c43 % 3 === 0 && _0x17d70e.tree[1] < 1.1 ? [_0x4a4c43] : []);
    this.reflectionIds = _0x2e750c;
    let _0x34315d = new _0xde08e9.BufferGeometry();
    _0x34315d.setAttribute("position", new _0xde08e9.BufferAttribute(new Float32Array(_0x2e750c.length * 3), 3)), _0x34315d.setAttribute("color", new _0xde08e9.BufferAttribute(new Float32Array(_0x2e750c.length * 3), 3)), _0x2e750c.forEach((_0x122026, _0x137ccc) => {
      let _0x74c329 = this.particles[_0x122026], _0x3308e1 = _0x74c329.tree[1] - vt;
      _0x34315d.attributes.position.setXYZ(_0x137ccc, _0x74c329.tree[0] * 1.06, vt - _0x3308e1 * 0.37, _0x74c329.tree[2]);
    });
    let _0x2aea31 = new _0xde08e9.PointsMaterial({
      size: 0.19,
      vertexColors: !0,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      blending: _0xde08e9.AdditiveBlending
    });
    _0x2aea31.onBeforeCompile = (_0x39d36b) => {
      _0x39d36b.fragmentShader = _0x39d36b.fragmentShader.replace("#include <alphatest_fragment>", `
    vec2 blur = (gl_PointCoord - .5) * vec2(2.,4.);
    diffuseColor.a *= exp(-dot(blur,blur) * 3.) * (1. - smoothstep(.65,1.,length(blur)));
    #include <alphatest_fragment>`);
    }, this.reflection = new _0xde08e9.Points(_0x34315d, _0x2aea31), this.group.add(this.reflection), this.updateReflectionColors();
    let _0x3a6de7 = this.particles.flatMap((_0x2ea530, _0x353837) => _0x2ea530.ribbon ? [_0x353837] : []), _0x21ffb4 = ot(429), _0x3cd86b = {};
    _0x3cd86b.length = 14, this.crystalIds = Array.from(_0x3cd86b, (_0x4eacde, _0x4f3503) => {
      let _0x62d686 = -2.75 + _0x4f3503 * 0.39, _0x45bfc7 = _0x3a6de7.filter((_0x36818b) => Math.abs(this.particles[_0x36818b].tree[1] - _0x62d686) < 0.18);
      return _0x45bfc7[Math.floor(_0x21ffb4() * _0x45bfc7.length)];
    }).filter((_0x42d168) => _0x42d168 !== void 0);
    let _0x4de5b6 = {};
    _0x4de5b6.metalness = 0.44, _0x4de5b6.roughness = 0.23, _0x4de5b6.clearcoat = 1, _0x4de5b6.clearcoatRoughness = 0.15;
    let _0x57b50a = new _0xde08e9.MeshPhysicalMaterial(_0x4de5b6);
    this.crystals = new _0xde08e9.InstancedMesh(new _0xde08e9.OctahedronGeometry(1), _0x57b50a, this.crystalIds.length), this.crystals.instanceMatrix.setUsage(_0xde08e9.DynamicDrawUsage), this.crystals.frustumCulled = !1, this.crystalIds.forEach((_0x64249c, _0x6e40c8) => this.crystals.setColorAt(_0x6e40c8, new _0xde08e9.Color(_0x6e40c8 % 2 === 0 ? 11066623 : 16767128))), this.group.add(this.crystals), this.decorations = Xe(), this.group.add(this.decorations.group), this.wreathFoliage = Ye(), this.group.add(this.wreathFoliage);
  }
  updateReflectionColors() {
    let _0x739d02 = this.reflection.geometry.attributes.color, _0x2e5ea1 = new _0xde08e9.Color();
    this.reflectionIds.forEach((_0x24acc3, _0x537de2) => {
      let _0x3c5ae7 = this.particles[_0x24acc3], _0x58c471 = _0x3c5ae7.tree[1] - vt, _0x2d4478 = Math.max(0, 1 - _0x58c471 / 4.9) ** 2;
      _0x2e5ea1.setHex(this.theme.treePalette[_0x3c5ae7.treeTint][0]).multiplyScalar(_0x2d4478), _0x739d02.setXYZ(_0x537de2, _0x2e5ea1.r, _0x2e5ea1.g, _0x2e5ea1.b);
    }), _0x739d02.needsUpdate = !0;
  }
  movePalm(_0xd52af3, _0x4c497d) {
    if (!_0xd52af3 || !this.palmCloud) {
      this.panAnchor = null;
      return;
    }
    let _0x270d39 = this.panAnchor;
    if (_0x270d39 && _0x4c497d - _0x270d39.time < 300) {
      let _0x93b200 = _0x270d39.x - _0xd52af3.x, _0x419bdc = _0x270d39.y - _0xd52af3.y;
      if (Math.hypot(_0x93b200, _0x419bdc) < 6e-3) {
        _0x270d39.time = _0x4c497d;
        return;
      }
      this.panTarget.x = _0xde08e9.MathUtils.clamp(this.panTarget.x + _0x93b200 * 1.15, -0.38, 0.38), this.panTarget.y = _0xde08e9.MathUtils.clamp(this.panTarget.y + _0x419bdc * 1.15, -0.38, 0.38);
    }
    let _0x219f33 = {};
    _0x219f33.x = _0xd52af3.x, _0x219f33.y = _0xd52af3.y, _0x219f33.time = _0x4c497d, this.panAnchor = _0x219f33;
  }
  updatePalmOffset(_0x4b1b6d) {
    this.palmCloud || this.panTarget.set(0, 0), this.panOffset.lerp(this.panTarget, 1 - Math.exp(-12 * _0x4b1b6d));
    let _0x496eb8 = 2 * this.camera.position.distanceTo(this.controls.target) * Math.tan(_0xde08e9.MathUtils.degToRad(this.camera.fov / 2));
    this.group.position.set(this.panOffset.x * _0x496eb8 * this.camera.aspect, this.panOffset.y * _0x496eb8, 0).applyQuaternion(this.camera.quaternion);
  }
  updateTreeDetails(_0x8185a4, _0x1c24f2) {
    let _0x138ca1 = $o * this.treeLight;
    this.updatePalmOffset(_0x8185a4), this.group.position.y += _0x138ca1 + 0.58 * this.wreathLight, this.ground.position.y = vt + _0x138ca1, this.ground.material.opacity = 0.35 * (1 - this.wreathLight), this.glassFloor.position.y = vt + _0x138ca1 - 0.025;
    let _0x3c9619 = this.shape === "tree" && !this.transition ? 1 : 0;
    this.detailsFade += (_0x3c9619 - this.detailsFade) * (1 - Math.exp(-_0x8185a4 * 4));
    let _0x1844ff = this.detailsFade > 0.01;
    this.glassFloor.visible = this.reflection.visible = _0x1844ff && this.lighting.reflection, this.crystals.visible = _0x1844ff && this.lighting.crystals;
    let _0x4064bd = this.wreathLight;
    if (this.wreathFoliage.visible = _0x4064bd > 0.01, this.wreathFoliage.visible)
      for (let _0x380045 of this.wreathFoliage.children) _0x380045.material.opacity = _0x4064bd;
    if (this.decorations.group.visible = (_0x1844ff || this.wreathFoliage.visible) && this.lighting.decorations, this.decorations.material.opacity = Math.min(1, this.detailsFade + _0x4064bd), this.decorations.group.visible) for (let _0x20247b of this.decorations.group.children) {
      if (!_0x20247b.visible) continue;
      let {
        treePose: _0x408210,
        wreathPose: _0x18111b
      } = _0x20247b.userData;
      _0x20247b.position.lerpVectors(_0x408210.position, _0x18111b.position, _0x4064bd), _0x20247b.quaternion.slerpQuaternions(_0x408210.rotation, _0x18111b.rotation, _0x4064bd), _0x20247b.scale.setScalar(_0xde08e9.MathUtils.lerp(_0x408210.size, _0x18111b.size, _0x4064bd));
    }
    if (!_0x1844ff || (this.glassFloor.material.uniforms.opacity.value = 0.26 * this.detailsFade, this.reflection.material.opacity = 0.54 * this.detailsFade, !this.crystals.visible)) return;
    let _0x135be7 = this.reduced ? 0 : _0x1c24f2;
    this.crystalIds.forEach((_0x3b4414, _0x339f95) => {
      let _0x263194 = this.particles[_0x3b4414].phase;
      this.dummy.position.fromArray(this.particles[_0x3b4414].tree), this.dummy.position.x *= 1.035, this.dummy.position.z *= 1.035, this.dummy.rotation.set(0.2 + _0x263194 * 0.25, _0x263194 + _0x135be7 * 0.15, _0x263194 * 0.4);
      let _0x5cc441 = (0.088 + 0.021 * (_0x339f95 % 3)) * this.detailsFade;
      this.dummy.scale.set(_0x5cc441, _0x5cc441 * 1.44, _0x5cc441), this.dummy.updateMatrix(), this.crystals.setMatrixAt(_0x339f95, this.dummy.matrix);
    }), this.crystals.instanceMatrix.needsUpdate = !0;
  }
  makeTreeGlints() {
    this.glintIds = this.particles.flatMap((_0xd4e8fc, _0x56fd9a) => _0xd4e8fc.color !== "bright" && _0x56fd9a % 29 === 0 ? [_0x56fd9a] : []);
    let _0x51047a = new _0xde08e9.BufferGeometry();
    for (let _0x67ae4a of ["position", "color"]) _0x51047a.setAttribute(_0x67ae4a, new _0xde08e9.BufferAttribute(new Float32Array(this.glintIds.length * 3), 3).setUsage(_0xde08e9.DynamicDrawUsage));
    let _0x2d4de4 = this.dust.material.clone();
    _0x2d4de4.size = 0.56, _0x2d4de4.opacity = 1, _0x2d4de4.onBeforeCompile = (_0x34dc40) => {
      _0x34dc40.fragmentShader = _0x34dc40.fragmentShader.replace("#include <alphatest_fragment>", `
    vec2 d = abs(gl_PointCoord - .5) * 2.;
    float radius = length(d);
    float rays = exp(-min(d.x,d.y) * 26. - max(d.x,d.y) * 3.5);
    float halo = exp(-radius * radius * 8.) * .32;
    diffuseColor.a *= (rays + halo) * (1. - smoothstep(.64,1.,radius));
    #include <alphatest_fragment>`);
    }, this.treeGlints = new _0xde08e9.Points(_0x51047a, _0x2d4de4), this.treeGlints.frustumCulled = !1, this.group.add(this.treeGlints);
  }
  updateTreeGlints(_0x1445f) {
    if (this.treeGlints.visible = this.treeLight > 0.01, !this.treeGlints.visible) return;
    let {
      position: _0x2592b5,
      color: _0x16a036
    } = this.treeGlints.geometry.attributes;
    this.glintIds.forEach((_0x38c75a, _0x5b0227) => {
      let {
        phase: _0x1f2114,
        treeTint: _0x302558
      } = this.particles[_0x38c75a], _0x393d8b = this.positions[_0x38c75a], _0x24a398 = (0.025 + (this.reduced ? 0.2 : Math.pow(0.5 + 0.5 * Math.sin(_0x1445f * (0.65 + _0x1f2114 * 0.07) + _0x1f2114 * 3), 4)) * 0.72 * this.lighting.twinkle / 100) * this.treeLight, _0x1a5e20 = _0x302558 === "ice" || _0x302558 === "jade";
      _0x2592b5.setXYZ(_0x5b0227, _0x393d8b.x, _0x393d8b.y, _0x393d8b.z), _0x16a036.setXYZ(_0x5b0227, _0x24a398 * (_0x1a5e20 ? 0.55 : 1), _0x24a398 * (_0x1a5e20 ? 0.83 : 0.7), _0x24a398 * (_0x1a5e20 ? 1 : 0.32));
    }), _0x2592b5.needsUpdate = !0, _0x16a036.needsUpdate = !0;
  }
  photoRipple(_0x538b1b) {
    let _0x4a8eaa = this.photos[_0x538b1b];
    _0x4a8eaa && !this.reduced && (this.photoPulse = {
      center: _0x4a8eaa.group.position.clone(),
      elapsed: 0
    });
  }
  setShape(_0x10a00f, _0xada5b5) {
    if (!Be.includes(_0x10a00f)) return;
    let _0x4a4552 = _0xada5b5 === !0;
    this.panAnchor = null, this.palmCloud = _0x10a00f === "cloud" && _0xada5b5 === "openPalm";
    let _0x3455cf = this.shape !== _0x10a00f, _0x37b00d = this.shape === "cloud" ? this.spread : 0, _0xff5465 = {};
    _0xff5465.kind = "gather", _0xff5465.elapsed = 0, _0x4a4552 ? this.transition = _0x10a00f === "tree" && !this.reduced ? _0xff5465 : null : this.transition = !this.reduced && (_0x3455cf || this.palmCloud) && (_0x10a00f === "tree" || _0x10a00f === "cloud") ? {
      kind: _0x10a00f === "tree" ? "spiral" : this.palmCloud ? "palmScatter" : "scatter",
      elapsed: 0,
      starts: this.positions.map((_0x4b2cef) => _0x4b2cef.toArray()),
      origin: [0, 0, 0]
    } : null, this.treeGlow = 0, this.shape = _0x10a00f, this.immersive = _0x4a4552 && _0x10a00f === "cloud", this.edgeHeld = !1, this.spread = this.immersive ? _0x37b00d : 1, this.spreadTarget = this.spread, _0x3455cf && _0x10a00f === "tree" && this.reduced && this.onSettle?.("tree");
  }
  setQuality(_0x15f8df) {
    this.low = _0x15f8df, this.bloom.enabled = !_0x15f8df, this.renderer.setPixelRatio(_0x15f8df ? 1 : Math.min(devicePixelRatio, 1.5)), this.resize();
  }
  addPhoto({
    url: _0x157ea1,
    title: _0x5b7e0f,
    texture: _0x5b7896
  }) {
    let _0x3f48fd = {};
    _0x3f48fd.color = 14399341, _0x3f48fd.metalness = 0.9, _0x3f48fd.roughness = 0.18;
    let _0x59ffd2 = this.photos.length, _0x26b3a1 = new _0xde08e9.Group(), _0x17d5ca = new _0xde08e9.Mesh(new _0xde08e9.SphereGeometry(0.28, 24, 16), new _0xde08e9.MeshStandardMaterial(_0x3f48fd));
    _0x26b3a1.add(_0x17d5ca);
    let _0x511525 = new _0xde08e9.Mesh(new _0xde08e9.CircleGeometry(0.225, 40), new _0xde08e9.MeshBasicMaterial({
      map: _0x5b7896,
      side: _0xde08e9.DoubleSide,
      toneMapped: !1
    }));
    _0x511525.position.z = 0.29, _0x26b3a1.add(_0x511525);
    let _0x27e133 = {};
    _0x27e133.color = 15912061, _0x27e133.emissive = 13012535, _0x27e133.emissiveIntensity = 0.75, _0x27e133.metalness = 0.8, _0x27e133.roughness = 0.2;
    let _0x51c6c9 = new _0xde08e9.Mesh(new _0xde08e9.TorusGeometry(0.3, 0.014, 8, 48), new _0xde08e9.MeshStandardMaterial(_0x27e133));
    _0x51c6c9.position.z = 0.09, _0x26b3a1.add(_0x51c6c9);
    let _0x3b2ddf = new _0xde08e9.MeshBasicMaterial({
      color: 15319947,
      transparent: !0,
      opacity: 0.8,
      depthWrite: !1,
      side: _0xde08e9.DoubleSide
    }), _0x36e946 = new _0xde08e9.Mesh(this.sphere, _0x3b2ddf), _0x3e5561 = new _0xde08e9.Vector3(...this.photoTarget(_0x59ffd2));
    _0x26b3a1.position.copy(_0x3e5561), _0x36e946.position.copy(_0x3e5561), _0x36e946.scale.setScalar(0.058), _0x36e946.visible = !1, this.group.add(_0x26b3a1, _0x36e946);
    let _0x42aa19 = new _0xde08e9.Color($e(_0x5b7896.image)), _0x3df49b = {};
    return _0x3df49b.group = _0x26b3a1, _0x3df49b.ball = _0x17d5ca, _0x3df49b.image = _0x511525, _0x3df49b.halo = _0x51c6c9, _0x3df49b.socket = _0x36e946, _0x3df49b.away = !1, _0x3df49b.returnGlow = 0, _0x3df49b.url = _0x157ea1, _0x3df49b.title = _0x5b7e0f, _0x3df49b.texture = _0x5b7896, _0x3df49b.index = _0x59ffd2, _0x3df49b.accent = _0x42aa19, this.photos.push(_0x3df49b), _0x59ffd2;
  }
  photoTarget(_0x254765) {
    let _0x1173c4 = Ze[_0x254765].position;
    if (this.shape === "tree") return _0x1173c4;
    let _0x1ec53e = _0x254765 * 2.3999 + Math.PI / 2;
    if (this.shape === "cloud") return [Math.cos(_0x1ec53e) * 6.4, Math.sin(_0x1ec53e * 1.7) * 3.8, Math.sin(_0x1ec53e) * 4.3].map((_0x32ec38, _0xb1f5bd) => _0x1173c4[_0xb1f5bd] + (_0x32ec38 - _0x1173c4[_0xb1f5bd]) * this.spread);
    if (this.shape === "ring") {
      let _0x28a2b5 = Math.PI / 2 + _0xde08e9.MathUtils.degToRad(25 + _0x254765 * 8 % 21 * 15.5);
      return [2.82 * Math.cos(_0x28a2b5), 2.82 * Math.sin(_0x28a2b5), 0.45];
    }
    return [Math.sin(_0x1ec53e) ** 3 * 3.7, (13 * Math.cos(_0x1ec53e) - 5 * Math.cos(2 * _0x1ec53e) - 2 * Math.cos(3 * _0x1ec53e) - Math.cos(4 * _0x1ec53e)) * 0.23 + 0.4, 0.7];
  }
  get visiblePhotoCount() {
    return Math.min(this.photos.length, this.lighting.photoCount);
  }
  clearPhotos() {
    for (let _0x41c6e6 of this.photos) this.group.remove(_0x41c6e6.group, _0x41c6e6.socket), _0x41c6e6.group.traverse((_0x38a2fc) => {
      _0x38a2fc.geometry?.dispose(), _0x38a2fc.material && _0x38a2fc.material.dispose();
    }), _0x41c6e6.socket.material.dispose(), _0x41c6e6.texture.dispose();
    this.photos = [], this.hovered = -1, this.selected = -1;
  }
  updatePhoto(_0x3dfe08, _0x56ee5d, _0xe9ddb, _0x328b20) {
    if (_0x3dfe08.index >= this.visiblePhotoCount) {
      _0x3dfe08.group.visible = !1, _0x3dfe08.socket.visible = !1, _0x3dfe08.away = !1, _0x3dfe08.returnGlow = 0;
      return;
    }
    let _0x1e305a = _0x3dfe08.index === this.hovered, _0x54953d = new _0xde08e9.Vector3(...this.photoTarget(_0x3dfe08.index));
    _0x3dfe08.group.position.lerp(_0x54953d, _0x328b20), _0x3dfe08.group.quaternion.copy(this.group.quaternion).invert().multiply(this.camera.quaternion);
    let _0xb81b4e = _0xde08e9.MathUtils.smoothstep(this.visiblePhotoCount, 7, 21), _0x5cfe22 = Ze[_0x3dfe08.index].scale * (1 - 0.26 * _0xb81b4e), _0x16e789 = (_0x1e305a ? 1.3 : 1) * _0xde08e9.MathUtils.lerp(1, _0x5cfe22, this.treeLight ?? 1) * (1 - (this.wreathLight ?? 0) * (0.12 + 0.18 * _0xb81b4e));
    _0x3dfe08.group.scale.lerp(new _0xde08e9.Vector3(_0x16e789, _0x16e789, _0x16e789), _0x328b20);
    let _0x162516 = this.selected === _0x3dfe08.index, _0x276ab9 = this.lighting.photoLight;
    _0x3dfe08.away && !_0x162516 && (_0x276ab9 && !this.reduced && (_0x3dfe08.returnGlow = 0.85), this.onSettle?.("photo")), _0x3dfe08.away = _0x162516, _0x3dfe08.returnGlow = _0x162516 || !_0x276ab9 ? 0 : Math.max(0, _0x3dfe08.returnGlow - _0x56ee5d);
    let _0x402efd = Math.sin(Math.PI * _0x3dfe08.returnGlow / 0.85) ** 2;
    _0x3dfe08.group.visible = !_0x162516, _0x3dfe08.socket.visible = _0x162516 && _0x276ab9, _0x3dfe08.socket.visible && (_0x3dfe08.socket.position.copy(_0x3dfe08.group.position), _0x3dfe08.socket.quaternion.copy(_0x3dfe08.group.quaternion)), _0x3dfe08.halo.material.emissiveIntensity = 0.75 + _0x402efd * 0.85;
  }
  updatePhotoTint(_0x4d2a4f) {
    let {
      uPhotoCenter: _0x5b6ab3,
      uPhotoColor: _0xec6245,
      uPhotoStrength: _0x341e3b
    } = this.photoTint, _0x43901d = this.lighting.photoLight && this.shape === "tree" ? this.photos[this.selected] : null, _0x4d9ac6 = 1 - Math.exp(-_0x4d2a4f * 3.4);
    _0x43901d && _0x341e3b.value < 0.01 ? (_0x5b6ab3.value.copy(_0x43901d.group.position), _0xec6245.value.copy(_0x43901d.accent)) : _0x43901d && (_0x5b6ab3.value.lerp(_0x43901d.group.position, _0x4d9ac6), _0xec6245.value.lerp(_0x43901d.accent, _0x4d9ac6)), _0x341e3b.value += ((_0x43901d ? 1 : 0) - _0x341e3b.value) * _0x4d9ac6;
  }
  screenPhoto(_0x21971f) {
    let _0x5c47bc = this.photos[_0x21971f];
    if (!_0x5c47bc) return null;
    let _0x140e86 = new _0xde08e9.Vector3();
    return _0x5c47bc.group.getWorldPosition(_0x140e86), _0x140e86.project(this.camera), {
      x: (_0x140e86.x * 0.5 + 0.5) * innerWidth,
      y: (-0.5 * _0x140e86.y + 0.5) * innerHeight,
      z: _0x140e86.z
    };
  }
  pick(_0x1200aa, _0x43b749) {
    let _0x1d64b1 = -1, _0x29cc06 = 58;
    this.group.updateMatrixWorld(!0);
    for (let _0x127699 = 0; _0x127699 < this.visiblePhotoCount; _0x127699++) {
      let _0x585e7c = this.photos[_0x127699];
      if (!_0x585e7c.group.visible) continue;
      let _0x6ef61c = this.screenPhoto(_0x585e7c.index);
      if (!_0x6ef61c || _0x6ef61c.z < 0 || _0x6ef61c.z > 1) continue;
      let _0x42ec20 = Math.hypot(_0x6ef61c.x - _0x1200aa, _0x6ef61c.y - _0x43b749);
      _0x42ec20 < _0x29cc06 && _0x42ec20 <= (_0x6ef61c.radius ?? _0x29cc06) && (_0x29cc06 = _0x42ec20, _0x1d64b1 = _0x585e7c.index);
    }
    return this.hovered = _0x1d64b1, _0x1d64b1;
  }
  animate(_0x4dbfd7) {
    let _0x4a2483 = (_0x4dbfd7 - (this.last || _0x4dbfd7)) / 1e3, _0x13daa9 = Math.min(0.05, _0x4a2483);
    this.last = _0x4dbfd7, this.entrance?.update(_0x4dbfd7);
    let _0x4fa599 = _0x4dbfd7 / 1e3, _0x207f4b = 1 - Math.exp(-_0x13daa9 * 3.2), _0x183082 = this.edgeHeld ? 0.32 : 1;
    this.drift += (_0x183082 - this.drift) * (1 - Math.exp(-_0x13daa9 * 3)), Math.abs(_0x183082 - this.drift) < 1e-3 && (this.drift = _0x183082);
    let _0x33a1dd = _0x13daa9 * this.drift;
    this.reduced || (this.cloudTime += _0x33a1dd);
    let _0xaf8905 = this.shape === "heart" || this.shape === "ring";
    if (_0xaf8905) {
      let _0x1d8042 = Math.atan2(this.camera.position.x - this.controls.target.x, this.camera.position.z - this.controls.target.z) - this.group.rotation.y;
      this.group.rotation.y += Math.atan2(Math.sin(_0x1d8042), Math.cos(_0x1d8042)) * (1 - Math.exp(-_0x13daa9 * 3));
    } else this.group.rotation.y += this.spin * _0x33a1dd;
    this.spin *= Math.exp(-_0x13daa9 * (this.edgeHeld ? 2 : 1.15)), this.autoRotate && !_0xaf8905 && (this.group.rotation.y += _0x33a1dd * (this.selected >= 0 ? 0.024 : 0.075)), this.spread += (this.spreadTarget - this.spread) * (1 - Math.exp(-_0x13daa9 * 9));
    let _0x30741f = this.immersive && this.shape === "cloud" && !this.reduced ? this.spread : 0, _0x3feafd = this.dive + (_0x30741f - this.dive) * (1 - Math.exp(-_0x13daa9 * 1.8)), _0x38c225 = this.camera.position.distanceTo(this.controls.target), _0x32ef7d = ze(_0x38c225, this.diveOffset, _0x3feafd, this.controls.minDistance, this.controls.maxDistance);
    if (this.camera.position.sub(this.controls.target).setLength(_0x32ef7d.distance).add(this.controls.target), this.diveOffset = _0x32ef7d.offset, this.dive = _0x3feafd, this.dust.rotation.y += _0x33a1dd * (0.012 + this.spin * 0.18), this.controls.update(), this.transition) {
      this.transition.elapsed += _0x13daa9;
      let _0x3452c5 = this.transition.kind === "gather";
      this.transition.elapsed > (_0x3452c5 ? 1 : this.transition.kind === "palmScatter" ? 1.9 : 2.5) && ((_0x3452c5 || this.transition.kind === "spiral") && (this.treeGlow = 2.3, this.onSettle?.("tree")), this.transition = null);
    }
    this.treeGlow = Math.max(0, (this.treeGlow || 0) - _0x13daa9), this.photoPulse && (this.photoPulse.elapsed += _0x13daa9, this.photoPulse.elapsed > 1.2 && (this.photoPulse = null));
    let _0x276ad9 = this.shape === "tree" ? 1 : this.immersive ? 1 - this.spread : 0;
    this.treeLight += (_0x276ad9 - this.treeLight) * (1 - Math.exp(-_0x13daa9 * 4)), this.wreathLight += ((this.shape === "ring" ? 1 : 0) - this.wreathLight) * (1 - Math.exp(-_0x13daa9 * 3.2));
    let _0x311843 = this.transition?.kind === "scatter" ? _0xde08e9.MathUtils.smoothstep(this.transition.elapsed, 0.12, 2.3) : 1, _0x1666a1 = this.shape === "cloud" ? this.spread * _0x311843 : 0;
    this.cloudLight += (_0x1666a1 - this.cloudLight) * (1 - Math.exp(-_0x13daa9 * 4)), this.scene.background.copy(this.theme.pineBackground).lerp(this.theme.cloudBackground, this.cloudLight), this.scene.fog.color.copy(this.scene.background);
    let _0x398589 = this.cloudLight * this.lighting.cloudBrightness / 100;
    this.dust.material.opacity = Math.min(1, 0.28 + 0.48 * this.dive + 0.32 * _0x398589), this.dust.material.size = 0.035 + 0.014 * _0x398589, this.distantStars.material.opacity = Math.min(1, 0.3 + 0.56 * _0x398589), this.distantStars.material.size = 0.085 + 0.015 * _0x398589, this.bloom.strength = (0.24 - 0.06 * this.treeLight + 0.065 * _0x398589) * this.lighting.glow / 100;
    let _0x479b18 = 1 + (this.lighting.treeBrightness / 100 - 1) * this.treeLight + (this.lighting.cloudBrightness / 100 - 1) * this.cloudLight, _0x4d68f7 = this.shape === "cloud" ? 1 - this.spread * 0.3 + 0.34 * _0x398589 : 1, _0x76c1d8 = Math.max(this.treeLight, this.cloudLight * 0.9), _0x3be1bf = this.lighting.twinkle / 100;
    this.updateTreeDetails(_0x13daa9, _0x4fa599);
    let _0x1152f3 = -4.6 + _0x4fa599 % 7.8 * 2.15, _0x27dc21 = 4.9 - (1 - this.treeGlow / 2.3) * 9.2, _0x2dafa4 = this.transition?.kind === "gather", _0x37d10f = _0x2dafa4 || this.immersive ? 1 - Math.exp(-_0x13daa9 * 8) : _0x207f4b, _0x2492e5 = _0x2dafa4 ? _0x13daa9 * 1.6 * Math.exp(-4 * this.transition.elapsed) : 0, _0x43822f = Math.cos(_0x2492e5), _0x16c7a3 = Math.sin(_0x2492e5), _0x419b08 = [0, 0, 0], _0x74cc64 = (this.immersive || this.palmCloud) && !this.reduced ? this.spread * 0.28 : 0, _0x4130d1 = this.palmCloud ? 1.45 : 1, _0x40aa35 = Ge(this.camera.aspect) * _0x4130d1 - 1, _0x146d14 = this.group.quaternion.clone().invert().multiply(this.camera.quaternion), _0x52bb25 = new _0xde08e9.Vector3(1, 0, 0).applyQuaternion(_0x146d14).toArray(), _0xec6cc4 = new _0xde08e9.Vector3(0, 1, 0).applyQuaternion(_0x146d14).toArray();
    for (let {
      mesh: _0x241eb2,
      ids: _0x38e517,
      baseColor: _0x23c802,
      treeColor: _0x381d96,
      cloudColor: _0x5a0946,
      wreathColor: _0x4b3ca5
    } of this.batches) _0x241eb2.material.color.copy(_0x23c802).lerp(_0x381d96, this.treeLight).lerp(_0x5a0946, this.cloudLight).lerp(_0x4b3ca5, this.wreathLight).multiplyScalar(_0x479b18), _0x38e517.forEach((_0x37c50e, _0x48fca2) => {
      let _0x161436 = this.particles[_0x37c50e], _0x1e0012 = this.positions[_0x37c50e], _0x3e0333 = _0x161436[this.shape];
      if (this.shape === "cloud") {
        let [_0x1f94b6, _0x3f804e, _0x23c1f0] = _0x161436.cloud, _0x3c3152 = _0x40aa35 * (_0x1f94b6 * _0x52bb25[0] + _0x3f804e * _0x52bb25[1] + _0x23c1f0 * _0x52bb25[2]), _0x3fcbc0 = (_0x4130d1 - 1) * (_0x1f94b6 * _0xec6cc4[0] + _0x3f804e * _0xec6cc4[1] + _0x23c1f0 * _0xec6cc4[2]);
        for (let _0x44bb5d = 0; _0x44bb5d < 3; _0x44bb5d++) {
          let _0x5cdcba = _0x161436.cloud[_0x44bb5d] + _0x52bb25[_0x44bb5d] * _0x3c3152 + _0xec6cc4[_0x44bb5d] * _0x3fcbc0;
          _0x419b08[_0x44bb5d] = _0x161436.tree[_0x44bb5d] + (_0x5cdcba - _0x161436.tree[_0x44bb5d]) * this.spread;
        }
        if (_0x74cc64) {
          let _0x3edbea = this.cloudTime * 0.65 + _0x161436.phase;
          _0x419b08[0] += _0x74cc64 * Math.sin(_0x3edbea + _0x3f804e * 0.12), _0x419b08[1] += _0x74cc64 * 0.65 * Math.cos(_0x3edbea + _0x1f94b6 * 0.09), _0x419b08[2] += _0x74cc64 * Math.sin(_0x3edbea + _0x23c1f0 * 0.13);
        }
        _0x3e0333 = _0x419b08;
      }
      if (_0x2dafa4) {
        let _0x3161eb = _0x1e0012.x - _0x3e0333[0], _0x1c301b = _0x1e0012.z - _0x3e0333[2];
        _0x1e0012.x = _0x3e0333[0] + (_0x3161eb * _0x43822f - _0x1c301b * _0x16c7a3) * (1 - _0x37d10f), _0x1e0012.z = _0x3e0333[2] + (_0x3161eb * _0x16c7a3 + _0x1c301b * _0x43822f) * (1 - _0x37d10f), _0x1e0012.y += (_0x3e0333[1] - _0x1e0012.y) * _0x37d10f;
      } else this.transition ? _0x1e0012.fromArray(qe(this.transition.starts[_0x37c50e], _0x3e0333, this.transition.elapsed, this.transition.kind, this.transition.origin)) : (_0x1e0012.x += (_0x3e0333[0] - _0x1e0012.x) * _0x37d10f, _0x1e0012.y += (_0x3e0333[1] - _0x1e0012.y) * _0x37d10f, _0x1e0012.z += (_0x3e0333[2] - _0x1e0012.z) * _0x37d10f);
      this.entrance?.position(_0x37c50e, _0x1e0012, _0x3e0333);
      let _0x5740fe = this.treeGlow ? Math.exp(-(((_0x1e0012.y - _0x27dc21) / 0.68) ** 2)) * 0.64 : 0, _0x16e385 = !this.reduced && _0x161436.ribbon ? this.treeLight * 0.26 * _0x3be1bf * Math.exp(-(((_0x1e0012.y - _0x1152f3) / 0.66) ** 2)) : 0, _0x46f039 = 0;
      if (this.photoPulse) {
        let _0x552532 = _0x1e0012.distanceTo(this.photoPulse.center);
        _0x46f039 = Math.sin(_0x552532 * 5 - this.photoPulse.elapsed * 10) * Math.exp(-_0x552532 * 1.5) * (1 - this.photoPulse.elapsed / 1.2) * 0.12;
      }
      let _0x414e41 = this.reduced ? 0 : Math.sin(_0x4fa599 * 0.8 + _0x161436.phase) * 0.018 * (1 - this.treeLight * 0.75) * this.drift, _0x252951 = 1;
      if (!this.reduced && _0x3be1bf > 0) {
        let _0xf722bf = 0.85 + 0.85 * Math.pow(Math.max(0, Math.sin(_0x4fa599 * 1.9 + _0x161436.phase)), 8), _0x294fd9 = 1 + 0.045 * Math.sin(_0x4fa599 * 0.68 + _0x161436.phase);
        _0x252951 = 1 + (_0xde08e9.MathUtils.lerp(_0xf722bf, _0x294fd9, _0x76c1d8) - 1) * _0x3be1bf;
      }
      this.dummy.quaternion.copy(this.group.quaternion).invert().multiply(this.camera.quaternion), this.dummy.rotateZ(_0x161436.phase), this.dummy.position.set(_0x1e0012.x + _0x414e41 + _0x46f039, _0x1e0012.y + _0x414e41, _0x1e0012.z + _0x46f039), this.dummy.scale.setScalar(_0x161436.size * (1 + _0x5740fe + _0x16e385) * _0x4d68f7 * _0x252951), this.dummy.updateMatrix(), _0x241eb2.setMatrixAt(_0x48fca2, this.dummy.matrix);
    }), _0x241eb2.instanceMatrix.needsUpdate = !0;
    for (let _0x134de8 of this.photos) this.updatePhoto(_0x134de8, _0x13daa9, _0x4fa599, _0x207f4b);
    this.updatePhotoTint(_0x13daa9), this.snowData.forEach((_0x314407, _0x181d9b) => {
      this.reduced || (_0x314407.y -= _0x314407.speed * _0x33a1dd, _0x314407.y < -11 && (_0x314407.y = 12)), this.dummy.position.set(_0x314407.x, _0x314407.y, _0x314407.z), this.dummy.scale.setScalar(_0x314407.size), this.dummy.updateMatrix(), this.snow.setMatrixAt(_0x181d9b, this.dummy.matrix);
    }), this.snow.instanceMatrix.needsUpdate = !0, this.updateTreeGlints(_0x4fa599), this.updateForegroundStars(_0x33a1dd), this.entrance?.beforeRender(), this.composer.render();
  }
  dispose() {
    this.renderer.setAnimationLoop(null), removeEventListener("resize", this.resize), this.controls.dispose(), this.clearPhotos(), this.scene.traverse((_0x19fd3a) => {
      _0x19fd3a.geometry?.dispose(), _0x19fd3a.material && _0x19fd3a.material.dispose();
    }), this.env.dispose(), this.composer.dispose(), this.renderer.dispose();
  }
}, _0x4f8af5 = {};
_0x4f8af5.title = "\u5723\u8BDE\u5FEB\u4E50", _0x4f8af5.color = "#183e32", _0x4f8af5.symbol = "\u2726", _0x4f8af5.lines = ["Merry", "Christmas"];
var _0x5e3947 = {};
_0x5e3947.title = "\u5C0F\u5C0F\u56DE\u5FC6", _0x5e3947.color = "#692d35", _0x5e3947.symbol = "\u2661", _0x5e3947.lines = ["Little", "Memories"];
var _0xdd9553 = {};
_0xdd9553.title = "\u51AC\u65E5\u5FC3\u613F", _0xdd9553.color = "#27354c", _0xdd9553.symbol = "\u2744", _0xdd9553.lines = ["Winter", "Wishes"];
var _0x3c7291 = {};
_0x3c7291.title = "\u5E73\u5B89\u591C", _0x3c7291.color = "#46334e", _0x3c7291.symbol = "\u263E", _0x3c7291.lines = ["Silent", "Night"];
var _0x47a5ca = {};
_0x47a5ca.title = "\u5723\u8BDE\u9882\u6B4C", _0x47a5ca.color = "#663e28", _0x47a5ca.symbol = "\u266B", _0x47a5ca.lines = ["Christmas", "Carols"];
var _0x117107 = {};
_0x117107.title = "\u5317\u65B9\u661F\u5149", _0x117107.color = "#21464b", _0x117107.symbol = "\u2734", _0x117107.lines = ["Northern", "Star"];
var _0x493fb7 = {};
_0x493fb7.title = "\u51AC\u65E5\u6765\u4FE1", _0x493fb7.color = "#593641", _0x493fb7.symbol = "\u2709", _0x493fb7.lines = ["Letters from", "December"];
var _0x16aed1 = {};
_0x16aed1.title = "\u96EA\u591C\u706F\u706B", _0x16aed1.color = "#674a30", _0x16aed1.symbol = "\u2727", _0x16aed1.lines = ["Winter", "Lights"];
var _0x56c056 = {};
_0x56c056.title = "\u96EA\u5730\u8DB3\u8FF9", _0x56c056.color = "#324c56", _0x56c056.symbol = "\u2745", _0x56c056.lines = ["Snowy", "Footsteps"];
var _0x79c408 = {};
_0x79c408.title = "\u91D1\u8272\u949F\u58F0", _0x79c408.color = "#725237", _0x79c408.symbol = "\u266A", _0x79c408.lines = ["Golden", "Bells"];
var _0xf574c6 = {};
_0xf574c6.title = "\u6797\u95F4\u6668\u5149", _0xf574c6.color = "#355541", _0xf574c6.symbol = "\u263C", _0xf574c6.lines = ["Forest", "Dawn"];
var _0x2b64d8 = {};
_0x2b64d8.title = "\u69F2\u5BC4\u751F\u4E4B\u543B", _0x2b64d8.color = "#48563c", _0x2b64d8.symbol = "\u2766", _0x2b64d8.lines = ["Under the", "Mistletoe"];
var _0x396a00 = {};
_0x396a00.title = "\u8393\u679C\u82B1\u73AF", _0x396a00.color = "#673845", _0x396a00.symbol = "\u2740", _0x396a00.lines = ["Berry", "Wreath"];
var _0x361c38 = {};
_0x361c38.title = "\u51B0\u4E0A\u5706\u821E\u66F2", _0x361c38.color = "#365164", _0x361c38.symbol = "\u266C", _0x361c38.lines = ["Skating", "Waltz"];
var _0xe0681d = {};
_0xe0681d.title = "\u70DB\u5149\u665A\u9910", _0xe0681d.color = "#644035", _0xe0681d.symbol = "\u2737", _0xe0681d.lines = ["Candlelit", "Supper"];
var _0x3bad99 = {};
_0x3bad99.title = "\u96EA\u7ED2\u82B1", _0x3bad99.color = "#4e5164", _0x3bad99.symbol = "\u273F", _0x3bad99.lines = ["Alpine", "Blossom"];
var _0x3fc3cf = {};
_0x3fc3cf.title = "\u677E\u679D\u526A\u5F71", _0x3fc3cf.color = "#294a40", _0x3fc3cf.symbol = "\u2667", _0x3fc3cf.lines = ["Pine", "Boughs"];
var _0x3070e5 = {};
_0x3070e5.title = "\u5348\u591C\u5FC3\u58F0", _0x3070e5.color = "#433a58", _0x3070e5.symbol = "\u2665", _0x3070e5.lines = ["Midnight", "Love"];
var _0x320dd8 = {};
_0x320dd8.title = "\u7A97\u8FB9\u971C\u82B1", _0x320dd8.color = "#395966", _0x320dd8.symbol = "\u2746", _0x320dd8.lines = ["Frosted", "Windows"];
var _0x18e9a9 = {};
_0x18e9a9.title = "\u661F\u591C\u795D\u798F", _0x18e9a9.color = "#464363", _0x18e9a9.symbol = "\u2606", _0x18e9a9.lines = ["Starlit", "Blessings"];
var _0x1cc19d = {};
_0x1cc19d.title = "\u65B0\u5E74\u521D\u5149", _0x1cc19d.color = "#62482e", _0x1cc19d.symbol = "\u2600", _0x1cc19d.lines = ["New Year", "Sunrise"];
var Qe = [_0x4f8af5, _0x5e3947, _0xdd9553, _0x3c7291, _0x47a5ca, _0x117107, _0x493fb7, _0x16aed1, _0x56c056, _0x79c408, _0xf574c6, _0x2b64d8, _0x396a00, _0x361c38, _0xe0681d, _0x3bad99, _0x3fc3cf, _0x3070e5, _0x320dd8, _0x18e9a9, _0x1cc19d];
function Je(_0x43a8f4, _0x51d40d) {
  let _0x13593c = document.createElement("canvas");
  _0x13593c.width = 800, _0x13593c.height = 1e3;
  let _0xf46d4c = _0x13593c.getContext("2d");
  _0xf46d4c.fillStyle = _0x43a8f4.color, _0xf46d4c.fillRect(0, 0, _0x13593c.width, _0x13593c.height);
  let _0x4eba4f = (_0x264c75) => (Math.sin(_0x264c75 * 78.23 + _0x51d40d * 29) * 43758.5 % 1 + 1) % 1;
  for (let _0x5576d2 = 0; _0x5576d2 < 110; _0x5576d2++) _0xf46d4c.fillStyle = "rgba(250,229,174,".concat(0.15 + _0x4eba4f(_0x5576d2 + 1) * 0.6, ")"), _0xf46d4c.beginPath(), _0xf46d4c.arc(_0x4eba4f(_0x5576d2 + 2) * 800, _0x4eba4f(_0x5576d2 + 3) * 1e3, 1 + _0x4eba4f(_0x5576d2 + 4) * 3, 0, Math.PI * 2), _0xf46d4c.fill();
  return _0xf46d4c.strokeStyle = "#ddc082", _0xf46d4c.lineWidth = 2, _0xf46d4c.strokeRect(35, 35, 730, 930), _0xf46d4c.fillStyle = "#ebce90", _0xf46d4c.textAlign = "center", _0xf46d4c.font = "30px Georgia", _0xf46d4c.fillText("A LITTLE CHRISTMAS MAGIC", 400, 180), _0xf46d4c.font = '100px Georgia, "Segoe UI Symbol", serif', _0xf46d4c.fillText(_0x43a8f4.symbol, 400, 465), _0xf46d4c.font = "50px Georgia", _0xf46d4c.fillText(_0x43a8f4.lines[0], 400, 610), _0xf46d4c.fillText(_0x43a8f4.lines[1], 400, 680), _0xf46d4c.font = "22px Microsoft YaHei", _0xf46d4c.fillText("\u793A\u4F8B\u5361\u7247 \xB7 \u53EF\u5BFC\u5165\u4F60\u7684\u7167\u7247", 400, 875), _0x13593c;
}
var _0x36b7bc = {};
_0x36b7bc.point = "tree", _0x36b7bc.two = "cloud", _0x36b7bc.three = "ring", _0x36b7bc.four = "heart";
var xt = _0x36b7bc;
var Dt = class {
  enabled = !1;
  lastNote = -1 / 0;
  setEnabled(_0x5f3150) {
    this.enabled !== _0x5f3150 && (this.enabled = _0x5f3150, this.context && this.output && this.output.gain.setTargetAtTime(_0x5f3150 ? 0.085 : 0, this.context.currentTime, 0.025));
  }
  unlock() {
    if (!(!this.enabled || typeof AudioContext > "u")) {
      if (!this.context) {
        try {
          this.context = new AudioContext();
        } catch {
          return;
        }
        this.output = this.context.createGain(), this.output.gain.value = 0.085, this.output.connect(this.context.destination);
      }
      this.context.state === "suspended" && this.context.resume().catch(() => {
      });
    }
  }
  play(_0x19fa89) {
    let _0x22a377 = this.context;
    if (!this.enabled || !_0x22a377 || _0x22a377.state !== "running" || _0x22a377.currentTime - this.lastNote < 0.25) return;
    this.lastNote = _0x22a377.currentTime;
    let _0x539c8a = _0x19fa89 === "tree" ? [[659.25, 0], [880, 0.11]] : [[783.99, 0]];
    for (let [_0x33a73c, _0x513f6b] of _0x539c8a) for (let [_0x17310a, _0x3b726e, _0x304176] of [[1, 0.28, 0.7], [2.01, 0.105, 0.45], [3.76, 0.055, 0.22]]) {
      let _0x5f5c1c = _0x22a377.currentTime + 0.012 + _0x513f6b, _0x312b90 = _0x22a377.createOscillator(), _0x346ce4 = _0x22a377.createGain();
      _0x312b90.frequency.value = _0x33a73c * _0x17310a, _0x346ce4.gain.setValueAtTime(1e-4, _0x5f5c1c), _0x346ce4.gain.exponentialRampToValueAtTime(_0x3b726e, _0x5f5c1c + 0.015), _0x346ce4.gain.exponentialRampToValueAtTime(1e-4, _0x5f5c1c + _0x304176), _0x312b90.connect(_0x346ce4), _0x346ce4.connect(this.output), _0x312b90.onended = () => {
        _0x312b90.disconnect(), _0x346ce4.disconnect();
      }, _0x312b90.start(_0x5f5c1c), _0x312b90.stop(_0x5f5c1c + _0x304176 + 0.02);
    }
  }
  dispose() {
    this.context && this.context.close().catch(() => {
    }), this.context = null, this.output = null;
  }
}, Jo = (_0xb4056a, _0x447d94 = 0, _0x5e4a0f = 1) => Math.min(_0x5e4a0f, Math.max(_0x447d94, _0xb4056a)), tt = (_0x57bcd0, _0x2ff058, _0x115626) => _0x57bcd0 + (_0x2ff058 - _0x57bcd0) * _0x115626;
function ti(_0x5cb33d, _0x400fae, _0xa3a50c = 1920, _0x2f4e22 = 1080) {
  let _0x3a8f01 = Math.min(_0xa3a50c / 1920, _0x2f4e22 / 1080), _0x2bed17 = Math.min(_0x5cb33d, _0x400fae), _0xa5dbd2 = Jo(Math.min(_0x3a8f01, _0x2bed17 / 220), 0.55, 1.35), _0x28bae7 = 15 * _0xa5dbd2, _0x452ea9 = 27 * _0xa5dbd2, _0x21db98 = 20 * _0xa5dbd2, _0x2ff760 = Math.ceil(124 * _0xa5dbd2), _0x11d67e = _0x5cb33d, _0x55be0e = _0x400fae, _0x54b37a = _0x2ff760, _0x27e3a9 = _0x2ff760, _0x399400 = Math.ceil(_0x11d67e + _0x2ff760 * 2), _0x5221b2 = Math.ceil(_0x55be0e + _0x2ff760 * 2), _0x3507ae = {};
  return _0x3507ae.uScale = _0xa5dbd2, _0x3507ae.matSide = _0x28bae7, _0x3507ae.matBot = _0x452ea9, _0x3507ae.mw = _0x21db98, _0x3507ae.bleed = _0x2ff760, _0x3507ae.canvasW = _0x399400, _0x3507ae.canvasH = _0x5221b2, _0x3507ae.x0 = _0x54b37a, _0x3507ae.y0 = _0x27e3a9, _0x3507ae.fw = _0x11d67e, _0x3507ae.fh = _0x55be0e, _0x3507ae.closeSize = 37 * _0xa5dbd2, _0x3507ae.closeOffset = 2.5 * _0xa5dbd2, _0x3507ae.bottomOffset = _0x452ea9 + _0x21db98, _0x3507ae;
}
function Ot(_0x678989, _0x1b6c5e, _0x3ba1ea, _0xbbd22f, _0x921838, _0xe1f3cd, _0x1ef1b9, _0x476614, _0x17b576, _0x34a392, _0x5cf885, _0x44dba9, _0x3d5238, _0x15ea1b) {
  let _0x2cf8de = _0x678989.createLinearGradient(_0x34a392, _0x5cf885, _0x44dba9, _0x3d5238);
  for (let [_0x501178, _0x1d7d37] of _0x15ea1b) _0x2cf8de.addColorStop(_0x501178, _0x1d7d37);
  _0x678989.fillStyle = _0x2cf8de, _0x678989.beginPath(), _0x678989.moveTo(_0x1b6c5e, _0x3ba1ea), _0x678989.lineTo(_0xbbd22f, _0x921838), _0x678989.lineTo(_0xe1f3cd, _0x1ef1b9), _0x678989.lineTo(_0x476614, _0x17b576), _0x678989.closePath(), _0x678989.fill();
}
function Wt(_0x19fdfa, _0x3659ac, _0x332620, _0x2c4f00, _0x4aad13, _0x3a2b60, _0xa44af3, _0x36e95f) {
  let _0x583d79 = Math.hypot(_0x2c4f00 - _0x3659ac, _0x4aad13 - _0x332620), _0x2745a9 = Math.max(2, Math.floor(_0x583d79 / _0xa44af3));
  for (let _0x50df26 = 1; _0x50df26 < _0x2745a9; _0x50df26++) {
    let _0x5b11a2 = _0x50df26 / _0x2745a9, _0x1324bc = tt(_0x3659ac, _0x2c4f00, _0x5b11a2), _0x1a2dbb = tt(_0x332620, _0x4aad13, _0x5b11a2);
    _0x19fdfa.fillStyle = "rgba(42, 26, 7, 0.48)", _0x19fdfa.beginPath(), _0x19fdfa.arc(_0x1324bc + 0.6 * _0x36e95f, _0x1a2dbb + 0.8 * _0x36e95f, _0x3a2b60, 0, Math.PI * 2), _0x19fdfa.fill(), _0x19fdfa.fillStyle = "#E8C478", _0x19fdfa.beginPath(), _0x19fdfa.arc(_0x1324bc, _0x1a2dbb, _0x3a2b60, 0, Math.PI * 2), _0x19fdfa.fill(), _0x19fdfa.fillStyle = "#FFFDF0", _0x19fdfa.beginPath(), _0x19fdfa.arc(_0x1324bc - _0x3a2b60 * 0.34, _0x1a2dbb - _0x3a2b60 * 0.34, _0x3a2b60 * 0.38, 0, Math.PI * 2), _0x19fdfa.fill();
  }
}
function zt(_0x256c32, _0x89e9d6, _0x2920da, _0x22366c, _0xc44316, _0x2bc746, _0x561302) {
  let _0x3c4e30 = _0x89e9d6 + _0x22366c * _0x2bc746 * 0.5, _0x3b89f4 = _0x2920da + _0xc44316 * _0x2bc746 * 0.5, _0x9ac3bc = 30 * _0x561302, _0x4da176 = 4.6 * _0x561302;
  _0x256c32.save(), _0x256c32.lineCap = "round";
  let _0x4ca71a = {};
  _0x4ca71a.ax = 1, _0x4ca71a.ay = 0, _0x4ca71a.nx = 0, _0x4ca71a.ny = 1;
  let _0x4d4f8f = {};
  _0x4d4f8f.ax = 0, _0x4d4f8f.ay = 1, _0x4d4f8f.nx = 1, _0x4d4f8f.ny = 0;
  let _0x501352 = [_0x4ca71a, _0x4d4f8f];
  for (let _0x6923b9 of _0x501352) {
    let _0x5b5759 = _0x3c4e30, _0x3dad0e = _0x3b89f4, _0x4d340f = _0x3c4e30 + _0x22366c * _0x6923b9.ax * (_0x9ac3bc * 0.45) + _0xc44316 * _0x6923b9.nx * _0x4da176 * 1.1, _0x213c70 = _0x3b89f4 + _0xc44316 * _0x6923b9.ay * (_0x9ac3bc * 0.45) + _0x22366c * _0x6923b9.ny * _0x4da176 * 1.1, _0x1bb5e8 = _0x3c4e30 + _0x22366c * _0x6923b9.ax * (_0x9ac3bc * 0.82) - _0xc44316 * _0x6923b9.nx * _0x4da176 * 0.85, _0x21dc4a = _0x3b89f4 + _0xc44316 * _0x6923b9.ay * (_0x9ac3bc * 0.82) - _0x22366c * _0x6923b9.ny * _0x4da176 * 0.85, _0x306c63 = _0x3c4e30 + _0x22366c * _0x6923b9.ax * _0x9ac3bc, _0x207783 = _0x3b89f4 + _0xc44316 * _0x6923b9.ay * _0x9ac3bc;
    _0x256c32.strokeStyle = "rgba(66, 42, 10, 0.55)", _0x256c32.lineWidth = 2 * _0x561302, _0x256c32.beginPath(), _0x256c32.moveTo(_0x5b5759 + 0.7 * _0x561302, _0x3dad0e + 0.9 * _0x561302), _0x256c32.bezierCurveTo(_0x4d340f + 0.7 * _0x561302, _0x213c70 + 0.9 * _0x561302, _0x1bb5e8 + 0.7 * _0x561302, _0x21dc4a + 0.9 * _0x561302, _0x306c63 + 0.7 * _0x561302, _0x207783 + 0.9 * _0x561302), _0x256c32.stroke(), _0x256c32.strokeStyle = "#FFF3CC", _0x256c32.lineWidth = 1.35 * _0x561302, _0x256c32.beginPath(), _0x256c32.moveTo(_0x5b5759, _0x3dad0e), _0x256c32.bezierCurveTo(_0x4d340f, _0x213c70, _0x1bb5e8, _0x21dc4a, _0x306c63, _0x207783), _0x256c32.stroke(), _0x256c32.fillStyle = "#FFF8E0", _0x256c32.beginPath(), _0x256c32.arc(_0x306c63, _0x207783, 1.7 * _0x561302, 0, Math.PI * 2), _0x256c32.fill();
  }
  _0x256c32.fillStyle = "#6A4614", _0x256c32.beginPath(), _0x256c32.arc(_0x3c4e30, _0x3b89f4, 3.2 * _0x561302, 0, Math.PI * 2), _0x256c32.fill(), _0x256c32.fillStyle = "#FFF4CE", _0x256c32.beginPath(), _0x256c32.arc(_0x3c4e30, _0x3b89f4, 2.2 * _0x561302, 0, Math.PI * 2), _0x256c32.fill(), _0x256c32.restore();
}
function ei(_0xfcc5a7, _0x4631c5, _0x3ec245, _0x586983, _0x1ff8e7) {
  let _0xa75bf5 = _0x3ec245 + _0x586983 * 0.44;
  _0xfcc5a7.save(), _0xfcc5a7.lineCap = "round";
  for (let _0x492891 of [-1, 1]) {
    let _0x53d698 = _0x4631c5 + _0x492891 * 9 * _0x1ff8e7, _0x580777 = _0x4631c5 + _0x492891 * 34 * _0x1ff8e7, _0x35879f = _0x4631c5 + _0x492891 * 18 * _0x1ff8e7, _0x4a4b81 = _0xa75bf5 - 6.5 * _0x1ff8e7, _0x25172b = _0x4631c5 + _0x492891 * 28 * _0x1ff8e7, _0x5aec1e = _0xa75bf5 + 4.5 * _0x1ff8e7;
    _0xfcc5a7.strokeStyle = "rgba(66, 42, 10, 0.55)", _0xfcc5a7.lineWidth = 2.1 * _0x1ff8e7, _0xfcc5a7.beginPath(), _0xfcc5a7.moveTo(_0x53d698, _0xa75bf5 + 0.8 * _0x1ff8e7), _0xfcc5a7.bezierCurveTo(_0x35879f, _0x4a4b81 + 0.8 * _0x1ff8e7, _0x25172b, _0x5aec1e + 0.8 * _0x1ff8e7, _0x580777, _0xa75bf5 - 1.2 * _0x1ff8e7), _0xfcc5a7.stroke(), _0xfcc5a7.strokeStyle = "#FFF4CE", _0xfcc5a7.lineWidth = 1.35 * _0x1ff8e7, _0xfcc5a7.beginPath(), _0xfcc5a7.moveTo(_0x53d698, _0xa75bf5), _0xfcc5a7.bezierCurveTo(_0x35879f, _0x4a4b81, _0x25172b, _0x5aec1e, _0x580777, _0xa75bf5 - 2 * _0x1ff8e7), _0xfcc5a7.stroke(), _0xfcc5a7.fillStyle = "#FFF6D8", _0xfcc5a7.beginPath(), _0xfcc5a7.arc(_0x580777, _0xa75bf5 - 2 * _0x1ff8e7, 1.6 * _0x1ff8e7, 0, Math.PI * 2), _0xfcc5a7.fill();
  }
  _0xfcc5a7.fillStyle = "#FFFDF2", _0xfcc5a7.beginPath();
  for (let _0x5846c4 = 0; _0x5846c4 < 8; _0x5846c4++) {
    let _0x2cdbc4 = -Math.PI / 2 + _0x5846c4 * Math.PI / 4, _0x4cfdfc = _0x5846c4 % 2 ? 2.6 * _0x1ff8e7 : 8.4 * _0x1ff8e7;
    _0xfcc5a7.lineTo(_0x4631c5 + _0x4cfdfc * Math.cos(_0x2cdbc4), _0xa75bf5 + _0x4cfdfc * Math.sin(_0x2cdbc4));
  }
  _0xfcc5a7.closePath(), _0xfcc5a7.fill(), _0xfcc5a7.restore();
}
function ft(_0x36f1e4, _0x5381c2, _0x3646c5, _0xfb2338, _0x2f1713, _0x547e4d, _0x4b1367) {
  _0x36f1e4.save();
  let _0xaf7371 = _0x5381c2 + Math.cos(_0xfb2338) * _0x2f1713, _0x29c99f = _0x3646c5 + Math.sin(_0xfb2338) * _0x2f1713;
  _0x36f1e4.strokeStyle = "#2B1F14", _0x36f1e4.lineWidth = 2.2 * _0x4b1367, _0x36f1e4.lineCap = "round", _0x36f1e4.beginPath(), _0x36f1e4.moveTo(_0x5381c2, _0x3646c5), _0x36f1e4.lineTo(_0xaf7371 * 0.92 + _0x5381c2 * 0.08, _0x29c99f * 0.92 + _0x3646c5 * 0.08), _0x36f1e4.stroke();
  let _0x44a818 = Math.max(10, Math.round(_0x2f1713 / (4.8 * _0x4b1367)));
  for (let _0x2e8bc3 = 1; _0x2e8bc3 <= _0x44a818; _0x2e8bc3++) {
    let _0x2aa879 = _0x2e8bc3 / _0x44a818, _0x1c6f7c = tt(_0x5381c2, _0xaf7371, _0x2aa879), _0x5c843a = tt(_0x3646c5, _0x29c99f, _0x2aa879), _0x1f57c2 = _0x2f1713 * _0x547e4d * (0.34 + 0.16 * Math.sin(_0x2aa879 * Math.PI)) * (1 - 0.35 * _0x2aa879);
    for (let _0x5e5125 of [-1, 1]) {
      let _0xea9df7 = _0xfb2338 + _0x5e5125 * (0.48 + 0.14 * (_0x2e8bc3 % 2)), _0x5616da = _0x1c6f7c + Math.cos(_0xea9df7) * _0x1f57c2, _0x53beca = _0x5c843a + Math.sin(_0xea9df7) * _0x1f57c2;
      _0x36f1e4.strokeStyle = _0x2e8bc3 % 3 === 0 ? "#0E3824" : _0x2e8bc3 % 2 === 0 ? "#185437" : "#2C7B53", _0x36f1e4.lineWidth = 1.6 * _0x4b1367, _0x36f1e4.beginPath(), _0x36f1e4.moveTo(_0x1c6f7c, _0x5c843a), _0x36f1e4.lineTo(_0x5616da, _0x53beca), _0x36f1e4.stroke(), _0x2e8bc3 % 4 === 0 && (_0x36f1e4.strokeStyle = "rgba(232, 248, 255, 0.38)", _0x36f1e4.lineWidth = 1 * _0x4b1367, _0x36f1e4.beginPath(), _0x36f1e4.moveTo(tt(_0x1c6f7c, _0x5616da, 0.7), tt(_0x5c843a, _0x53beca, 0.7)), _0x36f1e4.lineTo(_0x5616da, _0x53beca), _0x36f1e4.stroke());
    }
  }
  _0x36f1e4.restore();
}
function it(_0x25d02e, _0x167018, _0x37386c, _0x5d10a3, _0x5d19aa, _0x29b27a, _0x1f342c) {
  _0x25d02e.save(), _0x25d02e.translate(_0x167018, _0x37386c), _0x25d02e.rotate(_0x5d10a3);
  let _0x2a5a9f = (_0xa84872, _0x5cbd77) => {
    _0x25d02e.beginPath(), _0x25d02e.moveTo(_0xa84872, _0x5cbd77), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.22, _0x5cbd77 - _0x29b27a * 0.85, _0xa84872 + _0x5d19aa * 0.26, _0x5cbd77 - _0x29b27a * 1.05), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.4, _0x5cbd77 - _0x29b27a * 0.45, _0xa84872 + _0x5d19aa * 0.56, _0x5cbd77 - _0x29b27a * 0.92), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.72, _0x5cbd77 - _0x29b27a * 0.38, _0xa84872 + _0x5d19aa * 0.84, _0x5cbd77 - _0x29b27a * 0.58), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.92, _0x5cbd77 - _0x29b27a * 0.16, _0xa84872 + _0x5d19aa, _0x5cbd77), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.92, _0x5cbd77 + _0x29b27a * 0.16, _0xa84872 + _0x5d19aa * 0.84, _0x5cbd77 + _0x29b27a * 0.58), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.72, _0x5cbd77 + _0x29b27a * 0.38, _0xa84872 + _0x5d19aa * 0.56, _0x5cbd77 + _0x29b27a * 0.92), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.4, _0x5cbd77 + _0x29b27a * 0.45, _0xa84872 + _0x5d19aa * 0.26, _0x5cbd77 + _0x29b27a * 1.05), _0x25d02e.quadraticCurveTo(_0xa84872 + _0x5d19aa * 0.22, _0x5cbd77 + _0x29b27a * 0.85, _0xa84872, _0x5cbd77), _0x25d02e.closePath();
  };
  _0x2a5a9f(2 * _0x1f342c, 2.8 * _0x1f342c), _0x25d02e.fillStyle = "rgba(6, 10, 6, 0.45)", _0x25d02e.fill(), _0x2a5a9f(0, 0);
  let _0x240b81 = _0x25d02e.createLinearGradient(0, -_0x29b27a, _0x5d19aa, _0x29b27a);
  _0x240b81.addColorStop(0, "#0F3D26"), _0x240b81.addColorStop(0.5, "#1B613E"), _0x240b81.addColorStop(1, "#31895B"), _0x25d02e.fillStyle = _0x240b81, _0x25d02e.fill(), _0x25d02e.strokeStyle = "rgba(255, 232, 175, 0.52)", _0x25d02e.lineWidth = 0.9 * _0x1f342c, _0x25d02e.stroke(), _0x25d02e.strokeStyle = "rgba(246, 218, 146, 0.62)", _0x25d02e.lineWidth = 0.9 * _0x1f342c, _0x25d02e.beginPath(), _0x25d02e.moveTo(2 * _0x1f342c, 0), _0x25d02e.lineTo(_0x5d19aa * 0.88, 0), _0x25d02e.stroke(), _0x25d02e.restore();
}
function pt(_0x5cf594, _0x3bb308, _0x1d4406, _0x3737f2) {
  _0x5cf594.fillStyle = "rgba(0, 0, 0, 0.42)", _0x5cf594.beginPath(), _0x5cf594.arc(_0x3bb308 + _0x3737f2 * 0.28, _0x1d4406 + _0x3737f2 * 0.36, _0x3737f2, 0, Math.PI * 2), _0x5cf594.fill();
  let _0x41439a = _0x5cf594.createRadialGradient(_0x3bb308 - _0x3737f2 * 0.32, _0x1d4406 - _0x3737f2 * 0.32, _0x3737f2 * 0.08, _0x3bb308, _0x1d4406, _0x3737f2);
  _0x41439a.addColorStop(0, "#FF7578"), _0x41439a.addColorStop(0.45, "#D11E28"), _0x41439a.addColorStop(1, "#6A0910"), _0x5cf594.fillStyle = _0x41439a, _0x5cf594.beginPath(), _0x5cf594.arc(_0x3bb308, _0x1d4406, _0x3737f2, 0, Math.PI * 2), _0x5cf594.fill(), _0x5cf594.fillStyle = "rgba(255, 255, 255, 0.90)", _0x5cf594.beginPath(), _0x5cf594.arc(_0x3bb308 - _0x3737f2 * 0.34, _0x1d4406 - _0x3737f2 * 0.34, _0x3737f2 * 0.26, 0, Math.PI * 2), _0x5cf594.fill();
}
function to(_0x26943a, _0x3e6d12, _0x326d94, _0x68a679, _0x2fd1b7, _0x22255f) {
  _0x26943a.save(), _0x26943a.translate(_0x3e6d12, _0x326d94), _0x26943a.rotate(_0x2fd1b7), _0x26943a.strokeStyle = "#FCE6AC", _0x26943a.lineWidth = 2.1 * _0x22255f, _0x26943a.beginPath(), _0x26943a.arc(0, -_0x68a679 * 0.08, _0x68a679 * 0.14, 0, Math.PI * 2), _0x26943a.stroke();
  let _0x4d3d73 = (_0x233ae5, _0x5602c6) => {
    _0x26943a.beginPath(), _0x26943a.moveTo(_0x233ae5 - _0x68a679 * 0.22, _0x5602c6), _0x26943a.bezierCurveTo(_0x233ae5 - _0x68a679 * 0.34, _0x5602c6 + _0x68a679 * 0.12, _0x233ae5 - _0x68a679 * 0.36, _0x5602c6 + _0x68a679 * 0.56, _0x233ae5 - _0x68a679 * 0.54, _0x5602c6 + _0x68a679 * 0.8), _0x26943a.quadraticCurveTo(_0x233ae5, _0x5602c6 + _0x68a679 * 0.94, _0x233ae5 + _0x68a679 * 0.54, _0x5602c6 + _0x68a679 * 0.8), _0x26943a.bezierCurveTo(_0x233ae5 + _0x68a679 * 0.36, _0x5602c6 + _0x68a679 * 0.56, _0x233ae5 + _0x68a679 * 0.34, _0x5602c6 + _0x68a679 * 0.12, _0x233ae5 + _0x68a679 * 0.22, _0x5602c6), _0x26943a.quadraticCurveTo(_0x233ae5, _0x5602c6 - _0x68a679 * 0.1, _0x233ae5 - _0x68a679 * 0.22, _0x5602c6), _0x26943a.closePath();
  };
  _0x4d3d73(2.4 * _0x22255f, 3.6 * _0x22255f), _0x26943a.fillStyle = "rgba(10, 6, 2, 0.48)", _0x26943a.fill(), _0x26943a.fillStyle = "#3E2506", _0x26943a.beginPath(), _0x26943a.ellipse(0, _0x68a679 * 0.82, _0x68a679 * 0.44, _0x68a679 * 0.12, 0, 0, Math.PI * 2), _0x26943a.fill();
  let _0x2a1c89 = _0x26943a.createRadialGradient(-_0x68a679 * 0.05, _0x68a679 * 0.86, 1, 0, _0x68a679 * 0.89, _0x68a679 * 0.14);
  _0x2a1c89.addColorStop(0, "#FFF1BE"), _0x2a1c89.addColorStop(0.55, "#D49A3A"), _0x2a1c89.addColorStop(1, "#5D3A08"), _0x26943a.fillStyle = _0x2a1c89, _0x26943a.beginPath(), _0x26943a.arc(0, _0x68a679 * 0.89, _0x68a679 * 0.14, 0, Math.PI * 2), _0x26943a.fill(), _0x4d3d73(0, 0);
  let _0x413e07 = _0x26943a.createLinearGradient(-_0x68a679 * 0.52, 0, _0x68a679 * 0.52, _0x68a679 * 0.85);
  _0x413e07.addColorStop(0, "#8A5D17"), _0x413e07.addColorStop(0.24, "#FFF6D4"), _0x413e07.addColorStop(0.46, "#E4B85A"), _0x413e07.addColorStop(0.72, "#9A691B"), _0x413e07.addColorStop(0.88, "#F6DA8E"), _0x413e07.addColorStop(1, "#623E0A"), _0x26943a.fillStyle = _0x413e07, _0x26943a.fill(), _0x26943a.strokeStyle = "rgba(255, 248, 224, 0.72)", _0x26943a.lineWidth = 1.1 * _0x22255f, _0x26943a.stroke(), _0x26943a.fillStyle = "rgba(255, 253, 242, 0.65)", _0x26943a.beginPath(), _0x26943a.ellipse(-_0x68a679 * 0.16, _0x68a679 * 0.4, _0x68a679 * 0.075, _0x68a679 * 0.3, -0.14, 0, Math.PI * 2), _0x26943a.fill(), _0x26943a.strokeStyle = "rgba(255, 246, 210, 0.85)", _0x26943a.lineWidth = 1.4 * _0x22255f, _0x26943a.beginPath(), _0x26943a.moveTo(-_0x68a679 * 0.36, _0x68a679 * 0.66), _0x26943a.quadraticCurveTo(0, _0x68a679 * 0.76, _0x68a679 * 0.36, _0x68a679 * 0.66), _0x26943a.stroke(), _0x26943a.restore();
}
function qt(_0x3117e4, _0x54c9a4, _0x1210eb, _0x232f6a) {
  let [_0x5877da, _0x289680, _0x408432, _0x478715, _0x5cfa9c, _0x31c0c9, _0xcee20d, _0x4d1d1d] = _0x54c9a4, _0x1b2041 = _0x1210eb * 0.5, _0x262059 = 22, _0x610a8b = [], _0x22d673 = [], _0x1d8285 = 1, _0x10e589 = 0;
  for (let _0x41db41 = 0; _0x41db41 <= _0x262059; _0x41db41++) {
    let _0x14eb59 = _0x41db41 / _0x262059, _0x294cf5 = 1 - _0x14eb59, _0x3316c7 = _0x294cf5 ** 3 * _0x5877da + 3 * _0x294cf5 ** 2 * _0x14eb59 * _0x408432 + 3 * _0x294cf5 * _0x14eb59 ** 2 * _0x5cfa9c + _0x14eb59 ** 3 * _0xcee20d, _0x18522d = _0x294cf5 ** 3 * _0x289680 + 3 * _0x294cf5 ** 2 * _0x14eb59 * _0x478715 + 3 * _0x294cf5 * _0x14eb59 ** 2 * _0x31c0c9 + _0x14eb59 ** 3 * _0x4d1d1d, _0x55c4ae = 3 * _0x294cf5 ** 2 * (_0x408432 - _0x5877da) + 6 * _0x294cf5 * _0x14eb59 * (_0x5cfa9c - _0x408432) + 3 * _0x14eb59 ** 2 * (_0xcee20d - _0x5cfa9c), _0x862b00 = 3 * _0x294cf5 ** 2 * (_0x478715 - _0x289680) + 6 * _0x294cf5 * _0x14eb59 * (_0x31c0c9 - _0x478715) + 3 * _0x14eb59 ** 2 * (_0x4d1d1d - _0x31c0c9), _0x287f91 = Math.hypot(_0x55c4ae, _0x862b00) || 1, _0x40e312 = _0x55c4ae / _0x287f91, _0x245e4f = _0x862b00 / _0x287f91, _0x1b5196 = -_0x245e4f, _0x14aa12 = _0x40e312;
    _0x41db41 === _0x262059 && (_0x1d8285 = _0x40e312, _0x10e589 = _0x245e4f), _0x610a8b.push([_0x3316c7 + _0x1b5196 * _0x1b2041, _0x18522d + _0x14aa12 * _0x1b2041]), _0x22d673.push([_0x3316c7 - _0x1b5196 * _0x1b2041, _0x18522d - _0x14aa12 * _0x1b2041]);
  }
  let _0x47f8c9 = _0x1210eb * 0.62, _0x487ee0 = [_0xcee20d - _0x1d8285 * _0x47f8c9, _0x4d1d1d - _0x10e589 * _0x47f8c9], _0x8202ab = (_0x58f014, _0x566944) => {
    _0x3117e4.beginPath(), _0x3117e4.moveTo(_0x610a8b[0][0] + _0x58f014, _0x610a8b[0][1] + _0x566944);
    for (let _0x85866f = 1; _0x85866f <= _0x262059; _0x85866f++) _0x3117e4.lineTo(_0x610a8b[_0x85866f][0] + _0x58f014, _0x610a8b[_0x85866f][1] + _0x566944);
    _0x3117e4.lineTo(_0x487ee0[0] + _0x58f014, _0x487ee0[1] + _0x566944);
    for (let _0x4347ed = _0x262059; _0x4347ed >= 0; _0x4347ed--) _0x3117e4.lineTo(_0x22d673[_0x4347ed][0] + _0x58f014, _0x22d673[_0x4347ed][1] + _0x566944);
    _0x3117e4.closePath();
  };
  _0x3117e4.save(), _0x8202ab(2 * _0x232f6a, 3 * _0x232f6a), _0x3117e4.fillStyle = "rgba(15, 4, 4, 0.45)", _0x3117e4.fill(), _0x8202ab(0, 0);
  let _0x45785d = _0x3117e4.createLinearGradient(_0x5877da, _0x289680, _0xcee20d, _0x4d1d1d);
  _0x45785d.addColorStop(0, "#D82230"), _0x45785d.addColorStop(0.35, "#9E0E1A"), _0x45785d.addColorStop(0.65, "#E42C3A"), _0x45785d.addColorStop(1, "#850A14"), _0x3117e4.fillStyle = _0x45785d, _0x3117e4.fill(), _0x3117e4.save(), _0x8202ab(0, 0), _0x3117e4.clip(), _0x3117e4.strokeStyle = "rgba(255, 200, 195, 0.42)", _0x3117e4.lineWidth = _0x1210eb * 0.24, _0x3117e4.beginPath(), _0x3117e4.moveTo(_0x5877da, _0x289680), _0x3117e4.bezierCurveTo(_0x408432, _0x478715, _0x5cfa9c, _0x31c0c9, _0xcee20d, _0x4d1d1d), _0x3117e4.stroke(), _0x3117e4.restore(), _0x3117e4.strokeStyle = "#F7DC94", _0x3117e4.lineWidth = 1.65 * _0x232f6a, _0x3117e4.lineCap = "round", _0x3117e4.lineJoin = "round", _0x3117e4.beginPath(), _0x3117e4.moveTo(_0x610a8b[0][0], _0x610a8b[0][1]);
  for (let _0x132146 = 1; _0x132146 <= _0x262059; _0x132146++) _0x3117e4.lineTo(_0x610a8b[_0x132146][0], _0x610a8b[_0x132146][1]);
  _0x3117e4.lineTo(_0x487ee0[0], _0x487ee0[1]), _0x3117e4.lineTo(_0x22d673[_0x262059][0], _0x22d673[_0x262059][1]);
  for (let _0x5752e7 = 21; _0x5752e7 >= 0; _0x5752e7--) _0x3117e4.lineTo(_0x22d673[_0x5752e7][0], _0x22d673[_0x5752e7][1]);
  _0x3117e4.stroke(), _0x3117e4.restore();
}
function io(_0x5c00ad, _0x1b4872, _0x475274, _0x5b2210, _0xd8db87, _0x52c47b) {
  _0x5c00ad.save(), _0x5c00ad.translate(_0x1b4872, _0x475274), _0x5c00ad.rotate(_0xd8db87);
  let _0xb674e1 = 48 * _0x5b2210 * _0x52c47b, _0xddbed7 = 26 * _0x5b2210 * _0x52c47b;
  _0x5c00ad.fillStyle = "rgba(10, 2, 2, 0.48)";
  for (let _0x69508a of [-1, 1]) _0x5c00ad.beginPath(), _0x5c00ad.moveTo(_0x69508a * 4 * _0x52c47b, 3 * _0x52c47b), _0x5c00ad.bezierCurveTo(_0x69508a * _0xb674e1 * 0.45, -_0xddbed7 * 1.15, _0x69508a * _0xb674e1 * 1.05, -_0xddbed7 * 0.72, _0x69508a * _0xb674e1 * 0.96, 2 * _0x52c47b), _0x5c00ad.bezierCurveTo(_0x69508a * _0xb674e1 * 1.02, _0xddbed7 * 0.86, _0x69508a * _0xb674e1 * 0.42, _0xddbed7 * 1.05, _0x69508a * 4 * _0x52c47b, 6 * _0x52c47b), _0x5c00ad.closePath(), _0x5c00ad.fill();
  for (let _0x1544e6 of [-1, 1]) {
    _0x5c00ad.beginPath(), _0x5c00ad.moveTo(0, 0), _0x5c00ad.bezierCurveTo(_0x1544e6 * _0xb674e1 * 0.42, -_0xddbed7 * 1.25, _0x1544e6 * _0xb674e1 * 1.08, -_0xddbed7 * 0.78, _0x1544e6 * _0xb674e1 * 0.96, 0), _0x5c00ad.bezierCurveTo(_0x1544e6 * _0xb674e1 * 1.04, _0xddbed7 * 0.85, _0x1544e6 * _0xb674e1 * 0.38, _0xddbed7 * 1.05, 0, 2 * _0x52c47b), _0x5c00ad.closePath();
    let _0x1d4f1d = _0x5c00ad.createLinearGradient(0, -_0xddbed7, _0x1544e6 * _0xb674e1, _0xddbed7);
    _0x1d4f1d.addColorStop(0, "#FF4757"), _0x1d4f1d.addColorStop(0.45, "#BA1322"), _0x1d4f1d.addColorStop(1, "#6B0711"), _0x5c00ad.fillStyle = _0x1d4f1d, _0x5c00ad.fill(), _0x5c00ad.strokeStyle = "#F7DC94", _0x5c00ad.lineWidth = 1.9 * _0x52c47b * _0x5b2210, _0x5c00ad.stroke(), _0x5c00ad.fillStyle = "rgba(42, 2, 6, 0.55)", _0x5c00ad.beginPath(), _0x5c00ad.moveTo(_0x1544e6 * 4 * _0x52c47b, 0), _0x5c00ad.bezierCurveTo(_0x1544e6 * _0xb674e1 * 0.34, -_0xddbed7 * 0.45, _0x1544e6 * _0xb674e1 * 0.68, -_0xddbed7 * 0.25, _0x1544e6 * _0xb674e1 * 0.72, 0), _0x5c00ad.bezierCurveTo(_0x1544e6 * _0xb674e1 * 0.65, _0xddbed7 * 0.3, _0x1544e6 * _0xb674e1 * 0.3, _0xddbed7 * 0.35, _0x1544e6 * 4 * _0x52c47b, 2 * _0x52c47b), _0x5c00ad.closePath(), _0x5c00ad.fill(), _0x5c00ad.strokeStyle = "rgba(255, 224, 226, 0.48)", _0x5c00ad.lineWidth = 2 * _0x52c47b * _0x5b2210, _0x5c00ad.lineCap = "round", _0x5c00ad.beginPath(), _0x5c00ad.moveTo(_0x1544e6 * _0xb674e1 * 0.22, -_0xddbed7 * 0.56), _0x5c00ad.quadraticCurveTo(_0x1544e6 * _0xb674e1 * 0.56, -_0xddbed7 * 0.78, _0x1544e6 * _0xb674e1 * 0.82, -_0xddbed7 * 0.38), _0x5c00ad.stroke();
  }
  let _0x1f19c1 = 13.5 * _0x5b2210 * _0x52c47b, _0x4687eb = 14.5 * _0x5b2210 * _0x52c47b;
  _0x5c00ad.fillStyle = "rgba(10, 2, 2, 0.45)", _0x5c00ad.beginPath(), _0x5c00ad.roundRect(-_0x1f19c1 * 0.5 + 1.5 * _0x52c47b, -_0x4687eb * 0.5 + 2 * _0x52c47b, _0x1f19c1, _0x4687eb, 4.5 * _0x52c47b), _0x5c00ad.fill();
  let _0x29bdb4 = _0x5c00ad.createRadialGradient(-_0x1f19c1 * 0.2, -_0x4687eb * 0.2, 1, 0, 0, _0x4687eb);
  _0x29bdb4.addColorStop(0, "#FF5263"), _0x29bdb4.addColorStop(0.5, "#C41626"), _0x29bdb4.addColorStop(1, "#680710"), _0x5c00ad.fillStyle = _0x29bdb4, _0x5c00ad.beginPath(), _0x5c00ad.roundRect(-_0x1f19c1 * 0.5, -_0x4687eb * 0.5, _0x1f19c1, _0x4687eb, 4.5 * _0x52c47b), _0x5c00ad.fill(), _0x5c00ad.strokeStyle = "#FCE6AC", _0x5c00ad.lineWidth = 1.8 * _0x52c47b * _0x5b2210, _0x5c00ad.stroke(), _0x5c00ad.restore();
}
function eo(_0x19a6bc, _0x2a63d8, _0x54c289, _0x218f3f, _0x5c00ce, _0x16eeca) {
  _0x19a6bc.save();
  let _0xdd6345 = _0x218f3f * 0.58, _0xb0971d = _0x218f3f * 0.4;
  _0x19a6bc.fillStyle = "#F0CB74", _0x19a6bc.strokeStyle = "#6E4914", _0x19a6bc.lineWidth = 0.9 * _0x16eeca, _0x19a6bc.beginPath(), _0x19a6bc.roundRect(_0x2a63d8 - _0xdd6345 * 0.5, _0x54c289 - _0x218f3f - _0xb0971d * 0.65, _0xdd6345, _0xb0971d, 2 * _0x16eeca), _0x19a6bc.fill(), _0x19a6bc.stroke(), _0x19a6bc.fillStyle = "rgba(0, 0, 0, 0.45)", _0x19a6bc.beginPath(), _0x19a6bc.arc(_0x2a63d8 + _0x218f3f * 0.16, _0x54c289 + _0x218f3f * 0.22, _0x218f3f, 0, Math.PI * 2), _0x19a6bc.fill();
  let _0x386869 = _0x19a6bc.createRadialGradient(_0x2a63d8 - _0x218f3f * 0.34, _0x54c289 - _0x218f3f * 0.34, _0x218f3f * 0.08, _0x2a63d8, _0x54c289, _0x218f3f);
  _0x5c00ce === "gold" ? (_0x386869.addColorStop(0, "#FFFDF0"), _0x386869.addColorStop(0.32, "#F7D782"), _0x386869.addColorStop(0.76, "#B88128"), _0x386869.addColorStop(1, "#593909")) : (_0x386869.addColorStop(0, "#FF9E9E"), _0x386869.addColorStop(0.28, "#DF2431"), _0x386869.addColorStop(0.75, "#8A0B15"), _0x386869.addColorStop(1, "#3C0307")), _0x19a6bc.fillStyle = _0x386869, _0x19a6bc.beginPath(), _0x19a6bc.arc(_0x2a63d8, _0x54c289, _0x218f3f, 0, Math.PI * 2), _0x19a6bc.fill(), _0x19a6bc.save(), _0x19a6bc.beginPath(), _0x19a6bc.arc(_0x2a63d8, _0x54c289, _0x218f3f, 0, Math.PI * 2), _0x19a6bc.clip(), _0x19a6bc.strokeStyle = _0x5c00ce === "gold" ? "rgba(130, 18, 28, 0.70)" : "rgba(252, 230, 168, 0.85)", _0x19a6bc.lineWidth = Math.max(1.4, _0x218f3f * 0.14), _0x19a6bc.beginPath(), _0x19a6bc.moveTo(_0x2a63d8 - _0x218f3f, _0x54c289 - _0x218f3f * 0.08), _0x19a6bc.quadraticCurveTo(_0x2a63d8, _0x54c289 + _0x218f3f * 0.32, _0x2a63d8 + _0x218f3f, _0x54c289 - _0x218f3f * 0.08), _0x19a6bc.stroke(), _0x19a6bc.restore(), _0x19a6bc.fillStyle = "rgba(255, 255, 255, 0.82)", _0x19a6bc.beginPath(), _0x19a6bc.ellipse(_0x2a63d8 - _0x218f3f * 0.36, _0x54c289 - _0x218f3f * 0.34, _0x218f3f * 0.22, _0x218f3f * 0.13, -0.55, 0, Math.PI * 2), _0x19a6bc.fill(), _0x19a6bc.restore();
}
function oi(_0x1d6799, _0x4d15cf, _0x3df911, _0x481282, _0x3fb5b9) {
  _0x1d6799.save(), _0x1d6799.fillStyle = "rgba(0, 0, 0, 0.42)", _0x1d6799.beginPath();
  for (let _0x2f0281 = 0; _0x2f0281 < 10; _0x2f0281++) {
    let _0x587b1e = -Math.PI / 2 + _0x2f0281 * Math.PI / 5, _0x853422 = _0x2f0281 % 2 ? _0x481282 * 0.42 : _0x481282;
    _0x1d6799.lineTo(_0x4d15cf + 2 * _0x3fb5b9 + _0x853422 * Math.cos(_0x587b1e), _0x3df911 + 2.5 * _0x3fb5b9 + _0x853422 * Math.sin(_0x587b1e));
  }
  _0x1d6799.closePath(), _0x1d6799.fill();
  let _0x4d8c73 = _0x1d6799.createLinearGradient(_0x4d15cf - _0x481282, _0x3df911 - _0x481282, _0x4d15cf + _0x481282, _0x3df911 + _0x481282);
  _0x4d8c73.addColorStop(0, "#FFFDF2"), _0x4d8c73.addColorStop(0.45, "#F5D177"), _0x4d8c73.addColorStop(1, "#9A691B"), _0x1d6799.fillStyle = _0x4d8c73, _0x1d6799.beginPath();
  for (let _0x5233dd = 0; _0x5233dd < 10; _0x5233dd++) {
    let _0x5850b3 = -Math.PI / 2 + _0x5233dd * Math.PI / 5, _0xccd6b1 = _0x5233dd % 2 ? _0x481282 * 0.42 : _0x481282;
    _0x1d6799.lineTo(_0x4d15cf + _0xccd6b1 * Math.cos(_0x5850b3), _0x3df911 + _0xccd6b1 * Math.sin(_0x5850b3));
  }
  _0x1d6799.closePath(), _0x1d6799.fill(), _0x1d6799.strokeStyle = "rgba(255, 248, 224, 0.8)", _0x1d6799.lineWidth = 0.9 * _0x3fb5b9, _0x1d6799.stroke(), _0x1d6799.restore();
}
function ii(_0x309ff0, _0x5ec1f7, _0x259911, _0x490803, _0x66ac42) {
  let _0x5aac28 = {};
  _0x5aac28.f0 = 0.2, _0x5aac28.f1 = 0.39, _0x5aac28.h = 6.5;
  let _0x447776 = {};
  _0x447776.f0 = 0.61, _0x447776.f1 = 0.8, _0x447776.h = 6.2;
  let _0x3271c2 = _0x490803 - _0x5ec1f7, _0x330afa = [_0x5aac28, _0x447776];
  _0x309ff0.save();
  for (let _0x3f0b1a of _0x330afa) {
    let _0x18cebe = _0x5ec1f7 + _0x3271c2 * _0x3f0b1a.f0, _0xef2d36 = _0x5ec1f7 + _0x3271c2 * _0x3f0b1a.f1, _0x12132a = (_0x18cebe + _0xef2d36) * 0.5, _0x1db9a0 = _0x3f0b1a.h * _0x66ac42, _0x461017 = _0x309ff0.createLinearGradient(0, _0x259911 - _0x1db9a0, 0, _0x259911 + 5 * _0x66ac42);
    _0x461017.addColorStop(0, "rgba(255, 255, 255, 0.94)"), _0x461017.addColorStop(0.55, "rgba(232, 243, 255, 0.86)"), _0x461017.addColorStop(1, "rgba(182, 208, 238, 0.0)"), _0x309ff0.fillStyle = _0x461017, _0x309ff0.beginPath(), _0x309ff0.moveTo(_0x18cebe, _0x259911 + 2 * _0x66ac42), _0x309ff0.bezierCurveTo(tt(_0x18cebe, _0x12132a, 0.45), _0x259911 - _0x1db9a0, tt(_0x12132a, _0xef2d36, 0.55), _0x259911 - _0x1db9a0 * 0.92, _0xef2d36, _0x259911 + 2 * _0x66ac42), _0x309ff0.quadraticCurveTo(_0x12132a, _0x259911 + 5.5 * _0x66ac42, _0x18cebe, _0x259911 + 2 * _0x66ac42), _0x309ff0.closePath(), _0x309ff0.fill();
  }
  _0x309ff0.restore();
}
function oo(_0x1596cf, _0x47d428, _0x2976e2, _0xb58dc9, _0x55a8c9, _0x2f6b23, _0x3240cf, _0x4fed1d, _0x292bfb = !1, _0x4b402a = 0) {
  if (_0x2976e2 <= _0x47d428 + 16 * _0x4fed1d) return;
  _0x1596cf.save();
  let _0x4bfcec = (_0x2f6b23 ? 7.5 : 6.5) * _0x4fed1d;
  _0x1596cf.strokeStyle = "rgba(92, 68, 30, 0.78)", _0x1596cf.lineWidth = 1.15 * _0x4fed1d, _0x1596cf.beginPath();
  let _0x594831 = _0x55a8c9 - 1;
  for (let _0x3a0285 = 0; _0x3a0285 < _0x594831; _0x3a0285++) {
    let _0x59f025 = tt(_0x47d428, _0x2976e2, _0x3a0285 / _0x594831), _0xbe134a = tt(_0x47d428, _0x2976e2, (_0x3a0285 + 1) / _0x594831), _0x34f63a = (_0x59f025 + _0xbe134a) * 0.5;
    _0x292bfb && Math.abs(_0x34f63a - _0x4b402a) < 76 * _0x4fed1d || (_0x1596cf.moveTo(_0x59f025, _0xb58dc9), _0x1596cf.quadraticCurveTo(_0x34f63a, _0xb58dc9 + (_0x2f6b23 ? _0x4bfcec : _0x4bfcec * 0.85), _0xbe134a, _0xb58dc9));
  }
  _0x1596cf.stroke();
  for (let _0x4c91f = 0; _0x4c91f < _0x55a8c9; _0x4c91f++) {
    let _0x7a70ef = (_0x4c91f + 0.5) / _0x55a8c9, _0x118a46 = tt(_0x47d428, _0x2976e2, _0x7a70ef);
    if (_0x292bfb && Math.abs(_0x118a46 - _0x4b402a) < 78 * _0x4fed1d) continue;
    let _0x394464 = _0xb58dc9 + Math.sin(_0x7a70ef * _0x594831 % 1 * Math.PI) * (_0x4bfcec * 0.52), _0x1aa528 = 0.62 + 0.38 * Math.sin(_0x3240cf * 3.8 + _0x4c91f * 1.45), _0x52ebf8 = (12.5 + 3.5 * _0x1aa528) * _0x4fed1d, _0x3e2bd3 = _0x1596cf.createRadialGradient(_0x118a46, _0x394464, 0, _0x118a46, _0x394464, _0x52ebf8);
    _0x3e2bd3.addColorStop(0, "rgba(255, 246, 200, ".concat((0.88 * _0x1aa528).toFixed(4), ")")), _0x3e2bd3.addColorStop(0.32, "rgba(255, 202, 92, ".concat((0.42 * _0x1aa528).toFixed(4), ")")), _0x3e2bd3.addColorStop(1, "rgba(255, 170, 50, 0)"), _0x1596cf.fillStyle = _0x3e2bd3, _0x1596cf.beginPath(), _0x1596cf.arc(_0x118a46, _0x394464, _0x52ebf8, 0, Math.PI * 2), _0x1596cf.fill(), _0x1596cf.fillStyle = _0x4c91f % 3 === 1 ? "#FFF4C8" : "#FFFDF2", _0x1596cf.beginPath(), _0x1596cf.arc(_0x118a46, _0x394464, 2.7 * _0x4fed1d, 0, Math.PI * 2), _0x1596cf.fill();
  }
  _0x1596cf.restore();
}
function ni(_0x30d57c, _0x4da63c, _0x9c02ee, _0x46d328, _0x2e53be, _0x14074a, _0x116091) {
  _0x30d57c.save(), _0x30d57c.translate(_0x4da63c, _0x9c02ee), _0x30d57c.rotate(_0x2e53be), _0x30d57c.globalAlpha *= _0x14074a;
  let _0x1fcf3e = _0x30d57c.createRadialGradient(0, 0, 0, 0, 0, _0x46d328 * 1.6);
  _0x1fcf3e.addColorStop(0, "rgba(232, 246, 255, 0.28)"), _0x1fcf3e.addColorStop(1, "rgba(200, 228, 255, 0)"), _0x30d57c.fillStyle = _0x1fcf3e, _0x30d57c.beginPath(), _0x30d57c.arc(0, 0, _0x46d328 * 1.6, 0, Math.PI * 2), _0x30d57c.fill(), _0x30d57c.strokeStyle = "rgba(246, 252, 255, 0.92)", _0x30d57c.lineWidth = Math.max(1, 1.35 * _0x116091), _0x30d57c.lineCap = "round";
  for (let _0x363222 = 0; _0x363222 < 6; _0x363222++) {
    let _0x120289 = _0x363222 * Math.PI / 3, _0x2a4bec = Math.cos(_0x120289), _0xfebc8e = Math.sin(_0x120289);
    _0x30d57c.beginPath(), _0x30d57c.moveTo(0, 0), _0x30d57c.lineTo(_0x2a4bec * _0x46d328, _0xfebc8e * _0x46d328), _0x30d57c.stroke();
    let _0x2a21c3 = _0x2a4bec * _0x46d328 * 0.56, _0x30f0cf = _0xfebc8e * _0x46d328 * 0.56, _0x1418c3 = _0x46d328 * 0.3;
    _0x30d57c.beginPath(), _0x30d57c.moveTo(_0x2a21c3 + Math.cos(_0x120289 + 0.65) * _0x1418c3, _0x30f0cf + Math.sin(_0x120289 + 0.65) * _0x1418c3), _0x30d57c.lineTo(_0x2a21c3, _0x30f0cf), _0x30d57c.lineTo(_0x2a21c3 + Math.cos(_0x120289 - 0.65) * _0x1418c3, _0x30f0cf + Math.sin(_0x120289 - 0.65) * _0x1418c3), _0x30d57c.stroke();
  }
  _0x30d57c.restore();
}
function si(_0x42f910, _0x594a0b, _0x2be767, _0x4eb6c0, _0x260bf3) {
  _0x42f910.save(), ft(_0x42f910, _0x594a0b, _0x2be767, -0.02, 132 * _0x260bf3, 0.26, _0x260bf3), ft(_0x42f910, _0x594a0b, _0x2be767, 1.58, 126 * _0x260bf3, 0.25, _0x260bf3), ft(_0x42f910, _0x594a0b - 4 * _0x260bf3, _0x2be767 - 4 * _0x260bf3, 0.72, 74 * _0x260bf3, 0.28, _0x260bf3), it(_0x42f910, _0x594a0b - 4 * _0x260bf3, _0x2be767 + 2 * _0x260bf3, 0.1, 44 * _0x260bf3, 11.5 * _0x260bf3, _0x260bf3), it(_0x42f910, _0x594a0b + 2 * _0x260bf3, _0x2be767 - 2 * _0x260bf3, -0.28, 38 * _0x260bf3, 10.2 * _0x260bf3, _0x260bf3), it(_0x42f910, _0x594a0b + 2 * _0x260bf3, _0x2be767 - 4 * _0x260bf3, 1.5, 44 * _0x260bf3, 11.5 * _0x260bf3, _0x260bf3), it(_0x42f910, _0x594a0b - 4 * _0x260bf3, _0x2be767 + 2 * _0x260bf3, 1.85, 36 * _0x260bf3, 9.8 * _0x260bf3, _0x260bf3), it(_0x42f910, _0x594a0b, _0x2be767, 0.78, 32 * _0x260bf3, 8.8 * _0x260bf3, _0x260bf3), qt(_0x42f910, [_0x594a0b + 12 * _0x260bf3, _0x2be767 - 4 * _0x260bf3, _0x594a0b + 42 * _0x260bf3, _0x2be767 - 24 * _0x260bf3, _0x594a0b + 76 * _0x260bf3, _0x2be767 + 8 * _0x260bf3, _0x594a0b + 112 * _0x260bf3, _0x2be767 - 10 * _0x260bf3], 10.5 * _0x260bf3, _0x260bf3), qt(_0x42f910, [_0x594a0b - 4 * _0x260bf3, _0x2be767 + 12 * _0x260bf3, _0x594a0b - 26 * _0x260bf3, _0x2be767 + 40 * _0x260bf3, _0x594a0b + 6 * _0x260bf3, _0x2be767 + 72 * _0x260bf3, _0x594a0b - 12 * _0x260bf3, _0x2be767 + 106 * _0x260bf3], 10.5 * _0x260bf3, _0x260bf3);
  let _0x52a8b3 = Math.sin(_0x4eb6c0 * 2.8) * 0.045;
  to(_0x42f910, _0x594a0b - 13 * _0x260bf3, _0x2be767 + 15 * _0x260bf3, 30 * _0x260bf3, 0.24 + _0x52a8b3, _0x260bf3), to(_0x42f910, _0x594a0b + 11 * _0x260bf3, _0x2be767 + 21 * _0x260bf3, 28 * _0x260bf3, -0.26 - _0x52a8b3 * 0.8, _0x260bf3), io(_0x42f910, _0x594a0b - 2 * _0x260bf3, _0x2be767 - 2 * _0x260bf3, 1, -0.45, _0x260bf3);
  let _0x2f9c50 = [[26, -7, 4.8], [34, -1, 4.4], [29, 6, 4.5], [-9, 25, 4.7], [-2, 33, 4.5], [-16, -11, 4.5], [14, -14, 4.8]];
  for (let [_0x3975ae, _0x5e5599, _0x2e74fc] of _0x2f9c50) pt(_0x42f910, _0x594a0b + _0x3975ae * _0x260bf3, _0x2be767 + _0x5e5599 * _0x260bf3, _0x2e74fc * _0x260bf3);
  _0x42f910.restore();
}
function ri(_0x187dd5, _0x28d700, _0x1d89cc, _0x30e0b1, _0x25adfd, _0x3c8282) {
  let _0x260347 = _0x28d700 - _0x30e0b1 * 0.48, _0x8d18d7 = _0x1d89cc + _0x30e0b1 * 0.48;
  _0x187dd5.save(), ft(_0x187dd5, _0x260347, _0x8d18d7, Math.PI + 0.04, 86 * _0x3c8282, 0.24, _0x3c8282), ft(_0x187dd5, _0x260347, _0x8d18d7, Math.PI * 0.5 - 0.04, 90 * _0x3c8282, 0.24, _0x3c8282), it(_0x187dd5, _0x260347, _0x8d18d7, Math.PI + 0.14, 34 * _0x3c8282, 9.2 * _0x3c8282, _0x3c8282), it(_0x187dd5, _0x260347, _0x8d18d7, Math.PI * 0.5 - 0.14, 34 * _0x3c8282, 9.2 * _0x3c8282, _0x3c8282), qt(_0x187dd5, [_0x260347 + 2 * _0x3c8282, _0x8d18d7 + 6 * _0x3c8282, _0x260347 + 22 * _0x3c8282, _0x8d18d7 + 32 * _0x3c8282, _0x260347 - 2 * _0x3c8282, _0x8d18d7 + 56 * _0x3c8282, _0x260347 + 14 * _0x3c8282, _0x8d18d7 + 82 * _0x3c8282], 8.8 * _0x3c8282, _0x3c8282), io(_0x187dd5, _0x260347 + 2 * _0x3c8282, _0x8d18d7 - 2 * _0x3c8282, 0.72, 0.52, _0x3c8282), pt(_0x187dd5, _0x260347 - 18 * _0x3c8282, _0x8d18d7 - 4 * _0x3c8282, 4.2 * _0x3c8282), pt(_0x187dd5, _0x260347 - 10 * _0x3c8282, _0x8d18d7 - 10 * _0x3c8282, 4 * _0x3c8282), pt(_0x187dd5, _0x260347 + 12 * _0x3c8282, _0x8d18d7 + 14 * _0x3c8282, 4.2 * _0x3c8282);
  let _0x2bdaf7 = _0x28d700 + 10 * _0x3c8282, _0x4f0173 = _0x1d89cc + 96 * _0x3c8282;
  _0x187dd5.strokeStyle = "rgba(249, 224, 154, 0.85)", _0x187dd5.lineWidth = 1.2 * _0x3c8282, _0x187dd5.beginPath(), _0x187dd5.moveTo(_0x260347 + 8 * _0x3c8282, _0x8d18d7 + 28 * _0x3c8282), _0x187dd5.lineTo(_0x2bdaf7, _0x4f0173 - 8 * _0x3c8282), _0x187dd5.stroke(), oi(_0x187dd5, _0x2bdaf7 + Math.sin(_0x25adfd * 2.4) * 1.4 * _0x3c8282, _0x4f0173, 10.5 * _0x3c8282, _0x3c8282), _0x187dd5.restore();
}
function ai(_0x167401, _0x184c29, _0x1e9153, _0x3700c5, _0x4710a6) {
  let _0x1cf64a = _0x184c29 + _0x3700c5 * 0.5, _0x2202bb = _0x1e9153 - _0x3700c5 * 0.5;
  _0x167401.save(), ft(_0x167401, _0x1cf64a, _0x2202bb, -Math.PI * 0.5 - 0.03, 98 * _0x4710a6, 0.24, _0x4710a6), ft(_0x167401, _0x1cf64a, _0x2202bb, 0.02, 108 * _0x4710a6, 0.24, _0x4710a6), it(_0x167401, _0x1cf64a, _0x2202bb, -Math.PI * 0.5 + 0.14, 38 * _0x4710a6, 10.2 * _0x4710a6, _0x4710a6), it(_0x167401, _0x1cf64a, _0x2202bb, -0.14, 38 * _0x4710a6, 10.2 * _0x4710a6, _0x4710a6), it(_0x167401, _0x1cf64a, _0x2202bb, -0.78, 30 * _0x4710a6, 8.6 * _0x4710a6, _0x4710a6), qt(_0x167401, [_0x1cf64a + 4 * _0x4710a6, _0x2202bb + 2 * _0x4710a6, _0x1cf64a + 34 * _0x4710a6, _0x2202bb + 20 * _0x4710a6, _0x1cf64a + 66 * _0x4710a6, _0x2202bb - 6 * _0x4710a6, _0x1cf64a + 96 * _0x4710a6, _0x2202bb + 10 * _0x4710a6], 9.2 * _0x4710a6, _0x4710a6), eo(_0x167401, _0x1cf64a - 2 * _0x4710a6, _0x2202bb - 2 * _0x4710a6, 13.5 * _0x4710a6, "crimson", _0x4710a6), eo(_0x167401, _0x1cf64a + 21 * _0x4710a6, _0x2202bb + 8 * _0x4710a6, 10.5 * _0x4710a6, "gold", _0x4710a6), pt(_0x167401, _0x1cf64a - 14 * _0x4710a6, _0x2202bb - 18 * _0x4710a6, 4.2 * _0x4710a6), pt(_0x167401, _0x1cf64a + 12 * _0x4710a6, _0x2202bb - 16 * _0x4710a6, 4 * _0x4710a6), pt(_0x167401, _0x1cf64a - 17 * _0x4710a6, _0x2202bb + 12 * _0x4710a6, 4.2 * _0x4710a6), _0x167401.restore();
}
function li(_0x493090, _0x5a1ee3, _0x18b2c1, _0xf7298f) {
  let _0x16378d = 136 * _0xf7298f, _0x573836 = 17 * _0xf7298f, _0x18c5e8 = 3.2 * _0xf7298f, _0x23cf29 = _0x5a1ee3 - _0x16378d * 0.5, _0x4aa220 = _0x18b2c1 - _0x573836 * 0.5, _0x2a5216 = _0x23cf29 + _0x16378d, _0x368ea4 = _0x4aa220 + _0x573836, _0xae34fa = (_0x142bae, _0x21e2ab, _0x222540 = 0) => {
    let _0x513755 = Math.max(1, _0x18c5e8 - _0x222540 * 0.4), _0x2cbde2 = _0x23cf29 + _0x142bae + _0x222540, _0x2e56e5 = _0x4aa220 + _0x21e2ab + _0x222540, _0x8b4239 = _0x2a5216 + _0x142bae - _0x222540, _0x5d9ebe = _0x368ea4 + _0x21e2ab - _0x222540;
    _0x493090.beginPath(), _0x493090.moveTo(_0x2cbde2 + _0x513755, _0x2e56e5), _0x493090.lineTo(_0x8b4239 - _0x513755, _0x2e56e5), _0x493090.lineTo(_0x8b4239, _0x2e56e5 + _0x513755), _0x493090.lineTo(_0x8b4239, _0x5d9ebe - _0x513755), _0x493090.lineTo(_0x8b4239 - _0x513755, _0x5d9ebe), _0x493090.lineTo(_0x2cbde2 + _0x513755, _0x5d9ebe), _0x493090.lineTo(_0x2cbde2, _0x5d9ebe - _0x513755), _0x493090.lineTo(_0x2cbde2, _0x2e56e5 + _0x513755), _0x493090.closePath();
  };
  _0x493090.save(), _0xae34fa(1.2 * _0xf7298f, 1.8 * _0xf7298f, 0), _0x493090.fillStyle = "rgba(38, 25, 9, 0.38)", _0x493090.fill(), _0xae34fa(0, 0, 0);
  let _0x14f367 = _0x493090.createLinearGradient(_0x23cf29, _0x4aa220, _0x2a5216, _0x368ea4);
  _0x14f367.addColorStop(0, "#F8E2A6"), _0x14f367.addColorStop(0.35, "#D4A552"), _0x14f367.addColorStop(0.65, "#F2D48E"), _0x14f367.addColorStop(1, "#AC7D31"), _0x493090.fillStyle = _0x14f367, _0x493090.fill(), _0x493090.strokeStyle = "rgba(255, 248, 224, 0.65)", _0x493090.lineWidth = 0.8 * _0xf7298f, _0x493090.stroke(), _0xae34fa(0, 0, 2.2 * _0xf7298f), _0x493090.strokeStyle = "rgba(66, 42, 10, 0.72)", _0x493090.lineWidth = 0.85 * _0xf7298f, _0x493090.stroke(), _0x493090.fillStyle = "#4A300B";
  for (let _0x355878 of [_0x23cf29 + 6.5 * _0xf7298f, _0x2a5216 - 6.5 * _0xf7298f]) _0x493090.beginPath(), _0x493090.arc(_0x355878, _0x18b2c1, 1.15 * _0xf7298f, 0, Math.PI * 2), _0x493090.fill();
  _0x493090.fillStyle = "#422A0A", _0x493090.font = "600 ".concat((8.5 * _0xf7298f).toFixed(2), "px Georgia, serif"), _0x493090.textAlign = "center", _0x493090.textBaseline = "middle", _0x493090.fillText("\u2726  MERRY CHRISTMAS  \u2726", _0x5a1ee3, _0x18b2c1 + 0.4 * _0xf7298f), _0x493090.restore();
}
function hi(_0x398e7c, _0x23d570, _0x5b0566, _0x46b5c0, _0xf979aa) {
  _0x398e7c.save(), _0x398e7c.fillStyle = "rgba(0, 0, 0, 0.45)", _0x398e7c.beginPath(), _0x398e7c.arc(_0x23d570 + _0x46b5c0 * 0.06, _0x5b0566 + _0x46b5c0 * 0.1, _0x46b5c0 * 1.06, 0, Math.PI * 2), _0x398e7c.fill();
  let _0x1d56f7 = _0x398e7c.createRadialGradient(_0x23d570 - _0x46b5c0 * 0.25, _0x5b0566 - _0x46b5c0 * 0.25, _0x46b5c0 * 0.1, _0x23d570, _0x5b0566, _0x46b5c0);
  _0x1d56f7.addColorStop(0, "#1B3831"), _0x1d56f7.addColorStop(1, "#0B1714"), _0x398e7c.fillStyle = _0x1d56f7, _0x398e7c.beginPath(), _0x398e7c.arc(_0x23d570, _0x5b0566, _0x46b5c0, 0, Math.PI * 2), _0x398e7c.fill();
  let _0xd32bc0 = _0x398e7c.createLinearGradient(_0x23d570 - _0x46b5c0, _0x5b0566 - _0x46b5c0, _0x23d570 + _0x46b5c0, _0x5b0566 + _0x46b5c0);
  _0xd32bc0.addColorStop(0, "#FFF1C9"), _0xd32bc0.addColorStop(0.5, "#C89643"), _0xd32bc0.addColorStop(1, "#F9E4B0"), _0x398e7c.strokeStyle = _0xd32bc0, _0x398e7c.lineWidth = _0x46b5c0 * 0.12, _0x398e7c.beginPath(), _0x398e7c.arc(_0x23d570, _0x5b0566, _0x46b5c0 * 0.94, 0, Math.PI * 2), _0x398e7c.stroke(), _0x398e7c.strokeStyle = "rgba(249, 228, 176, 0.45)", _0x398e7c.lineWidth = _0x46b5c0 * 0.05, _0x398e7c.beginPath(), _0x398e7c.arc(_0x23d570, _0x5b0566, _0x46b5c0 * 0.78, 0, Math.PI * 2), _0x398e7c.stroke();
  let _0x1e4370 = _0x46b5c0 * 0.62, _0x520384 = Math.sin(_0xf979aa * 1.1) * 0.05;
  _0x398e7c.strokeStyle = "#FFF3CE", _0x398e7c.lineCap = "round", _0x398e7c.lineWidth = Math.max(1.2, _0x46b5c0 * 0.095);
  for (let _0x4280d7 = 0; _0x4280d7 < 6; _0x4280d7++) {
    let _0x2547d3 = _0x520384 + _0x4280d7 * Math.PI / 3, _0x464597 = Math.cos(_0x2547d3), _0x2ab5e6 = Math.sin(_0x2547d3);
    _0x398e7c.beginPath(), _0x398e7c.moveTo(_0x23d570, _0x5b0566), _0x398e7c.lineTo(_0x23d570 + _0x464597 * _0x1e4370, _0x5b0566 + _0x2ab5e6 * _0x1e4370), _0x398e7c.stroke();
    let _0x321893 = _0x23d570 + _0x464597 * _0x1e4370 * 0.56, _0x3dc3dd = _0x5b0566 + _0x2ab5e6 * _0x1e4370 * 0.56, _0x50b819 = _0x1e4370 * 0.28;
    _0x398e7c.beginPath(), _0x398e7c.moveTo(_0x321893 + Math.cos(_0x2547d3 + 0.62) * _0x50b819, _0x3dc3dd + Math.sin(_0x2547d3 + 0.62) * _0x50b819), _0x398e7c.lineTo(_0x321893, _0x3dc3dd), _0x398e7c.lineTo(_0x321893 + Math.cos(_0x2547d3 - 0.62) * _0x50b819, _0x3dc3dd + Math.sin(_0x2547d3 - 0.62) * _0x50b819), _0x398e7c.stroke(), _0x398e7c.fillStyle = "#FFF8E2", _0x398e7c.beginPath(), _0x398e7c.arc(_0x23d570 + _0x464597 * _0x1e4370 * 0.96, _0x5b0566 + _0x2ab5e6 * _0x1e4370 * 0.96, _0x46b5c0 * 0.065, 0, Math.PI * 2), _0x398e7c.fill();
  }
  _0x398e7c.fillStyle = "#FFFFFF", _0x398e7c.beginPath(), _0x398e7c.arc(_0x23d570, _0x5b0566, _0x46b5c0 * 0.11, 0, Math.PI * 2), _0x398e7c.fill(), _0x398e7c.restore();
}
function ci(_0x1c659e, _0x3fa96e, _0x3974fe = 0) {
  let {
    uScale: _0x270873,
    matSide: _0x154737,
    matBot: _0x34fe3a,
    mw: _0x5ed027,
    canvasW: _0x547181,
    canvasH: _0x1b1bd6,
    x0: _0x381f02,
    y0: _0x5a0006,
    fw: _0x22573a,
    fh: _0x2f470a
  } = _0x3fa96e, _0x4f7215 = _0x381f02 + _0x22573a * 0.5, _0x50170e = _0x5a0006 + _0x2f470a * 0.5, _0x646ee7 = _0x381f02 + _0x22573a, _0x5223fc = _0x5a0006 + _0x2f470a, _0x550d3e = _0x381f02 - _0x154737, _0x444e88 = _0x5a0006 - _0x154737, _0x3ddb76 = _0x646ee7 + _0x154737, _0x58e9b3 = _0x5223fc + _0x34fe3a, _0x4ae6b1 = _0x550d3e - _0x5ed027, _0x198e6f = _0x444e88 - _0x5ed027, _0x54ab3a = _0x3ddb76 + _0x5ed027, _0x5949f2 = _0x58e9b3 + _0x5ed027, _0x1425d4 = _0x54ab3a - _0x4ae6b1, _0x370710 = _0x5949f2 - _0x198e6f;
  _0x1c659e.save(), _0x1c659e.save(), _0x1c659e.beginPath(), _0x1c659e.rect(0, 0, _0x547181, _0x1b1bd6), _0x1c659e.rect(_0x381f02, _0x5a0006, _0x22573a, _0x2f470a), _0x1c659e.clip("evenodd");
  let _0x4d48b7 = 0.85 + 0.15 * Math.sin(_0x3974fe * 4.2);
  for (let _0x75b2db = 5; _0x75b2db >= 0; _0x75b2db--) {
    let _0x82d14e = (_0x75b2db * 5.2 + 2.5) * _0x270873;
    _0x1c659e.fillStyle = "rgba(0, 0, 0, ".concat((0.12 - _0x75b2db * 0.015).toFixed(4), ")"), _0x1c659e.fillRect(_0x4ae6b1 - _0x82d14e + 4 * _0x270873, _0x198e6f - _0x82d14e + 11 * _0x270873, _0x1425d4 + _0x82d14e * 2, _0x370710 + _0x82d14e * 2);
  }
  _0x1c659e.strokeStyle = "rgba(244, 208, 130, ".concat((0.14 * _0x4d48b7).toFixed(4), ")"), _0x1c659e.lineWidth = 6 * _0x270873, _0x1c659e.strokeRect(_0x4ae6b1 - 2 * _0x270873, _0x198e6f - 2 * _0x270873, _0x1425d4 + 4 * _0x270873, _0x370710 + 4 * _0x270873), _0x1c659e.restore(), _0x1c659e.beginPath(), _0x1c659e.rect(_0x550d3e, _0x444e88, _0x3ddb76 - _0x550d3e, _0x58e9b3 - _0x444e88), _0x1c659e.rect(_0x381f02, _0x5a0006, _0x22573a, _0x2f470a);
  let _0xcf5a6c = _0x1c659e.createLinearGradient(_0x550d3e, _0x444e88, _0x3ddb76, _0x58e9b3);
  _0xcf5a6c.addColorStop(0, "#F2E9D8"), _0xcf5a6c.addColorStop(0.55, "#E6D9C2"), _0xcf5a6c.addColorStop(1, "#D7C6A7"), _0x1c659e.fillStyle = _0xcf5a6c, _0x1c659e.fill("evenodd"), _0x1c659e.lineWidth = 2.4 * _0x270873, _0x1c659e.strokeStyle = "#9A8A6E", _0x1c659e.beginPath(), _0x1c659e.moveTo(_0x381f02 - 1.2 * _0x270873, _0x5223fc + 1.2 * _0x270873), _0x1c659e.lineTo(_0x381f02 - 1.2 * _0x270873, _0x5a0006 - 1.2 * _0x270873), _0x1c659e.lineTo(_0x646ee7 + 1.2 * _0x270873, _0x5a0006 - 1.2 * _0x270873), _0x1c659e.stroke(), _0x1c659e.strokeStyle = "#FFFDF7", _0x1c659e.beginPath(), _0x1c659e.moveTo(_0x646ee7 + 1.2 * _0x270873, _0x5a0006 - 1.2 * _0x270873), _0x1c659e.lineTo(_0x646ee7 + 1.2 * _0x270873, _0x5223fc + 1.2 * _0x270873), _0x1c659e.lineTo(_0x381f02 - 1.2 * _0x270873, _0x5223fc + 1.2 * _0x270873), _0x1c659e.stroke();
  let _0x196f86 = 4 * _0x270873;
  _0x1c659e.strokeStyle = "rgba(182, 138, 62, 0.55)", _0x1c659e.lineWidth = 0.8 * _0x270873, _0x1c659e.strokeRect(_0x550d3e + _0x196f86, _0x444e88 + _0x196f86, _0x3ddb76 - _0x550d3e - _0x196f86 * 2, _0x58e9b3 - _0x444e88 - _0x196f86 * 2);
  let _0x6d8726 = 5 * _0x270873;
  _0x1c659e.strokeStyle = "#D2A656", _0x1c659e.lineWidth = 1.5 * _0x270873, _0x1c659e.strokeRect(_0x381f02 - _0x6d8726, _0x5a0006 - _0x6d8726, _0x22573a + _0x6d8726 * 2, _0x2f470a + _0x6d8726 * 2), Ot(_0x1c659e, _0x4ae6b1, _0x198e6f, _0x54ab3a, _0x198e6f, _0x3ddb76, _0x444e88, _0x550d3e, _0x444e88, 0, _0x198e6f, 0, _0x444e88, [[0, "#6E4C1B"], [0.1, "#FFF0C6"], [0.25, "#9B6F2A"], [0.44, "#FFF7DE"], [0.64, "#DFB668"], [0.8, "#8A6021"], [0.91, "#F7DE9E"], [1, "#4E3410"]]), Ot(_0x1c659e, _0x4ae6b1, _0x198e6f, _0x550d3e, _0x444e88, _0x550d3e, _0x58e9b3, _0x4ae6b1, _0x5949f2, _0x4ae6b1, 0, _0x550d3e, 0, [[0, "#654417"], [0.1, "#FFEBC0"], [0.25, "#946926"], [0.44, "#FFF3D3"], [0.64, "#D7AC5F"], [0.8, "#81591D"], [0.91, "#EFCF8C"], [1, "#472E0D"]]), Ot(_0x1c659e, _0x550d3e, _0x58e9b3, _0x3ddb76, _0x58e9b3, _0x54ab3a, _0x5949f2, _0x4ae6b1, _0x5949f2, 0, _0x58e9b3, 0, _0x5949f2, [[0, "#4A310E"], [0.1, "#F4D796"], [0.24, "#7E571E"], [0.46, "#C89848"], [0.68, "#916625"], [0.86, "#5A3C12"], [0.94, "#B98A3C"], [1, "#362107"]]), Ot(_0x1c659e, _0x54ab3a, _0x198e6f, _0x54ab3a, _0x5949f2, _0x3ddb76, _0x58e9b3, _0x3ddb76, _0x444e88, _0x3ddb76, 0, _0x54ab3a, 0, [[0, "#4E3410"], [0.1, "#F5DA9A"], [0.24, "#845D22"], [0.46, "#D0A151"], [0.68, "#9A6E29"], [0.86, "#624214"], [0.94, "#C59546"], [1, "#3D2609"]]);
  let _0x58da45 = _0x5ed027 * 0.24, _0x4b951a = 8.5 * _0x270873, _0x538c55 = 1.65 * _0x270873;
  Wt(_0x1c659e, _0x550d3e - _0x58da45, _0x444e88 - _0x58da45, _0x3ddb76 + _0x58da45, _0x444e88 - _0x58da45, _0x538c55, _0x4b951a, _0x270873), Wt(_0x1c659e, _0x550d3e - _0x58da45, _0x58e9b3 + _0x58da45, _0x3ddb76 + _0x58da45, _0x58e9b3 + _0x58da45, _0x538c55, _0x4b951a, _0x270873), Wt(_0x1c659e, _0x550d3e - _0x58da45, _0x444e88 - _0x58da45, _0x550d3e - _0x58da45, _0x58e9b3 + _0x58da45, _0x538c55, _0x4b951a, _0x270873), Wt(_0x1c659e, _0x3ddb76 + _0x58da45, _0x444e88 - _0x58da45, _0x3ddb76 + _0x58da45, _0x58e9b3 + _0x58da45, _0x538c55, _0x4b951a, _0x270873), _0x1c659e.strokeStyle = "rgba(46, 28, 8, 0.56)", _0x1c659e.lineWidth = 1 * _0x270873, _0x1c659e.beginPath(), _0x1c659e.moveTo(_0x4ae6b1, _0x198e6f), _0x1c659e.lineTo(_0x550d3e, _0x444e88), _0x1c659e.moveTo(_0x54ab3a, _0x198e6f), _0x1c659e.lineTo(_0x3ddb76, _0x444e88), _0x1c659e.moveTo(_0x4ae6b1, _0x5949f2), _0x1c659e.lineTo(_0x550d3e, _0x58e9b3), _0x1c659e.moveTo(_0x54ab3a, _0x5949f2), _0x1c659e.lineTo(_0x3ddb76, _0x58e9b3), _0x1c659e.stroke(), _0x1c659e.strokeStyle = "rgba(255, 248, 224, 0.72)", _0x1c659e.lineWidth = 1.1 * _0x270873, _0x1c659e.beginPath(), _0x1c659e.moveTo(_0x4ae6b1, _0x5949f2), _0x1c659e.lineTo(_0x4ae6b1, _0x198e6f), _0x1c659e.lineTo(_0x54ab3a, _0x198e6f), _0x1c659e.stroke(), zt(_0x1c659e, _0x4ae6b1, _0x198e6f, 1, 1, _0x5ed027, _0x270873), zt(_0x1c659e, _0x54ab3a, _0x198e6f, -1, 1, _0x5ed027, _0x270873), zt(_0x1c659e, _0x4ae6b1, _0x5949f2, 1, -1, _0x5ed027, _0x270873), zt(_0x1c659e, _0x54ab3a, _0x5949f2, -1, -1, _0x5ed027, _0x270873), ii(_0x1c659e, _0x4ae6b1, _0x198e6f, _0x54ab3a, _0x270873), ei(_0x1c659e, _0x4f7215, _0x198e6f, _0x5ed027, _0x270873), oo(_0x1c659e, _0x4ae6b1 + 96 * _0x270873, _0x54ab3a - 74 * _0x270873, _0x198e6f + _0x5ed027 * 0.3, 8, !1, _0x3974fe, _0x270873), oo(_0x1c659e, _0x4ae6b1 + 78 * _0x270873, _0x54ab3a - 40 * _0x270873, _0x58e9b3 + _0x5ed027 * 0.55, 6, !0, _0x3974fe, _0x270873, !0, _0x4f7215), ri(_0x1c659e, _0x54ab3a, _0x198e6f, _0x5ed027, _0x3974fe, _0x270873), ai(_0x1c659e, _0x4ae6b1, _0x5949f2, _0x5ed027, _0x270873), si(_0x1c659e, _0x4ae6b1 + _0x5ed027 * 0.5, _0x198e6f + _0x5ed027 * 0.5, _0x3974fe, _0x270873);
  let _0x15abfe = {};
  _0x15abfe.x = _0x4ae6b1 - 30 * _0x270873, _0x15abfe.y = _0x198e6f + 18 * _0x270873, _0x15abfe.r = 9.5, _0x15abfe.spd = 0.7;
  let _0x5e26b0 = {};
  _0x5e26b0.x = _0x4ae6b1 - 26 * _0x270873, _0x5e26b0.y = _0x5949f2 - 36 * _0x270873, _0x5e26b0.r = 8.5, _0x5e26b0.spd = -0.6;
  let _0x3f2064 = {};
  _0x3f2064.x = _0x4f7215 - _0x1425d4 * 0.28, _0x3f2064.y = _0x198e6f - 24 * _0x270873, _0x3f2064.r = 10.5, _0x3f2064.spd = 0.5;
  let _0x580378 = {};
  _0x580378.x = _0x4f7215 + _0x1425d4 * 0.28, _0x580378.y = _0x198e6f - 22 * _0x270873, _0x580378.r = 8, _0x580378.spd = -0.8;
  let _0x446acc = {};
  _0x446acc.x = _0x54ab3a + 28 * _0x270873, _0x446acc.y = _0x50170e - 30 * _0x270873, _0x446acc.r = 10, _0x446acc.spd = 0.6;
  let _0x46ffde = {};
  _0x46ffde.x = _0x4f7215 - _0x1425d4 * 0.3, _0x46ffde.y = _0x5949f2 + 22 * _0x270873, _0x46ffde.r = 9, _0x46ffde.spd = -0.5;
  let _0x867582 = [_0x15abfe, _0x5e26b0, _0x3f2064, _0x580378, _0x446acc, _0x46ffde];
  for (let _0x3a28cc = 0; _0x3a28cc < _0x867582.length; _0x3a28cc++) {
    let _0x2e9308 = _0x867582[_0x3a28cc], _0x15c9cd = Math.sin(_0x3974fe * 1.4 + _0x3a28cc * 1.7) * 4.5 * _0x270873, _0x3cf4ea = 0.55 + 0.45 * Math.sin(_0x3974fe * 2.2 + _0x3a28cc * 2.1);
    ni(_0x1c659e, _0x2e9308.x, _0x2e9308.y + _0x15c9cd, _0x2e9308.r * _0x270873, _0x3974fe * _0x2e9308.spd + _0x3a28cc, _0x3cf4ea, _0x270873);
  }
  li(_0x1c659e, _0x4f7215, (_0x5223fc + _0x58e9b3) * 0.5 + 0.5 * _0x270873, _0x270873), hi(_0x1c659e, _0x646ee7 - 21 * _0x270873, _0x5a0006 + 21 * _0x270873, 18.5 * _0x270873, _0x3974fe), _0x1c659e.restore();
}
var Ut = class {
  constructor(_0x5e8260, _0x3da21d, _0x441f4b, _0x4effbc, {
    reducedMotion: _0x5d1de1 = !1
  } = {}) {
    this.dialog = _0x5e8260, this.frame = _0x3da21d, this.img = _0x441f4b, this.canvas = _0x4effbc, this.ctx = _0x4effbc.getContext("2d"), this.reducedMotion = _0x5d1de1, this.active = !1, this.startTime = 0, this.rafId = 0, this.lastMetrics = null, this.onResize = () => {
      this.active && this.sync();
    }, this.onImageLoad = () => {
      this.active && this.sync();
    }, window.addEventListener("resize", this.onResize), this.img.addEventListener("load", this.onImageLoad), typeof ResizeObserver == "function" ? (this.observer = new ResizeObserver(() => {
      this.active && this.sync();
    }), this.observer.observe(this.img)) : this.observer = null;
  }
  currentTime() {
    return this.startTime ? (performance.now() - this.startTime) / 1e3 : 0;
  }
  sync(_0x3062aa = this.currentTime()) {
    if (!this.ctx) return !1;
    let _0x91241c = this.img.offsetWidth, _0x224a02 = this.img.offsetHeight;
    if (_0x91241c < 2 || _0x224a02 < 2) return !1;
    let _0x534400 = ti(_0x91241c, _0x224a02, window.innerWidth, window.innerHeight), _0x16de1c = this.lastMetrics, _0x2bb86b = Math.min(window.devicePixelRatio || 1, 3), _0x15f747 = Math.round(_0x534400.canvasW * _0x2bb86b), _0xd3067a = Math.round(_0x534400.canvasH * _0x2bb86b);
    (!_0x16de1c || _0x16de1c.canvasW !== _0x534400.canvasW || _0x16de1c.canvasH !== _0x534400.canvasH || _0x16de1c.bleed !== _0x534400.bleed) && (this.canvas.style.left = "".concat(-_0x534400.bleed, "px"), this.canvas.style.top = "".concat(-_0x534400.bleed, "px"), this.canvas.style.width = "".concat(_0x534400.canvasW, "px"), this.canvas.style.height = "".concat(_0x534400.canvasH, "px")), (!_0x16de1c || _0x16de1c.uScale !== _0x534400.uScale) && (this.dialog.style.setProperty("--frame-scale", _0x534400.uScale.toFixed(4)), this.dialog.style.setProperty("--frame-bottom-offset", "".concat(_0x534400.bottomOffset.toFixed(2), "px"))), (this.canvas.width !== _0x15f747 || this.canvas.height !== _0xd3067a) && (this.canvas.width = _0x15f747, this.canvas.height = _0xd3067a), this.lastMetrics = _0x534400;
    let _0xdbe0b0 = this.ctx;
    return _0xdbe0b0.setTransform(_0x2bb86b, 0, 0, _0x2bb86b, 0, 0), _0xdbe0b0.globalAlpha = 1, _0xdbe0b0.globalCompositeOperation = "source-over", _0xdbe0b0.filter = "none", _0xdbe0b0.clearRect(0, 0, _0x534400.canvasW, _0x534400.canvasH), ci(_0xdbe0b0, _0x534400, _0x3062aa), !0;
  }
  start() {
    if (this.active = !0, this.startTime = performance.now(), this.sync(0), this.reducedMotion || this.rafId) return;
    let _0xbade4a = () => {
      if (!this.active || !this.dialog.open) {
        this.rafId = 0;
        return;
      }
      this.sync(this.currentTime()), this.rafId = requestAnimationFrame(_0xbade4a);
    };
    this.rafId = requestAnimationFrame(_0xbade4a);
  }
  stop() {
    this.active = !1, this.rafId && (cancelAnimationFrame(this.rafId), this.rafId = 0);
  }
  dispose() {
    this.stop(), window.removeEventListener("resize", this.onResize), this.img.removeEventListener("load", this.onImageLoad), this.observer?.disconnect(), this.observer = null;
  }
};
var R = (_0x4aa959) => document.getElementById(_0x4aa959), W = R("photo-dialog"), _0x1dc324 = {};
_0x1dc324.tree = ["THE CHRISTMAS TREE", "\u8BA9\u7F8E\u597D\uFF0C\u6162\u6162\u805A\u62E2"], _0x1dc324.cloud = ["A SKY FULL OF MEMORIES", "\u6BCF\u4E00\u9897\u661F\uFF0C\u90FD\u6709\u6545\u4E8B"], _0x1dc324.ring = ["THE CHRISTMAS WREATH", "\u628A\u795D\u798F\uFF0C\u7F16\u6210\u82B1\u73AF"], _0x1dc324.heart = ["ALL THE LOVE WE KEEP", "\u628A\u5FC3\u610F\uFF0C\u85CF\u8FDB\u661F\u5149"];
var _0x2818dc = {
  ...xt
}, Re = new Ft(), w, Jt = null, ht = -1;
var Et = -1, ct = !1, Qt = !1, ke = _0x1dc324;
function ut(_0x473468, _0x3b622f) {
  Re.reset(), w.setShape(_0x473468, _0x3b622f), document.querySelectorAll("[data-shape]").forEach((_0x38cb98) => {
    _0x38cb98.classList.toggle("selected", _0x38cb98.dataset.shape === _0x473468), _0x38cb98.setAttribute("aria-pressed", String(_0x38cb98.dataset.shape === _0x473468));
  }), R("shape-label").textContent = ke[_0x473468][0], R("shape-description").textContent = ke[_0x473468][1], R("photo-pick-hint").textContent = "\u70B9\u51FB\u7167\u7247\u7403";
}
var _ = null;
var mt = 0, te = 0, bt = 0, Ct = [];
function Fe() {
  return Ct.filter((_0x2aa245) => _0x2aa245 < w.visiblePhotoCount);
}
function He(_0x137243, _0x3e65e7) {
  let _0x3a41d4 = w.screenPhoto(_0x137243);
  if (!_0x3a41d4 || w.reduced) return null;
  let _0x8cf7fa = W.getBoundingClientRect(), _0x155481 = Number.isFinite(_0x3a41d4.x) && Number.isFinite(_0x3a41d4.y) && _0x3a41d4.z >= -1 && _0x3a41d4.z <= 1, _0x970f0b = _0x155481 ? Math.max(0, Math.min(innerWidth, _0x3a41d4.x)) : innerWidth / 2, _0x4e5752 = _0x155481 ? Math.max(0, Math.min(innerHeight, _0x3a41d4.y)) : innerHeight * 0.82, _0x4c7fe9 = _0x970f0b - _0x8cf7fa.left - _0x8cf7fa.width / 2, _0x4ea5b2 = _0x4e5752 - _0x8cf7fa.top - _0x8cf7fa.height / 2, _0x4179f5 = Math.min(_0x8cf7fa.width, _0x8cf7fa.height), _0x398028 = "circle(" + _0x4179f5 / 2 + "px at center)", _0x1daa3d = "circle(" + (Math.hypot(_0x8cf7fa.width, _0x8cf7fa.height) / 2 + 150) + "px at center)", _0x3f2817 = Math.min(110, Math.max(48, Math.hypot(_0x4c7fe9, _0x4ea5b2) * 0.22)), _0x586742 = _0x4c7fe9 < 0 ? -22 : 22, _0x3e0597 = [{
    offset: 0,
    transform: "translate(".concat(_0x4c7fe9, "px,").concat(_0x4ea5b2, "px) scale(").concat(30 / _0x4179f5, ") rotate(").concat(_0x586742, "deg)"),
    clipPath: _0x398028,
    borderRadius: "50%"
  }, {
    offset: 0.32,
    transform: "translate(".concat(_0x4c7fe9 * 0.48, "px,").concat(_0x4ea5b2 * 0.48 - _0x3f2817, "px) scale(.18) rotate(").concat(-_0x586742, "deg)"),
    clipPath: _0x398028,
    borderRadius: "50%"
  }, {
    offset: 0.6,
    transform: "translate(0,-14px) scale(.34) rotate(4deg)",
    clipPath: _0x398028,
    borderRadius: "50%"
  }, {
    offset: 0.86,
    transform: "translate(0,2px) scale(1.025) rotate(-1deg)",
    clipPath: _0x1daa3d,
    borderRadius: "12px"
  }, {
    offset: 1,
    transform: "translate(0,0) scale(1) rotate(0deg)",
    clipPath: _0x1daa3d,
    borderRadius: "12px"
  }];
  if (_0x3e65e7) {
    _0x3e0597.reverse();
    for (let _0x3c052d of _0x3e0597) _0x3c052d.offset = 1 - _0x3c052d.offset;
  }
  let _0x241b8f = _0x3e65e7 ? 580 : 900, _0x5a5dd1 = W.animate(_0x3e0597, {
    duration: _0x241b8f,
    easing: "cubic-bezier(.32,.05,.24,1)",
    fill: "both"
  });
  if (!_0x3e65e7) {
    let _0x5e3100 = {};
    _0x5e3100.offset = 0, _0x5e3100.opacity = 0, _0x5e3100.backgroundPosition = "100% 0";
    let _0x208a69 = {};
    _0x208a69.offset = 0.34, _0x208a69.opacity = 0, _0x208a69.backgroundPosition = "100% 0";
    let _0x1d6204 = {};
    _0x1d6204.offset = 0.63, _0x1d6204.opacity = 0.85, _0x1d6204.backgroundPosition = "52% 0";
    let _0x43811b = {};
    _0x43811b.offset = 1, _0x43811b.opacity = 0, _0x43811b.backgroundPosition = "0% 0";
    let _0x4cd8c3 = {};
    _0x4cd8c3.duration = _0x241b8f, _0x4cd8c3.easing = "ease-out";
    let _0x4e5e8a = W.querySelector(".photo-glass").animate([_0x5e3100, _0x208a69, _0x1d6204, _0x43811b], _0x4cd8c3);
    _0x5a5dd1.finished.catch(() => _0x4e5e8a.cancel());
  }
  let _0x300b73 = document.createElement("div");
  if (_0x300b73.className = "photo-flight-trail", _0x300b73.setAttribute("aria-hidden", "true"), _0x300b73.popover = "manual", W.append(_0x300b73), typeof _0x300b73.showPopover != "function") return _0x300b73.remove(), _0x5a5dd1;
  _0x300b73.showPopover();
  let _0x5a7c43 = 0, _0x3503f5 = null, _0x116af0 = !1;
  function _0xcabeab(_0x3a44fc, _0x53eec9, _0x4bcc90, _0xe1e098, _0x291150 = !1) {
    let _0x19c8c6 = document.createElement("i");
    _0x19c8c6.style.left = _0x3a44fc + "px", _0x19c8c6.style.top = _0x53eec9 + "px", _0x19c8c6.style.setProperty("--dx", _0x4bcc90 + "px"), _0x19c8c6.style.setProperty("--dy", _0xe1e098 + "px"), _0x19c8c6.style.setProperty("--life", 0.45 + Math.random() * 0.4 + "s"), _0x291150 && (_0x19c8c6.className = "bright"), _0x300b73.append(_0x19c8c6), _0x19c8c6.onanimationend = () => _0x19c8c6.remove();
  }
  function _0x355a77() {
    if (_0x5a5dd1.playState !== "running") return;
    let _0x39f7c5 = Number(_0x5a5dd1.currentTime) / _0x241b8f, _0x1acd15 = W.getBoundingClientRect(), _0x2f3035 = _0x1acd15.left + _0x1acd15.width / 2, _0x4deb08 = _0x1acd15.top + _0x1acd15.height / 2, _0x4ff98a = _0x3503f5 ? Math.hypot(_0x2f3035 - _0x3503f5.x, _0x4deb08 - _0x3503f5.y) : 0;
    if (_0x3e65e7 || _0x39f7c5 < 0.62) {
      let _0x219634 = Math.min(24, Math.max(1, Math.ceil(_0x4ff98a / 5)));
      for (let _0x197c0e = 0; _0x197c0e < _0x219634; _0x197c0e++) {
        let _0x3d284a = (_0x197c0e + 0.5) / _0x219634;
        _0xcabeab(_0x3503f5 ? _0x3503f5.x + (_0x2f3035 - _0x3503f5.x) * _0x3d284a : _0x2f3035, _0x3503f5 ? _0x3503f5.y + (_0x4deb08 - _0x3503f5.y) * _0x3d284a : _0x4deb08, (Math.random() - 0.5) * 35, 12 + Math.random() * 30, _0x197c0e % 7 === 0);
      }
    }
    if (!_0x116af0 && _0x39f7c5 > (_0x3e65e7 ? 0.94 : 0.61)) {
      _0x116af0 = !0;
      let _0x277139 = document.createElement("span");
      _0x277139.className = "photo-arrival-ring", _0x277139.style.left = _0x2f3035 + "px", _0x277139.style.top = _0x4deb08 + "px", _0x300b73.append(_0x277139), _0x277139.onanimationend = () => _0x277139.remove();
      for (let _0x35bc65 = 0; _0x35bc65 < 40; _0x35bc65++) {
        let _0x44ab20 = _0x35bc65 * Math.PI * 2 / 40, _0x3aaa42 = 40 + Math.random() * 100;
        _0xcabeab(_0x2f3035, _0x4deb08, Math.cos(_0x44ab20) * _0x3aaa42, Math.sin(_0x44ab20) * _0x3aaa42, _0x35bc65 % 6 === 0);
      }
    }
    let _0x580c33 = {};
    _0x580c33.x = _0x2f3035, _0x580c33.y = _0x4deb08, _0x3503f5 = _0x580c33, _0x5a7c43 = requestAnimationFrame(_0x355a77);
  }
  _0x5a7c43 = requestAnimationFrame(_0x355a77);
  let _0x24e4f6 = () => {
    cancelAnimationFrame(_0x5a7c43), _0x300b73.remove();
  };
  return _0x5a5dd1.finished.then(() => {
    cancelAnimationFrame(_0x5a7c43), setTimeout(() => _0x300b73.remove(), 900);
  }, _0x24e4f6), _0x5a5dd1;
}
function Ae() {
  if (w.visiblePhotoCount) {
    if (_) {
      _.nextPinch = !0;
      return;
    }
    yt(Oe(w.visiblePhotoCount, Et), !0);
  }
}
async function yt(_0x1a6693, _0x57d494 = !1) {
  let _0x541564 = w.visiblePhotoCount;
  if (!_0x541564 || _) return;
  let _0x5a1d46 = {};
  _0x5a1d46.animation = null;
  let _0x33d821 = (_0x1a6693 + _0x541564) % _0x541564, _0x4edc09 = Fe()[_0x33d821], _0x1ffd01 = w.photos[_0x4edc09], _0x122174 = _0x5a1d46;
  _ = _0x122174;
  try {
    let _0x3354e5 = new Image();
    if (_0x3354e5.src = _0x1ffd01.url, await _0x3354e5.decode().catch(() => {
    }), _ !== _0x122174) return;
    if (W.open && ht >= 0) {
      if (_0x122174.animation = He(w.selected, !0), await _0x122174.animation?.finished, _ !== _0x122174) return;
      _0x122174.animation?.cancel();
    }
    ht = _0x33d821, w.selected = _0x4edc09, R("large-photo").src = _0x1ffd01.url, R("photo-title").textContent = _0x1ffd01.title, R("photo-index").textContent = "".concat(_0x33d821 + 1, " / ").concat(_0x541564), W.open || W.showModal(), Jt?.start(), _0x57d494 && (Et = _0x33d821), w.photoRipple(_0x4edc09), _0x122174.arriving = !0, _0x122174.animation = He(_0x4edc09, !1), await _0x122174.animation?.finished;
  } catch (_0x36e989) {
    _0x36e989.name !== "AbortError" && console.error(_0x36e989);
  } finally {
    _ === _0x122174 && (_0x122174.animation?.cancel(), _ = null, _0x122174.nextPinch && ct && Ae());
  }
}
function Rt() {
  ct = !1, _?.animation?.cancel(), _ = null, Jt?.stop(), W.open && W.close(), w.selected = -1, ht = -1;
}
async function Pt() {
  if (ct = !1, _?.closing) {
    _.nextPinch = !1;
    return;
  }
  if (!W.open || ht < 0) {
    Rt();
    return;
  }
  let _0x4e9331 = _, _0x306148 = {
    closing: !0,
    animation: _0x4e9331?.animation
  };
  _ = _0x306148;
  try {
    _0x306148.animation = _e(_0x4e9331, () => He(w.selected, !0)), await _0x306148.animation?.finished;
  } catch (_0x1d938d) {
    _0x1d938d.name !== "AbortError" && console.error(_0x1d938d);
  } finally {
    if (_ === _0x306148) {
      let _0x483d05 = _0x306148.nextPinch && ct;
      Rt(), _0x483d05 && (ct = !0, Ae());
    }
  }
}
function yo() {
  let _0x197693 = R("photo-shortcuts");
  _0x197693 || (_0x197693 = document.createElement("div"), _0x197693.id = "photo-shortcuts", _0x197693.setAttribute("aria-label", "\u7167\u7247\u5FEB\u6377\u67E5\u770B"), R("photo-status").after(_0x197693)), _0x197693.replaceChildren();
  let _0x5db8db = R("photo-order-list");
  _0x5db8db.replaceChildren();
  let _0x4efec5 = Fe();
  for (let [_0x211273, _0x3a3453] of _0x4efec5.entries()) {
    let _0x3a7d41 = w.photos[_0x3a3453], _0x561033 = document.createElement("button");
    _0x561033.setAttribute("aria-label", "\u67E5\u770B\u7167\u7247 ".concat(_0x211273 + 1, "\uFF1A").concat(_0x3a7d41.title));
    let _0x791e57 = document.createElement("img");
    _0x791e57.src = _0x3a7d41.url, _0x791e57.alt = "", _0x561033.append(_0x791e57), _0x561033.addEventListener("click", () => yt(_0x211273)), _0x197693.append(_0x561033);
    let _0xcd57fb = document.createElement("li"), _0x4c8af8 = document.createElement("span"), _0x23033a = document.createElement("select");
    _0x4c8af8.textContent = _0x3a7d41.title, _0x23033a.dataset.slot = String(_0x3a3453), _0x23033a.setAttribute("aria-label", "\u8C03\u6574\u7B2C ".concat(_0x211273 + 1, " \u5F20\u300C").concat(_0x3a7d41.title, "\u300D\u7684\u4F4D\u7F6E"));
    for (let [_0x3f6c3e, _0x35d5f3] of _0x4efec5.entries()) _0x23033a.add(new Option("\u7B2C ".concat(_0x3f6c3e + 1, " \u4F4D"), String(_0x35d5f3)));
    _0x23033a.value = String(_0x3a3453), _0x23033a.disabled = _0x4efec5.length < 2, _0x23033a.addEventListener("change", () => {
      (_ || W.open) && Rt(), We(Ct, _0x3a3453, Number(_0x23033a.value)), Et = -1, yo(), _0x5db8db.querySelector('select[data-slot="'.concat(_0x3a3453, '"]')).focus();
    }), _0xcd57fb.append(_0x791e57.cloneNode(), _0x4c8af8, _0x23033a), _0x5db8db.append(_0xcd57fb);
  }
}
function Le() {
  let _0x30f85d = w.lighting.photoCount;
  (_ || W.open) && Rt(), w.hovered = -1, Et >= _0x30f85d && (Et = -1);
  for (let _0x289f65 = w.photos.length; _0x289f65 < _0x30f85d; _0x289f65++) {
    let _0x5ec8e0 = Qe[_0x289f65], _0x23d308 = Je(_0x5ec8e0, _0x289f65), _0x357e81 = new _0xdba1e2.CanvasTexture(_0x23d308);
    _0x357e81.colorSpace = _0xdba1e2.SRGBColorSpace, w.addPhoto({
      url: _0x23d308.toDataURL("image/png"),
      title: _0x5ec8e0.title,
      texture: _0x357e81
    });
  }
  for (let _0x18b019 = Ct.length; _0x18b019 < w.photos.length; _0x18b019++) Ct.push(_0x18b019);
  if (yo(), mt) {
    let _0x346336 = _0x30f85d > mt ? "\uFF0C\u53E6\u6709 ".concat(_0x30f85d - mt, " \u5F20\u793A\u4F8B\u5361\u7247") : "", _0x4a82f5 = te ? " \xB7 ".concat(te, " \u5F20\u672A\u5BFC\u5165") : "";
    R("photo-status").textContent = "\u5DF2\u5BFC\u5165 ".concat(mt, " \u5F20\u7167\u7247\uFF0C\u5C55\u793A ").concat(Math.min(_0x30f85d, mt), " \u5F20").concat(_0x346336).concat(_0x4a82f5, "\u3002\u5237\u65B0\u540E\u9700\u91CD\u65B0\u9009\u62E9\u7167\u7247\u3002");
  } else if (bt) {
    let _0x112df0 = _0x30f85d > bt ? "\uFF0C\u53E6\u6709 ".concat(_0x30f85d - bt, " \u5F20\u793A\u4F8B\u5361\u7247") : "";
    R("photo-status").textContent = "\u5DF2\u9884\u88C5 ".concat(bt, " \u5F20\u4E13\u5C5E\u7167\u7247\uFF0C\u5C55\u793A ").concat(Math.min(_0x30f85d, bt), " \u5F20").concat(_0x112df0, "\uFF0C\u4E5F\u53EF\u968F\u65F6\u70B9\u300C\u653E\u5165\u6211\u7684\u7167\u7247\u300D\u4E34\u65F6\u66FF\u6362\u3002");
  }
}
async function bi(_0x10f068) {
  if (Qt) return;
  Qt = !0, R("photos").disabled = !0;
  let _0x353d0b = [..._0x10f068].filter((_0x40f94d) => ["image/jpeg", "image/png", "image/webp"].includes(_0x40f94d.type) && _0x40f94d.size <= 26214400).slice(0, At);
  if (!_0x353d0b.length) {
    R("photo-status").textContent = "\u8BF7\u9009\u62E9 JPG\u3001PNG \u6216 WebP\uFF0C\u6BCF\u5F20\u4E0D\u8D85\u8FC7 25 MB\u3002", Qt = !1, R("photos").disabled = !1;
    return;
  }
  let _0x40f597 = [], _0x1d1696 = _0x10f068.length - _0x353d0b.length;
  R("photo-status").textContent = "\u6B63\u5728\u628A\u7167\u7247\u653E\u8FDB\u661F\u5149\u91CC\u2026";
  for (let _0x10fb31 of _0x353d0b) {
    let _0x521594;
    try {
      _0x521594 = await createImageBitmap(_0x10fb31);
      let _0x455cd4 = Math.min(1, 1800 / Math.max(_0x521594.width, _0x521594.height)), _0x2fd5bc = document.createElement("canvas");
      _0x2fd5bc.width = Math.max(1, Math.round(_0x521594.width * _0x455cd4)), _0x2fd5bc.height = Math.max(1, Math.round(_0x521594.height * _0x455cd4)), _0x2fd5bc.getContext("2d").drawImage(_0x521594, 0, 0, _0x2fd5bc.width, _0x2fd5bc.height);
      let _0x315d4e = _0x2fd5bc.toDataURL("image/jpeg", 0.9), _0x1f17c0 = document.createElement("canvas");
      _0x1f17c0.width = _0x1f17c0.height = 512;
      let _0xfeab77 = _0x1f17c0.getContext("2d"), _0x4af7ed = Math.min(_0x2fd5bc.width, _0x2fd5bc.height);
      _0xfeab77.drawImage(_0x2fd5bc, (_0x2fd5bc.width - _0x4af7ed) / 2, (_0x2fd5bc.height - _0x4af7ed) / 2, _0x4af7ed, _0x4af7ed, 0, 0, 512, 512);
      let _0x4c8949 = new _0xdba1e2.CanvasTexture(_0x1f17c0);
      _0x4c8949.colorSpace = _0xdba1e2.SRGBColorSpace, _0x40f597.push({
        url: _0x315d4e,
        title: _0x10fb31.name,
        texture: _0x4c8949
      });
    } catch {
      _0x1d1696++;
    } finally {
      _0x521594?.close();
    }
  }
  _0x40f597.length ? (Rt(), w.clearPhotos(), Ct.length = 0, Et = -1, bt = 0, mt = _0x40f597.length, te = _0x1d1696, _0x40f597.forEach((_0x321270) => w.addPhoto(_0x321270)), Le()) : R("photo-status").textContent = "\u672A\u80FD\u8BFB\u53D6\u56FE\u7247\uFF0C\u8BF7\u6362\u4E00\u7EC4\u7167\u7247\u91CD\u8BD5\u3002", Qt = !1, R("photos").disabled = !1, R("photos").value = "";
}
function bo(_0x3befd5, _0x359006) {
  if (!_0x3befd5 || typeof _0x359006 != "string") return;
  let _0x2c8f53 = _0x359006.split(`
`), _0x332682 = [];
  _0x2c8f53.forEach((_0x1685a7, _0x5a8c7c) => {
    _0x5a8c7c > 0 && _0x332682.push(document.createElement("br")), _0x332682.push(document.createTextNode(_0x1685a7));
  }), _0x3befd5.replaceChildren(..._0x332682);
}
function yi(_0x1e138f) {
  if (!_0x1e138f || typeof _0x1e138f != "object") return;
  typeof _0x1e138f.pageTitle == "string" && _0x1e138f.pageTitle.trim() && (document.title = _0x1e138f.pageTitle);
  let _0x22661f = document.querySelector(".brand > span");
  if (_0x22661f && (_0x1e138f.brandTitle || _0x1e138f.brandSubtitle)) {
    let _0x4a850c = _0x22661f.querySelector("small"), _0x1d0113 = typeof _0x1e138f.brandTitle == "string" && _0x1e138f.brandTitle ? _0x1e138f.brandTitle : _0x22661f.firstChild?.textContent || "\u62FE\u5149\u5723\u8BDE", _0x56f2bb = typeof _0x1e138f.brandSubtitle == "string" && _0x1e138f.brandSubtitle ? _0x1e138f.brandSubtitle : _0x4a850c?.textContent || "A LITTLE CHRISTMAS MAGIC", _0xca3ab = document.createElement("small");
    _0xca3ab.textContent = _0x56f2bb, _0x22661f.replaceChildren(document.createTextNode(_0x1d0113), _0xca3ab);
  }
  if (typeof _0x1e138f.edition == "string" && _0x1e138f.edition) {
    let _0x442431 = document.querySelector(".intro .edition");
    _0x442431 && (_0x442431.textContent = _0x1e138f.edition);
  }
  if (typeof _0x1e138f.headline == "string" && _0x1e138f.headline && bo(document.querySelector(".intro h1"), _0x1e138f.headline), typeof _0x1e138f.subtitle == "string" && _0x1e138f.subtitle && bo(document.querySelector(".intro > p"), _0x1e138f.subtitle), typeof _0x1e138f.footerTagline == "string" && _0x1e138f.footerTagline) {
    let _0x83e8da = document.querySelector(".footer-tagline");
    _0x83e8da && (_0x83e8da.textContent = _0x1e138f.footerTagline);
  }
}
async function Ei(_0x6371c2, _0x3eedfd) {
  let _0x57a519;
  try {
    _0x57a519 = await createImageBitmap(_0x6371c2);
    let _0x5e78d5 = Math.min(1, 1800 / Math.max(_0x57a519.width, _0x57a519.height)), _0x5f007f = document.createElement("canvas");
    _0x5f007f.width = Math.max(1, Math.round(_0x57a519.width * _0x5e78d5)), _0x5f007f.height = Math.max(1, Math.round(_0x57a519.height * _0x5e78d5)), _0x5f007f.getContext("2d").drawImage(_0x57a519, 0, 0, _0x5f007f.width, _0x5f007f.height);
    let _0x44e6d2 = _0x5f007f.toDataURL("image/jpeg", 0.9), _0x5bf981 = document.createElement("canvas");
    _0x5bf981.width = _0x5bf981.height = 512;
    let _0x5407af = _0x5bf981.getContext("2d"), _0x492a98 = Math.min(_0x5f007f.width, _0x5f007f.height);
    _0x5407af.drawImage(_0x5f007f, (_0x5f007f.width - _0x492a98) / 2, (_0x5f007f.height - _0x492a98) / 2, _0x492a98, _0x492a98, 0, 0, 512, 512);
    let _0xdb8121 = new _0xdba1e2.CanvasTexture(_0x5bf981);
    return _0xdb8121.colorSpace = _0xdba1e2.SRGBColorSpace, {
      url: _0x44e6d2,
      title: _0x3eedfd,
      texture: _0xdb8121
    };
  } finally {
    _0x57a519?.close();
  }
}
async function Mi(_0x9723dc) {
  let _0x56ff23 = _0x9723dc.filter((_0xc833ca) => _0xc833ca && typeof _0xc833ca.src == "string").slice(0, At);
  if (!_0x56ff23.length) return;
  let _0x5df904 = [];
  for (let _0x271536 of _0x56ff23) try {
    let _0x4b4be6 = await fetch(_0x271536.src, {
      cache: "no-store"
    });
    if (!_0x4b4be6.ok) continue;
    let _0x446072 = await _0x4b4be6.blob();
    _0x5df904.push(await Ei(_0x446072, typeof _0x271536.title == "string" && _0x271536.title ? _0x271536.title : "\u5723\u8BDE\u56DE\u5FC6"));
  } catch {
  }
  _0x5df904.length && (Rt(), w.clearPhotos(), Ct.length = 0, Et = -1, mt = 0, te = 0, bt = _0x5df904.length, _0x5df904.forEach((_0x305314) => w.addPhoto(_0x305314)), Le());
}
async function vi() {
  let _0x63358d = {};
  try {
    let _0x23f087 = {};
    _0x23f087.cache = "no-store";
    let _0x444eda = await fetch("./custom-config.json", _0x23f087);
    if (_0x444eda.ok) {
      let _0x4b11ac = await _0x444eda.json();
      _0x4b11ac && typeof _0x4b11ac == "object" && (_0x63358d = _0x4b11ac);
    }
  } catch {
  }
  yi(_0x63358d);
  try {
    let _0x2abe0a = function(_0x7f5aa2) {
      for (let _0x4a4fce of _0x5f62cd) {
        let _0x43e889 = _0x4a4fce === _0x7f5aa2;
        R(_0x4a4fce.getAttribute("aria-controls")).hidden = !_0x43e889, _0x4a4fce.setAttribute("aria-expanded", String(_0x43e889));
      }
    }, _0x1c2c0f = {};
    _0x1c2c0f.theme = _0x63358d.theme, w = new St(R("scene"), _0x1c2c0f), Jt = new Ut(W, W.querySelector(".photo-frame"), R("large-photo"), R("christmas-frame-canvas"), {
      reducedMotion: w.reduced
    });
    let _0x5762f = new Dt(), _0x29170e = R("lighting-controls"), _0x5f62cd = [R("settings-toggle")];
    for (let _0x444c41 of _0x5f62cd) _0x444c41.addEventListener("click", () => _0x2abe0a(_0x444c41.getAttribute("aria-expanded") === "true" ? null : _0x444c41));
    document.addEventListener("keydown", (_0xdd1a24) => {
      if (_0xdd1a24.key !== "Escape" || W.open) return;
      let _0x2e4fba = _0x5f62cd.find((_0x208c67) => _0x208c67.getAttribute("aria-expanded") === "true");
      _0x2e4fba && (_0x2abe0a(null), _0x2e4fba.focus());
    }), w.onSettle = (_0x176580) => _0x5762f.play(_0x176580), Ne(_0x29170e, (_0x1b5ef7) => {
      let _0x3dcab1 = w.lighting.photoCount !== _0x1b5ef7.photoCount || !w.photos.length;
      w.setLighting(_0x1b5ef7), _0x3dcab1 && Le(), _0x5762f.setEnabled(_0x1b5ef7.bellSound);
    }, _0x63358d.lighting || null, _0x63358d.configVersion || null), Array.isArray(_0x63358d.photos) && _0x63358d.photos.length && await Mi(_0x63358d.photos), typeof _0x63358d.defaultShape == "string" && Object.hasOwn(ke, _0x63358d.defaultShape) && _0x63358d.defaultShape !== "tree" && ut(_0x63358d.defaultShape);
    let _0x165074 = () => _0x5762f.unlock();
    window.addEventListener("pointerdown", _0x165074), window.addEventListener("keydown", _0x165074), _0x29170e.addEventListener("change", (_0x2148e6) => {
      _0x2148e6.target.name === "bellSound" && _0x165074();
    }), await connectEntrance(w), R("loading").hidden = !0, document.querySelectorAll("[data-shape]").forEach((_0x15a19d) => _0x15a19d.addEventListener("click", () => ut(_0x15a19d.dataset.shape))), R("photos").addEventListener("change", (_0x1e334d) => bi(_0x1e334d.target.files)), document.querySelector(".upload-button").addEventListener("keydown", (_0x57175b) => {
      (_0x57175b.key === "Enter" || _0x57175b.key === " ") && (_0x57175b.preventDefault(), R("photos").click());
    }), R("close-photo").addEventListener("click", Pt), W.querySelector(".photo-frame").addEventListener("click", () => {
      document.fullscreenElement && Pt();
    }), W.addEventListener("cancel", (_0x15bcfe) => {
      _0x15bcfe.preventDefault(), Pt();
    }), W.addEventListener("click", (_0x14c802) => {
      if (_0x14c802.target === W) {
        let _0x669f9c = W.getBoundingClientRect();
        (_0x14c802.clientX < _0x669f9c.left || _0x14c802.clientX > _0x669f9c.right || _0x14c802.clientY < _0x669f9c.top || _0x14c802.clientY > _0x669f9c.bottom) && Pt();
      }
    }), R("previous-photo").addEventListener("click", () => yt(ht - 1)), R("next-photo").addEventListener("click", () => yt(ht + 1)), document.addEventListener("keydown", (_0x94d79a) => {
      W.open && _0x94d79a.key === "ArrowRight" && yt(ht + 1), W.open && _0x94d79a.key === "ArrowLeft" && yt(ht - 1);
    });
    let _0x216d93 = null;
    R("scene").addEventListener("pointerdown", (_0x3acaac) => {
      let _0x13fa14 = {};
      _0x13fa14.x = _0x3acaac.clientX, _0x13fa14.y = _0x3acaac.clientY, _0x216d93 = _0x13fa14;
    }), R("scene").addEventListener("pointermove", (_0xc5b6c4) => {
      let _0x5740b5 = w.pick(_0xc5b6c4.clientX, _0xc5b6c4.clientY);
      R("scene").style.cursor = _0x5740b5 >= 0 ? "pointer" : "grab";
    }), R("scene").addEventListener("pointerup", (_0x25af1a) => {
      if (_0x216d93 && Math.hypot(_0x25af1a.clientX - _0x216d93.x, _0x25af1a.clientY - _0x216d93.y) < 8) {
        let _0x3acd1e = w.pick(_0x25af1a.clientX, _0x25af1a.clientY);
        _0x3acd1e >= 0 && yt(Fe().indexOf(_0x3acd1e));
      }
      _0x216d93 = null;
    }), R("motion").textContent = w.autoRotate ? "\u6682\u505C\u81EA\u8F6C" : "\u5F00\u542F\u81EA\u8F6C", R("motion").addEventListener("click", () => {
      w.autoRotate = !w.autoRotate, R("motion").textContent = w.autoRotate ? "\u6682\u505C\u81EA\u8F6C" : "\u5F00\u542F\u81EA\u8F6C";
    }), R("quality").addEventListener("change", () => w.setQuality(R("quality").value === "low")), R("fullscreen").addEventListener("click", async () => {
      try {
        document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen();
      } catch {
        R("photo-status").textContent = "\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u5168\u5C4F\uFF0C\u53EF\u4EE5\u5728 Edge \u6216 Chrome \u4E2D\u4F53\u9A8C\u3002";
      }
    }), window.addEventListener("pagehide", () => {
      Jt?.dispose(), _0x5762f.dispose(), w.dispose();
    }, {
      once: !0
    });
  } catch (_0xc6631b) {
    R("loading").textContent = "\u573A\u666F\u542F\u52A8\u5931\u8D25\uFF1A".concat(_0xc6631b.message, "\u3002\u8BF7\u4F7F\u7528\u652F\u6301 WebGL \u7684 Edge \u6216 Chrome\u3002");
  }
}
vi();
