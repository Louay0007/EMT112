import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

interface Event {
  id: number;
  title: string;
  conference: string;
  date: string;
  time: string;
  location: string;
  type: string;
  audience: number;
  status: string;
  description: string;
}

interface SpeakerCalendarProps {
  events: Event[];
  onEventClick: (event: Event) => void;
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const statusColors = {
  confirmed: "bg-green-500",
  pending: "bg-yellow-500",
  cancelled: "bg-red-500"
};

const typeColors = {
  "Keynote": "border-l-primary",
  "Workshop": "border-l-blue-500",
  "Technical Talk": "border-l-purple-500",
  "Panel Discussion": "border-l-orange-500"
};

export function SpeakerCalendar({ events, onEventClick }: SpeakerCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and number of days
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const firstDayWeekday = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  // Get events for current month
  const monthEvents = events.filter(event => {
    const eventDate = new Date(event.date);
    return eventDate.getMonth() === month && eventDate.getFullYear() === year;
  });

  // Create event map for quick lookup
  const eventsByDate = monthEvents.reduce((acc, event) => {
    const day = new Date(event.date).getDate();
    if (!acc[day]) acc[day] = [];
    acc[day].push(event);
    return acc;
  }, {} as Record<number, Event[]>);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Generate calendar days
  const calendarDays = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDayWeekday; i++) {
    calendarDays.push(null);
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const EventTooltip = ({ day, dayEvents }: { day: number; dayEvents: Event[] }) => (
    <HoverCard openDelay={200}>
      <HoverCardTrigger asChild>
        <div
          className={`
            relative w-full h-full flex flex-col items-center justify-start pt-2 cursor-pointer
            rounded-lg transition-all duration-200 hover:scale-105 hover:shadow-card
            ${dayEvents.length > 0 ? 'bg-primary/5 border-2 border-primary/20' : 'hover:bg-accent/50'}
          `}
          onClick={() => dayEvents.length > 0 && onEventClick(dayEvents[0])}
        >
          <span className={`text-lg font-medium ${dayEvents.length > 0 ? 'text-primary' : ''}`}>
            {day}
          </span>
          {dayEvents.length > 0 && (
            <div className="flex flex-col gap-1 mt-1 w-full px-1">
              {dayEvents.slice(0, 2).map((event, idx) => (
                <div
                  key={idx}
                  className={`
                    text-xs p-1 rounded border-l-2 bg-white/80 truncate
                    ${typeColors[event.type as keyof typeof typeColors] || 'border-l-gray-400'}
                  `}
                >
                  <div className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${statusColors[event.status as keyof typeof statusColors]}`}></div>
                    <span className="font-medium truncate">{event.title}</span>
                  </div>
                </div>
              ))}
              {dayEvents.length > 2 && (
                <div className="text-xs text-center text-muted-foreground bg-white/60 rounded py-1">
                  +{dayEvents.length - 2} more
                </div>
              )}
            </div>
          )}
        </div>
      </HoverCardTrigger>
      {dayEvents.length > 0 && (
        <HoverCardContent className="w-80 p-0" side="top">
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-primary">
                {new Date(year, month, day).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h4>
              <Badge variant="secondary">{dayEvents.length} event{dayEvents.length > 1 ? 's' : ''}</Badge>
            </div>
            
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {dayEvents.map((event, idx) => (
                <div 
                  key={idx} 
                  className="p-3 bg-gradient-card rounded-lg border-l-4 border-l-primary hover-lift cursor-pointer"
                  onClick={() => onEventClick(event)}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h5 className="font-semibold text-sm leading-tight">{event.title}</h5>
                      <Badge className={statusColors[event.status as keyof typeof statusColors].replace('bg-', 'bg-') + ' text-white'}>
                        {event.status}
                      </Badge>
                    </div>
                    
                    <p className="text-xs text-muted-foreground font-medium">{event.conference}</p>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        <span>{event.audience}</span>
                      </div>
                      <div className="flex items-center gap-1 col-span-2">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>
                    
                    <Badge variant="outline" className="text-xs">
                      {event.type}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </HoverCardContent>
      )}
    </HoverCard>
  );

  return (
    <Card className="shadow-elegant gradient-card border-0">
      <CardContent className="p-6">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold ieee-gradient-text">
              {monthNames[month]} {year}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={goToToday}
              className="text-primary hover:bg-primary/10"
            >
              Today
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateMonth('prev')}
              className="hover:bg-primary/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateMonth('next')}
              className="hover:bg-primary/10"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="space-y-4">
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-2">
            {dayNames.map(day => (
              <div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((day, index) => (
              <div key={index} className="aspect-square">
                {day ? (
                  <EventTooltip day={day} dayEvents={eventsByDate[day] || []} />
                ) : (
                  <div className="w-full h-full"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 pt-6 border-t">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="font-medium">Event Types:</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-l-4 border-l-primary bg-white"></div>
              <span>Keynote</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-l-4 border-l-blue-500 bg-white"></div>
              <span>Workshop</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-l-4 border-l-purple-500 bg-white"></div>
              <span>Technical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-l-4 border-l-orange-500 bg-white"></div>
              <span>Panel</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 text-sm mt-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Confirmed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Pending</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Cancelled</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}