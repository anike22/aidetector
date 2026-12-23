import { useEffect, useRef } from 'react';
import { mountMediaCheck } from './mediaIntegrity';

export default function AIVoiceDetector() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mountMediaCheck(host.current!, 'voice'), []);
  return <div ref={host} />;
}
