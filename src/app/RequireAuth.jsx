import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export default function RequireAuth({ children }) {
  const { isAuthed, loading } = useAuth();
  const loc = useLocation();
  if (loading) return null;
  if (!isAuthed) return <Navigate to="/login" replace state={{ from: loc }} />;
  return children;
}
