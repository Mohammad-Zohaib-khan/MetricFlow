'use client';
import { Loading } from '@umami/react-zen';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { setClientAuthToken } from '@/lib/client';

function isSafeRedirectUrl(url: string): boolean {
  // Must start with a single slash (relative path)
  // Block protocol handlers (javascript:, data:, etc.) and protocol-relative URLs (//)
  return url.startsWith('/') && !url.startsWith('//') && !url.includes(':');
}

export function SSOPage() {
  const router = useRouter();
  const search = useSearchParams();
  const url = search.get('url');
  const queryToken = search.get('token');

  useEffect(() => {
    const token = queryToken || new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (url && token) {
      if (!isSafeRedirectUrl(url)) {
        router.push('/');
        return;
      }

      setClientAuthToken(token);
      router.replace(url);
    }
  }, [router, url, queryToken]);

  return <Loading placement="absolute" />;
}
