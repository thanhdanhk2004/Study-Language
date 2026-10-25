"use client";

import { useEffect, useRef } from "react";
import type { AvatarProps } from "./types";

type VrmAvatarProps = AvatarProps & { modelUrl: string };

/** 3D avatar driven by a .vrm model: lip-sync through the "aa" expression, plus blinking, breathing and head poses. */
export default function VrmAvatar({ modelUrl, state, getLevel, onError, onReady }: VrmAvatarProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stateRef = useRef(state);
    const getLevelRef = useRef(getLevel);
    const onErrorRef = useRef(onError);
    const onReadyRef = useRef(onReady);

    useEffect(() => {
        stateRef.current = state;
        getLevelRef.current = getLevel;
        onErrorRef.current = onError;
        onReadyRef.current = onReady;
    }, [state, getLevel, onError, onReady]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let disposed = false;
        let cleanup: (() => void) | undefined;

        async function setup(host: HTMLDivElement) {
            const THREE = await import("three");
            const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
            const { VRMLoaderPlugin, VRMUtils } = await import("@pixiv/three-vrm");
            if (disposed) return;

            const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.domElement.style.display = "block";
            host.appendChild(renderer.domElement);

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
            const keyLight = new THREE.DirectionalLight(0xffffff, Math.PI * 0.9);
            keyLight.position.set(1, 1.5, 2);
            scene.add(keyLight, new THREE.AmbientLight(0xffffff, 0.9));

            const resize = () => {
                const width = host.clientWidth || 1;
                const height = host.clientHeight || 1;
                renderer.setSize(width, height, false);
                renderer.domElement.style.width = "100%";
                renderer.domElement.style.height = "100%";
                camera.aspect = width / height;
                camera.updateProjectionMatrix();
            };
            const observer = new ResizeObserver(resize);
            observer.observe(host);
            resize();

            const loader = new GLTFLoader();
            loader.register((parser) => new VRMLoaderPlugin(parser));

            let vrm: import("@pixiv/three-vrm").VRM | null = null;
            let frame = 0;

            const teardown = () => {
                cancelAnimationFrame(frame);
                observer.disconnect();
                if (vrm) {
                    scene.remove(vrm.scene);
                    VRMUtils.deepDispose(vrm.scene);
                }
                renderer.dispose();
                renderer.domElement.remove();
            };

            try {
                const gltf = await loader.loadAsync(modelUrl);
                if (disposed) {
                    teardown();
                    return;
                }
                vrm = gltf.userData.vrm as import("@pixiv/three-vrm").VRM;
                VRMUtils.removeUnnecessaryVertices(gltf.scene);
                VRMUtils.rotateVRM0(vrm);
                scene.add(vrm.scene);
            } catch {
                teardown();
                if (!disposed) onErrorRef.current?.();
                return;
            }

            const humanoid = vrm.humanoid;
            const head = humanoid.getNormalizedBoneNode("head");
            const neck = humanoid.getNormalizedBoneNode("neck");
            const spine = humanoid.getNormalizedBoneNode("spine");
            const chest = humanoid.getNormalizedBoneNode("chest") ?? spine;
            const leftArm = humanoid.getNormalizedBoneNode("leftUpperArm");
            const rightArm = humanoid.getNormalizedBoneNode("rightUpperArm");
            const leftForeArm = humanoid.getNormalizedBoneNode("leftLowerArm");
            const rightForeArm = humanoid.getNormalizedBoneNode("rightLowerArm");

            // Models load in a T-pose: lower the arms so the character looks relaxed.
            if (leftArm) leftArm.rotation.z = -1.15;
            if (rightArm) rightArm.rotation.z = 1.15;
            if (leftForeArm) leftForeArm.rotation.z = -0.15;
            if (rightForeArm) rightForeArm.rotation.z = 0.15;

            // Frame the head and shoulders, based on where the head actually is in this model.
            vrm.scene.updateMatrixWorld(true);
            const headPosition = new THREE.Vector3(0, 1.4, 0);
            head?.getWorldPosition(headPosition);
            const lookAt = new THREE.Vector3(0, headPosition.y - 0.1, 0);
            camera.position.set(0, lookAt.y + 0.03, 1.25);
            camera.lookAt(lookAt);

            onReadyRef.current?.();

            const clock = new THREE.Clock();
            let blinkAt = 2 + Math.random() * 3;
            let blinkStart = -1;
            let mouth = 0;
            let tilt = 0;
            let pitch = 0;

            const animate = () => {
                frame = requestAnimationFrame(animate);
                const delta = clock.getDelta();
                const t = clock.elapsedTime;
                const current = stateRef.current;
                const level = getLevelRef.current();

                const expressions = vrm!.expressionManager;
                if (expressions) {
                    const targetMouth = current === "speaking" ? Math.min(1, level * 1.4) : 0;
                    mouth += (targetMouth - mouth) * 0.5;
                    expressions.setValue("aa", mouth);

                    if (blinkStart < 0 && t >= blinkAt) blinkStart = t;
                    let blink = 0;
                    if (blinkStart >= 0) {
                        const progress = (t - blinkStart) / 0.18;
                        if (progress >= 1) {
                            blinkStart = -1;
                            blinkAt = t + 2 + Math.random() * 3;
                        } else {
                            blink = Math.sin(progress * Math.PI);
                        }
                    }
                    expressions.setValue("blink", blink);
                    expressions.setValue("happy", current === "speaking" ? 0.25 : 0.1);
                }

                const targetTilt = current === "listening" ? 0.09 : current === "thinking" ? -0.07 : 0;
                const targetPitch = current === "thinking" ? -0.08 : current === "speaking" ? level * 0.06 : 0;
                tilt += (targetTilt - tilt) * 0.08;
                pitch += (targetPitch - pitch) * 0.15;
                if (head) {
                    head.rotation.z = tilt + Math.sin(t * 0.8) * 0.015;
                    head.rotation.x = pitch;
                    head.rotation.y = Math.sin(t * 0.5) * 0.04;
                }
                if (neck) neck.rotation.y = Math.sin(t * 0.5) * 0.02;
                const breath = Math.sin(t * 1.6) * 0.012;
                if (chest) chest.rotation.x = breath;
                if (spine) spine.rotation.z = Math.sin(t * 0.7) * 0.01;

                vrm!.update(delta);
                renderer.render(scene, camera);
            };
            animate();

            cleanup = teardown;
        }

        setup(container).catch(() => {
            if (!disposed) onErrorRef.current?.();
        });

        return () => {
            disposed = true;
            cleanup?.();
        };
    }, [modelUrl]);

    return <div ref={containerRef} className="h-full w-full" />;
}
