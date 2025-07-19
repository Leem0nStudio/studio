
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface ActionButton {
    id: string;
    icon: LucideIcon | ((props: React.SVGProps<SVGSVGElement>) => JSX.Element);
    title: string;
    dialog: boolean;
    action?: () => void;
    content?: React.ReactNode;
    destructive?: boolean;
    className?: string;
    disabled?: boolean;
}

interface FloatingActionMenuProps {
    actionButtons: ActionButton[];
}

export function FloatingActionMenu({ actionButtons }: FloatingActionMenuProps) {
    const [isOpen, setIsOpen] = useState(false);

    const renderActionButton = (button: ActionButton) => {
        const Icon = button.icon;
        const trigger = (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant={button.destructive ? 'destructive' : 'outline'}
                            size="icon"
                            onClick={button.action}
                            className={cn('h-10 w-10 bg-card/80 backdrop-blur-sm', button.className)}
                            disabled={button.disabled}
                        >
                            <Icon className="h-5 w-5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                        <p>{button.title}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );

        if (button.dialog) {
            return (
                <Dialog key={button.id}>
                    <DialogTrigger asChild>{trigger}</DialogTrigger>
                    {button.content}
                </Dialog>
            );
        }
        return <div key={button.id}>{trigger}</div>;
    };

    return (
        <div className="absolute bottom-4 right-4 z-10">
            {/* Vertical Action Menu */}
            <div
                className={cn(
                    'absolute bottom-16 right-0 flex flex-col items-center gap-2 transition-all duration-300 ease-in-out',
                    isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
                )}
            >
                {actionButtons.map(renderActionButton)}
            </div>
            
            {/* Main FAB */}
            <Button
                size="icon"
                className={cn(
                    'relative h-12 w-12 rounded-full transition-transform duration-300 shadow-lg',
                    isOpen && 'rotate-45'
                )}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Plus className={cn("h-6 w-6 transition-opacity absolute", isOpen && "opacity-0")} />
                <X className={cn("h-6 w-6 transition-opacity absolute", !isOpen && "opacity-0")} />

            </Button>
        </div>
    );
}
