'use client';

import { useEffect, useState } from 'react';

export interface AvatarUser {
  first_name: string;
  last_name: string;
  profile_picture?: string | null;
  email?: string;
}

const SIZE: Record<string, { wrap: string; text: string }> = {
  xs: { wrap: 'w-5 h-5',   text: 'text-[8px]'  },
  sm: { wrap: 'w-7 h-7',   text: 'text-[10px]' },
  md: { wrap: 'w-8 h-8',   text: 'text-[11px]' },
  lg: { wrap: 'w-12 h-12', text: 'text-[16px]' },
};

// Module-level cache so each email is only hashed once
const gravatarCache = new Map<string, string>();

async function gravatarUrl(email: string): Promise<string> {
  if (gravatarCache.has(email)) return gravatarCache.get(email)!;
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(email.trim().toLowerCase()),
  );
  const hex = Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  const url = `https://www.gravatar.com/avatar/${hex}?d=404&s=200`;
  gravatarCache.set(email, url);
  return url;
}

export function UserAvatar({
  user,
  size = 'sm',
  className = '',
}: {
  user: AvatarUser;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const { wrap, text } = SIZE[size];
  const initials =
    `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || '?';
  const title = `${user.first_name} ${user.last_name}`.trim();

  const [gravatar, setGravatar] = useState<string | null>(null);
  const [imgError, setImgError]   = useState(false);

  useEffect(() => {
    setImgError(false);
    if (user.profile_picture || !user.email) return;
    let cancelled = false;
    gravatarUrl(user.email).then(url => { if (!cancelled) setGravatar(url); });
    return () => { cancelled = true; };
  }, [user.profile_picture, user.email]);

  const src = user.profile_picture
    ? `/api/attachments/${user.profile_picture}/download/?inline=true`
    : gravatar;

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={initials}
        title={title}
        className={`${wrap} rounded-full object-cover shrink-0 ${className}`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div
      title={title}
      className={`${wrap} rounded-full bg-[#5B6AF0] flex items-center justify-center text-white ${text} font-bold shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
}
