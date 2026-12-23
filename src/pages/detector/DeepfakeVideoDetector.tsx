import { useEffect, useRef } from 'react';
import { mountMediaCheck } from './mediaIntegrity';

export default function DeepfakeVideoDetector() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mountMediaCheck(host.current!, 'deepfake_video'), []);
  return <div ref={host} />;
}
