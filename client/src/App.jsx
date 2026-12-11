import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import AuthForm from './components/AuthForm.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const { user, loading } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        {loading ? (
          <div className="container">
            <div className="card empty-state">Checking session...</div>
          </div>
        ) : user ? (
          <Dashboard />
        ) : (
          <AuthForm />
        )}
      </main>
    </div>
  );
}
