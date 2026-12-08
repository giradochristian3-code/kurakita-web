"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  clampItemToBounds,
  type HabitatType,
  type PlacedCanvasItem,
  type TurtleSizeTier,
} from "@/lib/habitat-planner";

type CameraPreset = "iso" | "front" | "top" | "side";

interface HabitatScene3DProps {
  habitat: HabitatType;
  lengthCm: number;
  widthCm: number;
  sizeTier: TurtleSizeTier;
  items: PlacedCanvasItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string | null) => void;
  onMoveItem: (id: string, xCm: number, yCm: number) => void;
}

const SCALE = 0.01; // 100 cm = 1.0 world unit

// Deterministic pseudo-random helper so procedural textures/rocks never flicker on re-render
function seeded(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createSubstrateTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 512;
  colorCanvas.height = bumpCanvas.height = 512;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#6e4d2e";
    ctx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = "#7a7a7a";
    bCtx.fillRect(0, 0, 512, 512);

    const chips = ["#593b21", "#7e5936", "#4b311b", "#926a43", "#644427", "#a07a52"];
    for (let i = 0; i < 2600; i += 1) {
      const x = seeded(i * 3 + 1) * 512;
      const y = seeded(i * 3 + 2) * 512;
      const w = 3 + seeded(i * 5 + 3) * 11;
      const h = 2 + seeded(i * 5 + 4) * 5;
      const rot = seeded(i * 7) * Math.PI;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = chips[i % chips.length];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();

      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(rot);
      const shade = Math.round(90 + seeded(i * 11) * 145);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(-w / 2, -h / 2, w, h);
      bCtx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  for (const t of [map, bump]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
  }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

function createPebbleTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 512;
  colorCanvas.height = bumpCanvas.height = 512;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#a69a86";
    ctx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = "#505050";
    bCtx.fillRect(0, 0, 512, 512);

    const tones = ["#8f8371", "#beb29d", "#746b5e", "#cfc4b1", "#655e53", "#9b907f"];
    for (let i = 0; i < 650; i += 1) {
      const x = seeded(i * 4 + 1) * 512;
      const y = seeded(i * 4 + 2) * 512;
      const rx = 5 + seeded(i * 4 + 3) * 11;
      const ry = 4 + seeded(i * 4 + 4) * 8;
      const rot = seeded(i * 9) * Math.PI;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = tones[i % tones.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.beginPath();
      ctx.ellipse(-rx * 0.22, -ry * 0.22, rx * 0.45, ry * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(rot);
      const grad = bCtx.createRadialGradient(0, 0, 1, 0, 0, rx);
      grad.addColorStop(0, "#ededed");
      grad.addColorStop(1, "#555555");
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  for (const t of [map, bump]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
  }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

function createWoodTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 512;
  colorCanvas.height = bumpCanvas.height = 256;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#9d7047";
    ctx.fillRect(0, 0, 512, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 256);

    for (let y = 0; y < 256; y += 2) {
      const wave = Math.sin(y * 0.14) * 14;
      const dark = Math.floor(seeded(y * 7) * 28);
      ctx.fillStyle = `rgb(${155 - dark}, ${110 - Math.round(dark * 0.7)}, ${70 - Math.round(dark * 0.5)})`;
      ctx.fillRect(0, y, 512, 2);

      const g = 115 + Math.round(wave);
      bCtx.fillStyle = `rgb(${g},${g},${g})`;
      bCtx.fillRect(0, y, 512, 2);
    }

    // Subtle horizontal plank seam
    ctx.fillStyle = "rgba(56, 34, 15, 0.34)";
    ctx.fillRect(0, 126, 512, 3);
    bCtx.fillStyle = "#202020";
    bCtx.fillRect(0, 126, 512, 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  for (const t of [map, bump]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
  }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

function createSlateTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 256;
  colorCanvas.height = bumpCanvas.height = 256;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#535452";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 420; i += 1) {
      const x = seeded(i * 3 + 1) * 256;
      const y = seeded(i * 3 + 2) * 256;
      const w = 12 + seeded(i * 3 + 3) * 44;
      const h = 4 + seeded(i * 5) * 14;
      const v = Math.round(66 + seeded(i * 13) * 34);
      ctx.fillStyle = `rgba(${v},${v + 1},${v - 1},0.35)`;
      ctx.fillRect(x, y, w, h);

      const bv = Math.round(70 + seeded(i * 17) * 120);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.4)`;
      bCtx.fillRect(x, y, w, h);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

function createBarkTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 256;
  colorCanvas.height = bumpCanvas.height = 256;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#5b3e26";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#707070";
    bCtx.fillRect(0, 0, 256, 256);

    for (let x = 0; x < 256; x += 3) {
      const ridge = seeded(x * 11) > 0.45;
      ctx.fillStyle = ridge ? "#6e4d30" : "#3f2917";
      ctx.fillRect(x, 0, 2 + Math.floor(seeded(x * 5) * 3), 256);
      bCtx.fillStyle = ridge ? "#d4d4d4" : "#343434";
      bCtx.fillRect(x, 0, 2, 256);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bump = new THREE.CanvasTexture(bumpCanvas);
  for (const t of [map, bump]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
  }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

function createShellTexture(habitat: HabitatType): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = habitat === "land" ? "#4e361c" : "#223724";
    ctx.fillRect(0, 0, 256, 256);

    const cols = 5;
    const rows = 4;
    const cw = 256 / cols;
    const ch = 256 / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cx = (c + (r % 2 === 0 ? 0.5 : 0)) * cw;
        const cy = (r + 0.5) * ch;
        const rad = cw * 0.44;
        const grad = ctx.createRadialGradient(cx, cy, rad * 0.12, cx, cy, rad);
        if (habitat === "land") {
          grad.addColorStop(0, "#d8b06c");
          grad.addColorStop(0.55, "#b38343");
          grad.addColorStop(0.88, "#5c3f1e");
          grad.addColorStop(1, "#3d2812");
        } else {
          grad.addColorStop(0, "#5c7c48");
          grad.addColorStop(0.65, "#3b5835");
          grad.addColorStop(0.92, "#1f3320");
          grad.addColorStop(1, "#162417");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (let k = 0; k < 6; k += 1) {
          const ang = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = habitat === "land" ? "#3b2711" : "#152315";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCausticsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(210, 248, 255, 0.24)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i += 1) {
      const cx = seeded(i * 3 + 1) * 256;
      const cy = seeded(i * 3 + 2) * 256;
      const r = 14 + seeded(i * 3 + 3) * 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.65, seeded(i * 7) * Math.PI, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createThermometerDisplayTexture(habitat: HabitatType): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c8d7c0";
    ctx.fillRect(0, 0, 160, 96);
    ctx.strokeStyle = "#8a9984";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 152, 88);
    ctx.fillStyle = "#1c241b";
    ctx.font = "bold 40px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(habitat === "land" ? "31.4°C" : "27.8°C", 80, 44);
    ctx.font = "bold 16px sans-serif";
    ctx.fillStyle = "#394737";
    ctx.fillText(habitat === "land" ? "RH 58%" : "AIR OK", 80, 76);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrganicRock(
  rx: number,
  ry: number,
  rz: number,
  seedOffset: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const noise =
      0.86 +
      0.24 * Math.sin(vx * 3.1 + seedOffset) * Math.cos(vz * 2.7 - seedOffset) +
      0.08 * Math.sin(vy * 5.2 + seedOffset * 1.7);
    const flatBottom = vy < -0.35 ? -0.35 : vy;
    pos.setXYZ(i, vx * rx * noise, flatBottom * ry * noise, vz * rz * noise);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createPlantCluster(isAquatic: boolean, seedOffset: number): THREE.Group {
  const plant = new THREE.Group();
  const leafCount = isAquatic ? 8 : 6;
  const baseColor = isAquatic ? 0x2f6b3e : 0x5c7c46;
  const tipColor = isAquatic ? 0x458b4e : 0x7a9957;

  for (let i = 0; i < leafCount; i += 1) {
    const ang = (i / leafCount) * Math.PI * 2 + seeded(seedOffset + i) * 0.4;
    const h = (isAquatic ? 0.11 : 0.065) + seeded(seedOffset + i * 3) * (isAquatic ? 0.09 : 0.035);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(ang) * 0.025, h * 0.55, Math.sin(ang) * 0.025),
      new THREE.Vector3(Math.cos(ang) * 0.06, h, Math.sin(ang) * 0.06),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, 0.004, 5, false),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.72 })
    );
    plant.add(stem);

    const blade = new THREE.Mesh(
      new THREE.SphereGeometry(isAquatic ? 0.022 : 0.018, 8, 6),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? baseColor : tipColor,
        roughness: 0.62,
      })
    );
    blade.scale.set(1.5, 0.28, 0.78);
    blade.position.set(Math.cos(ang) * 0.055, h, Math.sin(ang) * 0.055);
    blade.rotation.y = -ang;
    blade.rotation.z = 0.35;
    blade.castShadow = true;
    plant.add(blade);
  }
  return plant;
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        const stdMat = mat as THREE.MeshStandardMaterial;
        if (stdMat.map) stdMat.map.dispose();
        if (stdMat.bumpMap) stdMat.bumpMap.dispose();
        mat.dispose();
      }
    }
  });
}

function buildEquipmentMesh(
  item: PlacedCanvasItem,
  habitat: HabitatType,
  wallHeight: number,
  waterHeight: number,
  isSelected: boolean
): THREE.Group {
  const group = new THREE.Group();
  group.userData.itemId = item.id;

  const w = Math.max(0.08, item.widthCm * SCALE);
  const d = Math.max(0.08, item.heightCm * SCALE);
  const floorY = 0.022;

  const addPart = (mesh: THREE.Object3D) => {
    mesh.userData.itemId = item.id;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // Invisible hit pad so lamps/sensors are effortless to grab in 3D
  const hitPad = new THREE.Mesh(
    new THREE.BoxGeometry(w, Math.max(0.14, wallHeight * 0.58), d),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitPad.position.y = floorY + Math.max(0.07, wallHeight * 0.29);
  hitPad.userData.itemId = item.id;
  group.add(hitPad);

  switch (item.kind) {
    case "basking_lamp": {
      const lampY = wallHeight + 0.055;
      const radius = Math.min(w, d) * 0.42;

      // Lathe-turned realistic reptile bell dome reflector
      const domeProfile = [
        new THREE.Vector2(0.018, 0.11),
        new THREE.Vector2(0.032, 0.095),
        new THREE.Vector2(radius * 0.52, 0.068),
        new THREE.Vector2(radius * 0.88, 0.025),
        new THREE.Vector2(radius, 0),
      ];
      const dome = new THREE.Mesh(
        new THREE.LatheGeometry(domeProfile, 28),
        new THREE.MeshStandardMaterial({
          color: 0x22201e,
          roughness: 0.34,
          metalness: 0.62,
          side: THREE.DoubleSide,
        })
      );
      dome.position.y = lampY - 0.03;
      addPart(dome);

      // Ceramic ventilated socket collar on top
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.028, 0.036, 16),
        new THREE.MeshStandardMaterial({ color: 0x45413d, roughness: 0.5, metalness: 0.45 })
      );
      collar.position.y = lampY + 0.095;
      addPart(collar);

      // Curved metallic gooseneck arm arching from dome top
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, lampY + 0.11, 0),
        new THREE.Vector3(-0.02, lampY + 0.16, -0.055),
        new THREE.Vector3(-0.04, wallHeight + 0.05, -0.115),
        new THREE.Vector3(-0.04, wallHeight - 0.02, -0.115),
      ]);
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(armCurve, 18, 0.007, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x2f2d2a, metalness: 0.72, roughness: 0.32 })
      );
      addPart(arm);

      // Warm glowing basking bulb inside dome
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.38, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0xffe4ad,
          emissive: 0xffa63d,
          emissiveIntensity: 1.65,
          roughness: 0.15,
        })
      );
      bulb.position.y = lampY + 0.005;
      addPart(bulb);

      // Soft warm light cone reaching basking zone
      const coneH = Math.max(0.14, lampY - floorY - 0.02);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 1.45, coneH, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xffc66e,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.y = floorY + coneH * 0.5;
      beam.userData.itemId = item.id;
      group.add(beam);

      const spot = new THREE.Mesh(
        new THREE.CircleGeometry(radius * 1.15, 28),
        new THREE.MeshBasicMaterial({
          color: 0xf7b955,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        })
      );
      spot.rotation.x = -Math.PI / 2;
      spot.position.y = (habitat === "water" ? waterHeight : floorY) + 0.006;
      spot.userData.itemId = item.id;
      group.add(spot);
      break;
    }

    case "uvb_lamp": {
      const barY = wallHeight + 0.032;
      const barLen = Math.max(w, d) * 0.94;
      const isRotated = d > w;

      const hoodMat = new THREE.MeshStandardMaterial({
        color: 0x2b2a2f,
        roughness: 0.32,
        metalness: 0.65,
      });
      const hood = new THREE.Mesh(
        new THREE.BoxGeometry(isRotated ? 0.068 : barLen, 0.032, isRotated ? barLen : 0.068),
        hoodMat
      );
      hood.position.y = barY;
      addPart(hood);

      // Side end-caps / stand brackets
      const capMat = new THREE.MeshStandardMaterial({ color: 0x525259, metalness: 0.5, roughness: 0.4 });
      for (const side of [-1, 1]) {
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(isRotated ? 0.074 : 0.018, 0.044, isRotated ? 0.018 : 0.074),
          capMat
        );
        cap.position.set(
          isRotated ? 0 : side * (barLen * 0.49),
          barY - 0.008,
          isRotated ? side * (barLen * 0.49) : 0
        );
        addPart(cap);
      }

      // Glowing T5 UVB cylinder tube
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.009, 0.009, barLen * 0.88, 12),
        new THREE.MeshStandardMaterial({
          color: 0xf0edff,
          emissive: 0x9f8cff,
          emissiveIntensity: 1.4,
          roughness: 0.18,
        })
      );
      tube.rotation.z = Math.PI / 2;
      if (isRotated) tube.rotation.y = Math.PI / 2;
      tube.position.y = barY - 0.02;
      addPart(tube);

      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(isRotated ? 0.11 : barLen * 0.9, isRotated ? barLen * 0.9 : 0.11),
        new THREE.MeshBasicMaterial({
          color: 0xbba9ff,
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
        })
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = (habitat === "water" ? waterHeight : floorY) + 0.007;
      glow.userData.itemId = item.id;
      group.add(glow);
      break;
    }

    case "hideout": {
      const barkTex = createBarkTextures();
      const barkMat = new THREE.MeshStandardMaterial({
        map: barkTex.map,
        bumpMap: barkTex.bump,
        bumpScale: 0.018,
        roughness: 0.92,
      });

      const radius = Math.min(w, d) * 0.46;
      const len = Math.max(w, d) * 0.92;
      const isZLong = d > w;

      // Sculpted organic hollow cork-bark tunnel
      const archGeo = new THREE.CylinderGeometry(radius, radius * 1.08, len, 20, 6, true, 0, Math.PI);
      const pos = archGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i += 1) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const crag = 1 + 0.07 * Math.sin(vy * 22 + vx * 14);
        pos.setXYZ(i, vx * crag, vy, vz * crag);
      }
      archGeo.computeVertexNormals();
      const arch = new THREE.Mesh(archGeo, barkMat);
      arch.material.side = THREE.DoubleSide;
      arch.rotation.z = Math.PI / 2;
      if (isZLong) arch.rotation.y = Math.PI / 2;
      arch.position.y = floorY;
      addPart(arch);

      // Shadowed interior floor
      const shadowInner = new THREE.Mesh(
        new THREE.PlaneGeometry(isZLong ? radius * 1.6 : len * 0.88, isZLong ? len * 0.88 : radius * 1.6),
        new THREE.MeshBasicMaterial({ color: 0x1d130a, transparent: true, opacity: 0.72 })
      );
      shadowInner.rotation.x = -Math.PI / 2;
      shadowInner.position.y = floorY + 0.003;
      group.add(shadowInner);

      // Subtle moss tuft on top of bark cave
      const moss = createOrganicRock(radius * 0.4, 0.016, radius * 0.28, 7, new THREE.MeshStandardMaterial({
        color: 0x4d6b38,
        roughness: 0.95,
      }));
      moss.position.set(len * 0.14, floorY + radius * 0.98, 0);
      addPart(moss);
      break;
    }

    case "food_dish": {
      const r = Math.min(w, d) * 0.45;
      // Lathe-turned glazed terracotta shallow bowl
      const bowlPoints = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r * 0.78, 0),
        new THREE.Vector2(r, 0.026),
        new THREE.Vector2(r * 0.9, 0.028),
        new THREE.Vector2(r * 0.72, 0.008),
        new THREE.Vector2(0, 0.007),
      ];
      const bowl = new THREE.Mesh(
        new THREE.LatheGeometry(bowlPoints, 28),
        new THREE.MeshStandardMaterial({ color: 0xb66942, roughness: 0.45, metalness: 0.05 })
      );
      bowl.position.y = floorY;
      addPart(bowl);

      // Sculpted fresh leafy greens & orange squash/carrot bits
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x457d34, roughness: 0.7 });
      const brightLeafMat = new THREE.MeshStandardMaterial({ color: 0x6ba147, roughness: 0.68 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0xd9742b, roughness: 0.55 });
      for (let i = 0; i < 8; i += 1) {
        const ang = (i / 8) * Math.PI * 2;
        const dist = (i % 2 === 0 ? 0.25 : 0.44) * r;
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(r * 0.18, 8, 6),
          i === 2 || i === 6 ? accentMat : i % 2 === 0 ? leafMat : brightLeafMat
        );
        leaf.scale.set(1.35, 0.32, 0.85);
        leaf.position.set(Math.cos(ang) * dist, floorY + 0.017 + (i % 3) * 0.003, Math.sin(ang) * dist);
        leaf.rotation.y = ang;
        addPart(leaf);
      }
      break;
    }

    case "soak_dish": {
      const r = Math.min(w, d) * 0.47;
      const slateTex = createSlateTextures();
      // Contoured stepped stone soaking basin
      const basinPoints = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r * 0.9, 0),
        new THREE.Vector2(r, 0.036),
        new THREE.Vector2(r * 0.88, 0.038),
        new THREE.Vector2(r * 0.76, 0.014),
        new THREE.Vector2(0, 0.011),
      ];
      const basin = new THREE.Mesh(
        new THREE.LatheGeometry(basinPoints, 28),
        new THREE.MeshStandardMaterial({
          map: slateTex.map,
          bumpMap: slateTex.bump,
          bumpScale: 0.008,
          roughness: 0.72,
        })
      );
      basin.position.y = floorY;
      addPart(basin);

      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.83, r * 0.83, 0.006, 28),
        new THREE.MeshPhysicalMaterial({
          color: 0x6ac0cd,
          roughness: 0.08,
          metalness: 0.05,
          transmission: 0.45,
          transparent: true,
          opacity: 0.82,
        })
      );
      water.position.y = floorY + 0.028;
      addPart(water);
      break;
    }

    case "stone_decor": {
      const slateTex = createSlateTextures();
      const stoneMat = new THREE.MeshStandardMaterial({
        map: slateTex.map,
        bumpMap: slateTex.bump,
        bumpScale: 0.014,
        roughness: 0.84,
      });
      const rock1 = createOrganicRock(w * 0.44, 0.044, d * 0.42, 2.3, stoneMat);
      rock1.position.set(-w * 0.08, floorY + 0.016, 0.01);
      addPart(rock1);

      const rock2 = createOrganicRock(w * 0.28, 0.036, d * 0.26, 8.1, stoneMat);
      rock2.position.set(w * 0.2, floorY + 0.014, -d * 0.14);
      addPart(rock2);

      const flatSlate = createOrganicRock(w * 0.25, 0.022, d * 0.25, 14.5, stoneMat);
      flatSlate.position.set(-w * 0.05, floorY + 0.046, -0.01);
      addPart(flatSlate);
      break;
    }

    case "thermometer": {
      const displayTex = createThermometerDisplayTexture(habitat);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.072, 0.048, 0.016),
        new THREE.MeshStandardMaterial({ color: 0x222224, roughness: 0.35, metalness: 0.25 })
      );
      body.position.y = wallHeight * 0.74;
      addPart(body);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.06, 0.036),
        new THREE.MeshBasicMaterial({ map: displayTex })
      );
      screen.position.set(0, wallHeight * 0.74, 0.009);
      addPart(screen);

      // Curved natural probe cable dropping to floor/water
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, wallHeight * 0.74 - 0.022, 0),
        new THREE.Vector3(0.012, wallHeight * 0.45, 0.018),
        new THREE.Vector3(-0.008, wallHeight * 0.2, 0.012),
        new THREE.Vector3(0, floorY + 0.025, 0.005),
      ]);
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(cableCurve, 16, 0.0032, 6, false),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.55 })
      );
      addPart(wire);

      // Metallic probe sensor tip
      const probe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.026, 8),
        new THREE.MeshStandardMaterial({ color: 0xb7bdc2, metalness: 0.85, roughness: 0.2 })
      );
      probe.position.set(0, floorY + 0.016, 0.005);
      addPart(probe);
      break;
    }

    case "basking_dock": {
      const dockH = habitat === "water" ? waterHeight + 0.032 : 0.078;
      const slateTex = createSlateTextures();
      const slateMat = new THREE.MeshStandardMaterial({
        map: slateTex.map,
        bumpMap: slateTex.bump,
        bumpScale: 0.016,
        roughness: 0.86,
      });

      // Natural stacked river-stone base supports instead of boxy sticks
      const leftSupport = createOrganicRock(w * 0.22, dockH * 0.58, d * 0.34, 4.2, slateMat);
      leftSupport.position.set(-w * 0.24, floorY + dockH * 0.38, 0);
      addPart(leftSupport);

      const rightSupport = createOrganicRock(w * 0.18, dockH * 0.54, d * 0.3, 9.7, slateMat);
      rightSupport.position.set(w * 0.1, floorY + dockH * 0.36, -d * 0.06);
      addPart(rightSupport);

      // Beveled split-slate basking slab
      const slab = createOrganicRock(w * 0.42, 0.032, d * 0.46, 12.1, slateMat);
      slab.position.set(-w * 0.08, dockH, 0);
      addPart(slab);

      // Textured entry ramp dipping cleanly into water
      const rampLen = Math.hypot(w * 0.34, dockH - floorY - 0.04);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.018, d * 0.64), slateMat);
      ramp.position.set(w * 0.33, (dockH + floorY + 0.025) * 0.5, 0);
      ramp.rotation.z = -Math.atan2(dockH - floorY - 0.035, w * 0.34);
      addPart(ramp);

      // Small moss patch on dock corner
      const dockMoss = createOrganicRock(0.038, 0.014, 0.03, 19.3, new THREE.MeshStandardMaterial({
        color: 0x3d6d37,
        roughness: 0.92,
      }));
      dockMoss.position.set(-w * 0.28, dockH + 0.018, -d * 0.24);
      addPart(dockMoss);
      break;
    }

    case "water_filter": {
      const fHeight = Math.min(wallHeight * 0.76, Math.max(0.17, waterHeight * 0.96));
      const fW = Math.min(w, 0.088);
      const fD = Math.min(d, 0.082);

      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x222428,
        roughness: 0.38,
        metalness: 0.35,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(fW, fHeight, fD), bodyMat);
      body.position.y = floorY + fHeight * 0.5 + 0.018;
      addPart(body);

      // Intake grille slats along lower front face
      const slatMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.8 });
      for (let i = 0; i < 6; i += 1) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.76, 0.005, 0.004), slatMat);
        slat.position.set(0, floorY + 0.045 + i * 0.012, fD * 0.5 + 0.001);
        addPart(slat);
      }

      // Spray bar outflow nozzle
      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.009, 0.011, 0.068, 12),
        new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.35, metalness: 0.45 })
      );
      nozzle.rotation.z = Math.PI / 2;
      nozzle.position.set(fW * 0.5 + 0.024, floorY + fHeight - 0.014, 0);
      addPart(nozzle);

      // Power cord curving cleanly over tank rim
      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, floorY + fHeight + 0.018, 0),
        new THREE.Vector3(0, wallHeight + 0.03, -0.025),
        new THREE.Vector3(0, wallHeight - 0.01, -0.055),
      ]);
      const cord = new THREE.Mesh(
        new THREE.TubeGeometry(cordCurve, 10, 0.0035, 6, false),
        new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.6 })
      );
      addPart(cord);
      break;
    }

    case "driftwood": {
      const barkTex = createBarkTextures();
      const woodMat = new THREE.MeshStandardMaterial({
        map: barkTex.map,
        bumpMap: barkTex.bump,
        bumpScale: 0.016,
        roughness: 0.9,
      });

      const span = Math.max(w, d) * 0.95;
      // Organic curved bogwood main root
      const mainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.46, floorY + 0.02, 0.02),
        new THREE.Vector3(-span * 0.14, floorY + 0.055, -0.025),
        new THREE.Vector3(span * 0.18, floorY + 0.085, 0.015),
        new THREE.Vector3(span * 0.45, floorY + 0.135, -0.01),
      ]);
      const trunk = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 22, 0.023, 10, false), woodMat);
      addPart(trunk);

      // Secondary twisting branch
      const subCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.06, floorY + 0.056, -0.015),
        new THREE.Vector3(span * 0.08, floorY + 0.115, 0.055),
        new THREE.Vector3(span * 0.24, floorY + 0.165, 0.075),
      ]);
      const branch = new THREE.Mesh(new THREE.TubeGeometry(subCurve, 14, 0.013, 8, false), woodMat);
      addPart(branch);

      // Lower anchor root
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.18, floorY + 0.048, -0.01),
        new THREE.Vector3(-span * 0.02, floorY + 0.026, -0.07),
        new THREE.Vector3(span * 0.14, floorY + 0.018, -0.085),
      ]);
      const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 12, 0.011, 8, false), woodMat);
      addPart(root);

      // Lush Java moss / plant tuft growing on the driftwood fork
      const mossTuft = createPlantCluster(habitat === "water", 31);
      mossTuft.scale.setScalar(0.65);
      mossTuft.position.set(-span * 0.06, floorY + 0.06, -0.01);
      mossTuft.traverse((c) => {
        c.userData.itemId = item.id;
      });
      group.add(mossTuft);
      break;
    }
  }

  // Selection ring on enclosure floor
  if (isSelected) {
    const ringGeo = new THREE.RingGeometry(
      Math.max(w, d) * 0.52,
      Math.max(w, d) * 0.58,
      36
    );
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa65c1b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = floorY + 0.008;
    group.add(ring);
    group.position.y = 0.008;
  }

  return group;
}

function buildTurtleModel(habitat: HabitatType, sizeTier: TurtleSizeTier): THREE.Group {
  const turtle = new THREE.Group();
  const shellLenCm = sizeTier === "adult" ? 23 : sizeTier === "juvenile" ? 14 : 7.5;
  const s = shellLenCm * SCALE;

  const shellTex = createShellTexture(habitat);
  const shellMat = new THREE.MeshStandardMaterial({
    map: shellTex,
    roughness: habitat === "land" ? 0.58 : 0.36,
    metalness: 0.04,
  });

  // Sculpted domed carapace
  const carapace = new THREE.Mesh(
    new THREE.SphereGeometry(s * 0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
    shellMat
  );
  carapace.scale.set(1.18, habitat === "land" ? 0.86 : 0.48, 0.88);
  carapace.position.y = s * 0.1;
  carapace.castShadow = true;
  carapace.receiveShadow = true;
  turtle.add(carapace);

  // Flared marginal shell skirt + cream plastron bottom
  const plastron = new THREE.Mesh(
    new THREE.CylinderGeometry(s * 0.54, s * 0.46, s * 0.09, 20),
    new THREE.MeshStandardMaterial({
      color: habitat === "land" ? 0xc8a978 : 0xb9b07d,
      roughness: 0.65,
    })
  );
  plastron.scale.set(1.14, 1, 0.86);
  plastron.position.y = s * 0.1;
  plastron.castShadow = true;
  turtle.add(plastron);

  const skinMat = new THREE.MeshStandardMaterial({
    color: habitat === "land" ? 0x9f8155 : 0x45633f,
    roughness: 0.72,
  });

  // Curved neck + articulated head group (subtle idle turn animated in raf)
  const headGroup = new THREE.Group();
  headGroup.position.set(s * 0.52, s * 0.14, 0);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(s * 0.09, s * 0.12, s * 0.24, 10),
    skinMat
  );
  neck.rotation.z = -Math.PI / 2.5;
  neck.position.set(s * 0.09, s * 0.04, 0);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(s * 0.14, 14, 12), skinMat);
  head.scale.set(1.22, 0.92, 0.9);
  head.position.set(s * 0.22, s * 0.09, 0);
  head.castShadow = true;
  headGroup.add(head);

  // Glossy dark eyes with subtle bright iris rim
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.2 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(s * 0.032, 8, 8), eyeMat);
    eye.position.set(s * 0.29, s * 0.12, side * s * 0.092);
    headGroup.add(eye);

    if (habitat === "water") {
      // Subtle red-ear slider cheek stripe
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(s * 0.09, s * 0.025, s * 0.015),
        new THREE.MeshStandardMaterial({ color: 0xc94932, roughness: 0.5 })
      );
      stripe.position.set(s * 0.2, s * 0.1, side * s * 0.115);
      headGroup.add(stripe);
    }
  }
  turtle.add(headGroup);
  turtle.userData.headGroup = headGroup;

  // 4 sculpted limbs (columnar tortoise legs vs angled aquatic flippers)
  const legSpecs: Array<[number, number, number]> = [
    [s * 0.34, s * 0.35, 0.45],
    [s * 0.34, -s * 0.35, -0.45],
    [-s * 0.34, s * 0.33, 2.5],
    [-s * 0.34, -s * 0.33, -2.5],
  ];
  for (const [lx, lz, yaw] of legSpecs) {
    if (habitat === "land") {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(s * 0.085, s * 0.1, s * 0.18, 10),
        skinMat
      );
      leg.position.set(lx, s * 0.09, lz);
      leg.rotation.z = lx > 0 ? -0.18 : 0.16;
      leg.castShadow = true;
      turtle.add(leg);
    } else {
      const flipper = new THREE.Mesh(new THREE.SphereGeometry(s * 0.12, 10, 8), skinMat);
      flipper.scale.set(1.5, 0.35, 0.72);
      flipper.position.set(lx, s * 0.08, lz);
      flipper.rotation.y = yaw;
      flipper.castShadow = true;
      turtle.add(flipper);
    }
  }

  // Tapered tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(s * 0.045, s * 0.16, 8), skinMat);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-s * 0.62, s * 0.08, 0);
  turtle.add(tail);

  return turtle;
}

export function HabitatScene3D({
  habitat,
  lengthCm,
  widthCm,
  sizeTier,
  items,
  selectedItemId,
  onSelectItem,
  onMoveItem,
}: HabitatScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [webglError, setWebglError] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const enclosureGroupRef = useRef<THREE.Group | null>(null);
  const itemsGroupRef = useRef<THREE.Group | null>(null);
  const turtleRef = useRef<THREE.Group | null>(null);
  const waterMeshRef = useRef<THREE.Mesh | null>(null);
  const causticsMeshRef = useRef<THREE.Mesh | null>(null);
  const bubblesRef = useRef<THREE.Points | null>(null);

  const propsRef = useRef({
    habitat,
    lengthCm,
    widthCm,
    items,
    onSelectItem,
    onMoveItem,
  });

  useEffect(() => {
    propsRef.current = { habitat, lengthCm, widthCm, items, onSelectItem, onMoveItem };
  }, [habitat, lengthCm, widthCm, items, onSelectItem, onMoveItem]);

  const heightCm = habitat === "land" ? 35 : 48;

  function applyCameraPreset(preset: CameraPreset) {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const L = propsRef.current.lengthCm * SCALE;
    const W = propsRef.current.widthCm * SCALE;
    const diag = Math.max(1.1, Math.hypot(L, W));
    setCameraPreset(preset);

    controls.target.set(0, 0.15, 0);
    if (preset === "iso") {
      camera.position.set(diag * 0.72, diag * 0.65, diag * 0.9);
    } else if (preset === "front") {
      camera.position.set(0, diag * 0.28, diag * 1.12);
    } else if (preset === "top") {
      camera.position.set(0, diag * 1.22, 0.06);
    } else {
      camera.position.set(diag * 1.12, diag * 0.34, 0);
    }
    controls.update();
  }

  function adjustZoom(factor: number) {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const nextLen = Math.min(4.8, Math.max(0.62, offset.length() * factor));
    offset.setLength(nextLen);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  // Initialize Three.js WebGL stage once with realistic PBR studio environment
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4efe6);
    sceneRef.current = scene;

    // Realistic studio reflections for glass, water, ceramic & brushed metal
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 30);
    camera.position.set(1.02, 0.88, 1.22);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.08;
    controls.minDistance = 0.55;
    controls.maxDistance = 5.5;
    controls.target.set(0, 0.15, 0);
    controls.update();
    controlsRef.current = controls;

    // Warm gallery three-point lighting
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0x8e7f6d, 0.82);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.45);
    keyLight.position.set(2.5, 4.1, 2.3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9eaf7, 0.42);
    rimLight.position.set(-2.3, 1.9, -1.9);
    scene.add(rimLight);

    const groundShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = -0.002;
    groundShadow.receiveShadow = true;
    scene.add(groundShadow);

    const enclosureGroup = new THREE.Group();
    const itemsGroup = new THREE.Group();
    scene.add(enclosureGroup);
    scene.add(itemsGroup);
    enclosureGroupRef.current = enclosureGroup;
    itemsGroupRef.current = itemsGroup;

    // Pointer raycasting for clicking & dragging 3D items across enclosure floor
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.022);
    const hitPoint = new THREE.Vector3();

    let draggingId: string | null = null;
    let dragOffsetX = 0;
    let dragOffsetZ = 0;
    let downClientX = 0;
    let downClientY = 0;

    const getNdc = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const resolveHitItemId = (): string | null => {
      if (!itemsGroupRef.current) return null;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(itemsGroupRef.current.children, true);
      for (const hit of hits) {
        let cur: THREE.Object3D | null = hit.object;
        while (cur) {
          if (typeof cur.userData?.itemId === "string") {
            return cur.userData.itemId;
          }
          cur = cur.parent;
        }
      }
      return null;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      downClientX = event.clientX;
      downClientY = event.clientY;
      getNdc(event);
      const hitId = resolveHitItemId();
      if (hitId) {
        const current = propsRef.current;
        const targetItem = current.items.find((it) => it.id === hitId);
        if (!targetItem) return;

        draggingId = hitId;
        controls.enabled = false;
        renderer.domElement.setPointerCapture(event.pointerId);
        current.onSelectItem(hitId);

        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(floorPlane, hitPoint)) {
          const itemCenterX = (targetItem.xCm + targetItem.widthCm / 2 - current.lengthCm / 2) * SCALE;
          const itemCenterZ = (targetItem.yCm + targetItem.heightCm / 2 - current.widthCm / 2) * SCALE;
          dragOffsetX = itemCenterX - hitPoint.x;
          dragOffsetZ = itemCenterZ - hitPoint.z;
        }
        renderer.domElement.style.cursor = "grabbing";
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      getNdc(event);
      if (draggingId) {
        const current = propsRef.current;
        const targetItem = current.items.find((it) => it.id === draggingId);
        if (!targetItem) return;

        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(floorPlane, hitPoint)) {
          const worldX = hitPoint.x + dragOffsetX;
          const worldZ = hitPoint.z + dragOffsetZ;
          const nextXCm = worldX / SCALE + current.lengthCm / 2 - targetItem.widthCm / 2;
          const nextYCm = worldZ / SCALE + current.widthCm / 2 - targetItem.heightCm / 2;
          const clamped = clampItemToBounds(
            { ...targetItem, xCm: nextXCm, yCm: nextYCm },
            current.lengthCm,
            current.widthCm
          );
          current.onMoveItem(draggingId, clamped.xCm, clamped.yCm);
        }
        return;
      }

      const hoverId = resolveHitItemId();
      renderer.domElement.style.cursor = hoverId ? "grab" : "move";
    };

    const onPointerUp = (event: PointerEvent) => {
      if (draggingId) {
        draggingId = null;
        controls.enabled = true;
        if (renderer.domElement.hasPointerCapture(event.pointerId)) {
          renderer.domElement.releasePointerCapture(event.pointerId);
        }
        renderer.domElement.style.cursor = "move";
        return;
      }

      const dist = Math.hypot(event.clientX - downClientX, event.clientY - downClientY);
      if (dist < 5) {
        getNdc(event);
        const hitId = resolveHitItemId();
        if (!hitId) {
          propsRef.current.onSelectItem(null);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, entry.contentRect.width);
        const h = Math.max(280, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      controls.update();

      if (waterMeshRef.current) {
        waterMeshRef.current.position.y =
          (waterMeshRef.current.userData.baseY as number) + Math.sin(t * 2.1) * 0.0022;
      }

      if (causticsMeshRef.current) {
        const mat = causticsMeshRef.current.material as THREE.MeshBasicMaterial;
        if (mat.map) {
          mat.map.offset.x = (t * 0.03) % 1;
          mat.map.offset.y = (t * 0.02) % 1;
        }
      }

      if (turtleRef.current) {
        const baseY = (turtleRef.current.userData.baseY as number) ?? 0.022;
        turtleRef.current.position.y =
          baseY + Math.sin(t * 1.7) * (propsRef.current.habitat === "water" ? 0.003 : 0.001);
        const headGroup = turtleRef.current.userData.headGroup as THREE.Group | undefined;
        if (headGroup) {
          headGroup.rotation.y = Math.sin(t * 0.9) * 0.16;
          headGroup.rotation.z = Math.sin(t * 1.4) * 0.04;
        }
      }

      if (bubblesRef.current) {
        const pos = bubblesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const maxH = (bubblesRef.current.userData.maxH as number) ?? 0.24;
        for (let i = 0; i < pos.count; i += 1) {
          let y = pos.getY(i) + 0.0017;
          if (y > maxH) y = 0.06;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      enclosureGroupRef.current = null;
      itemsGroupRef.current = null;
    };
  }, []);

  // Rebuild 3D enclosure structure, organic plants & cobbles when habitat or dimensions change
  useEffect(() => {
    const scene = sceneRef.current;
    const enclosureGroup = enclosureGroupRef.current;
    if (!scene || !enclosureGroup) return;

    disposeObject3D(enclosureGroup);
    enclosureGroup.clear();
    waterMeshRef.current = null;
    causticsMeshRef.current = null;

    scene.background = new THREE.Color(habitat === "land" ? 0xf3eee6 : 0xe9f0f0);

    const L = lengthCm * SCALE;
    const W = widthCm * SCALE;
    const wallH = (habitat === "land" ? 35 : 48) * SCALE;
    const waterH = habitat === "water" ? wallH * 0.56 : 0;
    const wallThick = habitat === "land" ? 0.024 : 0.01;
    const halfL = L / 2;
    const halfW = W / 2;

    // Base plinth / leveling mat
    const basePad = new THREE.Mesh(
      new THREE.BoxGeometry(L + wallThick * 2, 0.022, W + wallThick * 2),
      new THREE.MeshStandardMaterial({
        color: habitat === "land" ? 0x624326 : 0x222427,
        roughness: 0.82,
      })
    );
    basePad.position.y = 0.011;
    basePad.receiveShadow = true;
    enclosureGroup.add(basePad);

    // Bump-mapped textured floor bed
    const floorTex = habitat === "land" ? createSubstrateTextures() : createPebbleTextures();
    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(L, W),
      new THREE.MeshStandardMaterial({
        map: floorTex.map,
        bumpMap: floorTex.bump,
        bumpScale: habitat === "land" ? 0.015 : 0.012,
        roughness: 0.9,
      })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.022;
    floorMesh.receiveShadow = true;
    enclosureGroup.add(floorMesh);

    // Subtle 10 cm measurement grid on floor
    const gridLines: number[] = [];
    for (let cm = 10; cm < lengthCm; cm += 10) {
      const x = -halfL + cm * SCALE;
      gridLines.push(x, 0.0235, -halfW, x, 0.0235, halfW);
    }
    for (let cm = 10; cm < widthCm; cm += 10) {
      const z = -halfW + cm * SCALE;
      gridLines.push(-halfL, 0.0235, z, halfL, 0.0235, z);
    }
    if (gridLines.length > 0) {
      const gridGeo = new THREE.BufferGeometry();
      gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridLines, 3));
      const grid = new THREE.LineSegments(
        gridGeo,
        new THREE.LineBasicMaterial({
          color: habitat === "land" ? 0x4f351e : 0x265961,
          transparent: true,
          opacity: 0.14,
        })
      );
      enclosureGroup.add(grid);
    }

    // Scattered natural cobbles & corner greenery so enclosure feels lived-in and organic
    const cobbleMat = new THREE.MeshStandardMaterial({ color: 0x7d766b, roughness: 0.84 });
    const cobblePositions: Array<[number, number, number]> = [
      [-halfL * 0.72, halfW * 0.62, 0.026],
      [halfL * 0.58, -halfW * 0.68, 0.022],
      [halfL * 0.2, halfW * 0.72, 0.019],
      [-halfL * 0.12, -halfW * 0.72, 0.024],
    ];
    cobblePositions.forEach(([cx, cz, rad], idx) => {
      const cobble = createOrganicRock(rad, rad * 0.45, rad * 0.85, idx * 4.7 + 1, cobbleMat);
      cobble.position.set(cx, 0.024, cz);
      enclosureGroup.add(cobble);
    });

    const backLeftPlant = createPlantCluster(habitat === "water", 11);
    backLeftPlant.position.set(-halfL + 0.09, 0.023, -halfW + 0.08);
    enclosureGroup.add(backLeftPlant);

    const backRightPlant = createPlantCluster(habitat === "water", 23);
    backRightPlant.scale.setScalar(0.85);
    backRightPlant.position.set(halfL - 0.1, 0.023, -halfW + 0.09);
    enclosureGroup.add(backRightPlant);

    if (habitat === "land") {
      // Wooden indoor tortoise table with bump-mapped plank grain + front clear viewing pane
      const woodTex = createWoodTextures();
      const woodMat = new THREE.MeshStandardMaterial({
        map: woodTex.map,
        bumpMap: woodTex.bump,
        bumpScale: 0.008,
        roughness: 0.74,
      });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x7a532f, roughness: 0.6 });

      const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(L + wallThick * 2, wallH, wallThick),
        woodMat
      );
      backWall.position.set(0, 0.022 + wallH / 2, -halfW - wallThick / 2);
      backWall.castShadow = true;
      backWall.receiveShadow = true;
      enclosureGroup.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), woodMat);
      leftWall.position.set(-halfL - wallThick / 2, 0.022 + wallH / 2, 0);
      leftWall.castShadow = true;
      leftWall.receiveShadow = true;
      enclosureGroup.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), woodMat);
      rightWall.position.set(halfL + wallThick / 2, 0.022 + wallH / 2, 0);
      rightWall.castShadow = true;
      rightWall.receiveShadow = true;
      enclosureGroup.add(rightWall);

      const frontLipH = wallH * 0.34;
      const frontLip = new THREE.Mesh(
        new THREE.BoxGeometry(L + wallThick * 2, frontLipH, wallThick),
        woodMat
      );
      frontLip.position.set(0, 0.022 + frontLipH / 2, halfW + wallThick / 2);
      frontLip.castShadow = true;
      frontLip.receiveShadow = true;
      enclosureGroup.add(frontLip);

      const acrylicH = wallH - frontLipH;
      const frontAcrylic = new THREE.Mesh(
        new THREE.BoxGeometry(L, acrylicH, 0.006),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.14,
          roughness: 0.06,
          metalness: 0.05,
          depthWrite: false,
        })
      );
      frontAcrylic.position.set(0, 0.022 + frontLipH + acrylicH / 2, halfW + wallThick / 2);
      enclosureGroup.add(frontAcrylic);

      // Clean corner wooden trim posts & back top rail
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const post = new THREE.Mesh(
            new THREE.BoxGeometry(wallThick * 1.28, wallH + 0.012, wallThick * 1.28),
            trimMat
          );
          post.position.set(
            sx * (halfL + wallThick * 0.5),
            0.022 + wallH / 2,
            sz * (halfW + wallThick * 0.5)
          );
          post.castShadow = true;
          enclosureGroup.add(post);
        }
      }
      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(L + wallThick * 2.4, 0.016, wallThick * 1.45),
        trimMat
      );
      topRail.position.set(0, 0.022 + wallH + 0.006, -halfW - wallThick / 2);
      enclosureGroup.add(topRail);
    } else {
      // Frameless glass aquarium with silicone seams, water body, surface shimmer & caustics
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe3f6f8,
        transparent: true,
        opacity: 0.17,
        roughness: 0.05,
        metalness: 0.08,
        reflectivity: 0.9,
        depthWrite: false,
      });

      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(L, wallH, wallThick), glassMat);
      backGlass.position.set(0, 0.022 + wallH / 2, -halfW - wallThick / 2);
      enclosureGroup.add(backGlass);

      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(L, wallH, wallThick), glassMat);
      frontGlass.position.set(0, 0.022 + wallH / 2, halfW + wallThick / 2);
      enclosureGroup.add(frontGlass);

      const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), glassMat);
      leftGlass.position.set(-halfL - wallThick / 2, 0.022 + wallH / 2, 0);
      enclosureGroup.add(leftGlass);

      const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), glassMat);
      rightGlass.position.set(halfL + wallThick / 2, 0.022 + wallH / 2, 0);
      enclosureGroup.add(rightGlass);

      const frameEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(L + wallThick, wallH, W + wallThick)),
        new THREE.LineBasicMaterial({ color: 0x386972, transparent: true, opacity: 0.42 })
      );
      frameEdges.position.set(0, 0.022 + wallH / 2, 0);
      enclosureGroup.add(frameEdges);

      // Animated subtle water caustics projected onto pebble floor
      const caustics = new THREE.Mesh(
        new THREE.PlaneGeometry(L - 0.012, W - 0.012),
        new THREE.MeshBasicMaterial({
          map: createCausticsTexture(),
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      );
      caustics.rotation.x = -Math.PI / 2;
      caustics.position.y = 0.0245;
      enclosureGroup.add(caustics);
      causticsMeshRef.current = caustics;

      const waterBody = new THREE.Mesh(
        new THREE.BoxGeometry(L - 0.008, waterH, W - 0.008),
        new THREE.MeshStandardMaterial({
          color: 0x4ca2b3,
          transparent: true,
          opacity: 0.25,
          roughness: 0.08,
          metalness: 0.1,
          depthWrite: false,
        })
      );
      waterBody.position.set(0, 0.023 + waterH / 2, 0);
      enclosureGroup.add(waterBody);

      const waterSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(L - 0.01, W - 0.01),
        new THREE.MeshStandardMaterial({
          color: 0x90d6e3,
          transparent: true,
          opacity: 0.32,
          roughness: 0.06,
          metalness: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      waterSurface.rotation.x = -Math.PI / 2;
      waterSurface.position.y = 0.023 + waterH;
      waterSurface.userData.baseY = 0.023 + waterH;
      enclosureGroup.add(waterSurface);
      waterMeshRef.current = waterSurface;
    }

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (camera && controls) {
      const diag = Math.max(1.1, Math.hypot(L, W));
      const offset = camera.position.clone().sub(controls.target);
      const desired = diag * 1.22;
      if (offset.length() < desired * 0.7 || offset.length() > desired * 1.7) {
        offset.setLength(desired);
        camera.position.copy(controls.target).add(offset);
        controls.update();
      }
    }
  }, [habitat, lengthCm, widthCm]);

  // Rebuild placed 3D equipment, lighting, bubbles & realistic 3D turtle
  useEffect(() => {
    const itemsGroup = itemsGroupRef.current;
    if (!itemsGroup) return;

    disposeObject3D(itemsGroup);
    itemsGroup.clear();
    turtleRef.current = null;
    bubblesRef.current = null;

    const L = lengthCm * SCALE;
    const W = widthCm * SCALE;
    const wallH = (habitat === "land" ? 35 : 48) * SCALE;
    const waterH = habitat === "water" ? wallH * 0.56 : 0;

    let filterPos: { x: number; z: number } | null = null;
    let dockPos: { x: number; z: number } | null = null;

    for (const item of items) {
      const meshGroup = buildEquipmentMesh(
        item,
        habitat,
        wallH,
        waterH,
        item.id === selectedItemId
      );
      const centerX = (item.xCm + item.widthCm / 2) * SCALE - L / 2;
      const centerZ = (item.yCm + item.heightCm / 2) * SCALE - W / 2;
      meshGroup.position.x = centerX;
      meshGroup.position.z = centerZ;
      itemsGroup.add(meshGroup);

      if (item.kind === "basking_lamp") {
        const warmLight = new THREE.PointLight(0xffb454, 0.85, 1.5, 2);
        warmLight.position.set(centerX, wallH + 0.02, centerZ);
        itemsGroup.add(warmLight);
      }
      if (item.kind === "water_filter") {
        filterPos = { x: centerX, z: centerZ };
      }
      if (item.kind === "basking_dock") {
        dockPos = { x: centerX, z: centerZ };
      }
    }

    if (habitat === "water" && filterPos) {
      const bubbleCount = 22;
      const positions = new Float32Array(bubbleCount * 3);
      for (let i = 0; i < bubbleCount; i += 1) {
        positions[i * 3] = filterPos.x + 0.05 + ((i % 5) - 2) * 0.011;
        positions[i * 3 + 1] = 0.06 + (i / bubbleCount) * Math.max(0.14, waterH - 0.05);
        positions[i * 3 + 2] = filterPos.z + (((i * 3) % 5) - 2) * 0.011;
      }
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const bubbles = new THREE.Points(
        bGeo,
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.015,
          transparent: true,
          opacity: 0.72,
        })
      );
      bubbles.userData.maxH = Math.max(0.16, waterH + 0.015);
      itemsGroup.add(bubbles);
      bubblesRef.current = bubbles;
    }

    const turtle = buildTurtleModel(habitat, sizeTier);
    if (habitat === "water" && dockPos) {
      turtle.position.set(dockPos.x - 0.02, waterH + 0.048, dockPos.z);
      turtle.rotation.y = 0.35;
      turtle.userData.baseY = waterH + 0.048;
    } else if (habitat === "water") {
      turtle.position.set(0, waterH * 0.48, 0.04);
      turtle.rotation.y = 0.2;
      turtle.userData.baseY = waterH * 0.48;
    } else {
      turtle.position.set(0.02, 0.022, 0.04);
      turtle.rotation.y = -0.35;
      turtle.userData.baseY = 0.022;
    }
    itemsGroup.add(turtle);
    turtleRef.current = turtle;
  }, [habitat, items, lengthCm, selectedItemId, sizeTier, widthCm]);

  if (webglError) {
    return (
      <div className="planner-3d-fallback" role="region" aria-label="Pratinjau kandang 3D tidak tersedia">
        <p>
          Browser perangkat ini tidak mengaktifkan WebGL 3D. Kamu tetap bisa memilih ukuran lahan
          dan perlengkapan di bawah untuk mendapatkan rekomendasi lengkap
        </p>
      </div>
    );
  }

  return (
    <div className="planner-3d-shell">
      <div className="planner-3d-toolbar" role="toolbar" aria-label="Kontrol kamera 3D">
        <div className="planner-3d-presets">
          {(
            [
              { id: "iso", label: "3D Isometrik" },
              { id: "front", label: "Depan" },
              { id: "top", label: "Atas" },
              { id: "side", label: "Samping" },
            ] as Array<{ id: CameraPreset; label: string }>
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={`planner-3d-btn${cameraPreset === btn.id ? " is-active" : ""}`}
              onClick={() => applyCameraPreset(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <div className="planner-3d-zoom">
          <button
            type="button"
            className="planner-3d-btn"
            aria-label="Perbesar tampilan 3D"
            onClick={() => adjustZoom(0.82)}
          >
            +
          </button>
          <button
            type="button"
            className="planner-3d-btn"
            aria-label="Perkecil tampilan 3D"
            onClick={() => adjustZoom(1.22)}
          >
            -
          </button>
        </div>
      </div>

      <div className="planner-3d-stage-wrap">
        <div
          ref={mountRef}
          className="planner-3d-canvas"
          role="application"
          aria-label={`Simulasi kandang 3D ${habitat === "land" ? "kura-kura darat" : "kura-kura air"} berukuran panjang ${lengthCm} cm, lebar ${widthCm} cm, tinggi ${heightCm} cm`}
        />
        <div className="planner-3d-badges" aria-hidden="true">
          <span>
            {lengthCm} x {widthCm} x {heightCm} cm
          </span>
          <span>{habitat === "land" ? "Kandang meja kayu" : "Akuarium kaca + air"}</span>
        </div>
        <div className="planner-3d-hint" aria-hidden="true">
          Seret objek untuk memindah | Seret area kosong untuk putar 360° | Scroll untuk zoom
        </div>
      </div>

      <div className="planner-3d-items-bar" aria-label="Daftar elemen terpasang di kandang 3D">
        <span className="planner-3d-items-label">Elemen di kandang ({items.length}):</span>
        <div className="planner-3d-items-chips">
          {items.map((item) => {
            const active = item.id === selectedItemId;
            return (
              <button
                key={item.id}
                type="button"
                className={`planner-3d-item-chip${active ? " is-selected" : ""}`}
                onClick={() => onSelectItem(active ? null : item.id)}
              >
                <span>{item.shortLabel}</span>
                <small>
                  {item.widthCm}x{item.heightCm}
                </small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
