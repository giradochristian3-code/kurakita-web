"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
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

const SCALE = 0.01; // 100 cm = 1.0 Three.js world unit

function createSubstrateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a623c";
    ctx.fillRect(0, 0, 256, 256);
    const tones = ["#704c2c", "#9e744b", "#5c3d22", "#b1875d", "#6a4829"];
    for (let i = 0; i < 950; i += 1) {
      ctx.fillStyle = tones[i % tones.length];
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const w = 2 + (i % 6);
      const h = 1 + ((i * 3) % 4);
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPebbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b8ab96";
    ctx.fillRect(0, 0, 256, 256);
    const tones = ["#9c8f7b", "#c9bea9", "#7e7568", "#dcd2c0", "#8e8474"];
    for (let i = 0; i < 340; i += 1) {
      ctx.fillStyle = tones[i % tones.length];
      const x = (i * 53) % 256;
      const y = (i * 97) % 256;
      const rx = 3 + (i % 7);
      const ry = 2 + ((i * 5) % 5);
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#a5794d";
    ctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(85, 52, 24, 0.14)" : "rgba(235, 205, 165, 0.08)";
      ctx.fillRect(0, y, 256, 2);
    }
    ctx.fillStyle = "rgba(70, 44, 20, 0.22)";
    ctx.fillRect(0, 62, 256, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  const floorY = 0.02;

  const addPart = (mesh: THREE.Object3D) => {
    mesh.userData.itemId = item.id;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // Invisible hit pad so small lamps/sensors are easy to click & drag in 3D
  const hitPad = new THREE.Mesh(
    new THREE.BoxGeometry(w, Math.max(0.12, wallHeight * 0.55), d),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitPad.position.y = floorY + Math.max(0.06, wallHeight * 0.27);
  hitPad.userData.itemId = item.id;
  group.add(hitPad);

  switch (item.kind) {
    case "basking_lamp": {
      const lampY = wallHeight + 0.05;
      // Overhead dome reflector
      const dome = new THREE.Mesh(
        new THREE.ConeGeometry(Math.min(w, d) * 0.44, 0.11, 20),
        new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.45, metalness: 0.35 })
      );
      dome.position.y = lampY;
      addPart(dome);

      // Warm glowing bulb inside dome
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(Math.min(w, d) * 0.19, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0xffd185,
          emissive: 0xff9f38,
          emissiveIntensity: 1.4,
          roughness: 0.2,
        })
      );
      bulb.position.y = lampY - 0.04;
      addPart(bulb);

      // Support stem
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.09, 10),
        new THREE.MeshStandardMaterial({ color: 0x3b3632, metalness: 0.5, roughness: 0.4 })
      );
      stem.position.y = lampY + 0.07;
      addPart(stem);

      // Soft warm translucent light cone reaching floor/dock
      const coneH = Math.max(0.14, lampY - floorY - 0.03);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(Math.min(w, d) * 0.58, coneH, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xffc66d,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.y = floorY + coneH * 0.5;
      beam.userData.itemId = item.id;
      group.add(beam);

      // Subtle floor warm marker disc
      const spot = new THREE.Mesh(
        new THREE.CircleGeometry(Math.min(w, d) * 0.45, 24),
        new THREE.MeshBasicMaterial({
          color: 0xf7b955,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        })
      );
      spot.rotation.x = -Math.PI / 2;
      spot.position.y = (habitat === "water" ? waterHeight : floorY) + 0.005;
      spot.userData.itemId = item.id;
      group.add(spot);
      break;
    }

    case "uvb_lamp": {
      const barY = wallHeight + 0.03;
      const barLen = Math.max(w, d) * 0.92;
      const isRotated = d > w;
      const hood = new THREE.Mesh(
        new THREE.BoxGeometry(isRotated ? 0.065 : barLen, 0.035, isRotated ? barLen : 0.065),
        new THREE.MeshStandardMaterial({ color: 0x2d2b30, roughness: 0.4, metalness: 0.4 })
      );
      hood.position.y = barY;
      addPart(hood);

      const tube = new THREE.Mesh(
        new THREE.BoxGeometry(isRotated ? 0.03 : barLen * 0.88, 0.014, isRotated ? barLen * 0.88 : 0.03),
        new THREE.MeshStandardMaterial({
          color: 0xe6e0ff,
          emissive: 0x9b86ff,
          emissiveIntensity: 1.25,
          roughness: 0.2,
        })
      );
      tube.position.y = barY - 0.022;
      addPart(tube);

      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(isRotated ? 0.1 : barLen * 0.9, isRotated ? barLen * 0.9 : 0.1),
        new THREE.MeshBasicMaterial({
          color: 0xbba9ff,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = (habitat === "water" ? waterHeight : floorY) + 0.006;
      glow.userData.itemId = item.id;
      group.add(glow);
      break;
    }

    case "hideout": {
      const radius = Math.min(w, d) * 0.48;
      const len = Math.max(w, d) * 0.92;
      const isZLong = d > w;
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x6f4d30, roughness: 0.9 });
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 1.05, len, 16, 1, false, 0, Math.PI),
        barkMat
      );
      arch.rotation.z = Math.PI / 2;
      if (isZLong) {
        arch.rotation.y = Math.PI / 2;
      }
      arch.position.y = floorY;
      addPart(arch);

      const darkInner = new THREE.Mesh(
        new THREE.BoxGeometry(isZLong ? radius * 1.3 : len * 0.86, radius * 0.65, isZLong ? len * 0.86 : radius * 1.3),
        new THREE.MeshStandardMaterial({ color: 0x261a11, roughness: 1 })
      );
      darkInner.position.y = floorY + radius * 0.32;
      addPart(darkInner);
      break;
    }

    case "food_dish": {
      const r = Math.min(w, d) * 0.45;
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r * 0.86, 0.028, 22),
        new THREE.MeshStandardMaterial({ color: 0xb76c45, roughness: 0.65 })
      );
      dish.position.y = floorY + 0.014;
      addPart(dish);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x4c7f3b, roughness: 0.8 });
      for (let i = 0; i < 5; i += 1) {
        const angle = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.22, 0), leafMat);
        leaf.scale.set(1.2, 0.45, 0.9);
        leaf.position.set(Math.cos(angle) * r * 0.32, floorY + 0.032, Math.sin(angle) * r * 0.32);
        addPart(leaf);
      }
      break;
    }

    case "soak_dish": {
      const r = Math.min(w, d) * 0.47;
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r * 0.92, 0.036, 24),
        new THREE.MeshStandardMaterial({ color: 0x807970, roughness: 0.78 })
      );
      rim.position.y = floorY + 0.018;
      addPart(rim);

      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.01, 24),
        new THREE.MeshStandardMaterial({
          color: 0x5fb0bd,
          roughness: 0.15,
          metalness: 0.1,
          transparent: true,
          opacity: 0.85,
        })
      );
      water.position.y = floorY + 0.034;
      addPart(water);
      break;
    }

    case "stone_decor": {
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x73706a, roughness: 0.88 });
      const baseRock = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.48, 0.035, 9), stoneMat);
      baseRock.scale.set(1, 1, d / w);
      baseRock.position.y = floorY + 0.018;
      addPart(baseRock);

      const topRock = new THREE.Mesh(
        new THREE.CylinderGeometry(w * 0.26, w * 0.32, 0.025, 8),
        new THREE.MeshStandardMaterial({ color: 0x8a857c, roughness: 0.84 })
      );
      topRock.position.set(w * 0.08, floorY + 0.044, -d * 0.06);
      addPart(topRock);
      break;
    }

    case "thermometer": {
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.055, 0.018),
        new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.4 })
      );
      stand.position.y = wallHeight * 0.72;
      addPart(stand);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.052, 0.034),
        new THREE.MeshBasicMaterial({ color: 0xd9e8d3 })
      );
      screen.position.set(0, wallHeight * 0.72, 0.011);
      addPart(screen);

      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003, 0.003, wallHeight * 0.65, 6),
        new THREE.MeshStandardMaterial({ color: 0x1e1d1b })
      );
      wire.position.y = floorY + wallHeight * 0.34;
      addPart(wire);
      break;
    }

    case "basking_dock": {
      const dockH = habitat === "water" ? waterHeight + 0.032 : 0.075;
      const slateMat = new THREE.MeshStandardMaterial({ color: 0x5c5b57, roughness: 0.85 });

      // Support pillars
      const pillarGeom = new THREE.CylinderGeometry(0.018, 0.022, dockH - floorY, 10);
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x454440, roughness: 0.9 });
      for (const sx of [-0.34, 0.34]) {
        for (const sz of [-0.32, 0.32]) {
          const p = new THREE.Mesh(pillarGeom, pillarMat);
          p.position.set(sx * w, floorY + (dockH - floorY) * 0.5, sz * d);
          addPart(p);
        }
      }

      // Raised slate deck
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.028, d * 0.92), slateMat);
      deck.position.set(-w * 0.08, dockH, 0);
      addPart(deck);

      // Sloped entry ramp going down into water
      const rampLen = Math.hypot(w * 0.32, dockH - floorY - 0.04);
      const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen, 0.018, d * 0.72),
        new THREE.MeshStandardMaterial({ color: 0x6a6863, roughness: 0.88 })
      );
      ramp.position.set(w * 0.34, (dockH + floorY + 0.03) * 0.5, 0);
      ramp.rotation.z = -Math.atan2(dockH - floorY - 0.03, w * 0.32);
      addPart(ramp);
      break;
    }

    case "water_filter": {
      const fHeight = Math.min(wallHeight * 0.75, Math.max(0.16, waterHeight * 0.95));
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w, 0.1), fHeight, Math.min(d, 0.1)),
        new THREE.MeshStandardMaterial({ color: 0x252629, roughness: 0.45, metalness: 0.25 })
      );
      body.position.y = floorY + fHeight * 0.5 + 0.02;
      addPart(body);

      const spout = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.055, 10),
        new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.4 })
      );
      spout.rotation.z = Math.PI / 2;
      spout.position.set(0.04, floorY + fHeight - 0.015, 0);
      addPart(spout);
      break;
    }

    case "driftwood": {
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e25, roughness: 0.92 });
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.034, Math.max(w, d) * 0.9, 9),
        woodMat
      );
      trunk.rotation.z = Math.PI / 2 - 0.16;
      trunk.rotation.y = 0.25;
      trunk.position.y = floorY + 0.05;
      addPart(trunk);

      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.02, Math.max(w, d) * 0.5, 8),
        woodMat
      );
      branch.rotation.z = 0.55;
      branch.rotation.x = 0.3;
      branch.position.set(w * 0.08, floorY + 0.095, d * 0.06);
      addPart(branch);
      break;
    }
  }

  // Selection ring on enclosure floor
  if (isSelected) {
    const ringGeo = new THREE.RingGeometry(
      Math.max(w, d) * 0.52,
      Math.max(w, d) * 0.59,
      32
    );
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa65c1b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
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

  const shellColor = habitat === "land" ? 0x9b723f : 0x3b593c;
  const skinColor = habitat === "land" ? 0xb09266 : 0x56704e;

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(s * 0.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: shellColor, roughness: 0.65 })
  );
  shell.scale.set(1.15, habitat === "land" ? 0.85 : 0.52, 0.86);
  shell.castShadow = true;
  shell.receiveShadow = true;
  turtle.add(shell);

  // Scute accent ring
  const scute = new THREE.Mesh(
    new THREE.SphereGeometry(s * 0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
    new THREE.MeshStandardMaterial({
      color: habitat === "land" ? 0x634521 : 0x263d28,
      roughness: 0.72,
    })
  );
  scute.scale.set(1.15, habitat === "land" ? 0.88 : 0.55, 0.86);
  scute.position.y = s * 0.05;
  turtle.add(scute);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.78 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(s * 0.18, 12, 10), skinMat);
  head.position.set(s * 0.64, s * 0.16, 0);
  head.castShadow = true;
  turtle.add(head);

  const legOffsets: Array<[number, number]> = [
    [s * 0.34, s * 0.34],
    [s * 0.34, -s * 0.34],
    [-s * 0.34, s * 0.32],
    [-s * 0.34, -s * 0.32],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.08, s * 0.1, s * 0.18, 8), skinMat);
    leg.position.set(lx, s * 0.08, lz);
    leg.castShadow = true;
    turtle.add(leg);
  }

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

    controls.target.set(0, 0.14, 0);
    if (preset === "iso") {
      camera.position.set(diag * 0.72, diag * 0.68, diag * 0.92);
    } else if (preset === "front") {
      camera.position.set(0, diag * 0.28, diag * 1.15);
    } else if (preset === "top") {
      camera.position.set(0, diag * 1.25, 0.06);
    } else {
      camera.position.set(diag * 1.15, diag * 0.34, 0);
    }
    controls.update();
  }

  function adjustZoom(factor: number) {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const nextLen = Math.min(4.8, Math.max(0.65, offset.length() * factor));
    offset.setLength(nextLen);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4efe6);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 30);
    camera.position.set(1.05, 0.92, 1.25);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.08;
    controls.minDistance = 0.55;
    controls.maxDistance = 5.5;
    controls.target.set(0, 0.14, 0);
    controls.update();
    controlsRef.current = controls;

    // Studio lighting
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0x9b8c78, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
    keyLight.position.set(2.4, 3.8, 2.2);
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

    const fillLight = new THREE.DirectionalLight(0xdcebf5, 0.45);
    fillLight.position.set(-2.2, 1.8, -1.8);
    scene.add(fillLight);

    // Subtle ground shadow plane
    const groundShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.14 })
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
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);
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
          (waterMeshRef.current.userData.baseY as number) + Math.sin(t * 2.2) * 0.0025;
      }

      if (turtleRef.current) {
        const baseY = (turtleRef.current.userData.baseY as number) ?? 0.02;
        turtleRef.current.position.y =
          baseY + Math.sin(t * 1.8) * (propsRef.current.habitat === "water" ? 0.004 : 0.0012);
        turtleRef.current.rotation.y =
          ((turtleRef.current.userData.baseRotY as number) ?? 0.3) + Math.sin(t * 0.65) * 0.06;
      }

      if (bubblesRef.current) {
        const pos = bubblesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const maxH = (bubblesRef.current.userData.maxH as number) ?? 0.24;
        for (let i = 0; i < pos.count; i += 1) {
          let y = pos.getY(i) + 0.0018;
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
      disposeObject3D(scene);
      renderer.dispose();
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      enclosureGroupRef.current = null;
      itemsGroupRef.current = null;
    };
  }, []);

  // Rebuild 3D enclosure box when habitat or dimensions change
  useEffect(() => {
    const scene = sceneRef.current;
    const enclosureGroup = enclosureGroupRef.current;
    if (!scene || !enclosureGroup) return;

    disposeObject3D(enclosureGroup);
    enclosureGroup.clear();
    waterMeshRef.current = null;

    scene.background = new THREE.Color(habitat === "land" ? 0xf5efe6 : 0xecf3f3);

    const L = lengthCm * SCALE;
    const W = widthCm * SCALE;
    const wallH = (habitat === "land" ? 35 : 48) * SCALE;
    const waterH = habitat === "water" ? wallH * 0.56 : 0;
    const wallThick = habitat === "land" ? 0.024 : 0.01;

    // Base plinth / foam pad
    const basePad = new THREE.Mesh(
      new THREE.BoxGeometry(L + wallThick * 2, 0.02, W + wallThick * 2),
      new THREE.MeshStandardMaterial({
        color: habitat === "land" ? 0x6b4b2d : 0x2a2c2e,
        roughness: 0.85,
      })
    );
    basePad.position.y = 0.01;
    basePad.receiveShadow = true;
    enclosureGroup.add(basePad);

    // Textured floor bed (coco husk substrate vs river pebbles)
    const floorTex = habitat === "land" ? createSubstrateTexture() : createPebbleTexture();
    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(L, W),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92 })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.021;
    floorMesh.receiveShadow = true;
    enclosureGroup.add(floorMesh);

    // Subtle 10 cm measurement grid lines on enclosure floor
    const gridLines: number[] = [];
    const halfL = L / 2;
    const halfW = W / 2;
    for (let cm = 10; cm < lengthCm; cm += 10) {
      const x = -halfL + cm * SCALE;
      gridLines.push(x, 0.023, -halfW, x, 0.023, halfW);
    }
    for (let cm = 10; cm < widthCm; cm += 10) {
      const z = -halfW + cm * SCALE;
      gridLines.push(-halfL, 0.023, z, halfL, 0.023, z);
    }
    if (gridLines.length > 0) {
      const gridGeo = new THREE.BufferGeometry();
      gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridLines, 3));
      const grid = new THREE.LineSegments(
        gridGeo,
        new THREE.LineBasicMaterial({
          color: habitat === "land" ? 0x5c3d22 : 0x2c636b,
          transparent: true,
          opacity: 0.18,
        })
      );
      enclosureGroup.add(grid);
    }

    if (habitat === "land") {
      // Wooden indoor tortoise table walls with clear viewing window in front
      const woodTex = createWoodTexture();
      const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x875d36, roughness: 0.65 });

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(L + wallThick * 2, wallH, wallThick), woodMat);
      backWall.position.set(0, 0.02 + wallH / 2, -halfW - wallThick / 2);
      backWall.castShadow = true;
      backWall.receiveShadow = true;
      enclosureGroup.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), woodMat);
      leftWall.position.set(-halfL - wallThick / 2, 0.02 + wallH / 2, 0);
      leftWall.castShadow = true;
      leftWall.receiveShadow = true;
      enclosureGroup.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), woodMat);
      rightWall.position.set(halfL + wallThick / 2, 0.02 + wallH / 2, 0);
      rightWall.castShadow = true;
      rightWall.receiveShadow = true;
      enclosureGroup.add(rightWall);

      // Front lower wooden lip + clear acrylic pane so interior is always easy to see
      const frontLipH = wallH * 0.34;
      const frontLip = new THREE.Mesh(
        new THREE.BoxGeometry(L + wallThick * 2, frontLipH, wallThick),
        woodMat
      );
      frontLip.position.set(0, 0.02 + frontLipH / 2, halfW + wallThick / 2);
      frontLip.castShadow = true;
      frontLip.receiveShadow = true;
      enclosureGroup.add(frontLip);

      const acrylicH = wallH - frontLipH;
      const frontAcrylic = new THREE.Mesh(
        new THREE.BoxGeometry(L, acrylicH, 0.006),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.16,
          roughness: 0.1,
          transmission: 0.5,
          depthWrite: false,
        })
      );
      frontAcrylic.position.set(0, 0.02 + frontLipH + acrylicH / 2, halfW + wallThick / 2);
      enclosureGroup.add(frontAcrylic);

      // Top rim accent on back/side walls
      const topRimBack = new THREE.Mesh(
        new THREE.BoxGeometry(L + wallThick * 2.4, 0.014, wallThick * 1.4),
        rimMat
      );
      topRimBack.position.set(0, 0.02 + wallH + 0.006, -halfW - wallThick / 2);
      enclosureGroup.add(topRimBack);
    } else {
      // Clear frameless glass aquarium walls + translucent water body
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff5f7,
        transparent: true,
        opacity: 0.2,
        roughness: 0.08,
        metalness: 0.05,
        depthWrite: false,
      });

      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(L, wallH, wallThick), glassMat);
      backGlass.position.set(0, 0.02 + wallH / 2, -halfW - wallThick / 2);
      enclosureGroup.add(backGlass);

      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(L, wallH, wallThick), glassMat);
      frontGlass.position.set(0, 0.02 + wallH / 2, halfW + wallThick / 2);
      enclosureGroup.add(frontGlass);

      const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), glassMat);
      leftGlass.position.set(-halfL - wallThick / 2, 0.02 + wallH / 2, 0);
      enclosureGroup.add(leftGlass);

      const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, W), glassMat);
      rightGlass.position.set(halfL + wallThick / 2, 0.02 + wallH / 2, 0);
      enclosureGroup.add(rightGlass);

      // Crisp aquarium frame edges
      const frameEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(L + wallThick, wallH, W + wallThick)),
        new THREE.LineBasicMaterial({ color: 0x3b6e78, transparent: true, opacity: 0.45 })
      );
      frameEdges.position.set(0, 0.02 + wallH / 2, 0);
      enclosureGroup.add(frameEdges);

      // Translucent water volume
      const waterBody = new THREE.Mesh(
        new THREE.BoxGeometry(L - 0.008, waterH, W - 0.008),
        new THREE.MeshStandardMaterial({
          color: 0x52a6b5,
          transparent: true,
          opacity: 0.28,
          roughness: 0.12,
          metalness: 0.08,
          depthWrite: false,
        })
      );
      waterBody.position.set(0, 0.022 + waterH / 2, 0);
      enclosureGroup.add(waterBody);

      // Shimmering water surface plane
      const waterSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(L - 0.01, W - 0.01),
        new THREE.MeshStandardMaterial({
          color: 0x8ad0dc,
          transparent: true,
          opacity: 0.34,
          roughness: 0.1,
          metalness: 0.2,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      waterSurface.rotation.x = -Math.PI / 2;
      waterSurface.position.y = 0.022 + waterH;
      waterSurface.userData.baseY = 0.022 + waterH;
      enclosureGroup.add(waterSurface);
      waterMeshRef.current = waterSurface;
    }

    // Re-frame camera cleanly when enclosure dimensions change significantly
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (camera && controls) {
      const diag = Math.max(1.1, Math.hypot(L, W));
      const offset = camera.position.clone().sub(controls.target);
      const desired = diag * 1.25;
      if (offset.length() < desired * 0.7 || offset.length() > desired * 1.7) {
        offset.setLength(desired);
        camera.position.copy(controls.target).add(offset);
        controls.update();
      }
    }
  }, [habitat, lengthCm, widthCm]);

  // Rebuild placed 3D equipment, warm lamp lighting, bubbles & scaled 3D turtle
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
        const warmLight = new THREE.PointLight(0xffb454, 0.75, 1.4, 2);
        warmLight.position.set(centerX, wallH + 0.01, centerZ);
        itemsGroup.add(warmLight);
      }
      if (item.kind === "water_filter") {
        filterPos = { x: centerX, z: centerZ };
      }
      if (item.kind === "basking_dock") {
        dockPos = { x: centerX, z: centerZ };
      }
    }

    // Animated micro-bubbles next to water filter in aquatic tanks
    if (habitat === "water" && filterPos) {
      const bubbleCount = 18;
      const positions = new Float32Array(bubbleCount * 3);
      for (let i = 0; i < bubbleCount; i += 1) {
        positions[i * 3] = filterPos.x + 0.04 + ((i % 5) - 2) * 0.012;
        positions[i * 3 + 1] = 0.06 + (i / bubbleCount) * Math.max(0.14, waterH - 0.05);
        positions[i * 3 + 2] = filterPos.z + (((i * 3) % 5) - 2) * 0.012;
      }
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const bubbles = new THREE.Points(
        bGeo,
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.016,
          transparent: true,
          opacity: 0.72,
        })
      );
      bubbles.userData.maxH = Math.max(0.16, waterH + 0.01);
      itemsGroup.add(bubbles);
      bubblesRef.current = bubbles;
    }

    // Scaled 3D tortoise / turtle so buyer immediately sees real spatial proportions
    const turtle = buildTurtleModel(habitat, sizeTier);
    if (habitat === "water" && dockPos) {
      turtle.position.set(dockPos.x - 0.02, waterH + 0.048, dockPos.z);
      turtle.userData.baseY = waterH + 0.048;
      turtle.userData.baseRotY = 0.45;
    } else if (habitat === "water") {
      turtle.position.set(0, waterH * 0.48, 0.04);
      turtle.userData.baseY = waterH * 0.48;
      turtle.userData.baseRotY = 0.2;
    } else {
      turtle.position.set(0.02, 0.022, 0.04);
      turtle.userData.baseY = 0.022;
      turtle.userData.baseRotY = -0.35;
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
          Seret objek untuk memindah posisi | Seret ruang kosong untuk putar 360° | Scroll untuk zoom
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
                className={`planner-3d-item-chip tone-${item.tone}${active ? " is-selected" : ""}`}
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
