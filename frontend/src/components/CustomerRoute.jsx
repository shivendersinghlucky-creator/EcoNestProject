// ──────────────────────────────────────────────
// CustomerRoute – only allows customer role users
// ──────────────────────────────────────────────
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const CustomerRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "customer") return <Navigate to="/" replace />;

  return children;
};

export default CustomerRoute;
