'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.push('/login'), 1500);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <main className="splash">
      <div className="splash-inner">
        <img src="/img/logo.png" alt="Redinplan" className="logo" />
      </div>
    </main>
  )
}
