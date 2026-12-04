import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import PlatformAdmin from "./PlatformAdmin";
import InvitationActivation from "./InvitationActivation";

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
const [newPassword, setNewPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [resetMessage, setResetMessage] = useState("");
  const [access, setAccess] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        setError(error.message);
      }

      setSession(data?.session ?? null);
      setLoading(false);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
  if (mounted) {
    setSession(newSession);
    setAccess(null);

   if (
  event === "PASSWORD_RECOVERY" ||
  window.location.hash.includes("type=recovery")
) {
  setRecoveryMode(true);
}
  }
});

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

    useEffect(() => {
    if (!session?.user) {
      setAccess(null);
      return;
    }

    let cancelled = false;

    async function checkAccess() {
      const { data: adminData, error: adminError } = await supabase
        .from("platform_admins")
        .select("user_id")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (adminError) {
        setAccess({
          isPlatformAdmin: false,
          hasProfile: false,
          error: adminError.message,
        });
        return;
      }

      const { data: profileData, error: profileError } = await supabase
  .from("profiles")
  .select("id, school_id, role")
  .eq("id", session.user.id)
  .maybeSingle();

      if (cancelled) return;

     if (profileError) {
  setAccess({
    isPlatformAdmin: Boolean(adminData),
    hasProfile: false,
    role: null,
    schoolId: null,
    error: profileError.message,
  });
  return;
}

// Profile check succeeded.
setAccess({
  isPlatformAdmin: Boolean(adminData),
  hasProfile: Boolean(profileData),
  role: profileData?.role ?? null,
  schoolId: profileData?.school_id ?? null,
  error: "",
});
}

    checkAccess();

    return () => {
      cancelled = true;
    };
  }, [session]);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    }

    setBusy(false);
  }
  async function handlePasswordReset() {
  setError("");
  setResetMessage("");

  if (!email.trim()) {
    setError("Please enter your email address first.");
    return;
  }

  setBusy(true);

  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    {
     redirectTo: "https://schooldesk.gabywanjiku1.workers.dev/",
    }
  );

  if (error) {
    setError(error.message);
  } else {
    setResetMessage(
      "Password recovery email sent. Please check your inbox."
    );
  }

  setBusy(false);
}

 async function handlePasswordUpdate(event) {
  event.preventDefault();
  setError("");

  if (newPassword.length < 8) {
    setError("Your password must contain at least 8 characters.");
    return;
  }

  if (newPassword !== confirmPassword) {
    setError("The passwords do not match.");
    return;
  }

  setBusy(true);

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    setError(error.message);
    setBusy(false);
    return;
  }

  setRecoveryMode(false);
  setNewPassword("");
  setConfirmPassword("");
  setBusy(false);
}
  async function handleLogout() {
    await supabase.auth.signOut();
  }

  if (recoveryMode) {
  return (
    <div style={styles.page}>
      <form onSubmit={handlePasswordUpdate} style={styles.card}>
        <h1>SchoolDesk</h1>
        <h2>Create a new password</h2>

        <p>Recovery account: {session?.user?.email}</p>

        <label>New password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          minLength={8}
          style={styles.input}
        />

        <label>Confirm new password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          minLength={8}
          style={styles.input}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" disabled={busy} style={styles.button}>
          {busy ? "Updating password..." : "Save new password"}
        </button>
      </form>
    </div>
  );
}
  const isInvitationSession = Boolean(
  session?.user?.user_metadata?.invitation_id
);

if (
  loading ||
  (session && access === null && !isInvitationSession)
) {
  return <div style={{ padding: 40 }}>Checking secure access...</div>;
}

// Show the invitation password-setup page for invited users.
if (
  session?.user?.user_metadata?.invitation_id &&
  !access?.isPlatformAdmin &&
  !access?.hasProfile
) {
  return <InvitationActivation />;
}

  if (!session) {
    return (
      <div style={styles.page}>
        <form onSubmit={handleLogin} style={styles.card}>
          <h1>SchoolDesk</h1>
          <p>Secure account login</p>

          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            style={styles.input}
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            style={styles.input}
          />

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" disabled={busy} style={styles.button}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
          <button
  type="button"
  disabled={busy}
  onClick={handlePasswordReset}
  style={{
    background: "none",
    border: "none",
    color: "#4f46e5",
    cursor: "pointer",
    marginTop: 16,
    width: "100%",
  }}
>
  Forgot Password?
</button>

{resetMessage && (
  <p style={{ color: "green" }}>{resetMessage}</p>
)}
        </form>
      </div>
    );
  }

  if (access?.error) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h2>Access verification failed</h2>
          <p>{access.error}</p>
          <button onClick={handleLogout} style={styles.button}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (access?.isPlatformAdmin) {
  return (
    <div>
      <div style={styles.adminBar}>
        <strong>SchoolDesk Platform Administration</strong>
        <span>Super Admin</span>
        <button onClick={handleLogout} style={styles.logout}>
          Sign out
        </button>
      </div>

      <PlatformAdmin />
    </div>
  );
}
// Allow authorised school staff into their school dashboard.
if (
  access?.hasProfile &&
  ["owner", "admin", "subadmin"].includes(access?.role) &&
  access?.schoolId
) {
  return React.cloneElement(children, {
    schoolId: access.schoolId,
  });
}

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2>Account not yet configured</h2>
        <p>
          Your account is authenticated, but it does not yet have an approved
          SchoolDesk role.
        </p>
        <button onClick={handleLogout} style={styles.button}>
          Sign out
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f3f4f6",
    fontFamily: "Arial, sans-serif",
    padding: 20,
  },
  card: {
    background: "#ffffff",
    padding: 32,
    borderRadius: 12,
    width: "100%",
    maxWidth: 400,
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  input: {
    display: "block",
    width: "100%",
    padding: 12,
    marginTop: 8,
    marginBottom: 18,
    border: "1px solid #d1d5db",
    borderRadius: 6,
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: 13,
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    marginTop: 12,
  },
  error: {
    color: "#dc2626",
  },
  adminBar: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    padding: 14,
    background: "#111827",
    color: "white",
  },
  logout: {
    marginLeft: "auto",
    padding: "8px 14px",
    cursor: "pointer",
  },
};