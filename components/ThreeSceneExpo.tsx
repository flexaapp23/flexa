import { Canvas, useFrame } from '@react-three/fiber/native';
import React, { Suspense, useRef, useState } from 'react';
import { ActivityIndicator, PanResponder, StyleSheet, View } from 'react-native';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

type Props = {
  modelUrl?: string;
  style?: any;
};

function RotatingPlaceholder() {
  const ref = useRef<any>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.6;
  });
  return (
    <mesh ref={ref}>
      <boxGeometry args={[0.8, 0.8, 0.8]} />
      <meshStandardMaterial color={0x3b82f6} />
    </mesh>
  );
}

function Model({ url, rotationRef, onLoaded }: { url: string; rotationRef: React.RefObject<{ x: number; y: number }>; onLoaded?: () => void }) {
  const [gltf, setGltf] = useState<any>(null);
  const [error, setError] = useState<any>(null);
  const ref = useRef<any>(null);

  React.useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        // Try to read headers to help debug platform header issues
        try {
          const headResp = await fetch(url, { method: 'HEAD' });
          console.log('GLB HEAD content-type:', headResp.headers?.get('content-type'));
        } catch (e) {
          console.warn('HEAD request failed (this is expected on some hosts):', e);
        }

        const loader = new GLTFLoader();
        loader.load(
          url,
          (loaded: any) => {
            if (!mounted) return;
            setGltf(loaded);
            if (onLoaded) onLoaded();
          },
          undefined,
          (err: any) => {
            console.error('GLTFLoader failed to load model:', err);
            if (!mounted) return;
            setError(err);
          }
        );
      } catch (e) {
        console.error('Error while loading GLTF model:', e);
        if (!mounted) return;
        setError(e);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [url, onLoaded]);

  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y = rotationRef.current?.y ?? ref.current.rotation.y;
      ref.current.rotation.x = rotationRef.current?.x ?? ref.current.rotation.x;
    }
  });

  if (error) {
    // Fallback to a simple placeholder so the app doesn't crash and we can see logs
    return <RotatingPlaceholder />;
  }

  if (!gltf) return null;

  return <primitive ref={ref} object={gltf.scene} />;
}

export default function ThreeSceneExpo({ modelUrl, style }: Props) {
  const defaultModel = modelUrl || 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb';
  const [loading, setLoading] = useState<boolean>(true);
  const rotation = useRef({ x: 0, y: 0 });
  const startRotation = useRef({ x: 0, y: 0 });

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      startRotation.current = { ...rotation.current };
    },
    onPanResponderMove: (_, gesture) => {
      const sensitivity = 0.01;
      rotation.current.y = startRotation.current.y - gesture.dx * sensitivity;
      rotation.current.x = startRotation.current.x - gesture.dy * sensitivity;
    },
    onPanResponderRelease: () => {},
  });

  return (
    <View style={[styles.container, style]} {...pan.panHandlers}>
      <Canvas style={styles.canvas} camera={{ position: [0, 0, 2.5], fov: 75 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 5, 5]} intensity={0.6} />
        <Suspense fallback={<RotatingPlaceholder />}>
          <Model url={defaultModel} rotationRef={rotation} onLoaded={() => setLoading(false)} />
        </Suspense>
      </Canvas>
      {loading && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <ActivityIndicator testID="three-loading" style={styles.loader} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 200, minWidth: 200 },
  canvas: { flex: 1 },
  loader: { position: 'absolute', alignSelf: 'center', top: '45%' },
});