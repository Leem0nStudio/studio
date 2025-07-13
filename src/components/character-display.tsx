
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
import { useToast } from '@/hooks/use-toast';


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

const mobileSlotPositions: { [key in GearSlot]: { top: string; left: string; } } = {
  Headgear: { top: '5%', left: '50%' },
  Hair: { top: '14%', left: '50%' },
  Face: { top: '23%', left: '50%' },
  Neck: { top: '35%', left: '50%' },
  Chest: { top: '49%', left: '50%' },
  Belt: { top: '64%', left: '50%' },
  Legs: { top: '78%', left: '50%' },
  Boots: { top: '95%', left: '50%' },
  Arms: { top: '50%', left: '25%' },
  Gloves: { top: '68%', left: '18%' },
  Extra: { top: '25%', left: '85%' },
};

const GearSlotButton = ({ slot, onGearSelect, selectedItem, isMobile = false }: { slot: GearSlot, onGearSelect: (slot: GearSlot, item: GearItem | undefined) => void, selectedItem?: GearItem, isMobile?: boolean }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { toast } = useToast();

  const handleSelect = (item: GearItem | undefined) => {
    onGearSelect(slot, item);
    setIsOpen(false);
    if (isMobile) {
      toast({
        title: item ? `${slot}: ${item.name}` : `${slot} Cleared`,
        description: item ? 'Selection updated.' : 'Slot has been cleared.',
        duration: 2000,
      });
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={isMobile ? 'ghost' : 'outline'}
          size={isMobile ? 'icon' : 'default'}
          className={cn(
            isMobile
              ? "rounded-full w-8 h-8 bg-card/60 backdrop-blur-sm border-2 border-primary/40 flex items-center justify-center text-primary"
              : "w-28 text-xs transition-all duration-300 hover:bg-accent hover:shadow-glow hover:scale-105 border-2 border-primary/50 bg-card/80 backdrop-blur-sm",
            selectedItem && (isMobile ? "border-primary bg-primary/80" : "bg-primary/80 text-primary-foreground border-primary")
          )}
          title={selectedItem?.name || `Select ${slot}`}
        >
          {isMobile ? slot.charAt(0) : <span className="font-bold">{slot}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2 bg-card border-primary/50" side={isMobile ? 'bottom' : 'right'} align="center">
        <p className="px-2 py-1.5 text-sm font-semibold">{slot}</p>
        <ScrollArea className="h-72">
          <div className="space-y-1">
            <Button
              variant="ghost"
              onClick={() => handleSelect(undefined)}
              className="w-full justify-start text-muted-foreground"
            >
              Clear Slot
            </Button>
            {gearData[slot].map((item) => (
              <Button
                key={item.name}
                variant="ghost"
                onClick={() => handleSelect(item)}
                className={cn("w-full justify-start", selectedItem?.name === item.name && "bg-accent")}
              >
                {item.name}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default function CharacterDisplay({ config, onGearSelect }: CharacterDisplayProps) {
  return (
    <Card className="bg-card/50 border-primary/20 shadow-xl overflow-hidden">
      <CardContent className="p-4 md:p-6">
        <div className="relative aspect-square max-w-md md:max-w-2xl mx-auto">
          <CharacterSilhouetteIcon className="w-full h-full text-black/30" />
          
          {/* Desktop View */}
          <div className="hidden md:block">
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
          <div className="md:hidden">
            {GEAR_SLOTS.map((slot) => (
              <div
                key={slot}
                className="absolute"
                style={{
                  top: mobileSlotPositions[slot].top,
                  left: mobileSlotPositions[slot].left,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <GearSlotButton
                  slot={slot}
                  onGearSelect={onGearSelect}
                  selectedItem={config[slot]}
                  isMobile={true}
                />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
