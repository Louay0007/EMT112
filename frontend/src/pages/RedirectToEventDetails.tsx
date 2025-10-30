import { useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

export default function RedirectToEventDetails() {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  useEffect(() => {
    const { id } = params as { id?: string };
    if (!id) return;

    const search = new URLSearchParams(location.search);
    // Preserve intent if present in legacy routes
    const path = location.pathname;
    let tab = 'workshops';
    if (path.includes('/rooming')) tab = 'rooming';
    if (path.includes('/registrations')) tab = 'registration';

    navigate(`/event/${id}/eventdetails?tab=${tab}&${search.toString()}`, { replace: true });
  }, [navigate, params, location]);

  return null;
}


