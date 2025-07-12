'use client';

import * as React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CharacterSilhouetteIcon } from '@/components/icons';
import { ScrollArea } from '@/components/ui/scroll-area';
import { gearData, GEAR_SLOTS } from '@/lib/gear-data';
import type { CharacterConfiguration, GearSlot, GearItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CharacterDisplayProps {
  config: CharacterConfiguration;
  onGearSelect: (slot: GearSlot, item: GearItem | undefined) => void;
}

const slotPositions: { [key in GearSlot]: { top?: string; left?: string; right?: string; bottom?: string; transform?: string } } = {
  Headgear: { top: '0%', left: '50%', transform: 'translateX(-50%)' },
  Hair: { top: '10%', left: '50%', transform: 'translateX(-50%)' },
  Face: { top: '22%', left: '50%', transform: 'translateX(-50%)' },
  Neck: { top: '34%', left: '50%', transform: 'translateX(-50%)' },
  Chest: { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
  Belt: { top: '65%', left: '50%', transform: 'translateX(-50%)' },
  Legs: { top: '80%', left: '50%', transform: 'translateX(-50%)' },
  Boots: { bottom: '0%', left: '50%', transform: 'translateX(-50%)' },
  Arms: { top: '48%', left: '20%', transform: 'translateY(-50%)' },
  Gloves: { top: '65%', left: '15%', transform: 'translateY(-50%)' },
  Extra: { top: '20%', right: '10%' },
};

const mobileSlotPositions: { [key in GearSlot]: number } = {
  Headgear: 1, Hair: 2, Face: 3, Neck: 4, Chest: 5, Arms: 6, Gloves: 7, Belt: 8, Legs: 9, Boots: 10, Extra: 11,
}

const GearSlotButton = ({ slot, onGearSelect, selectedItem }: { slot: GearSlot, onGearSelect: (slot: GearSlot, item: GearItem | undefined) => void, selectedItem?: GearItem }) => (
  <Popover>
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        className={cn(
          "w-28 text-xs transition-all duration-300 hover:bg-accent hover:shadow-glow hover:scale-105",
          "border-2 border-primary/50 bg-card/80 backdrop-blur-sm",
          selectedItem && "bg-primary/80 text-primary-foreground border-primary"
        )}
        title={selectedItem?.name || `Select ${slot}`}
      >
        <span className="font-bold">{slot}</span>
      </Button>
    </PopoverTrigger>
    <PopoverContent className="w-64 p-2 bg-card border-primary/50">
      <ScrollArea className="h-72">
        <div className="space-y-1">
          <Button
            variant="ghost"
            onClick={() => onGearSelect(slot, undefined)}
            className="w-full justify-start text-muted-foreground"
          >
            Clear Slot
          </Button>
          {gearData[slot].map((item) => (
            <Button
              key={item.name}
              variant="ghost"
              onClick={() => onGearSelect(slot, item)}
              className="w-full justify-start"
            >
              {item.name}
            </Button>
          ))}
        </div>
      </ScrollArea>
    </PopoverContent>
  </Popover>
);

export default function CharacterDisplay({ config, onGearSelect }: CharacterDisplayProps) {
  return (
    <Card className="bg-card/50 border-primary/20 shadow-xl">
      <CardContent className="p-4 md:p-6">
        {/* Desktop View */}
        <div className="hidden md:block relative aspect-square max-w-2xl mx-auto">
          <CharacterSilhouetteIcon className="w-full h-full text-black/30" />
          {GEAR_SLOTS.map((slot) => (
            <div key={slot} className="absolute" style={slotPositions[slot]}>
              <GearSlotButton
                slot={slot}
                onGearSelect={onGearSelect}
                selectedItem={config[slot]}
              />
            </div>
          ))}
        </div>
        {/* Mobile View */}
        <div className="md:hidden grid grid-cols-2 sm:grid-cols-3 gap-3">
          {GEAR_SLOTS.sort((a,b) => mobileSlotPositions[a] - mobileSlotPositions[b]).map((slot) => (
            <GearSlotButton
              key={slot}
              slot={slot}
              onGearSelect={onGearSelect}
              selectedItem={config[slot]}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
