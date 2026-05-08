'use client';
import { useEffect, useRef } from 'react';

export default function ThreeHero() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let animId;
    let renderer, scene, camera;

    (async () => {
      const THREE = await import('three');

      const W = mountRef.current.clientWidth;
      const H = mountRef.current.clientHeight;

      // Scene
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
      camera.position.z = 5;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      mountRef.current?.appendChild(renderer.domElement);

      // Floating particles — warm golden tones
      const geo = new THREE.BufferGeometry();
      const count = 800;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const palette = [
        new THREE.Color('#f59e0b'),
        new THREE.Color('#ef4444'),
        new THREE.Color('#f97316'),
        new THREE.Color('#fbbf24'),
        new THREE.Color('#ffffff'),
      ];
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
        const c = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const mat = new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.8 });
      const points = new THREE.Points(geo, mat);
      scene.add(points);

      // Floating torus rings
      const ringMat = new THREE.MeshBasicMaterial({ color: '#f59e0b', wireframe: true, transparent: true, opacity: 0.15 });
      const rings = [1.2, 2.0, 2.8].map((r, i) => {
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 16, 60), ringMat);
        mesh.rotation.x = Math.PI / (3 + i);
        scene.add(mesh);
        return mesh;
      });

      // Mouse parallax
      let mx = 0, my = 0;
      const onMouse = (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = -(e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('mousemove', onMouse);

      // Animate
      const clock = new THREE.Clock();
      const animate = () => {
        animId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        points.rotation.y = t * 0.04;
        points.rotation.x = t * 0.02;
        rings.forEach((r, i) => {
          r.rotation.z = t * (0.1 + i * 0.05);
          r.rotation.x = t * 0.07 + i;
        });
        camera.position.x += (mx * 0.5 - camera.position.x) * 0.05;
        camera.position.y += (my * 0.3 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
      };
      animate();

      // Resize
      const onResize = () => {
        if (!mountRef.current) return;
        const W2 = mountRef.current.clientWidth;
        const H2 = mountRef.current.clientHeight;
        camera.aspect = W2 / H2;
        camera.updateProjectionMatrix();
        renderer.setSize(W2, H2);
      };
      window.addEventListener('resize', onResize);

      return () => {
        window.removeEventListener('mousemove', onMouse);
        window.removeEventListener('resize', onResize);
      };
    })();

    return () => {
      cancelAnimationFrame(animId);
      renderer?.dispose();
      if (mountRef.current && renderer?.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" />;
}
