import React from "react";
import { useMemo } from "react";
import { useLocation, Navigate } from "react-router-dom";
import SpeakerDashboard from "@/components/speaker/SpeakerDashboard";
import SpeakerAgenda from "@/components/speaker/SpeakerAgenda";
import SpeakerRequests from "@/components/speaker/SpeakerRequests";
import SpeakerProfile from "@/components/speaker/SpeakerProfile";

export default function SpeakerHome() {
  const location = useLocation();
  const section = useMemo(() => {
    // Expect paths like /speaker, /speaker/dashboard, /speaker/agenda, /speaker/requests, /speaker/profile
    const parts = location.pathname.split("/").filter(Boolean);
    const seg = parts[1]; // index 0 = 'speaker', 1 = section
    if (!seg || seg === "dashboard") return "dashboard" as const;
    if (["agenda", "requests", "profile"].includes(seg)) return seg as "agenda" | "requests" | "profile";
    return "dashboard" as const;
  }, [location.pathname]);

  // Redirect legacy /speaker route variations to canonical ones if needed
  if (location.pathname === "/speaker/dashboard") {
    return <Navigate to="/speaker" replace />;
  }

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        

        {section === "dashboard" && <SpeakerDashboard />}
        {section === "agenda" && <SpeakerAgenda />}
        {section === "requests" && <SpeakerRequests />}
        {section === "profile" && <SpeakerProfile />}
      </div>
    </div>
  );
}


