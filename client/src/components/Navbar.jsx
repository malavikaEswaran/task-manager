import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <span>TaskFlow</span>
        </div>

        {user && (
          <div className="navbar-user">
            <span className="user-greeting">
              Signed in as <strong>{user.name}</strong>
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
