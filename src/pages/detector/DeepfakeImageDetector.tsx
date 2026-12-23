import { useEffect, useRef } from 'react';
import { mountMediaCheck } from './mediaIntegrity';

export default function DeepfakeImageDetector() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mountMediaCheck(host.current!, 'deepfake_image'), []);
  return <div ref={host} />;
}
