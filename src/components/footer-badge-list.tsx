import type { CSSProperties } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { DEFAULT_FOOTER_BADGES } from '@/features/footer-badges/defaults';
import type { FooterBadge } from '@/features/footer-badges/types';
import { parseStoredFooterBadges } from '@/features/footer-badges/validation';

import { cn } from '@/lib/utils';
import { usePublicConfig } from '@/hooks/use-public-config';
import { FooterBadgeLink } from '@/components/footer-badge-link';

const rootRoute = getRouteApi('__root__');

export function FooterBadgeList({
  className,
  additionalBadges = [],
}: {
  className?: string;
  additionalBadges?: readonly FooterBadge[];
}) {
  const { data } = usePublicConfig();
  const ssrStored = rootRoute.useLoaderData({ select: (d) => d.footerBadges });
  const stored = data ? data.footer_badges : (ssrStored ?? undefined);
  const configuredBadges =
    stored === undefined
      ? DEFAULT_FOOTER_BADGES
      : parseStoredFooterBadges(stored);
  const badges = [...additionalBadges, ...configuredBadges];

  if (badges.length === 0) return null;

  return (
    <div
      className={cn('footer-badge-marquee w-full min-w-0', className)}
      style={
        {
          '--footer-badge-duration': `${Math.max(30, badges.length * 5)}s`,
        } as CSSProperties
      }
    >
      <div className="footer-badge-marquee-track">
        {[false, true].map((hidden) => (
          <div
            key={String(hidden)}
            className="footer-badge-marquee-group"
            aria-hidden={hidden || undefined}
          >
            {badges.map((badge) => (
              <FooterBadgeLink
                key={`${badge.href}:${badge.src ?? badge.text}`}
                badge={badge}
                hidden={hidden}
                className="inline-flex h-11 w-40 shrink-0 items-center justify-center rounded-sm text-sm transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current sm:h-[52px] sm:w-[190px]"
                imageClassName="block max-h-full w-auto max-w-full object-contain"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
