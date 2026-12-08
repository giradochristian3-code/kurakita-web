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

interface TexturePair {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

interface SharedTextureCache {
  substrate: TexturePair;
  pebble: TexturePair;
  wood: TexturePair;
  slate: TexturePair;
  bark: TexturePair;
  shellLand: THREE.CanvasTexture;
  shellWater: THREE.CanvasTexture;
  caustics: THREE.CanvasTexture;
  thermoLand: THREE.CanvasTexture;
  thermoWater: THREE.CanvasTexture;
}

interface ItemMeshEntry {
  signature: string;
  group: THREE.Group;
  warmLight: THREE.PointLight | null;
}

const SCALE = 0.01; // 100 cm = 1.0 world unit

function seeded(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createSubstrateTextures(): TexturePair {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 256;
  colorCanvas.height = bumpCanvas.height = 256;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#6e4d2e";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#7a7a7a";
    bCtx.fillRect(0, 0, 256, 256);

    const chips = ["#593b21", "#7e5936", "#4b311b", "#926a43", "#644427", "#a07a52"];
    for (let i = 0; i < 750; i += 1) {
      const x = seeded(i * 3 + 1) * 256;
      const y = seeded(i * 3 + 2) * 256;
      const w = 2 + seeded(i * 5 + 3) * 7;
      const h = 1.5 + seeded(i * 5 + 4) * 3.5;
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

function createPebbleTextures(): TexturePair {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 256;
  colorCanvas.height = bumpCanvas.height = 256;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#a69a86";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#555555";
    bCtx.fillRect(0, 0, 256, 256);

    const tones = ["#8f8371", "#beb29d", "#746b5e", "#cfc4b1", "#655e53", "#9b907f"];
    for (let i = 0; i < 240; i += 1) {
      const x = seeded(i * 4 + 1) * 256;
      const y = seeded(i * 4 + 2) * 256;
      const rx = 3 + seeded(i * 4 + 3) * 6;
      const ry = 2.5 + seeded(i * 4 + 4) * 4.5;
      const rot = seeded(i * 9) * Math.PI;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = tones[i % tones.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(rot);
      bCtx.fillStyle = "#d0d0d0";
      bCtx.beginPath();
      bCtx.ellipse(0, 0, rx * 0.8, ry * 0.8, 0, 0, Math.PI * 2);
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

function createWoodTextures(): TexturePair {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 256;
  colorCanvas.height = bumpCanvas.height = 128;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#9d7047";
    ctx.fillRect(0, 0, 256, 128);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 128);

    for (let y = 0; y < 128; y += 2) {
      const dark = Math.floor(seeded(y * 7) * 26);
      ctx.fillStyle = `rgb(${155 - dark}, ${110 - Math.round(dark * 0.7)}, ${70 - Math.round(dark * 0.5)})`;
      ctx.fillRect(0, y, 256, 2);
      const g = 115 + Math.round(Math.sin(y * 0.25) * 14);
      bCtx.fillStyle = `rgb(${g},${g},${g})`;
      bCtx.fillRect(0, y, 256, 2);
    }
    ctx.fillStyle = "rgba(56, 34, 15, 0.34)";
    ctx.fillRect(0, 63, 256, 2);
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

function createSlateTextures(): TexturePair {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 128;
  colorCanvas.height = bumpCanvas.height = 128;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#535452";
    ctx.fillRect(0, 0, 128, 128);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 140; i += 1) {
      const x = seeded(i * 3 + 1) * 128;
      const y = seeded(i * 3 + 2) * 128;
      const w = 8 + seeded(i * 3 + 3) * 24;
      const h = 3 + seeded(i * 5) * 8;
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

function createBarkTextures(): TexturePair {
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = 128;
  colorCanvas.height = bumpCanvas.height = 128;
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#5b3e26";
    ctx.fillRect(0, 0, 128, 128);
    bCtx.fillStyle = "#707070";
    bCtx.fillRect(0, 0, 128, 128);

    for (let x = 0; x < 128; x += 2) {
      const ridge = seeded(x * 11) > 0.45;
      ctx.fillStyle = ridge ? "#6e4d30" : "#3f2917";
      ctx.fillRect(x, 0, 2, 128);
      bCtx.fillStyle = ridge ? "#d4d4d4" : "#343434";
      bCtx.fillRect(x, 0, 2, 128);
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
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = habitat === "land" ? "#4e361c" : "#223724";
    ctx.fillRect(0, 0, 128, 128);

    const cols = 5;
    const rows = 4;
    const cw = 128 / cols;
    const ch = 128 / rows;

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
        ctx.lineWidth = 1.5;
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
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(210, 248, 255, 0.24)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 22; i += 1) {
      const cx = seeded(i * 3 + 1) * 128;
      const cy = seeded(i * 3 + 2) * 128;
      const r = 8 + seeded(i * 3 + 3) * 14;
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
  canvas.width = 128;
  canvas.height = 76;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c8d7c0";
    ctx.fillRect(0, 0, 128, 76);
    ctx.strokeStyle = "#8a9984";
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, 122, 70);
    ctx.fillStyle = "#1c241b";
    ctx.font = "bold 32px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(habitat === "land" ? "31.4°C" : "27.8°C", 64, 34);
    ctx.font = "bold 13px sans-serif";
    ctx.fillStyle = "#394737";
    ctx.fillText(habitat === "land" ? "RH 58%" : "AIR OK", 64, 60);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTextureCache(): SharedTextureCache {
  return {
    substrate: createSubstrateTextures(),
    pebble: createPebbleTextures(),
    wood: createWoodTextures(),
    slate: createSlateTextures(),
    bark: createBarkTextures(),
    shellLand: createShellTexture("land"),
    shellWater: createShellTexture("water"),
    caustics: createCausticsTexture(),
    thermoLand: createThermometerDisplayTexture("land"),
    thermoWater: createThermometerDisplayTexture("water"),
  };
}

function disposeTextureCache(cache: SharedTextureCache) {
  cache.substrate.map.dispose();
  cache.substrate.bump.dispose();
  cache.pebble.map.dispose();
  cache.pebble.bump.dispose();
  cache.wood.map.dispose();
  cache.wood.bump.dispose();
  cache.slate.map.dispose();
  cache.slate.bump.dispose();
  cache.bark.map.dispose();
  cache.bark.bump.dispose();
  cache.shellLand.dispose();
  cache.shellWater.dispose();
  cache.caustics.dispose();
  cache.thermoLand.dispose();
  cache.thermoWater.dispose();
}

function disposeGeometryAndMaterials(root: THREE.Object3D) {
  const disposedMats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (!disposedMats.has(mat)) {
          disposedMats.add(mat);
          mat.dispose();
        }
      }
    }
  });
}

function createOrganicRock(
  rx: number,
  ry: number,
  rz: number,
  seedOffset: number,
  mat: THREE.Material,
  castShadow = true
): THREE.Mesh {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const noise =
      0.86 +
      0.22 * Math.sin(vx * 3.1 + seedOffset) * Math.cos(vz * 2.7 - seedOffset) +
      0.08 * Math.sin(vy * 5.2 + seedOffset * 1.7);
    const flatBottom = vy < -0.35 ? -0.35 : vy;
    pos.setXYZ(i, vx * rx * noise, flatBottom * ry * noise, vz * rz * noise);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

function createPlantCluster(isAquatic: boolean, seedOffset: number): THREE.Group {
  const plant = new THREE.Group();
  const leafCount = isAquatic ? 6 : 5;
  const baseMat = new THREE.MeshStandardMaterial({
    color: isAquatic ? 0x2f6b3e : 0x5c7c46,
    roughness: 0.7,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: isAquatic ? 0x458b4e : 0x7a9957,
    roughness: 0.65,
  });

  for (let i = 0; i < leafCount; i += 1) {
    const ang = (i / leafCount) * Math.PI * 2 + seeded(seedOffset + i) * 0.4;
    const h = (isAquatic ? 0.11 : 0.065) + seeded(seedOffset + i * 3) * (isAquatic ? 0.08 : 0.03);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(ang) * 0.025, h * 0.55, Math.sin(ang) * 0.025),
      new THREE.Vector3(Math.cos(ang) * 0.058, h, Math.sin(ang) * 0.058),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 5, 0.0038, 4, false), baseMat);
    plant.add(stem);

    const blade = new THREE.Mesh(
      new THREE.SphereGeometry(isAquatic ? 0.022 : 0.017, 6, 5),
      i % 2 === 0 ? baseMat : tipMat
    );
    blade.scale.set(1.5, 0.28, 0.78);
    blade.position.set(Math.cos(ang) * 0.055, h, Math.sin(ang) * 0.055);
    blade.rotation.y = -ang;
    blade.rotation.z = 0.35;
    plant.add(blade);
  }
  return plant;
}

function buildEquipmentMesh(
  item: PlacedCanvasItem,
  habitat: HabitatType,
  wallHeight: number,
  waterHeight: number,
  textures: SharedTextureCache
): THREE.Group {
  const group = new THREE.Group();
  group.userData.itemId = item.id;

  const w = Math.max(0.08, item.widthCm * SCALE);
  const d = Math.max(0.08, item.heightCm * SCALE);
  const floorY = 0.022;

  const addPart = (mesh: THREE.Object3D, castShadow = true) => {
    mesh.userData.itemId = item.id;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // Invisible hit pad so lamps/sensors are easy to click & drag in 3D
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

      const domeProfile = [
        new THREE.Vector2(0.018, 0.11),
        new THREE.Vector2(0.032, 0.095),
        new THREE.Vector2(radius * 0.52, 0.068),
        new THREE.Vector2(radius * 0.88, 0.025),
        new THREE.Vector2(radius, 0),
      ];
      const dome = new THREE.Mesh(
        new THREE.LatheGeometry(domeProfile, 18),
        new THREE.MeshStandardMaterial({
          color: 0x22201e,
          roughness: 0.34,
          metalness: 0.62,
          side: THREE.DoubleSide,
        })
      );
      dome.position.y = lampY - 0.03;
      addPart(dome);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.028, 0.036, 12),
        new THREE.MeshStandardMaterial({ color: 0x45413d, roughness: 0.5, metalness: 0.45 })
      );
      collar.position.y = lampY + 0.095;
      addPart(collar, false);

      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, lampY + 0.11, 0),
        new THREE.Vector3(-0.02, lampY + 0.16, -0.055),
        new THREE.Vector3(-0.04, wallHeight + 0.05, -0.115),
        new THREE.Vector3(-0.04, wallHeight - 0.02, -0.115),
      ]);
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(armCurve, 12, 0.007, 6, false),
        new THREE.MeshStandardMaterial({ color: 0x2f2d2a, metalness: 0.72, roughness: 0.32 })
      );
      addPart(arm, false);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.38, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0xffe4ad,
          emissive: 0xffa63d,
          emissiveIntensity: 1.65,
          roughness: 0.15,
        })
      );
      bulb.position.y = lampY + 0.005;
      addPart(bulb, false);

      const coneH = Math.max(0.14, lampY - floorY - 0.02);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 1.45, coneH, 16, 1, true),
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
        new THREE.CircleGeometry(radius * 1.15, 18),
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
        addPart(cap, false);
      }

      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.009, 0.009, barLen * 0.88, 8),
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
      addPart(tube, false);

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
      const barkMat = new THREE.MeshStandardMaterial({
        map: textures.bark.map,
        bumpMap: textures.bark.bump,
        bumpScale: 0.016,
        roughness: 0.92,
        side: THREE.DoubleSide,
      });

      const radius = Math.min(w, d) * 0.46;
      const len = Math.max(w, d) * 0.92;
      const isZLong = d > w;

      const archGeo = new THREE.CylinderGeometry(radius, radius * 1.08, len, 14, 4, true, 0, Math.PI);
      const pos = archGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i += 1) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const crag = 1 + 0.06 * Math.sin(vy * 20 + vx * 14);
        pos.setXYZ(i, vx * crag, vy, vz * crag);
      }
      archGeo.computeVertexNormals();
      const arch = new THREE.Mesh(archGeo, barkMat);
      arch.rotation.z = Math.PI / 2;
      if (isZLong) arch.rotation.y = Math.PI / 2;
      arch.position.y = floorY;
      addPart(arch);

      const shadowInner = new THREE.Mesh(
        new THREE.PlaneGeometry(isZLong ? radius * 1.6 : len * 0.88, isZLong ? len * 0.88 : radius * 1.6),
        new THREE.MeshBasicMaterial({ color: 0x1d130a, transparent: true, opacity: 0.72 })
      );
      shadowInner.rotation.x = -Math.PI / 2;
      shadowInner.position.y = floorY + 0.003;
      group.add(shadowInner);

      const moss = createOrganicRock(
        radius * 0.38,
        0.015,
        radius * 0.26,
        7,
        new THREE.MeshStandardMaterial({ color: 0x4d6b38, roughness: 0.95 }),
        false
      );
      moss.position.set(len * 0.14, floorY + radius * 0.98, 0);
      addPart(moss, false);
      break;
    }

    case "food_dish": {
      const r = Math.min(w, d) * 0.45;
      const bowlPoints = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r * 0.78, 0),
        new THREE.Vector2(r, 0.026),
        new THREE.Vector2(r * 0.9, 0.028),
        new THREE.Vector2(r * 0.72, 0.008),
        new THREE.Vector2(0, 0.007),
      ];
      const bowl = new THREE.Mesh(
        new THREE.LatheGeometry(bowlPoints, 18),
        new THREE.MeshStandardMaterial({ color: 0xb66942, roughness: 0.45, metalness: 0.05 })
      );
      bowl.position.y = floorY;
      addPart(bowl);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x457d34, roughness: 0.7 });
      const brightLeafMat = new THREE.MeshStandardMaterial({ color: 0x6ba147, roughness: 0.68 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0xd9742b, roughness: 0.55 });
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        const dist = (i % 2 === 0 ? 0.26 : 0.44) * r;
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(r * 0.19, 6, 5),
          i === 2 ? accentMat : i % 2 === 0 ? leafMat : brightLeafMat
        );
        leaf.scale.set(1.35, 0.32, 0.85);
        leaf.position.set(Math.cos(ang) * dist, floorY + 0.017 + (i % 2) * 0.003, Math.sin(ang) * dist);
        leaf.rotation.y = ang;
        addPart(leaf, false);
      }
      break;
    }

    case "soak_dish": {
      const r = Math.min(w, d) * 0.47;
      const basinPoints = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(r * 0.9, 0),
        new THREE.Vector2(r, 0.036),
        new THREE.Vector2(r * 0.88, 0.038),
        new THREE.Vector2(r * 0.76, 0.014),
        new THREE.Vector2(0, 0.011),
      ];
      const basin = new THREE.Mesh(
        new THREE.LatheGeometry(basinPoints, 18),
        new THREE.MeshStandardMaterial({
          map: textures.slate.map,
          bumpMap: textures.slate.bump,
          bumpScale: 0.008,
          roughness: 0.72,
        })
      );
      basin.position.y = floorY;
      addPart(basin);

      // Lightweight single-pass glossy water (no expensive transmission pass)
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.83, r * 0.83, 0.006, 18),
        new THREE.MeshStandardMaterial({
          color: 0x62b8c7,
          roughness: 0.08,
          metalness: 0.2,
          transparent: true,
          opacity: 0.82,
        })
      );
      water.position.y = floorY + 0.028;
      addPart(water, false);
      break;
    }

    case "stone_decor": {
      const stoneMat = new THREE.MeshStandardMaterial({
        map: textures.slate.map,
        bumpMap: textures.slate.bump,
        bumpScale: 0.014,
        roughness: 0.84,
      });
      const rock1 = createOrganicRock(w * 0.44, 0.044, d * 0.42, 2.3, stoneMat);
      rock1.position.set(-w * 0.08, floorY + 0.016, 0.01);
      addPart(rock1);

      const rock2 = createOrganicRock(w * 0.28, 0.036, d * 0.26, 8.1, stoneMat, false);
      rock2.position.set(w * 0.2, floorY + 0.014, -d * 0.14);
      addPart(rock2, false);

      const flatSlate = createOrganicRock(w * 0.25, 0.022, d * 0.25, 14.5, stoneMat, false);
      flatSlate.position.set(-w * 0.05, floorY + 0.046, -0.01);
      addPart(flatSlate, false);
      break;
    }

    case "thermometer": {
      const displayTex = habitat === "land" ? textures.thermoLand : textures.thermoWater;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.072, 0.048, 0.016),
        new THREE.MeshStandardMaterial({ color: 0x222224, roughness: 0.35, metalness: 0.25 })
      );
      body.position.y = wallHeight * 0.74;
      addPart(body, false);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.06, 0.036),
        new THREE.MeshBasicMaterial({ map: displayTex })
      );
      screen.position.set(0, wallHeight * 0.74, 0.009);
      addPart(screen, false);

      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, wallHeight * 0.74 - 0.022, 0),
        new THREE.Vector3(0.012, wallHeight * 0.45, 0.018),
        new THREE.Vector3(-0.008, wallHeight * 0.2, 0.012),
        new THREE.Vector3(0, floorY + 0.025, 0.005),
      ]);
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(cableCurve, 10, 0.0032, 5, false),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.55 })
      );
      addPart(wire, false);

      const probe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.026, 6),
        new THREE.MeshStandardMaterial({ color: 0xb7bdc2, metalness: 0.85, roughness: 0.2 })
      );
      probe.position.set(0, floorY + 0.016, 0.005);
      addPart(probe, false);
      break;
    }

    case "basking_dock": {
      const dockH = habitat === "water" ? waterHeight + 0.032 : 0.078;
      const slateMat = new THREE.MeshStandardMaterial({
        map: textures.slate.map,
        bumpMap: textures.slate.bump,
        bumpScale: 0.016,
        roughness: 0.86,
      });

      const leftSupport = createOrganicRock(w * 0.22, dockH * 0.58, d * 0.34, 4.2, slateMat);
      leftSupport.position.set(-w * 0.24, floorY + dockH * 0.38, 0);
      addPart(leftSupport);

      const rightSupport = createOrganicRock(w * 0.18, dockH * 0.54, d * 0.3, 9.7, slateMat, false);
      rightSupport.position.set(w * 0.1, floorY + dockH * 0.36, -d * 0.06);
      addPart(rightSupport, false);

      const slab = createOrganicRock(w * 0.42, 0.032, d * 0.46, 12.1, slateMat);
      slab.position.set(-w * 0.08, dockH, 0);
      addPart(slab);

      const rampLen = Math.hypot(w * 0.34, dockH - floorY - 0.04);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.018, d * 0.64), slateMat);
      ramp.position.set(w * 0.33, (dockH + floorY + 0.025) * 0.5, 0);
      ramp.rotation.z = -Math.atan2(dockH - floorY - 0.035, w * 0.34);
      addPart(ramp);

      const dockMoss = createOrganicRock(
        0.038,
        0.014,
        0.03,
        19.3,
        new THREE.MeshStandardMaterial({ color: 0x3d6d37, roughness: 0.92 }),
        false
      );
      dockMoss.position.set(-w * 0.28, dockH + 0.018, -d * 0.24);
      addPart(dockMoss, false);
      break;
    }

    case "water_filter": {
      const fHeight = Math.min(wallHeight * 0.76, Math.max(0.17, waterHeight * 0.96));
      const fW = Math.min(w, 0.088);
      const fD = Math.min(d, 0.082);

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(fW, fHeight, fD),
        new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.38, metalness: 0.35 })
      );
      body.position.y = floorY + fHeight * 0.5 + 0.018;
      addPart(body);

      const slatMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.8 });
      for (let i = 0; i < 5; i += 1) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.76, 0.005, 0.004), slatMat);
        slat.position.set(0, floorY + 0.048 + i * 0.014, fD * 0.5 + 0.001);
        addPart(slat, false);
      }

      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.009, 0.011, 0.068, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.35, metalness: 0.45 })
      );
      nozzle.rotation.z = Math.PI / 2;
      nozzle.position.set(fW * 0.5 + 0.024, floorY + fHeight - 0.014, 0);
      addPart(nozzle, false);

      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, floorY + fHeight + 0.018, 0),
        new THREE.Vector3(0, wallHeight + 0.03, -0.025),
        new THREE.Vector3(0, wallHeight - 0.01, -0.055),
      ]);
      const cord = new THREE.Mesh(
        new THREE.TubeGeometry(cordCurve, 8, 0.0035, 5, false),
        new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.6 })
      );
      addPart(cord, false);
      break;
    }

    case "driftwood": {
      const woodMat = new THREE.MeshStandardMaterial({
        map: textures.bark.map,
        bumpMap: textures.bark.bump,
        bumpScale: 0.016,
        roughness: 0.9,
      });

      const span = Math.max(w, d) * 0.95;
      const mainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.46, floorY + 0.02, 0.02),
        new THREE.Vector3(-span * 0.14, floorY + 0.055, -0.025),
        new THREE.Vector3(span * 0.18, floorY + 0.085, 0.015),
        new THREE.Vector3(span * 0.45, floorY + 0.135, -0.01),
      ]);
      const trunk = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 14, 0.023, 7, false), woodMat);
      addPart(trunk);

      const subCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.06, floorY + 0.056, -0.015),
        new THREE.Vector3(span * 0.08, floorY + 0.115, 0.055),
        new THREE.Vector3(span * 0.24, floorY + 0.165, 0.075),
      ]);
      const branch = new THREE.Mesh(new THREE.TubeGeometry(subCurve, 10, 0.013, 6, false), woodMat);
      addPart(branch, false);

      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span * 0.18, floorY + 0.048, -0.01),
        new THREE.Vector3(-span * 0.02, floorY + 0.026, -0.07),
        new THREE.Vector3(span * 0.14, floorY + 0.018, -0.085),
      ]);
      const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 8, 0.011, 6, false), woodMat);
      addPart(root, false);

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

  return group;
}

function buildTurtleModel(
  habitat: HabitatType,
  sizeTier: TurtleSizeTier,
  textures: SharedTextureCache
): THREE.Group {
  const turtle = new THREE.Group();
  const shellLenCm = sizeTier === "adult" ? 23 : sizeTier === "juvenile" ? 14 : 7.5;
  const s = shellLenCm * SCALE;

  const shellMat = new THREE.MeshStandardMaterial({
    map: habitat === "land" ? textures.shellLand : textures.shellWater,
    roughness: habitat === "land" ? 0.58 : 0.36,
    metalness: 0.04,
  });

  const carapace = new THREE.Mesh(
    new THREE.SphereGeometry(s * 0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
    shellMat
  );
  carapace.scale.set(1.18, habitat === "land" ? 0.86 : 0.48, 0.88);
  carapace.position.y = s * 0.1;
  carapace.castShadow = true;
  carapace.receiveShadow = true;
  turtle.add(carapace);

  const plastron = new THREE.Mesh(
    new THREE.CylinderGeometry(s * 0.54, s * 0.46, s * 0.09, 14),
    new THREE.MeshStandardMaterial({
      color: habitat === "land" ? 0xc8a978 : 0xb9b07d,
      roughness: 0.65,
    })
  );
  plastron.scale.set(1.14, 1, 0.86);
  plastron.position.y = s * 0.1;
  turtle.add(plastron);

  const skinMat = new THREE.MeshStandardMaterial({
    color: habitat === "land" ? 0x9f8155 : 0x45633f,
    roughness: 0.72,
  });

  const headGroup = new THREE.Group();
  headGroup.position.set(s * 0.52, s * 0.14, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.09, s * 0.12, s * 0.24, 8), skinMat);
  neck.rotation.z = -Math.PI / 2.5;
  neck.position.set(s * 0.09, s * 0.04, 0);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(s * 0.14, 10, 8), skinMat);
  head.scale.set(1.22, 0.92, 0.9);
  head.position.set(s * 0.22, s * 0.09, 0);
  headGroup.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.2 });
  const stripeMat =
    habitat === "water"
      ? new THREE.MeshStandardMaterial({ color: 0xc94932, roughness: 0.5 })
      : null;

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(s * 0.032, 6, 6), eyeMat);
    eye.position.set(s * 0.29, s * 0.12, side * s * 0.092);
    headGroup.add(eye);

    if (stripeMat) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(s * 0.09, s * 0.025, s * 0.015), stripeMat);
      stripe.position.set(s * 0.2, s * 0.1, side * s * 0.115);
      headGroup.add(stripe);
    }
  }
  turtle.add(headGroup);
  turtle.userData.headGroup = headGroup;

  const legSpecs: Array<[number, number, number]> = [
    [s * 0.34, s * 0.35, 0.45],
    [s * 0.34, -s * 0.35, -0.45],
    [-s * 0.34, s * 0.33, 2.5],
    [-s * 0.34, -s * 0.33, -2.5],
  ];
  for (const [lx, lz, yaw] of legSpecs) {
    if (habitat === "land") {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.085, s * 0.1, s * 0.18, 8), skinMat);
      leg.position.set(lx, s * 0.09, lz);
      leg.rotation.z = lx > 0 ? -0.18 : 0.16;
      turtle.add(leg);
    } else {
      const flipper = new THREE.Mesh(new THREE.SphereGeometry(s * 0.12, 8, 6), skinMat);
      flipper.scale.set(1.5, 0.35, 0.72);
      flipper.position.set(lx, s * 0.08, lz);
      flipper.rotation.y = yaw;
      turtle.add(flipper);
    }
  }

  const tail = new THREE.Mesh(new THREE.ConeGeometry(s * 0.045, s * 0.16, 6), skinMat);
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
  const texturesRef = useRef<SharedTextureCache | null>(null);
  const enclosureGroupRef = useRef<THREE.Group | null>(null);
  const itemsGroupRef = useRef<THREE.Group | null>(null);
  const itemEntriesRef = useRef<Map<string, ItemMeshEntry>>(new Map());
  const selectionRingRef = useRef<THREE.Mesh | null>(null);
  const turtleGroupRef = useRef<THREE.Group | null>(null);
  const turtleSignatureRef = useRef<string>("");
  const waterMeshRef = useRef<THREE.Mesh | null>(null);
  const causticsMeshRef = useRef<THREE.Mesh | null>(null);
  const bubblesRef = useRef<THREE.Points | null>(null);
  const isInteractingRef = useRef<boolean>(false);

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

  // Initialize Three.js WebGL stage once with cached PBR textures & smart visibility pausing
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "default",
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    // Cap pixel ratio at 1.5 for crisp visuals with ~44% fewer fragments than DPR 2
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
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

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const textureCache = createTextureCache();
    texturesRef.current = textureCache;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 30);
    camera.position.set(1.02, 0.88, 1.22);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.08;
    controls.minDistance = 0.55;
    controls.maxDistance = 5.5;
    controls.target.set(0, 0.15, 0);
    controls.update();
    controlsRef.current = controls;

    let interactTimeout: ReturnType<typeof setTimeout> | null = null;
    const bumpInteraction = () => {
      isInteractingRef.current = true;
      if (interactTimeout) clearTimeout(interactTimeout);
      interactTimeout = setTimeout(() => {
        isInteractingRef.current = false;
      }, 650);
    };
    controls.addEventListener("start", bumpInteraction);
    controls.addEventListener("change", bumpInteraction);

    const hemi = new THREE.HemisphereLight(0xfffaf2, 0x8e7f6d, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.4);
    keyLight.position.set(2.5, 4.1, 2.3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 11;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9eaf7, 0.42);
    rimLight.position.set(-2.3, 1.9, -1.9);
    scene.add(rimLight);

    const groundShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.ShadowMaterial({ opacity: 0.15 })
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

    // Single reusable selection ring (zero allocation when clicking or dragging)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1.0, 28),
      new THREE.MeshBasicMaterial({
        color: 0xa65c1b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    ring.visible = false;
    scene.add(ring);
    selectionRingRef.current = ring;

    // Reusable bubble points emitter for aquatic water filter
    const bubbleCount = 16;
    const bubblePos = new Float32Array(bubbleCount * 3);
    const bubbleGeo = new THREE.BufferGeometry();
    bubbleGeo.setAttribute("position", new THREE.BufferAttribute(bubblePos, 3));
    const bubbles = new THREE.Points(
      bubbleGeo,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.015,
        transparent: true,
        opacity: 0.72,
      })
    );
    bubbles.visible = false;
    scene.add(bubbles);
    bubblesRef.current = bubbles;

    // Pointer raycasting for O(1) smooth item dragging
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
      bumpInteraction();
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
        bumpInteraction();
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
        bumpInteraction();
      }
    });
    resizeObserver.observe(container);

    // Pause WebGL completely when scrolled off-screen or tab is hidden (0% idle GPU)
    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    let lastRenderMs = 0;
    const startMs = performance.now();

    const animate = (nowMs: number) => {
      rafId = requestAnimationFrame(animate);

      if (!isVisible || document.hidden) return;

      // Adaptive cadence: 60fps when interacting, calm ~28fps when idle
      const minIntervalMs = isInteractingRef.current ? 15 : 34;
      if (nowMs - lastRenderMs < minIntervalMs) return;
      lastRenderMs = nowMs;

      const t = (nowMs - startMs) * 0.001;
      controls.update();

      if (waterMeshRef.current) {
        waterMeshRef.current.position.y =
          (waterMeshRef.current.userData.baseY as number) + Math.sin(t * 2.0) * 0.002;
      }

      if (causticsMeshRef.current) {
        textureCache.caustics.offset.x = (t * 0.025) % 1;
        textureCache.caustics.offset.y = (t * 0.018) % 1;
      }

      if (turtleGroupRef.current) {
        const baseY = (turtleGroupRef.current.userData.baseY as number) ?? 0.022;
        turtleGroupRef.current.position.y =
          baseY + Math.sin(t * 1.6) * (propsRef.current.habitat === "water" ? 0.0028 : 0.001);
        const headGroup = turtleGroupRef.current.userData.headGroup as THREE.Group | undefined;
        if (headGroup) {
          headGroup.rotation.y = Math.sin(t * 0.85) * 0.14;
        }
      }

      if (bubblesRef.current && bubblesRef.current.visible) {
        const pos = bubblesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const maxH = (bubblesRef.current.userData.maxH as number) ?? 0.24;
        for (let i = 0; i < pos.count; i += 1) {
          let y = pos.getY(i) + 0.0022;
          if (y > maxH) y = 0.06;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    const itemEntries = itemEntriesRef.current;

    return () => {
      cancelAnimationFrame(rafId);
      if (interactTimeout) clearTimeout(interactTimeout);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      controls.removeEventListener("start", bumpInteraction);
      controls.removeEventListener("change", bumpInteraction);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      itemEntries.clear();
      disposeGeometryAndMaterials(scene);
      disposeTextureCache(textureCache);
      renderer.dispose();
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      texturesRef.current = null;
      enclosureGroupRef.current = null;
      itemsGroupRef.current = null;
      selectionRingRef.current = null;
      turtleGroupRef.current = null;
      turtleSignatureRef.current = "";
    };
  }, []);

  // Rebuild 3D enclosure structure only when habitat or dimensions change (reuses cached textures)
  useEffect(() => {
    const scene = sceneRef.current;
    const enclosureGroup = enclosureGroupRef.current;
    const textures = texturesRef.current;
    if (!scene || !enclosureGroup || !textures) return;

    disposeGeometryAndMaterials(enclosureGroup);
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

    const floorPair = habitat === "land" ? textures.substrate : textures.pebble;
    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(L, W),
      new THREE.MeshStandardMaterial({
        map: floorPair.map,
        bumpMap: floorPair.bump,
        bumpScale: habitat === "land" ? 0.014 : 0.011,
        roughness: 0.9,
      })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.022;
    floorMesh.receiveShadow = true;
    enclosureGroup.add(floorMesh);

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

    const cobbleMat = new THREE.MeshStandardMaterial({ color: 0x7d766b, roughness: 0.84 });
    const cobblePositions: Array<[number, number, number]> = [
      [-halfL * 0.72, halfW * 0.62, 0.025],
      [halfL * 0.58, -halfW * 0.68, 0.021],
      [halfL * 0.2, halfW * 0.72, 0.019],
      [-halfL * 0.12, -halfW * 0.72, 0.023],
    ];
    cobblePositions.forEach(([cx, cz, rad], idx) => {
      const cobble = createOrganicRock(rad, rad * 0.45, rad * 0.85, idx * 4.7 + 1, cobbleMat, false);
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
      const woodMat = new THREE.MeshStandardMaterial({
        map: textures.wood.map,
        bumpMap: textures.wood.bump,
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
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.14,
          roughness: 0.06,
          metalness: 0.12,
          depthWrite: false,
        })
      );
      frontAcrylic.position.set(0, 0.022 + frontLipH + acrylicH / 2, halfW + wallThick / 2);
      enclosureGroup.add(frontAcrylic);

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
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0xe3f6f8,
        transparent: true,
        opacity: 0.17,
        roughness: 0.06,
        metalness: 0.16,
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

      const caustics = new THREE.Mesh(
        new THREE.PlaneGeometry(L - 0.012, W - 0.012),
        new THREE.MeshBasicMaterial({
          map: textures.caustics,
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

  // Reconcile 3D item meshes incrementally: O(1) position update while dragging, zero texture rebuilds
  useEffect(() => {
    const scene = sceneRef.current;
    const itemsGroup = itemsGroupRef.current;
    const textures = texturesRef.current;
    const entries = itemEntriesRef.current;
    if (!scene || !itemsGroup || !textures) return;

    const L = lengthCm * SCALE;
    const W = widthCm * SCALE;
    const wallH = (habitat === "land" ? 35 : 48) * SCALE;
    const waterH = habitat === "water" ? wallH * 0.56 : 0;

    const activeIds = new Set(items.map((item) => item.id));

    // Remove meshes for deleted items
    for (const [id, entry] of entries.entries()) {
      if (!activeIds.has(id)) {
        itemsGroup.remove(entry.group);
        disposeGeometryAndMaterials(entry.group);
        if (entry.warmLight) {
          itemsGroup.remove(entry.warmLight);
        }
        entries.delete(id);
      }
    }

    let filterPos: { x: number; z: number } | null = null;
    let dockPos: { x: number; z: number } | null = null;
    let selectedCenter: { x: number; z: number; radius: number } | null = null;

    for (const item of items) {
      const sig = `${habitat}:${item.kind}:${item.widthCm}x${item.heightCm}`;
      let entry = entries.get(item.id);

      // Only build/rebuild geometry if item is new, rotated, or habitat switched
      if (!entry || entry.signature !== sig) {
        if (entry) {
          itemsGroup.remove(entry.group);
          disposeGeometryAndMaterials(entry.group);
          if (entry.warmLight) itemsGroup.remove(entry.warmLight);
        }
        const meshGroup = buildEquipmentMesh(item, habitat, wallH, waterH, textures);
        itemsGroup.add(meshGroup);

        let warmLight: THREE.PointLight | null = null;
        if (item.kind === "basking_lamp") {
          warmLight = new THREE.PointLight(0xffb454, 0.85, 1.5, 2);
          itemsGroup.add(warmLight);
        }

        entry = { signature: sig, group: meshGroup, warmLight };
        entries.set(item.id, entry);
      }

      const centerX = (item.xCm + item.widthCm / 2) * SCALE - L / 2;
      const centerZ = (item.yCm + item.heightCm / 2) * SCALE - W / 2;
      const isSelected = item.id === selectedItemId;

      entry.group.position.set(centerX, isSelected ? 0.008 : 0, centerZ);
      if (entry.warmLight) {
        entry.warmLight.position.set(centerX, wallH + 0.02, centerZ);
      }

      if (isSelected) {
        selectedCenter = {
          x: centerX,
          z: centerZ,
          radius: Math.max(0.08, Math.max(item.widthCm, item.heightCm) * SCALE) * 0.56,
        };
      }
      if (item.kind === "water_filter") filterPos = { x: centerX, z: centerZ };
      if (item.kind === "basking_dock") dockPos = { x: centerX, z: centerZ };
    }

    // Update single reusable selection ring
    const ring = selectionRingRef.current;
    if (ring) {
      if (selectedCenter) {
        ring.visible = true;
        ring.position.set(selectedCenter.x, 0.03, selectedCenter.z);
        ring.scale.set(selectedCenter.radius, selectedCenter.radius, 1);
      } else {
        ring.visible = false;
      }
    }

    // Update reusable bubble emitter near water filter
    const bubbles = bubblesRef.current;
    if (bubbles) {
      if (habitat === "water" && filterPos) {
        const pos = bubbles.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i += 1) {
          pos.setX(i, filterPos.x + 0.05 + ((i % 5) - 2) * 0.011);
          if (!bubbles.visible) {
            pos.setY(i, 0.06 + (i / pos.count) * Math.max(0.14, waterH - 0.05));
          }
          pos.setZ(i, filterPos.z + (((i * 3) % 5) - 2) * 0.011);
        }
        pos.needsUpdate = true;
        bubbles.userData.maxH = Math.max(0.16, waterH + 0.015);
        bubbles.visible = true;
      } else {
        bubbles.visible = false;
      }
    }

    // Only rebuild turtle model when habitat or sizeTier changes; otherwise just reposition
    const turtleSig = `${habitat}:${sizeTier}`;
    if (!turtleGroupRef.current || turtleSignatureRef.current !== turtleSig) {
      if (turtleGroupRef.current) {
        scene.remove(turtleGroupRef.current);
        disposeGeometryAndMaterials(turtleGroupRef.current);
      }
      const nextTurtle = buildTurtleModel(habitat, sizeTier, textures);
      scene.add(nextTurtle);
      turtleGroupRef.current = nextTurtle;
      turtleSignatureRef.current = turtleSig;
    }

    const turtle = turtleGroupRef.current;
    if (turtle) {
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
    }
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
