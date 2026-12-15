"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Escena 3D del pie humano que gira en el hero de la portada.
 * Modelo «Human Foot Model» (CC0 1.0, dominio público, mint.gg) servido desde
 * `/modelos/pie-humano.glb`. Se trata como una pieza de museo: material porcelana,
 * luz de estudio y giro continuo de pedestal. Se pausa fuera de pantalla, con la
 * pestaña oculta y con `prefers-reduced-motion` (un solo cuadro estático).
 * El canvas es decorativo: el contenido equivalente va en texto alrededor.
 */
export function EscenaPie() {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(() => setFallo(true));
      return;
    }

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.display = "block";
    contenedor.appendChild(renderer.domElement);

    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camara.position.set(0, 0.42, 4.35);
    camara.lookAt(0, 0, 0);

    // Luz de estudio: ambient suave, clave principal y contraluz verde institucional.
    escena.add(new THREE.AmbientLight(0xffffff, 0.62));
    const luzClave = new THREE.DirectionalLight(0xffffff, 2.6);
    luzClave.position.set(2, 3, 4);
    escena.add(luzClave);
    const contraluz = new THREE.DirectionalLight(0xc9e4d2, 0.85);
    contraluz.position.set(-3, 1, -2);
    escena.add(contraluz);
    const relleno = new THREE.DirectionalLight(0xf5ead6, 0.4);
    relleno.position.set(0, -2, 3);
    escena.add(relleno);

    const grupo = new THREE.Group();
    escena.add(grupo);

    // El modelo crudo mide ~1.9 en su eje largo: normalizado queda de 1.9 unidades
    // y el factorEncuadre (recalculado en cada medición) lo adapta al frustum visible.
    let escalaNormalizada = 1;

    let modelo: THREE.Object3D | null = null;
    let cuadro = 0;
    let visible = true;
    let destrozo = false;

    let factorEncuadre = 1;
    const medir = () => {
      const ancho = contenedor.clientWidth;
      const alto = contenedor.clientHeight;
      if (ancho === 0 || alto === 0) return;
      renderer.setSize(ancho, alto);
      camara.aspect = ancho / alto;
      camara.updateProjectionMatrix();
      // Tamaño visible del mundo a la distancia del modelo: el pie escala para
      // ocupar el 72% del lado menor (alto o ancho) con aire en todos los giros.
      const distancia = camara.position.z;
      const altoVisible = 2 * distancia * Math.tan((camara.fov * Math.PI) / 360);
      const anchoVisible = altoVisible * camara.aspect;
      factorEncuadre = (Math.min(altoVisible, anchoVisible) * 0.82) / 1.9;
      if (modelo) modelo.scale.setScalar(escalaNormalizada * factorEncuadre);
    };
    medir();
    const observadorMedida = new ResizeObserver(medir);
    observadorMedida.observe(contenedor);

    const observadorVisibilidad = new IntersectionObserver(
      (entradas) => {
        visible = entradas[0]?.isIntersecting ?? true;
      },
      { rootMargin: "80px" },
    );
    observadorVisibilidad.observe(contenedor);

    let instantePrevio = performance.now();
    const animar = (ahora: number) => {
      cuadro = requestAnimationFrame(animar);
      if (!visible || document.hidden) {
        instantePrevio = ahora;
        return;
      }
      const delta = Math.min((ahora - instantePrevio) / 1000, 0.1);
      instantePrevio = ahora;
      const tiempo = ahora / 1000;
      if (modelo) {
        // Pedestal de museo: giro continuo completo con una flotación apenas perceptible.
        modelo.rotation.y += delta * 0.45;
        grupo.position.y = Math.sin(tiempo * 0.9) * 0.045;
      }
      renderer.render(escena, camara);
    };

    new GLTFLoader().load(
      "/modelos/pie-humano.glb",
      (gltf) => {
        if (destrozo) return;
        modelo = gltf.scene;
        const porcelana = new THREE.MeshStandardMaterial({
          color: 0xeae3d3,
          roughness: 0.32,
          metalness: 0.05,
        });
        modelo.traverse((nodo) => {
          if ((nodo as THREE.Mesh).isMesh) {
            const malla = nodo as THREE.Mesh;
            malla.material = porcelana;
            malla.castShadow = false;
            malla.receiveShadow = false;
          }
        });
        // Normalizar la escala al alto del encuadre y centrar en el origen.
        {
          const cajaCruda = new THREE.Box3().setFromObject(modelo);
          const tamanoCrudo = new THREE.Vector3();
          cajaCruda.getSize(tamanoCrudo);
          escalaNormalizada = 1.9 / Math.max(tamanoCrudo.x, tamanoCrudo.y, tamanoCrudo.z);
        }
        modelo.scale.setScalar(escalaNormalizada * factorEncuadre);
        const cajaAjustada = new THREE.Box3().setFromObject(modelo);
        const centro = new THREE.Vector3();
        cajaAjustada.getCenter(centro);
        modelo.position.sub(centro);
        modelo.rotation.y = 0.5;
        modelo.rotation.x = 0.08;
        modelo.rotation.z = 0.38;
        grupo.add(modelo);

        medir();
        if (movimientoReducido) {
          renderer.render(escena, camara);
        } else {
          cuadro = requestAnimationFrame(animar);
        }
      },
      undefined,
      () => {
        queueMicrotask(() => setFallo(true));
      },
    );

    return () => {
      destrozo = true;
      cancelAnimationFrame(cuadro);
      observadorMedida.disconnect();
      observadorVisibilidad.disconnect();
      grupo.traverse((nodo) => {
        const malla = nodo as THREE.Mesh;
        if (malla.isMesh) {
          malla.geometry?.dispose();
          const material = malla.material as THREE.Material | THREE.Material[];
          if (Array.isArray(material)) material.forEach((m) => m.dispose());
          else material?.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (fallo) return null;

  return <div ref={contenedorRef} className="absolute inset-0" aria-hidden="true" />;
}
