import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Geometry, Point, RoofInput } from "../model";
import { RoofView } from "../roof-view";

export type RoofLayerMode = "roof" | "framing" | "xray";
export type RoofCameraPreset = "iso" | "top" | "side";

export interface Roof3DSceneHandle {
  captureImage: () => string | null;
}

interface Roof3DSceneProps {
  input: RoofInput;
  geometry: Geometry;
  locale: "ru" | "en" | "uz";
  layerMode: RoofLayerMode;
  cameraPreset: RoofCameraPreset;
  presetTick: number;
}

const WALL_H = 2.8;

const toVec3 = (p: Point): THREE.Vector3 => new THREE.Vector3(p[0], p[2] + WALL_H, -p[1]);

function createRoofTexture(colorHex: string, materialId: RoofInput["material"]): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, 256, 256);

    if (materialId === "standing_seam") {
      // Crisp vertical standing-seam ribs
      for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fillRect(x, 0, 4, 256);
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.fillRect(x + 4, 0, 3, 256);
      }
    } else if (materialId === "shingle") {
      // Staggered asphalt shingle tabs
      ctx.strokeStyle = "rgba(0,0,0,0.28)";
      ctx.lineWidth = 2;
      for (let y = 0; y < 256; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.04)";
        ctx.fillRect(0, y, 256, 32);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
        const offset = (y / 32) % 2 === 0 ? 0 : 32;
        for (let x = offset; x < 256; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 32);
          ctx.stroke();
        }
      }
    } else {
      // Metal tile / profile / ondulin / ceramic waves & horizontal steps
      for (let x = 0; x < 256; x += 24) {
        const grad = ctx.createLinearGradient(x, 0, x + 24, 0);
        grad.addColorStop(0, "rgba(0,0,0,0.18)");
        grad.addColorStop(0.45, "rgba(255,255,255,0.16)");
        grad.addColorStop(1, "rgba(0,0,0,0.14)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, 24, 256);
      }
      if (materialId === "tile" || materialId === "ceramic") {
        for (let y = 0; y < 256; y += 42) {
          ctx.fillStyle = "rgba(0,0,0,0.24)";
          ctx.fillRect(0, y, 256, 4);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addBeamBetween(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  w: number,
  h: number,
  mat: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 0.02) return;
  const geo = new THREE.BoxGeometry(w, h, len);
  disposables.geometries.push(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.lookAt(b);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

export const Roof3DScene = React.forwardRef<Roof3DSceneHandle, Roof3DSceneProps>(
  ({ input, geometry, locale, layerMode, cameraPreset, presetTick }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [webglFailed, setWebglFailed] = useState(false);

    const threeRef = useRef<{
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      rootGroup: THREE.Group;
      rafId: number;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      captureImage: () => {
        const inst = threeRef.current;
        if (!inst) return null;
        try {
          inst.renderer.render(inst.scene, inst.camera);
          return inst.renderer.domElement.toDataURL("image/png");
        } catch {
          return null;
        }
      },
    }));

    // Initialize WebGL scene once
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setWebglFailed(true);
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(el.clientWidth || 520, el.clientHeight || 340);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.innerHTML = "";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        40,
        (el.clientWidth || 520) / Math.max(1, el.clientHeight || 340),
        0.1,
        300,
      );
      camera.position.set(11, 8.5, 12);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI / 2 - 0.04;
      controls.minDistance = 4;
      controls.maxDistance = 90;
      controls.target.set(0, WALL_H * 0.75, 0);

      // Clean studio 3-point lighting
      const hemi = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 1.15);
      scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xffffff, 1.55);
      sun.position.set(14, 22, 16);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 70;
      const d = 16;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.0005;
      scene.add(sun);

      const fill = new THREE.DirectionalLight(0xbfdbfe, 0.55);
      fill.position.set(-14, 9, -12);
      scene.add(fill);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      let rafId = 0;
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      threeRef.current = { renderer, scene, camera, controls, rootGroup, rafId };

      const ro = new ResizeObserver(() => {
        if (!el || !threeRef.current) return;
        const w = Math.max(200, el.clientWidth);
        const h = Math.max(200, el.clientHeight);
        threeRef.current.camera.aspect = w / h;
        threeRef.current.camera.updateProjectionMatrix();
        threeRef.current.renderer.setSize(w, h);
      });
      ro.observe(el);

      return () => {
        ro.disconnect();
        cancelAnimationFrame(rafId);
        controls.dispose();
        renderer.dispose();
        threeRef.current = null;
      };
    }, []);

    // Rebuild 3D meshes whenever roof parameters or layer mode change
    useEffect(() => {
      const inst = threeRef.current;
      if (!inst) return;
      const { rootGroup } = inst;

      const disposables: {
        geometries: THREE.BufferGeometry[];
        materials: THREE.Material[];
        textures: THREE.Texture[];
      } = { geometries: [], materials: [], textures: [] };

      // Clear previous meshes cleanly
      while (rootGroup.children.length > 0) {
        const child = rootGroup.children[0];
        rootGroup.remove(child);
      }

      const maxSpan = Math.max(input.length, input.width, 6);

      // Clean invisible shadow-catcher plane (no gray cylinder disk)
      const shadowGeo = new THREE.PlaneGeometry(maxSpan * 4, maxSpan * 4);
      shadowGeo.rotateX(-Math.PI / 2);
      const shadowMat = new THREE.ShadowMaterial({ opacity: 0.14 });
      disposables.geometries.push(shadowGeo);
      disposables.materials.push(shadowMat);
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.position.y = 0;
      shadowMesh.receiveShadow = true;
      rootGroup.add(shadowMesh);

      // Plinth foundation
      const plinthGeo = new THREE.BoxGeometry(input.width + 0.18, 0.35, input.length + 0.18);
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
      disposables.geometries.push(plinthGeo);
      disposables.materials.push(plinthMat);
      const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
      plinthMesh.position.y = 0.175;
      plinthMesh.castShadow = true;
      plinthMesh.receiveShadow = true;
      rootGroup.add(plinthMesh);

      // House walls (cream plaster)
      const wallGeo = new THREE.BoxGeometry(input.width, WALL_H - 0.35, input.length);
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 });
      disposables.geometries.push(wallGeo);
      disposables.materials.push(wallMat);
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.y = 0.35 + (WALL_H - 0.35) / 2;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      rootGroup.add(wallMesh);

      // Minimalist door & windows on front wall (+Z) for architectural scale
      const doorW = Math.min(0.95, input.width * 0.24);
      const doorH = 1.95;
      const doorGeo = new THREE.BoxGeometry(doorW, doorH, 0.06);
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
      disposables.geometries.push(doorGeo);
      disposables.materials.push(doorMat);
      const doorMesh = new THREE.Mesh(doorGeo, doorMat);
      doorMesh.position.set(0, 0.35 + doorH / 2, input.length / 2 + 0.02);
      rootGroup.add(doorMesh);

      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.18,
        metalness: 0.25,
      });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
      disposables.materials.push(glassMat, frameMat);

      if (input.width >= 3.6) {
        const winW = Math.min(1.15, input.width * 0.2);
        const winH = 1.15;
        const winGeo = new THREE.BoxGeometry(winW, winH, 0.05);
        disposables.geometries.push(winGeo);
        for (const sx of [-1, 1]) {
          const wm = new THREE.Mesh(winGeo, glassMat);
          wm.position.set(sx * (input.width * 0.31), 1.65, input.length / 2 + 0.02);
          rootGroup.add(wm);
        }
      }

      // Gable / shed triangular wall infills above WALL_H
      if (input.type === "gable" || input.type === "mansard" || input.type === "shed") {
        const shape = new THREE.Shape();
        const prof = geometry.profile;
        // Close interior wall top under roof profile
        const innerProf = prof.filter(([px]) => Math.abs(px) <= input.width / 2 + 0.01);
        const wallPts: [number, number][] = [
          [-input.width / 2, 0],
          ...innerProf.map(([px, pz]) => [px, Math.max(0, pz)] as [number, number]),
          [input.width / 2, 0],
        ];
        if (input.type === "shed") {
          const lowZ = Math.max(0, geometry.faces[0][0][2]);
          const highZ = Math.max(0, geometry.height);
          shape.moveTo(-input.width / 2, 0);
          shape.lineTo(-input.width / 2, lowZ);
          shape.lineTo(input.width / 2, highZ);
          shape.lineTo(input.width / 2, 0);
          shape.closePath();
        } else {
          shape.moveTo(wallPts[0][0], wallPts[0][1]);
          for (let k = 1; k < wallPts.length; k++) shape.lineTo(wallPts[k][0], wallPts[k][1]);
          shape.closePath();
        }
        const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: input.length, bevelEnabled: false });
        gableGeo.translate(0, WALL_H, -input.length / 2);
        disposables.geometries.push(gableGeo);
        const gableMesh = new THREE.Mesh(gableGeo, wallMat);
        gableMesh.castShadow = true;
        gableMesh.receiveShadow = true;
        rootGroup.add(gableMesh);
      }

      // Timber materials for Rafters / Framing
      const timberMat = new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.78 });
      const battenMat = new THREE.MeshStandardMaterial({ color: 0xe6b87d, roughness: 0.8 });
      disposables.materials.push(timberMat, battenMat);

      if (layerMode === "framing" || layerMode === "xray") {
        // Wall plates along top of walls
        const plateY = WALL_H + 0.04;
        addBeamBetween(
          rootGroup,
          new THREE.Vector3(-input.width / 2 + 0.06, plateY, -input.length / 2),
          new THREE.Vector3(-input.width / 2 + 0.06, plateY, input.length / 2),
          0.12,
          0.1,
          timberMat,
          disposables,
        );
        addBeamBetween(
          rootGroup,
          new THREE.Vector3(input.width / 2 - 0.06, plateY, -input.length / 2),
          new THREE.Vector3(input.width / 2 - 0.06, plateY, input.length / 2),
          0.12,
          0.1,
          timberMat,
          disposables,
        );

        // Ridge beam
        if (geometry.ridge > 0.05 && input.type !== "shed") {
          const halfR = geometry.ridge / 2;
          addBeamBetween(
            rootGroup,
            new THREE.Vector3(0, WALL_H + geometry.height - 0.06, -halfR),
            new THREE.Vector3(0, WALL_H + geometry.height - 0.06, halfR),
            0.12,
            0.16,
            timberMat,
            disposables,
          );
        }

        // Build sloped rafters & horizontal battens on each face
        geometry.faces.forEach((face) => {
          const pts = face.map(toVec3);
          if (pts.length === 4) {
            // Quad face: bottom edge pts[0]->pts[3] or pts[0]->pts[1] depending on orientation
            // Find the 2 lower vertices vs 2 upper vertices by Y
            const sorted = [...pts].sort((a, b) => a.y - b.y);
            const lows = sorted.slice(0, 2);
            const highs = sorted.slice(2, 4);
            // Match each low to nearest high along X/Z so rafters run cleanly up-slope
            if (lows[0].distanceTo(highs[0]) + lows[1].distanceTo(highs[1]) > lows[0].distanceTo(highs[1]) + lows[1].distanceTo(highs[0])) {
              highs.reverse();
            }
            const spanLen = lows[0].distanceTo(lows[1]);
            const steps = Math.max(3, Math.round(spanLen / 0.65));
            for (let s = 0; s <= steps; s++) {
              const t = s / steps;
              const a = new THREE.Vector3().lerpVectors(lows[0], lows[1], t);
              const b = new THREE.Vector3().lerpVectors(highs[0], highs[1], t);
              addBeamBetween(rootGroup, a, b, 0.06, 0.13, timberMat, disposables);
            }
            // Horizontal battens across the rafters
            const slopeLen = lows[0].distanceTo(highs[0]);
            const bSteps = Math.max(3, Math.round(slopeLen / 0.45));
            for (let bs = 0; bs <= bSteps; bs++) {
              const t = bs / bSteps;
              const a = new THREE.Vector3().lerpVectors(lows[0], highs[0], t);
              const b = new THREE.Vector3().lerpVectors(lows[1], highs[1], t);
              a.y += 0.07;
              b.y += 0.07;
              addBeamBetween(rootGroup, a, b, 0.07, 0.035, battenMat, disposables);
            }
          } else if (pts.length === 3) {
            // Hip triangle face: 2 lower corners + 1 apex
            const sorted = [...pts].sort((a, b) => a.y - b.y);
            const l0 = sorted[0];
            const l1 = sorted[1];
            const apex = sorted[2];
            const baseLen = l0.distanceTo(l1);
            const steps = Math.max(3, Math.round(baseLen / 0.7));
            for (let s = 0; s <= steps; s++) {
              const t = s / steps;
              const basePt = new THREE.Vector3().lerpVectors(l0, l1, t);
              addBeamBetween(rootGroup, basePt, apex, 0.06, 0.13, timberMat, disposables);
            }
            const bSteps = 4;
            for (let bs = 1; bs < bSteps; bs++) {
              const t = bs / bSteps;
              const a = new THREE.Vector3().lerpVectors(l0, apex, t);
              const b = new THREE.Vector3().lerpVectors(l1, apex, t);
              a.y += 0.07;
              b.y += 0.07;
              addBeamBetween(rootGroup, a, b, 0.07, 0.035, battenMat, disposables);
            }
          }
        });
      }

      // Roof Covering Panels
      if (layerMode === "roof" || layerMode === "xray") {
        const roofTex = createRoofTexture(input.roofColor, input.material);
        disposables.textures.push(roofTex);
        const isXray = layerMode === "xray";

        const roofMat = new THREE.MeshStandardMaterial({
          map: roofTex,
          roughness: input.material === "shingle" || input.material === "ceramic" ? 0.78 : 0.42,
          metalness: input.material === "tile" || input.material === "profile" || input.material === "standing_seam" ? 0.25 : 0.04,
          side: THREE.DoubleSide,
          transparent: isXray,
          opacity: isXray ? 0.42 : 1,
          depthWrite: !isXray,
        });
        disposables.materials.push(roofMat);

        const capMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(input.roofColor).multiplyScalar(0.82),
          roughness: 0.45,
          metalness: 0.25,
          transparent: isXray,
          opacity: isXray ? 0.55 : 1,
        });
        disposables.materials.push(capMat);

        geometry.faces.forEach((face) => {
          const verts = face.map((pt) => {
            const v = toVec3(pt);
            v.y += isXray ? 0.11 : 0.08;
            return v;
          });

          const positions: number[] = [];
          const uvs: number[] = [];
          const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
            positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
            uvs.push(a.x * 0.25, a.z * 0.25, b.x * 0.25, b.z * 0.25, c.x * 0.25, c.z * 0.25);
          };

          if (verts.length === 4) {
            pushTri(verts[0], verts[1], verts[2]);
            pushTri(verts[0], verts[2], verts[3]);
          } else if (verts.length === 3) {
            pushTri(verts[0], verts[1], verts[2]);
          }

          const fGeo = new THREE.BufferGeometry();
          fGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
          fGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
          fGeo.computeVertexNormals();
          disposables.geometries.push(fGeo);

          const mesh = new THREE.Mesh(fGeo, roofMat);
          mesh.castShadow = !isXray;
          mesh.receiveShadow = true;
          rootGroup.add(mesh);

          // Crisp fascia edge beams on roof perimeter
          if (!isXray) {
            for (let k = 0; k < verts.length; k++) {
              addBeamBetween(
                rootGroup,
                verts[k],
                verts[(k + 1) % verts.length],
                0.07,
                0.08,
                capMat,
                disposables,
              );
            }
          }
        });

        // Subtle blue waterproof membrane underlayer in X-Ray mode
        if (isXray) {
          const memMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          disposables.materials.push(memMat);
          geometry.faces.forEach((face) => {
            const verts = face.map((pt) => {
              const v = toVec3(pt);
              v.y += 0.055;
              return v;
            });
            const pos: number[] = [];
            const pushT = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) =>
              pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
            if (verts.length === 4) {
              pushT(verts[0], verts[1], verts[2]);
              pushT(verts[0], verts[2], verts[3]);
            } else if (verts.length === 3) {
              pushT(verts[0], verts[1], verts[2]);
            }
            const mGeo = new THREE.BufferGeometry();
            mGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
            mGeo.computeVertexNormals();
            disposables.geometries.push(mGeo);
            rootGroup.add(new THREE.Mesh(mGeo, memMat));
          });
        }
      }

      return () => {
        disposables.geometries.forEach((g) => g.dispose());
        disposables.materials.forEach((m) => m.dispose());
        disposables.textures.forEach((t) => t.dispose());
      };
    }, [input, geometry, layerMode]);

    // Update camera smoothly when camera preset changes or building size resets significantly
    useEffect(() => {
      const inst = threeRef.current;
      if (!inst) return;
      const dist = Math.max(input.length, input.width, 6) * 1.45;
      const centerY = WALL_H + geometry.height * 0.35;
      inst.controls.target.set(0, centerY, 0);

      if (cameraPreset === "top") {
        inst.camera.position.set(0.01, dist * 1.35 + WALL_H, 0.01);
      } else if (cameraPreset === "side") {
        inst.camera.position.set(dist * 1.25, WALL_H + geometry.height * 0.55, 0.01);
      } else {
        inst.camera.position.set(dist * 0.85, dist * 0.68 + WALL_H * 0.5, dist * 0.92);
      }
      inst.controls.update();
    }, [cameraPreset, presetTick, input.length, input.width, geometry.height]);

    if (webglFailed) {
      return <RoofView input={input} geometry={geometry} locale={locale} />;
    }

    return (
      <div
        ref={containerRef}
        className="w-full h-[290px] sm:h-[330px] rounded-xl overflow-hidden cursor-grab active:cursor-grabbing"
        aria-label="3D roof visualizer"
      />
    );
  },
);

Roof3DScene.displayName = "Roof3DScene";
