import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    background: "#172033",
    border: "1px solid #334155",
    borderRadius: 8,
    color: "#ffffff",
    fontSize: 13,
    outline: "none",
  };

const initialStats = [
  { label: "Registered Schools", value: "0", color: "#8b5cf6", icon: "🏫" },
  { label: "Active Schools", value: "0", color: "#10b981", icon: "✓" },
  { label: "School Users", value: "0", color: "#38bdf8", icon: "👥" },
  { label: "Pending Invitations", value: "0", color: "#f59e0b", icon: "✉" },
];

const navigation = [
  { name: "Overview", icon: "◫" },
  { name: "Registered Schools", icon: "🏫" },
  { name: "School Owners", icon: "♙" },
  { name: "User Management", icon: "👥" },
  { name: "Invitations", icon: "✉" },
  { name: "Platform Reports", icon: "▤" },
  { name: "Security & Audit Logs", icon: "🛡" },
  { name: "Settings", icon: "⚙" },
];

export default function PlatformAdmin() {
  const [activePage, setActivePage] = useState("Overview");

  const [schools, setSchools] = useState([]);
  const [schoolOwners, setSchoolOwners] = useState([]);
const [ownersLoading, setOwnersLoading] = useState(true);
const [ownersError, setOwnersError] = useState("");
  const [schoolsLoading, setSchoolsLoading] = useState(true);
  const [schoolsError, setSchoolsError] = useState("");
  const [showSchoolForm, setShowSchoolForm] = useState(false);
const [schoolName, setSchoolName] = useState("");
const [schoolCounty, setSchoolCounty] = useState("");
const [schoolTown, setSchoolTown] = useState("");
const [savingSchool, setSavingSchool] = useState(false);
const [formError, setFormError] = useState("");
const [formSuccess, setFormSuccess] = useState("");
const [invitationSchoolId, setInvitationSchoolId] = useState("");
const [invitationName, setInvitationName] = useState("");
const [invitationEmail, setInvitationEmail] = useState("");
const [sendingInvitation, setSendingInvitation] = useState(false);
const [invitationError, setInvitationError] = useState("");
const [invitationSuccess, setInvitationSuccess] = useState("");
    useEffect(() => {
    async function loadSchools() {
      setSchoolsLoading(true);
      setSchoolsError("");

      const { data, error } = await supabase
        .from("schools")
       .select("id, name, county, town, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        setSchoolsError(error.message);
      } else {
        setSchools(data || []);
      }

      setSchoolsLoading(false);
    }

    loadSchools();
  }, []);
  useEffect(() => {
  async function loadSchoolOwners() {
    setOwnersLoading(true);
    setOwnersError("");

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, school_id, role")
      .eq("role", "owner")
      .order("created_at", { ascending: false });

    if (error) {
      setOwnersError(error.message);
    } else {
      setSchoolOwners(data || []);
    }

    setOwnersLoading(false);
  }

  loadSchoolOwners();
}, []);
    async function handleRegisterSchool(event) {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    if (!schoolName.trim() || !schoolCounty.trim() || !schoolTown.trim()) {
      setFormError("Please complete all three fields.");
      return;
    }

    setSavingSchool(true);

    const { data, error } = await supabase
      .from("schools")
      .insert([
        {
          name: schoolName.trim(),
          county: schoolCounty.trim(),
          town: schoolTown.trim(),
        },
      ])
      .select("id, name, county, town, created_at")
      .single();

    if (error) {
      setFormError(error.message);
      setSavingSchool(false);
      return;
    }

    setSchools((currentSchools) => [data, ...currentSchools]);

    setSchoolName("");
    setSchoolCounty("");
    setSchoolTown("");
    setShowSchoolForm(false);
    setFormSuccess("School registered successfully!");

    setSavingSchool(false);
  }

  async function handleSendInvitation(event) {
  event.preventDefault();

  setInvitationError("");
  setInvitationSuccess("");

  if (
    !invitationSchoolId ||
    !invitationName.trim() ||
    !invitationEmail.trim()
  ) {
    setInvitationError(
      "Please select a school and enter the owner's name and email."
    );
    return;
  }

  setSendingInvitation(true);

  try {
    const { data, error } = await supabase.functions.invoke(
      "send-school-invitation",
      {
        body: {
          school_id: invitationSchoolId,
          full_name: invitationName.trim(),
          email: invitationEmail.trim().toLowerCase(),
        },
      }
    );

    if (error) {
      let message =
        error.message || "The invitation could not be sent.";

      if (error.context) {
        try {
          const responseBody = await error.context.json();

          if (responseBody.error) {
            message = responseBody.error;
          }
        } catch {
          // Keep the original error message if no JSON response is available.
        }
      }

      setInvitationError(message);
      return;
    }

    if (!data?.success) {
      setInvitationError(
        data?.error ||
          "Supabase did not confirm that the invitation was sent."
      );
      return;
    }

    setInvitationSuccess(
      data.message || "Invitation sent successfully!"
    );

    setInvitationName("");
    setInvitationEmail("");
    setInvitationSchoolId("");
  } catch (error) {
    setInvitationError(
      error.message ||
        "An unexpected error occurred while sending the invitation."
    );
  } finally {
    setSendingInvitation(false);
  }
}

  
  const styles = {
    app: {
      minHeight: "100vh",
      display: "flex",
      background: "#0b1120",
      color: "#e5e7eb",
      fontFamily: "Inter, Arial, sans-serif",
    },
    sidebar: {
      width: 250,
      minHeight: "100vh",
      background: "#111827",
      borderRight: "1px solid #263244",
      padding: "24px 16px",
      boxSizing: "border-box",
      flexShrink: 0,
    },
    brand: {
      fontSize: 23,
      fontWeight: 800,
      color: "#ffffff",
      letterSpacing: "-0.7px",
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 11,
      color: "#94a3b8",
      letterSpacing: 1.5,
      marginBottom: 35,
    },
    navLabel: {
      fontSize: 10,
      fontWeight: 700,
      color: "#64748b",
      letterSpacing: 1.5,
      margin: "0 0 12px 10px",
    },
    navButton: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      width: "100%",
      padding: "12px 13px",
      marginBottom: 5,
      border: "1px solid transparent",
      borderRadius: 9,
      background: "transparent",
      color: "#aab6c8",
      fontSize: 13,
      textAlign: "left",
      cursor: "pointer",
    },
    main: {
      flex: 1,
      minWidth: 0,
      padding: "28px 32px",
    },
    topbar: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 16,
      flexWrap: "wrap",
      paddingBottom: 22,
      borderBottom: "1px solid #263244",
      marginBottom: 30,
    },
    eyebrow: {
      color: "#8b5cf6",
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 1.5,
      marginBottom: 8,
    },
    heading: {
      fontSize: 27,
      fontWeight: 750,
      color: "#f8fafc",
      margin: 0,
    },
    description: {
      color: "#94a3b8",
      fontSize: 13,
      marginTop: 9,
    },
    adminBadge: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: "#172033",
      border: "1px solid #334155",
      padding: "10px 14px",
      borderRadius: 10,
      fontSize: 12,
    },
    avatar: {
      display: "grid",
      placeItems: "center",
      width: 35,
      height: 35,
      borderRadius: 10,
      background: "#6d28d9",
      color: "#ffffff",
      fontWeight: 800,
    },
    sectionTitle: {
      fontSize: 16,
      color: "#f8fafc",
      fontWeight: 700,
      margin: "0 0 17px",
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
      gap: 17,
      marginBottom: 32,
    },
    statCard: {
      background: "#111827",
      border: "1px solid #263244",
      borderRadius: 13,
      padding: 21,
      minHeight: 125,
      boxSizing: "border-box",
    },
    statTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 20,
      color: "#94a3b8",
      fontSize: 12,
    },
    statIcon: {
      width: 36,
      height: 36,
      display: "grid",
      placeItems: "center",
      borderRadius: 10,
      fontSize: 17,
    },
    statValue: {
      color: "#f8fafc",
      fontSize: 29,
      fontWeight: 800,
    },
    panel: {
      background: "#111827",
      border: "1px solid #263244",
      borderRadius: 13,
      padding: 22,
      marginBottom: 24,
    },
    panelHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      flexWrap: "wrap",
      marginBottom: 18,
    },
    status: {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: 20,
      background: "#1e293b",
      color: "#94a3b8",
      fontSize: 11,
    },
    emptyState: {
      textAlign: "center",
      padding: "36px 15px",
      border: "1px dashed #334155",
      borderRadius: 10,
    },
    emptyIcon: {
      fontSize: 32,
      marginBottom: 12,
    },
    emptyTitle: {
      color: "#e2e8f0",
      fontSize: 15,
      fontWeight: 700,
      marginBottom: 8,
    },
    emptyText: {
      color: "#94a3b8",
      fontSize: 12,
      lineHeight: 1.7,
      maxWidth: 440,
      margin: "0 auto",
    },
    primaryButton: {
      background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
      border: "none",
      borderRadius: 8,
      padding: "11px 15px",
      color: "#ffffff",
      fontWeight: 700,
      fontSize: 12,
      cursor: "pointer",
    },
    footer: {
      color: "#64748b",
      fontSize: 11,
      textAlign: "center",
      padding: "20px 0 5px",
    },
  };



  const activeNavStyle = {
    ...styles.navButton,
    background: "#272044",
    color: "#c4b5fd",
    border: "1px solid #433078",
  };

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          School<span style={{ color: "#a78bfa" }}>Desk</span>
        </div>
        <div style={styles.subtitle}>PLATFORM CONTROL CENTRE</div>

        <div style={styles.navLabel}>ADMINISTRATION</div>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setActivePage(item.name)}
              style={
                activePage === item.name ? activeNavStyle : styles.navButton
              }
            >
              <span style={{ width: 21, textAlign: "center" }}>
                {item.icon}
              </span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div
          style={{
            marginTop: 38,
            padding: 14,
            borderRadius: 10,
            background: "#0b1120",
            border: "1px solid #263244",
          }}
        >
          <div style={{ fontSize: 11, color: "#a78bfa", fontWeight: 700 }}>
            PLATFORM STATUS
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 12,
              fontSize: 12,
              color: "#cbd5e1",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#64748b",
              }}
            />
            Dashboard prototype
          </div>
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.topbar}>
          <div>
            <div style={styles.eyebrow}>SCHOOLDESK / PLATFORM</div>
            <h1 style={styles.heading}>
              {activePage === "Overview" ? "Platform Overview" : activePage}
            </h1>
            <div style={styles.description}>
              Manage the SchoolDesk platform from one central workspace.
            </div>
          </div>

          <div style={styles.adminBadge}>
            <div style={styles.avatar}>SA</div>
            <div>
              <div style={{ color: "#f8fafc", fontWeight: 700 }}>
                Super Admin
              </div>
              <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 4 }}>
                Platform administrator
              </div>
            </div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <>
            <h2 style={styles.sectionTitle}>Platform at a glance</h2>

            <section style={styles.statsGrid}>
              {initialStats.map((stat) => (
                <div key={stat.label} style={styles.statCard}>
                  <div style={styles.statTop}>
                    <span>{stat.label}</span>
                    <span
                      style={{
                        ...styles.statIcon,
                        background: `${stat.color}20`,
                        color: stat.color,
                      }}
                    >
                      {stat.icon}
                    </span>
                  </div>
                  <div style={styles.statValue}>
  

{stat.label === "Registered Schools"
  ? schools.length
  : stat.label === "Active Schools"
  ? schools.length
  : stat.value}


</div>
                </div>
              ))}
            </section>

            <section style={styles.panel}>
  <div style={styles.panelHeader}>
  <h2 style={styles.sectionTitle}>Registered Schools</h2>

  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <span style={styles.status}>
      {schools.length} registered
    </span>

    <button
      type="button"
      style={styles.primaryButton}
      onClick={() => {
        setShowSchoolForm(true);
        setFormError("");
        setFormSuccess("");
      }}
    >
      + Register New School
    </button>
  </div>
</div>

  {showSchoolForm && (
  <form
    onSubmit={handleRegisterSchool}
    style={{
      background: "#0b1120",
      border: "1px solid #433078",
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
    }}
  >
    <h3 style={{ color: "#f8fafc", marginTop: 0 }}>
      Register a New School
    </h3>

    <div style={{ display: "grid", gap: 14 }}>
      <div>
        <label style={{ display: "block", color: "#cbd5e1", fontSize: 12, marginBottom: 7 }}>
          School Name
        </label>
        <input
          type="text"
          value={schoolName}
          onChange={(event) => setSchoolName(event.target.value)}
          placeholder="Enter school name"
          required
          style={inputStyle}
        />
      </div>

      <div>
        <label style={{ display: "block", color: "#cbd5e1", fontSize: 12, marginBottom: 7 }}>
          County
        </label>
        <input
          type="text"
          value={schoolCounty}
          onChange={(event) => setSchoolCounty(event.target.value)}
          placeholder="Enter county"
          required
          style={inputStyle}
        />
      </div>

      <div>
        <label style={{ display: "block", color: "#cbd5e1", fontSize: 12, marginBottom: 7 }}>
          Town
        </label>
        <input
          type="text"
          value={schoolTown}
          onChange={(event) => setSchoolTown(event.target.value)}
          placeholder="Enter town"
          required
          style={inputStyle}
        />
      </div>
    </div>

    {formError && (
      <p style={{ color: "#f87171", fontSize: 12 }}>{formError}</p>
    )}

    <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
      <button
        type="submit"
        disabled={savingSchool}
        style={styles.primaryButton}
      >
        {savingSchool ? "Registering..." : "Register School"}
      </button>

      <button
        type="button"
        onClick={() => {
          setShowSchoolForm(false);
          setFormError("");
        }}
        style={{
          background: "#334155",
          color: "#ffffff",
          border: "none",
          borderRadius: 8,
          padding: "11px 15px",
          cursor: "pointer",
        }}
      >
        Cancel
      </button>
    </div>
  </form>
)}
{schoolsLoading ? (
    <div style={styles.emptyState}>
      Loading registered schools...
    </div>
  ) : schoolsError ? (
    <div style={styles.emptyState}>
      <div style={styles.emptyTitle}>Unable to load schools</div>
      <p style={styles.emptyText}>{schoolsError}</p>
    </div>
  ) : schools.length === 0 ? (
    <div style={styles.emptyState}>
      <div style={styles.emptyIcon}>🏫</div>

      <div style={styles.emptyTitle}>
        No schools registered yet
      </div>

      <p style={styles.emptyText}>
        Once schools are registered on SchoolDesk, they will appear here.
      </p>
    </div>
  ) : (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 12,
          textAlign: "left",
        }}
      >
        <thead>
          <tr style={{ color: "#94a3b8" }}>
            <th style={{ padding: 12 }}>School Name</th>
            <th style={{ padding: 12 }}>County</th>
<th style={{ padding: 12 }}>Town</th>
            <th style={{ padding: 12 }}>Registration Date</th>
            <th style={{ padding: 12 }}>School ID</th>
          </tr>
        </thead>

        <tbody>
          {schools.map((school) => (
            <tr
              key={school.id}
              style={{ borderTop: "1px solid #263244" }}
            >
              <td style={{ padding: 12, color: "#f8fafc" }}>
                {school.name}
              </td>
              <td style={{ padding: 12, color: "#cbd5e1" }}>
  {school.county}
</td>

<td style={{ padding: 12, color: "#cbd5e1" }}>
  {school.town}
</td>

              <td style={{ padding: 12, color: "#cbd5e1" }}>
                {new Date(school.created_at).toLocaleDateString()}
              </td>

              <td style={{ padding: 12, color: "#94a3b8" }}>
                {school.id}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>

            <section style={styles.panel}>
              <h2 style={styles.sectionTitle}>Platform Activity</h2>
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>◷</div>
                <div style={styles.emptyTitle}>Activity monitoring is not connected</div>
                <p style={styles.emptyText}>
                  We will add reliable activity records and security audit
                  events after the database permissions and logging structure
                  have been verified.
                </p>
              </div>
            </section>
          </>
              ) : activePage === "Registered Schools" ? (
  <section style={styles.panel}>
    <div style={styles.panelHeader}>
      <h2 style={styles.sectionTitle}>All Registered Schools</h2>
      <span style={styles.status}>
        {schools.length} registered
      </span>
    </div>

    {schoolsLoading ? (
      <div style={styles.emptyState}>Loading registered schools...</div>
    ) : schoolsError ? (
      <div style={styles.emptyState}>
        <p style={{ color: "#f87171" }}>{schoolsError}</p>
      </div>
    ) : schools.length === 0 ? (
      <div style={styles.emptyState}>
        <div style={styles.emptyIcon}>🏫</div>
        <div style={styles.emptyTitle}>No schools registered yet</div>
      </div>
    ) : (
      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 12,
          textAlign: "left"
        }}>
          <thead>
            <tr style={{ color: "#94a3b8" }}>
              <th style={{ padding: 12 }}>School Name</th>
              <th style={{ padding: 12 }}>County</th>
              <th style={{ padding: 12 }}>Town</th>
              <th style={{ padding: 12 }}>Registration Date</th>
              <th style={{ padding: 12 }}>School ID</th>
            </tr>
          </thead>
          <tbody>
            {schools.map((school) => (
              <tr key={school.id} style={{ borderTop: "1px solid #263244" }}>
                <td style={{ padding: 12, color: "#f8fafc" }}>{school.name}</td>
                <td style={{ padding: 12 }}>{school.county}</td>
                <td style={{ padding: 12 }}>{school.town}</td>
                <td style={{ padding: 12 }}>
                  {new Date(school.created_at).toLocaleDateString()}
                </td>
                <td style={{ padding: 12, color: "#94a3b8" }}>{school.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
) : activePage === "School Owners" ? (
  <section style={styles.panel}>
    <div style={styles.panelHeader}>
      <h2 style={styles.sectionTitle}>Registered School Owners</h2>
      <span style={styles.status}>
        {schoolOwners.length} owners
      </span>
    </div>

    {ownersLoading ? (
      <div style={styles.emptyState}>Loading school owners...</div>
    ) : ownersError ? (
      <div style={styles.emptyState}>
        <div style={styles.emptyTitle}>Unable to load school owners</div>
        <p style={styles.emptyText}>{ownersError}</p>
      </div>
    ) : schoolOwners.length === 0 ? (
      <div style={styles.emptyState}>
        <div style={styles.emptyIcon}>♙</div>
        <div style={styles.emptyTitle}>No school owners found</div>
        <p style={styles.emptyText}>
          School owner accounts will appear here once they have activated their invitations.
        </p>
      </div>
    ) : (
      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 12,
          textAlign: "left"
        }}>
          <thead>
            <tr style={{ color: "#94a3b8" }}>
              <th style={{ padding: 12 }}>Owner Name</th>
              <th style={{ padding: 12 }}>Email</th>
              <th style={{ padding: 12 }}>School</th>
              <th style={{ padding: 12 }}>Role</th>
            </tr>
          </thead>
          <tbody>
            {schoolOwners.map((owner) => {
              const school = schools.find(
                (item) => item.id === owner.school_id
              );

              return (
                <tr key={owner.id} style={{ borderTop: "1px solid #263244" }}>
                  <td style={{ padding: 12, color: "#f8fafc" }}>
                    {owner.full_name || "Not provided"}
                  </td>
                  <td style={{ padding: 12 }}>
                    {owner.email || "Not provided"}
                  </td>
                  <td style={{ padding: 12 }}>
                    {school?.name || "School not found"}
                  </td>
                  <td style={{ padding: 12 }}>
                    {owner.role}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </section>
) : activePage === "Invitations" ? (
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.sectionTitle}>Invite a School Owner</h2>
              <span style={styles.status}>New Invitation</span>
            </div>

            <p style={styles.emptyText}>
              Send an invitation to a school owner to join SchoolDesk.
              Select the school they will manage and enter their details.
            </p>

            <form
              onSubmit={handleSendInvitation}
              style={{ maxWidth: 550, marginTop: 24 }}
            >
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", marginBottom: 8, color: "#cbd5e1", fontSize: 13 }}>
                  Select School
                </label>

                <select
                  value={invitationSchoolId}
                  onChange={(e) => setInvitationSchoolId(e.target.value)}
                  required
                  style={inputStyle}
                >
                  <option value="">Choose a school</option>

                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", marginBottom: 8, color: "#cbd5e1", fontSize: 13 }}>
                  School Owner's Full Name
                </label>

                <input
                  type="text"
                  value={invitationName}
                  onChange={(e) => setInvitationName(e.target.value)}
                  placeholder="Enter full name"
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", marginBottom: 8, color: "#cbd5e1", fontSize: 13 }}>
                  School Owner's Email Address
                </label>

                <input
                  type="email"
                  value={invitationEmail}
                  onChange={(e) => setInvitationEmail(e.target.value)}
                  placeholder="Enter email address"
                  required
                  style={inputStyle}
                />
              </div>

              {invitationError && (
                <p style={{ color: "#f87171", fontSize: 13 }}>
                  {invitationError}
                </p>
              )}

              {invitationSuccess && (
                <p style={{ color: "#34d399", fontSize: 13 }}>
                  {invitationSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={sendingInvitation || schoolsLoading || schools.length === 0}
                style={styles.primaryButton}
              >
                {sendingInvitation ? "Sending Invitation..." : "Send Invitation"}
              </button>
            </form>
          </section>
        ) : (
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.sectionTitle}>{activePage}</h2>
              <span style={styles.status}>Setup pending</span>
            </div>

            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>⚙️</div>
              <div style={styles.emptyTitle}>
                {activePage} workspace
              </div>
              <p style={styles.emptyText}>
                This section has a place in the platform navigation. We will
                implement its functionality after confirming the database
                structure, permissions and secure workflows.
              </p>
            </div>
          </section>
        )}

        <footer style={styles.footer}>
          SchoolDesk Platform Administration · Secure multi-school management
        </footer>
      </main>
    </div>
  );
}