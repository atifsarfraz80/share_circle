import { useAuth } from "../../../client/src/context/useAuth.js";

// Temporary landing page so the protected route has somewhere to go.
// Abdullah replaces this route with the Browse page; Shaigan's Navbar takes over the logout button.
export default function Home() {
  const { user, logout } = useAuth();

  return (
    <main style={{ padding: 24 }}>
      <h1>ShareCircle</h1>
      <p>
        Signed in as {user.name} in {user.community.name}.
      </p>
      <button type="button" onClick={logout}>
        Log out
      </button>
    </main>
  );
}
