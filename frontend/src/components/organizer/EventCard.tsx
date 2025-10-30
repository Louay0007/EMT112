import React, { useState, useRef, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getImageUrl } from "@/utils/imageUtils";
import {
  Calendar,
  MapPin,
  Users,
  Edit,
  Eye,
  Trash2,
  Share2,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronUp,
  DollarSign,
} from "lucide-react";
import { OrganizerEvent } from "@/services/organizerApi";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

// Custom hook for parallax effect
const useParallax = (speed = 0.5) => {
  const ref = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(0);

  React.useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const elementTop = rect.top + scrollTop;
        const elementHeight = rect.height;
        const viewportHeight = window.innerHeight;

        if (rect.top < viewportHeight && rect.bottom > 0) {
          const scrollPercent = (viewportHeight - rect.top) / (viewportHeight + elementHeight);
          setY((scrollPercent - 0.5) * speed * 100);
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [speed]);

  return { ref, style: { transform: `translateY(${y}px)` } };
};

interface EventCardProps {
  event: OrganizerEvent;
  onEdit?: (event: OrganizerEvent) => void;
  onView?: (event: OrganizerEvent) => void;
  onDelete?: (eventId: string) => void;
  onShare?: (event: OrganizerEvent) => void;
  onAnalytics?: (event: OrganizerEvent) => void;
  onDashboard?: (event: OrganizerEvent) => void;
}

const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case "draft":
      return "bg-gray-400/20 text-gray-600 border-gray-400/30";
    case "published":
      return "bg-blue-400/20 text-blue-600 border-blue-400/30";
    case "live":
      return "bg-green-400/20 text-green-600 border-green-400/30 animate-pulse";
    case "completed":
      return "bg-purple-400/20 text-purple-600 border-purple-400/30";
    default:
      return "bg-gray-400/20 text-gray-600 border-gray-400/30";
  }
};

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };
  
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  };

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onEdit,
  onDelete,
  onShare,
  onAnalytics,
  onDashboard,
}) => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const parallax = useParallax(0.1);

  const {
    registrationsCount,
    speakersCount,
    registrationRate,
    isUpcoming,
    isToday,
  } = useMemo(() => {
    const registrations = event.registrationsCount || 0;
    const capacity = event.capacity || 1;
    return {
      registrationsCount: registrations,
      speakersCount: event.speakersCount || 0,
      registrationRate: (registrations / capacity) * 100,
      isUpcoming: new Date(event.date) > new Date(),
      isToday: new Date(event.date).toDateString() === new Date().toDateString(),
    };
  }, [event]);

  return (
    <Card
      ref={parallax.ref}
      className="font-sans rounded-3xl border-2 border-transparent bg-white shadow-2xl shadow-blue-100/50 hover:border-blue-300/50 transition-all duration-500 ease-in-out overflow-hidden group"
    >
      {/* Banner Image with Parallax */}
      <div className="relative h-56 overflow-hidden">
        <div
          style={parallax.style}
          className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out"
        >
          <img
            src={getImageUrl(event.bannerUrl) || "/placeholder.jpg"}
            alt={`${event.title} Banner`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-in-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        </div>

        {/* Overlay Content */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
          <Badge
            className={cn(
              "px-4 py-2 text-sm font-bold rounded-full border-2 shadow-lg",
              getStatusClass(event.status)
            )}
          >
            {event.status}
          </Badge>
          <div className="flex items-center gap-2">
            <ActionButton icon={Edit} label="Edit" onClick={() => onEdit?.(event)} />
            <ActionButton icon={BarChart3} label="Analytics" onClick={() => onAnalytics?.(event)} />
            <ActionButton icon={Share2} label="Share" onClick={() => onShare?.(event)} />
            <ActionButton icon={Trash2} label="Delete" onClick={() => onDelete?.(event._id)} isDestructive />
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="font-serif text-3xl font-bold drop-shadow-xl">
            {event.title}
          </h3>
          <p className="text-lg font-medium text-blue-100/90 drop-shadow-lg">
            {event.location}
          </p>
        </div>
      </div>

      <CardContent className="p-6 space-y-6">
        {/* Key Info Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 text-center">
          <InfoItem icon={Calendar} label="Date" value={formatDate(event.date)} />
          <InfoItem icon={Users} label="Registered" value={`${registrationsCount} / ${event.capacity || "∞"}`} />
          <InfoItem icon={Users} label="Speakers" value={speakersCount} />
          <InfoItem icon={DollarSign} label="Price" value={event.isFree ? "Free" : `${event.priceAmount} ${event.priceCurrency}`} />
        </div>

        {/* Progressive Disclosure */}
        <div
          className={cn(
            "transition-all duration-500 ease-in-out overflow-hidden",
            isExpanded ? "max-h-screen" : "max-h-0"
          )}
        >
          <div className="pt-6 border-t border-gray-200/80 space-y-6">
            <p className="text-base text-gray-600 leading-relaxed">
              {event.description}
            </p>
            <RegistrationProgress rate={registrationRate} />
            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {event.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-sm rounded-lg px-3 py-1">{tag}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200/80">
          <Button
            onClick={() => navigate(`/event/${event.slug}`)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
          >
            <Eye className="w-6 h-6 mr-3" />
            View Event
          </Button>
          <Button
            onClick={() => onDashboard?.(event)}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
          >
            <Settings className="w-6 h-6 mr-3" />
            Dashboard
          </Button>

        </div>
        
        {/* Expander */}
        <div className="flex justify-center">
            <Button
                variant="ghost"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-blue-600 hover:bg-blue-100/50 rounded-full px-6 py-3 transition-all duration-300"
                aria-expanded={isExpanded}
            >
                {isExpanded ? "Show Less" : "Show More"}
                {isExpanded ? <ChevronUp className="w-5 h-5 ml-2" /> : <ChevronDown className="w-5 h-5 ml-2" />}
            </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Helper components for cleaner structure
const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number }) => (
  <div className="flex flex-col items-center justify-center p-3 bg-gray-100/50 rounded-xl">
    <Icon className="w-7 h-7 text-blue-500 mb-2" />
    <span className="text-sm font-semibold text-gray-500">{label}</span>
    <span className="text-lg font-bold text-gray-800">{value}</span>
  </div>
);

const RegistrationProgress = ({ rate }: { rate: number }) => (
  <div>
    <div className="flex justify-between items-center mb-2">
      <span className="font-bold text-lg text-gray-800">Registration</span>
      <span className="font-bold text-xl text-blue-600">{rate.toFixed(1)}%</span>
    </div>
    <div className="w-full bg-gray-200/80 rounded-full h-4 overflow-hidden">
      <div
        className="bg-gradient-to-r from-blue-500 to-blue-700 h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${Math.min(rate, 100)}%` }}
      />
    </div>
  </div>
);

const ActionButton = ({ icon: Icon, label, onClick, isDestructive = false }: { icon: React.ElementType; label: string; onClick?: () => void; isDestructive?: boolean }) => (
  <Button
    variant="outline"
    size="icon"
    onClick={onClick}
    className={cn(
      "w-16 h-16 rounded-xl border-2 bg-white/80 shadow-md hover:shadow-lg hover:-translate-y-0.5 transform transition-all duration-300",
      isDestructive
        ? "border-red-300/50 text-red-500 hover:bg-red-500/10 hover:border-red-500/50"
        : "border-gray-300/50 text-gray-600 hover:bg-blue-500/10 hover:border-blue-500/50"
    )}
    title={label}
  >
    <Icon className="w-7 h-7" />
  </Button>
);