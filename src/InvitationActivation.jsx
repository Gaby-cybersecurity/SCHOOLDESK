
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";

export default function InvitationActivation() {
  const [ready, setReady] = useState(false);
  const [invitationId, setInvitationId] = useState("");
  const [invitationRole, setInvitationRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function prepareActivation() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        setError(error.message);
        return;
      }

      if (!data.session) {
        setError(
          "Your activation session is no longer active. Please request a fresh invitation link."
        );
        return;
      }

      const user = data.session.user;
      const metadata = user.user_metadata || {};

      const id = metadata.invitation_id;
      const role = metadata.role;

      if (!id) {
        setError(
          "The invitation reference is missing from this account."
        );
        return;
      }

      if (!["school_owner", "school_staff"].includes(role)) {
        setError(
          "The invitation type could not be verified. Please contact your SchoolDesk administrator."
        );
        return;
      }

      setInvitationId(id);
      setInvitationRole(role);
      setReady(true);
    }

    prepareActivation();
  }, []);

  async function handleActivation() {
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const functionName =
        invitationRole === "school_staff"
          ? "activate-staff-invitation"
          : "activate-school-invitation";

      const { data, error: activationError } =
        await supabase.functions.invoke(functionName, {
          body: {
            invitation_id: invitationId,
          },
        });

      if (activationError) {
        throw activationError;
      }

      if (!data?.success) {
        throw new Error(
          data?.error || "Your account could not be activated."
        );
      }

      const accountType =
        invitationRole === "school_staff"
          ? "staff"
          : "School Owner";

      setMessage(
        `Your SchoolDesk ${accountType} account has been activated successfully. You can now sign in.`
      );
    } catch (activationError) {
      let details =
        activationError.message || "Activation failed.";

      if (activationError.context instanceof Response) {
        try {
          const responseBody =
            await activationError.context.clone().text();

          if (responseBody) {
            details += ` Details: ${responseBody}`;
          }
        } catch {
          // Keep the original activation error.
        }
      }

      setError(details);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    const { error: logoutError } = await supabase.auth.signOut();

    if (logoutError) {
      setError(logoutError.message);
    }
  }

  if (!ready && !error) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          Checking your invitation...
        </div>
      </div>
    );
  }

  const accountDescription =
    invitationRole === "school_staff"
      ? "SchoolDesk staff account"
      : "School Owner account";

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1>SchoolDesk</h1>
        <h2>Complete account activation</h2>

        <p>
          Your password has been set. Complete the final step
          to activate your {accountDescription}.
        </p>

        {ready && !message && (
          <button
            type="button"
            onClick={handleActivation}
            disabled={busy}
            style={styles.button}
          >
            {busy
              ? "Activating account..."
              : "Complete activation"}
          </button>
        )}

        {error && (
          <p style={styles.error}>{error}</p>
        )}

        {message && (
          <>
            <p style={styles.success}>{message}</p>

            <button
              type="button"
              onClick={handleLogout}
              style={styles.button}
            >
              Sign out
            </button>
          </>
        )}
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
    maxWidth: 420,
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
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
  success: {
    color: "#15803d",
  },
};
