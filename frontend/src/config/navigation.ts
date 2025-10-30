import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Settings, 
  BarChart3,
  User,
  MessageSquare,
  Clock,
  UserPlus,
  BedDouble,
  ClipboardList,
  MessageCircle,
  Mail
} from "lucide-react";
import { NavigationItem } from "@/components/shared/types";

// Admin Navigation Configuration
export const adminNavigation: NavigationItem[] = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Events", href: "/admin/events", icon: Calendar },
  { name: "Custom Registrations", href: "/admin/custom-reg", icon: UserPlus },
  { name: "Chat Rooms", href: "/admin/chat-rooms", icon: MessageCircle },
];


// Organizer Navigation Configuration
export const organizerNavigation: NavigationItem[] = [
  { name: "Dashboard", href: "/organizer/dashboard", icon: LayoutDashboard },
  { name: "Events", href: "/organizer/events", icon: Calendar },
  { name: "Invitations", href: "/organizer/invitations", icon: Mail },
  { name: "Analytics", href: "/organizer/analytics", icon: BarChart3 },
  { name: "Speakers", href: "/organizer/speakers", icon: Users },
  { name: "Support Chat", href: "/organizer/chat", icon: MessageCircle },
  { name: "Profile", href: "/organizer/profile", icon: User },
];

// Speaker Navigation Configuration  
export const speakerNavigation: NavigationItem[] = [
  { name: "Dashboard", href: "/speaker/dashboard", icon: LayoutDashboard },
  { name: "Requests", href: "/speaker/requests", icon: MessageSquare },
  { name: "Agenda", href: "/speaker/agenda", icon: Clock },
  { name: "Profile", href: "/speaker/profile", icon: UserPlus },
];

// Dashboard Configuration Types
export interface DashboardConfig {
  navigation: NavigationItem[];
  title: string;
  subtitle: string;
  logoText?: string;
}

// Dashboard Configurations
export const dashboardConfigs = {
  admin: {
    navigation: adminNavigation,
    title: "IEEE Admin",
    subtitle: "Admin Dashboard",
    logoText: "IE"
  } as DashboardConfig,

  organizer: {
    navigation: organizerNavigation,
    title: "IEEE Organizer", 
    subtitle: "Organizer Dashboard",
    logoText: "IE"
  } as DashboardConfig,

  speaker: {
    navigation: speakerNavigation,
    title: "IEEE Speaker",
    subtitle: "Speaker Dashboard", 
    logoText: "IE"
  } as DashboardConfig,
};

// Helper function to get dashboard config by type
export const getDashboardConfig = (type: keyof typeof dashboardConfigs): DashboardConfig => {
  return dashboardConfigs[type];
};