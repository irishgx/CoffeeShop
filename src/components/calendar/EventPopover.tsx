
// src/components/calendar/EventPopover.tsx
import React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Clock, MapPin, Users } from 'lucide-react';
import type { CoffeeEvent } from './types';

interface EventPopoverProps {
  event: CoffeeEvent;
  children: React.ReactNode;
}

const EventPopover: React.FC<EventPopoverProps> = ({ event, children }) => {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content 
          className="rounded-lg p-4 bg-card shadow-md border border-border z-50 w-80 animate-in fade-in zoom-in-95 duration-300"
          sideOffset={5}
        >
          <h3 className="text-lg font-bold text-card-foreground mb-2 line-clamp-1">{event.title}</h3>
          <div className="space-y-2 text-muted-foreground text-sm">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-primary flex-shrink-0" />
              <p>
                {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                - {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="flex items-start space-x-2">
              <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <p>123 State Street, Pekin, IL 61554</p>
            </div>
            <div className="flex items-start space-x-2">
              <Users className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <p className='text-sm italic'>{event.description}</p>
            </div>
          </div>
          <Popover.Arrow className="fill-card" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default EventPopover;
