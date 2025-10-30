import { FC } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Routes, Route, Outlet } from "react-router-dom";
import Index from "./pages/index";
import NotFound from "./pages/NotFound";
import {LoginPage} from "./pages/auth/Login";
import RegisterPage from "./pages/auth/Register";
import FeedPage from "./pages/feed/feed";
import ForgotPage from "./pages/auth/Forgot";
import ResetPage from "./pages/auth/Reset";
import ProtectedRoute from "./components/HomePage/ProtectedRoute";
import Dashboard from "./pages/admin/Dashboard";
import Analytics from "./pages/admin/Analytics";
import Events from "./pages/admin/Events";
import Users from "./pages/admin/Users";
import AdminChatRooms from "./pages/admin/ChatRooms";
import CustomRegistrations from "./pages/admin/CustomRegistrations";
import {EventPage} from "./pages/eventp/page";
import RegistrationPage from "./pages/registration/RegistrationPage";
import EventDashboard from "./pages/user/EventDashboard";

import { getDashboardConfig } from '@/config/navigation';
import { DashboardContainer } from '@/components/shared/DashboardContainer';
import OrganizerDashboard from "./components/organizer/Dashboard";
import OrganizerEvents from "./components/organizer/Events";
import OrganizerAnalytics from "./components/organizer/Analytics";
import OrganizerProfile from "./components/organizer/Profile";
import OrganizerSpeakers from "./components/organizer/Speakers";
import OrganizerInvitations from "./pages/organizer/Invitations";
import OrganizerChatPage from "./pages/organizer/Chat";

import SpeakerHome from "./pages/speaker";
import EventDetails from "./pages/event/EventDetails";
import RedirectToEventDetails from "./pages/RedirectToEventDetails";
import CustomRegPage from "./pages/customreg/page";
import UserProfilePage from "./pages/user/UserProfile";
import PublicOrganizerProfile from "./components/organizer/PublicOrganizerProfile";
import { Providers } from "@/lib/providers";
import { useState } from "react";

const App: FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Providers>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/event/:idOrSlug" element={<EventPage />} />
              <Route path="/registration/:eventId" element={<RegistrationPage />} />
              <Route path="/event/:id/dashboard" element={<EventDashboard />} />
              <Route 
                path="/event/:id/eventdetails" 
                element={<EventDetails />} 
              />
              {/* Legacy organizer paths → redirect to EventDetails */}
              <Route path="/organizer/congress/:id/workshops/*" element={<RedirectToEventDetails />} />
              <Route path="/organizer/congress/:id/rooming/*" element={<RedirectToEventDetails />} />
              <Route path="/organizer/congress/:id/registrations/*" element={<RedirectToEventDetails />} />

              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/register" element={<RegisterPage />} />
              <Route path="/auth/forgot" element={<ForgotPage />} />
              <Route path="/auth/reset" element={<ResetPage />} />
              {/* Public feed page (no authentication required) */}
              <Route path="/feed" element={<FeedPage />} />
              <Route path="/customreg" element={<CustomRegPage />} />
              {/* Public organizer profile (no authentication required) */}
              <Route path="/organizer/:id" element={<PublicOrganizerProfile />} />
              {/* User Profile - Protected Route */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <UserProfilePage />
                </ProtectedRoute>
              } />
              
              {/* View any user's profile by ID */}
              <Route path="/user/:userId" element={
                <ProtectedRoute>
                  <UserProfilePage />
                </ProtectedRoute>
              } />
              
              {/* Admin protected area */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute requireRole="ADMIN">
                    <DashboardContainer
                      navigation={getDashboardConfig('admin').navigation}
                      title={getDashboardConfig('admin').title}
                      subtitle={getDashboardConfig('admin').subtitle}
                      logoText={getDashboardConfig('admin').logoText}
                      sidebarOpen={sidebarOpen}
                      setSidebarOpen={setSidebarOpen}
                      collapsed={collapsed}
                      setCollapsed={setCollapsed}
                    >
                      <Outlet />
                    </DashboardContainer>
                  </ProtectedRoute>
                }
              >
                <Route path="" element={<Dashboard />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="events" element={<Events />} />
                <Route path="custom-reg" element={<CustomRegistrations />} />
                <Route path="users" element={<Users />} />
                <Route path="chat-rooms" element={<AdminChatRooms />} />
              </Route>
              {/* Speaker protected area */}
              <Route
                path="/speaker/*"
                element={
                  <ProtectedRoute requireRole="SPEAKER">
                    <DashboardContainer
                      navigation={getDashboardConfig('speaker').navigation}
                      title={getDashboardConfig('speaker').title}
                      subtitle={getDashboardConfig('speaker').subtitle}
                      logoText={getDashboardConfig('speaker').logoText}
                      sidebarOpen={sidebarOpen}
                      setSidebarOpen={setSidebarOpen}
                      collapsed={collapsed}
                      setCollapsed={setCollapsed}
                    >
                      <Outlet />
                    </DashboardContainer>
                  </ProtectedRoute>
                }
              >
                <Route path="" element={<SpeakerHome />} />
                <Route path="*" element={<SpeakerHome />} />
              </Route>
              {/* Organizer protected area */}
              <Route
                path="/organizer/*"
                element={
                  <ProtectedRoute requireRole="ORGANIZER">
                    <DashboardContainer
                      navigation={getDashboardConfig('organizer').navigation}
                      title={getDashboardConfig('organizer').title}
                      subtitle={getDashboardConfig('organizer').subtitle}
                      logoText={getDashboardConfig('organizer').logoText}
                      sidebarOpen={sidebarOpen}
                      setSidebarOpen={setSidebarOpen}
                      collapsed={collapsed}
                      setCollapsed={setCollapsed}
                    >
                      <Outlet />
                    </DashboardContainer>
                  </ProtectedRoute>
                }
              >
                <Route path="" element={<OrganizerDashboard />} />
                <Route path="dashboard" element={<OrganizerDashboard />} />
                <Route path="events" element={<OrganizerEvents />} />
                <Route path="events/:id" element={<EventDetails />} />
                <Route path="invitations" element={<OrganizerInvitations />} />
                <Route path="analytics" element={<OrganizerAnalytics />} />
                <Route path="chat" element={<OrganizerChatPage />} />
                <Route path="profile" element={<OrganizerProfile />} />
                <Route path="speakers" element={<OrganizerSpeakers />} />

              </Route>
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </Providers>
  );
};

export default App;
