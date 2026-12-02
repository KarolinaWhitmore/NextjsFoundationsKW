"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const BACKGROUND = 0x0f0e47;

// Periodic Perlin noise by Stefan Gustavson (MIT). The original point-cloud
// sphere used this to push each dot along its normal.
const VERTEX_SHADER = /* glsl */ `
uniform float time;
attribute float size;
varying float vNoise;

vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

vec3 fade(vec3 t) {
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float pnoise(vec3 P, vec3 rep) {
  vec3 Pi0 = mod(floor(P), rep);
  vec3 Pi1 = mod(Pi0 + vec3(1.0), rep);
  Pi0 = mod289(Pi0);
  Pi1 = mod289(Pi1);
  vec3 Pf0 = fract(P);
  vec3 Pf1 = Pf0 - vec3(1.0);
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 * (1.0 / 7.0);
  vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(0.0, gx0) - 0.5);
  gy0 -= sz0 * (step(0.0, gy0) - 0.5);

  vec4 gx1 = ixy1 * (1.0 / 7.0);
  vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(0.0, gx1) - 0.5);
  gy1 -= sz1 * (step(0.0, gy1) - 0.5);

  vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
  vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
  vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
  vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
  vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
  vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
  vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
  vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(
    dot(g000, g000),
    dot(g010, g010),
    dot(g100, g100),
    dot(g110, g110)
  ));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;

  vec4 norm1 = taylorInvSqrt(vec4(
    dot(g001, g001),
    dot(g011, g011),
    dot(g101, g101),
    dot(g111, g111)
  ));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 fadeXYZ = fade(Pf0);
  vec4 nz = mix(
    vec4(n000, n100, n010, n110),
    vec4(n001, n101, n011, n111),
    fadeXYZ.z
  );
  vec2 nyz = mix(nz.xy, nz.zw, fadeXYZ.y);
  float nxyz = mix(nyz.x, nyz.y, fadeXYZ.x);
  return 2.2 * nxyz;
}

float turbulence(vec3 p) {
  float power = 2.0;
  return -0.5 + abs(pnoise(p * power, vec3(10.0)) / power);
}

void main() {
  float noise = -1.0 * turbulence(0.5 * normalize(position) + time);
  float lowFrequency = 5.0 * pnoise(0.05 * position, vec3(100.0));
  float displacement = (-10.0 * noise) + lowFrequency;
  vec3 nextPosition = position + normalize(position) * displacement;

  vec4 mvPosition = modelViewMatrix * vec4(nextPosition, 1.0);
  gl_PointSize = size * (480.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
  vNoise = noise;
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform sampler2D pointTexture;
varying float vNoise;

void main() {
  float red = (1.0 - 2.0 * vNoise) * 2.0;
  float blue = (1.0 - vNoise) * 1.5;
  vec3 color = vec3(red, 0.0, blue);
  gl_FragColor = vec4(color, 1.0) * texture2D(pointTexture, gl_PointCoord);
  if (gl_FragColor.a < 0.35) discard;
}
`;

function createCircleTexture() {
  const resolution = 64;
  const canvas = document.createElement("canvas");
  canvas.width = resolution;
  canvas.height = resolution;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not create the point sprite");
  }

  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(resolution / 2, resolution / 2, resolution / 2, 0, Math.PI * 2);
  context.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function ParticleField({
  contained = false,
  fit = "viewport",
}: {
  contained?: boolean;
  fit?: "viewport" | "parent";
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const sizeOf = () => {
      const fillsParent = contained || fit === "parent";
      const width = fillsParent ? container.clientWidth : window.innerWidth;
      const height = fillsParent ? container.clientHeight : window.innerHeight;
      return {
        width: Math.max(width, 1),
        height: Math.max(height, 1),
      };
    };

    const initialSize = sizeOf();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialSize.width, initialSize.height);
    const useBlackBackground = contained || fit === "parent";
    renderer.setClearColor(useBlackBackground ? 0x000000 : BACKGROUND, 1);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      initialSize.width / initialSize.height,
      1,
      10000
    );
    camera.position.set(contained ? 48 : 52, 8, contained ? 22 : 24);
    camera.lookAt(0, 0, 0);
    scene.add(camera);

    const geometry = new THREE.IcosahedronGeometry(20, 24);
    const positions = geometry.getAttribute("position");
    const sizes = new Float32Array(positions.count);
    sizes.fill(1.15);
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const texture = createCircleTexture();
    const uniforms = {
      time: { value: 0 },
      pointTexture: { value: texture },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      alphaTest: 0.35,
    });

    const sphere = new THREE.Points(geometry, material);
    sphere.rotation.set(0, Math.PI, 0);
    scene.add(sphere);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.rotateSpeed = 0.5;
    controls.dampingFactor = 0.25;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let frame = 0;

    const renderFrame = () => {
      controls.update();
      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      controls.autoRotate = false;
      renderFrame();
    } else {
      const loop = () => {
        uniforms.time.value += 0.0025;
        renderFrame();
        frame = window.requestAnimationFrame(loop);
      };
      frame = window.requestAnimationFrame(loop);
    }

    const onResize = () => {
      const { width, height } = sizeOf();
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const fillsParent = contained || fit === "parent";
    const resizeObserver = fillsParent ? new ResizeObserver(onResize) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", onResize);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      controls.dispose();
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [contained, fit]);

  return (
    <div
      ref={containerRef}
      className={
        contained || fit === "parent"
          ? "h-full w-full bg-black"
          : "fixed inset-0 z-0 bg-[#0f0e47]"
      }
      aria-hidden="true"
    />
  );
}
