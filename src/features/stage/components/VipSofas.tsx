'use client';

import React, { useMemo } from 'react';
import { VipGuest } from '@shared/contracts/events';
import { useGiftStore } from '../store/useGiftStore';
import { calculateVipSeating } from '../utils/vip-sofas';
import { VipSofaSeat } from './VipSofaSeat';

export interface VipSofasProps {
  guests?: VipGuest[] | undefined;
}

/**
 * 3D VIP Spectator Sofas (Top 4 Gifters)
 * Placed symmetrically along the left and right flanks of the central stage.
 */
export const VipSofas: React.FC<VipSofasProps> = ({ guests: propsGuests }) => {
  const storeGuests = useGiftStore((s) => s.vipGuests);
  const activeGuests = propsGuests ?? storeGuests;

  const seating = useMemo(() => {
    return calculateVipSeating(
      activeGuests.map((g) => ({
        userId: g.userId,
        userName: g.userName,
        totalCoins: g.totalCoins,
        avatarUrl: g.avatarUrl,
      }))
    );
  }, [activeGuests]);

  return (
    <group name="vip-sofas-group">
      {seating.map((guest) => (
        <VipSofaSeat key={`vip-sofa-slot-${guest.slot}`} guest={guest} />
      ))}
    </group>
  );
};

