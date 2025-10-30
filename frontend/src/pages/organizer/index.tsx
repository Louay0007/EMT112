import { useMemo } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { OrganizerDashboard, OrganizerAnalytics, OrganizerEvents, OrganizerProfile, OrganizerSpeakers } from "@/components/organizer";

type OrganizerSection = "dashboard" | "analytics" | "events" | "profile" | "speakers";

export default function OrganizerHome() {
  const location = useLocation();

  const section: OrganizerSection = useMemo(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    const seg = parts[1] as OrganizerSection | undefined; // index 0 = 'organizer', 1 = section
    if (!seg || seg === "dashboard") return "dashboard";
    if (seg === "analytics" || seg === "events" || seg === "profile" || seg === "speakers") return seg;
    return "dashboard";
  }, [location.pathname]);

  if (location.pathname === "/organizer/dashboard") {
    return <Navigate to="/organizer" replace />;
  }

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {section === "dashboard" && <OrganizerDashboard />}
        {section === "analytics" && <OrganizerAnalytics />}
        {section === "events" && <OrganizerEvents />}
        {section === "profile" && <OrganizerProfile />}
        {section === "speakers" && <OrganizerSpeakers />}
      </div>
    </div>
  );
}


