
import { useState, useEffect } from "react";
import "./App.css";
import { supabase } from "./lib/supabaseClient";

const classFees = {
  PG: 12000,
  PP1: 15000,
  PP2: 17000,
  "Grade 1": 20000,
  "Grade 2": 21000,
  "Grade 3": 22000,
  "Grade 4": 23000,
  "Grade 5": 24000,
  "Grade 6": 25000,
};


const initialStudents = [
  {
    id: 1,
    admissionNo: "SD001",
    name: "Brian Kamau",
    firstName: "Brian",
    middleName: "",
    surname: "Kamau",
    className: "Grade 3",
    dateOfBirth: "",
    motherName: "",
    motherPhone: "",
    fatherName: "",
    fatherPhone: "",
    guardian: "Mary Kamau",
    guardianName: "Mary Kamau",
    guardianRelationship: "",
    guardianPhone: "0712345678",
    phone: "0712345678",
    medicalConditions: "",
    allergies: "",
    fee: 22000,
    paid: 15000,
  },
  {
    id: 2,
    admissionNo: "SD002",
    name: "Faith Wanjiru",
    firstName: "Faith",
    middleName: "",
    surname: "Wanjiru",
    className: "Grade 2",
    dateOfBirth: "",
    motherName: "",
    motherPhone: "",
    fatherName: "",
    fatherPhone: "",
    guardian: "Peter Wanjiru",
    guardianName: "Peter Wanjiru",
    guardianRelationship: "",
    guardianPhone: "0723456789",
    phone: "0723456789",
    medicalConditions: "",
    allergies: "",
    fee: 21000,
    paid: 21000,
  },
  {
    id: 3,
    admissionNo: "SD003",
    name: "Kevin Mwangi",
    firstName: "Kevin",
    middleName: "",
    surname: "Mwangi",
    className: "PP2",
    dateOfBirth: "",
    motherName: "",
    motherPhone: "",
    fatherName: "",
    fatherPhone: "",
    guardian: "Jane Mwangi",
    guardianName: "Jane Mwangi",
    guardianRelationship: "",
    guardianPhone: "0734567890",
    phone: "0734567890",
    medicalConditions: "",
    allergies: "",
    fee: 17000,
    paid: 8000,
  },
];

const initialTuitionFees = {
  "PG": 12000,
  "PP1": 14000,
  "PP2": 17000,
  "Grade 1": 18000,
  "Grade 2": 21000,
  "Grade 3": 22000,
  "Grade 4": 23000,
  "Grade 5": 24000,
  "Grade 6": 25000,
  "Grade 7": 27000,
  "Grade 8": 28000,
  "Grade 9": 30000,
};


const emptyForm = {
  admissionNo: "",
  firstName: "",
  middleName: "",
  surname: "",
  className: "PG",
  transportRouteId: "",
  dateOfBirth: "",
  motherName: "",
  motherPhone: "",
  fatherName: "",
  fatherPhone: "",
  guardian: "",
  phone: "",
  guardianName: "",
  guardianRelationship: "",
  guardianPhone: "",
  medicalConditions: "",
  allergies: "",
};
function App({ schoolId }) {
  
const [adminName, setAdminName] = useState("");
const [currentUserRole, setCurrentUserRole] = useState("");
const [roleLoading, setRoleLoading] = useState(true);
const isSchoolOwner = ["owner", "school_owner"].includes(currentUserRole);

const isSchoolAdmin = ["admin", "school_admin"].includes(currentUserRole);

const isSubadmin = currentUserRole === "subadmin";

useEffect(() => {
  let cancelled = false;

  async function loadUserProfile() {
    setRoleLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (cancelled) return;

    if (userError || !user) {
      setAdminName("Administrator");
      setCurrentUserRole("");
      setRoleLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, role, school_id")
      .eq("id", user.id)
      .maybeSingle();

    if (cancelled) return;

    if (profileError) {
      console.error("Could not load user profile:", profileError);
    }

    const name =
      profile?.full_name ||
      user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "Administrator";

    const normalizedRole = (profile?.role || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");

    setAdminName(name);
    setCurrentUserRole(normalizedRole);
    setRoleLoading(false);
  }

  loadUserProfile();

  return () => {
    cancelled = true;
  };
}, [schoolId]);

  
const [tuitionFees, setTuitionFees] = useState(() => {
  const savedFees = localStorage.getItem("schoolDeskTuitionFees");

  return savedFees
    ? { ...initialTuitionFees, ...JSON.parse(savedFees) }
    : initialTuitionFees;
});

useEffect(() => {
  localStorage.setItem(
    "schoolDeskTuitionFees",
    JSON.stringify(tuitionFees)
  );
}, [tuitionFees]);
const [students, setStudents] = useState([]);
const [studentsLoading, setStudentsLoading] = useState(true);
const [canViewMedicalRecords, setCanViewMedicalRecords] = useState(false);

useEffect(() => {
  if (!schoolId) {
    setStudents([]);
    setStudentsLoading(false);
    return;
  }

  let cancelled = false;

  
async function loadStudents() {
  setCanViewMedicalRecords(false);
  let hasMedicalAccess = false;

const { data: studentData, error: studentError } = await supabase
  .from("students")
  .select("id")
  .eq("school_id", schoolId)
  .limit(1);

if (cancelled) return;

if (studentError) {
  console.error("Could not check medical access:", studentError);
} else if (studentData && studentData.length === 0) {
  if (isSchoolOwner) {
    hasMedicalAccess = true;
    setCanViewMedicalRecords(true);
  }
} else if (studentData && studentData.length > 0) {
  const { data: medicalAccess, error: accessError } = await supabase.rpc(
    "can_access_student_medical",
    { target_student_id: studentData[0].id }
  );

  if (cancelled) return;

  if (accessError) {
    console.error("Could not verify medical access:", accessError);
  } else {
    hasMedicalAccess = medicalAccess === true;
setCanViewMedicalRecords(hasMedicalAccess);
  }
}
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("school_id", schoolId)
    .order("date_registered", { ascending: false });

  if (cancelled) return;

  if (error) {
    setError("Could not load students: " + error.message);
    setStudentsLoading(false);
    return;
  }

  const studentIds = (data || []).map((student) => student.id);

  let medicalRecords = [];

  if (studentIds.length > 0 && hasMedicalAccess) {
    const { data: medicalData, error: medicalError } =
      await supabase
        .from("student_medical_records")
        .select("*")
        .in("student_id", studentIds);

    if (cancelled) return;

    if (medicalError) {
      console.error(
        "Could not load medical records:",
        medicalError
      );
    } else {
      medicalRecords = medicalData || [];
    }
  }

  const medicalRecordsByStudent = {};

  medicalRecords.forEach((record) => {
    medicalRecordsByStudent[record.student_id] = record;
  });

  const loadedStudents = (data || []).map((student) => {
    const firstName = student.first_name || "";
    const surname = student.surname || "";

    const medicalRecord =
      medicalRecordsByStudent[student.id] || {};

    return {
      id: student.id,
      admissionNo: student.admission_number || "",
      firstName,
      middleName: "",
      surname,
      name: [firstName, surname].filter(Boolean).join(" "),
      className: student.class_name || "",
      transportRouteId: student.transport_route_id || "",
      dateOfBirth: student.date_of_birth
        ? student.date_of_birth.split("-").reverse().join("/")
        : "",
      gender: student.gender || "",
      fatherName: student.father_name || "",
      fatherPhone: student.father_phone || "",
      motherName: student.mother_name || "",
      motherPhone: student.mother_phone || "",
      guardianName: student.guardian_name || "",
      guardian: student.guardian_name || "",
      guardianRelationship: student.guardian_relationship || "",
      guardianPhone: student.guardian_phone || "",
      phone: student.guardian_phone || "",

      medicalConditions: medicalRecord.medical_conditions || "",
      allergies: medicalRecord.allergies || "",
      currentMedication: medicalRecord.current_medication || "",
      emergencyMedicalInstructions:
        medicalRecord.emergency_medical_instructions || "",
      additionalMedicalNotes:
        medicalRecord.additional_medical_notes || "",

      fee: tuitionFees[student.class_name] || 0,
      paid: 0,
      studentStatus: student.student_status || "Active",
    };
  });

  setStudents(loadedStudents);
  setStudentsLoading(false);
}


  loadStudents();

  return () => {
    cancelled = true;
  };
}, [schoolId]);
const [learnerSearch, setLearnerSearch] = useState("");
const [learnerRecordView, setLearnerRecordView] = useState("active");


const [payments, setPayments] = useState([]);

useEffect(() => {
  if (!schoolId) {
    setPayments([]);
    return;
  }

  let cancelled = false;

  async function loadPayments() {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("school_id", schoolId)
      .order("payment_date", { ascending: false });

    if (cancelled) return;

    if (error) {
      console.error("Could not load payments:", error);
      setPaymentError("Could not load payment records: " + error.message);
      return;
    }

    setPayments(
      (data || []).map((payment) => ({
        id: payment.id,
        studentId: payment.student_id,
        amount: Number(payment.amount),
        method: payment.payment_method,
        status: payment.payment_status || "completed",
      
        reference: payment.reference || "",
        date: payment.payment_date,
      }))
    );
  }

  loadPayments();

  return () => {
    cancelled = true;
  };
}, [schoolId]);
useEffect(() => {
  setStudents((previousStudents) => {
    let changed = false;

    const updatedStudents = previousStudents.map((student) => {
      const paid = payments
        .filter(
  (payment) =>
    payment.studentId === student.id &&
    (!payment.status || payment.status === "completed")
)
        .reduce((sum, payment) => sum + payment.amount, 0);

      if (student.paid === paid) {
        return student;
      }

      changed = true;
      return { ...student, paid };
    });

    return changed ? updatedStudents : previousStudents;
  });
}, [payments, students]);

const [transportRoutes, setTransportRoutes] = useState([]);

useEffect(() => {
  async function loadTransportRoutes() {
    if (!schoolId) return;

    const legacyKey = "schoolDeskTransportRoutes";
    const backupKey = `schoolDeskTransportRoutes_${schoolId}`;

    try {
      // Read existing routes from localStorage
      const savedRoutes = localStorage.getItem(legacyKey);
      const legacyRoutes = savedRoutes ? JSON.parse(savedRoutes) : [];

      if (legacyRoutes.length > 0) {
        // Check routes already saved for this school
        const { data: existingRoutes, error: checkError } = await supabase
          .from("transport_routes")
          .select("id")
          .eq("school_id", schoolId);

        if (checkError) throw checkError;

        const existingIds = new Set(
          (existingRoutes || []).map((route) => String(route.id))
        );

        // Prepare only routes that have not yet been migrated
        const routesToInsert = legacyRoutes
          .filter((route) => !existingIds.has(String(route.id)))
          .map((route) => ({
            id: String(route.id),
            school_id: schoolId,
            name: route.name,
            pickup_points: route.pickupPoints,
            fee: Number(route.fee),
          }));

        if (routesToInsert.length > 0) {
          const { error: insertError } = await supabase
            .from("transport_routes")
            .insert(routesToInsert);

          if (insertError) throw insertError;
        }

        // Keep a backup before removing the old shared key
        localStorage.setItem(backupKey, JSON.stringify(legacyRoutes));
        localStorage.removeItem(legacyKey);
      }

      // Load routes from Supabase
      const { data, error } = await supabase
        .from("transport_routes")
        .select("*")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      setTransportRoutes(
        (data || []).map((route) => ({
          id: route.id,
          name: route.name,
          pickupPoints: route.pickup_points,
          fee: Number(route.fee),
        }))
      );
    } catch (error) {
      console.error("Could not load transport routes:", error);
    }
  }

  loadTransportRoutes();
}, [schoolId]);


 const [selectedStudent, setSelectedStudent] = useState(null);
const [isEditingStudent, setIsEditingStudent] = useState(false);


const [showPaymentForm, setShowPaymentForm] = useState(false);
const [paymentForm, setPaymentForm] = useState({
  admissionNo: "",
  amount: "",
  method: "M-Pesa",
  reference: "",
  date: new Date().toISOString().slice(0, 10),
});
const [paymentError, setPaymentError] = useState("");
const [stkPhoneNumber, setStkPhoneNumber] = useState("");
const [stkStudentId, setStkStudentId] = useState("");
const [stkAmount, setStkAmount] = useState("");
const [stkLoading, setStkLoading] = useState(false);
const [stkMessage, setStkMessage] = useState("");
const [stkError, setStkError] = useState("");
 const [attendanceDate, setAttendanceDate] = useState(() => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
});

const [attendanceClass, setAttendanceClass] = useState("");
const [attendanceRecords, setAttendanceRecords] = useState({});
const [attendanceLoading, setAttendanceLoading] = useState(false);
const [attendanceSaving, setAttendanceSaving] = useState(false);
const [attendanceError, setAttendanceError] = useState("");
const [attendanceMessage, setAttendanceMessage] = useState("");
useEffect(() => {
  if (!schoolId || !attendanceDate) {
    setAttendanceRecords({});
    return;
  }

  let cancelled = false;

  async function loadAttendance() {
    setAttendanceLoading(true);
    setAttendanceError("");

    const { data, error } = await supabase
      .from("attendance")
      .select("student_id, status")
      .eq("school_id", schoolId)
      .eq("attendance_date", attendanceDate);

    if (cancelled) return;

    if (error) {
      console.error("Could not load attendance:", error);
      setAttendanceError("Could not load attendance: " + error.message);
    } else {
      const records = {};

      (data || []).forEach((record) => {
        records[record.student_id] = record.status;
      });

      setAttendanceRecords(records);
    }

    setAttendanceLoading(false);
  }

  loadAttendance();

  return () => {
    cancelled = true;
  };
}, [schoolId, attendanceDate]);
async function handleSaveAttendance(event) {
  event.preventDefault();

  setAttendanceError("");
  setAttendanceMessage("");

  if (!schoolId || !attendanceClass) {
    setAttendanceError("Please select a class first.");
    return;
  }

 const classStudents = students.filter(
  (student) =>
    student.className === attendanceClass &&
    (student.studentStatus || "active").toLowerCase() !== "inactive"
);

  if (classStudents.length === 0) {
    setAttendanceError("No learners found in this class.");
    return;
  }

  const attendanceData = classStudents.map((student) => ({
    school_id: schoolId,
    student_id: student.id,
    attendance_date: attendanceDate,
    status: attendanceRecords[student.id] || "Present",
  }));

  setAttendanceSaving(true);

  const { error } = await supabase
    .from("attendance")
    .upsert(attendanceData, {
      onConflict: "school_id,student_id,attendance_date",
    });

  setAttendanceSaving(false);

  if (error) {
    console.error("Could not save attendance:", error);
    setAttendanceError("Could not save attendance: " + error.message);
    return;
  }

  setAttendanceMessage("Attendance saved successfully!");
}
const [activePage, setActivePage] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const activeStudents = students.filter(
  (student) =>
    (student.studentStatus || "active").toLowerCase() !== "inactive"
);

const totalStudents = activeStudents.length;

const totalExpected = activeStudents.reduce(
  (sum, student) => sum + student.fee,
  0
);

const totalCollected = activeStudents.reduce(
  (sum, student) => sum + student.paid,
  0
);

const totalBalance = totalExpected - totalCollected;

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      student.name.toLowerCase().includes(searchText) ||
      student.admissionNo.toLowerCase().includes(searchText) ||
      student.className.toLowerCase().includes(searchText)
    );
  });

  
function handlePaymentInputChange(event) {
  const { name, value } = event.target;

  setPaymentForm((previous) => ({
    ...previous,
    [name]: value,
  }));

  setPaymentError("");
}


async function handleInitiateMpesaPayment(event) {
  event.preventDefault();

  setStkError("");
  setStkMessage("");

  if (!stkStudentId || !stkPhoneNumber.trim() || !stkAmount) {
    setStkError("Please select a student, enter a phone number and payment amount.");
    return;
  }

  const amount = Number(stkAmount);

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    setStkError("Enter a valid payment amount in whole Kenyan shillings.");
    return;
  }

  setStkLoading(true);

  try {
    const { data, error } = await supabase.functions.invoke(
      "Initiate-mpesa-stk",
      {
        body: {
          studentId: stkStudentId,
          amount,
          phoneNumber: stkPhoneNumber.trim(),
        },
      }
    );

    if (error) {
      throw new Error(error.message || "Unable to initiate M-Pesa payment.");
    }

    if (!data || !data.success) {
      throw new Error(data?.error || data?.message || "M-Pesa request failed.");
    }

    setStkMessage(
      data.message || "STK Push sent. Check the phone and enter your M-Pesa PIN."
    );

    setStkAmount("");
  } catch (error) {
    console.error("M-Pesa STK Push error:", error);
    setStkError(error.message || "An unexpected error occurred.");
  } finally {
    setStkLoading(false);
  }
}

async function handleRecordPayment(event) {
  event.preventDefault();

  const student = activeStudents.find(
    (item) => item.admissionNo === paymentForm.admissionNo
  );

  if (!student) {
    setPaymentError("Please select a registered student.");
    return;
  }

  if (!schoolId) {
    setPaymentError("School information is missing. Please sign in again.");
    return;
  }

  const amount = Number(paymentForm.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    setPaymentError("Enter a payment amount greater than zero.");
    return;
  }

  const currentBalance = Math.max(0, student.fee - student.paid);

  if (amount > currentBalance) {
    setPaymentError(
      `The payment exceeds the remaining balance of KSh ${currentBalance.toLocaleString("en-KE")}.`
    );
    return;
  }

  const { data, error } = await supabase
    .from("payments")
    .insert({
      school_id: schoolId,
      student_id: student.id,
      amount,
      payment_method: paymentForm.method,
      reference: paymentForm.reference.trim() || null,
      payment_date: paymentForm.date,
    })
    .select()
    .single();

  if (error) {
    console.error("Could not save payment:", error);
    setPaymentError("Could not save payment: " + error.message);
    return;
  }

  const newPayment = {
    id: data.id,
    studentId: data.student_id,
    amount: Number(data.amount),
    method: data.payment_method,
    reference: data.reference || "",
    date: data.payment_date,
  };

  setPayments((previous) => [...previous, newPayment]);

  setPaymentForm({
    admissionNo: "",
    amount: "",
    method: "M-Pesa",
    reference: "",
    date: new Date().toISOString().slice(0, 10),
  });

  setPaymentError("");
  setShowPaymentForm(false);
}


 function handleInputChange(event) {
  const { name, value } = event.target;

  setForm((previous) => ({
    ...previous,
    [name]: value,
  }));

  setError("");
} 
async function handleRegister(event) {
  event.preventDefault();

  
  const firstName = form.firstName.trim();
  const middleName = form.middleName.trim();
  const surname = form.surname.trim();
  const motherName = form.motherName.trim();
  const motherPhone = form.motherPhone.trim();
  const fatherName = form.fatherName.trim();
  const fatherPhone = form.fatherPhone.trim();
  const guardianName = form.guardianName.trim();
  const guardianRelationship = form.guardianRelationship.trim();
  const guardianPhone = form.guardianPhone.trim();
  const dateOfBirth = form.dateOfBirth.trim();

  if (!schoolId) {
    setError("Your school account could not be identified. Please sign in again.");
    return;
  }

  if (!firstName || !surname || !dateOfBirth) {
  setError("Please fill in the first name, surname, and date of birth.");
  return;
}

  if (!motherName && !fatherName && !guardianName) {
    setError("Please enter the mother's name, father's name, or guardian's name.");
    return;
  }

  const validDateFormat =
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;

  if (!validDateFormat.test(dateOfBirth)) {
    setError("Enter the date of birth in DD/MM/YYYY format.");
    return;
  }

  const [day, month, year] = dateOfBirth.split("/").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    setError("Please enter a valid date of birth.");
    return;
  }

  for (const contactPhone of [motherPhone, fatherPhone, guardianPhone]) {
    if (contactPhone && !/^\d{10}$/.test(contactPhone)) {
      setError("Contact phone numbers must contain 10 digits, e.g. 0712345678.");
      return;
    }
  }


  const { data, error: insertError } = await supabase
    .from("students")
    .insert({
      school_id: schoolId,
      first_name: firstName,
      surname: surname,
      date_of_birth: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      gender: form.gender || null,
      class_name: form.className,
      transport_route_id: form.transportRouteId || null,
      father_name: fatherName,
      father_phone: fatherPhone,
      mother_name: motherName,
      mother_phone: motherPhone,
      guardian_name: guardianName,
      guardian_relationship: guardianRelationship,
      guardian_phone: guardianPhone,
      student_status: "active",
      date_registered: new Date().toISOString().split("T")[0],
    })
    .select()
    .single();

  if (insertError) {
    setError("Could not register the student: " + insertError.message);
    return;
  }
  let medicalSaveError = "";

if (canViewMedicalRecords) {
  const medicalConditions = form.medicalConditions.trim();
  const allergies = form.allergies.trim();

  if (medicalConditions || allergies) {
    const { error: medicalInsertError } = await supabase
      .from("student_medical_records")
      .insert({
        student_id: data.id,
        medical_conditions: medicalConditions || null,
        allergies: allergies || null,
      });

    if (medicalInsertError) {
      console.error(
        "Could not save student medical records:",
        medicalInsertError
      );

      medicalSaveError =
        "Student registered, but medical information could not be saved: " +
        medicalInsertError.message;
    }
  }
}

  const name = [firstName, middleName, surname]
    .filter(Boolean)
    .join(" ");

  const newStudent = {
    id: data.id,
    admissionNo: data.admission_number,
    name,
    firstName,
    middleName,
    surname,
    className: data.class_name,
    dateOfBirth,
    motherName,
    motherPhone,
    fatherName,
    fatherPhone,
    guardian: guardianName || motherName || fatherName,
    guardianName,
    guardianRelationship,
    guardianPhone,
    phone: guardianPhone || motherPhone || fatherPhone || "",
   medicalConditions: canViewMedicalRecords
  ? form.medicalConditions.trim()
  : "",
allergies: canViewMedicalRecords
  ? form.allergies.trim()
  : "",
    fee: tuitionFees[form.className] || 0,
    paid: 0,
  };

  setStudents((previous) => [...previous, newStudent]);
  setForm(emptyForm);
  setShowForm(false);
  setError(medicalSaveError);
  setSearch("");
  setActivePage("Students");
}


  function openRegistrationForm() {
    setForm(emptyForm);
    setError("");
     setActivePage("Students");
    setShowForm(true);
  }

  function renderStudentsTable(studentList) {
    if (studentList.length === 0) {
      return <p className="empty-message">No students found.</p>;
    }

    return (
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Admission No.</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>Guardian</th>
              <th>School Fee</th>
              <th>Paid</th>
              <th>Balance</th>
            </tr>
          </thead>

          <tbody>
            {studentList.map((student) => (
              <tr key={student.id}>
                <td>{student.admissionNo}</td>
                
<td>
  <button
    type="button"
    className="student-name-button"
    onClick={() => openStudentProfile(student)}
  >
    {student.name}
  </button>
</td>

                <td>{student.className}</td>
                <td>{student.guardian}</td>
                <td>
                  KSh {student.fee.toLocaleString("en-KE")}
                </td>
                <td>
                  KSh {student.paid.toLocaleString("en-KE")}
                </td>
                <td>
                  KSh {(student.fee - student.paid).toLocaleString("en-KE")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  
function openStudentProfile(student) {
  setActivePage("Students")
  setSelectedStudent(student);
  setIsEditingStudent(false);
  setError("");
}



async function handleStudentEdit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  const firstName = formData.get("firstName").trim();
  const middleName = formData.get("middleName").trim();
  const surname = formData.get("surname").trim();
  const admissionNumber = formData.get("admissionNumber").trim();

  const updatedName = [firstName, middleName, surname]
    .filter(Boolean)
    .join(" ");

  const guardianName = formData.get("guardianName").trim();
  const guardianPhone = formData.get("guardianPhone").trim();

  const motherPhone = formData.get("motherPhone").trim();
  const fatherPhone = formData.get("fatherPhone").trim();

  if (!firstName || !surname || !guardianName || !guardianPhone) {
    setError("Please fill in the required fields.");
    return;
  }

  const phoneNumbers = [guardianPhone, motherPhone, fatherPhone];

  for (const number of phoneNumbers) {
    if (number && !/^\d{10}$/.test(number)) {
      setError("Phone numbers must contain exactly 10 digits.");
      return;
    }
  }

  const updatedStudent = {
    ...selectedStudent,
    admissionNo: admissionNumber,
    name: updatedName,
    firstName,
    middleName,
    surname,
    dateOfBirth: formData.get("dateOfBirth"),
    motherName: formData.get("motherName").trim(),
    motherPhone,
    fatherName: formData.get("fatherName").trim(),
    fatherPhone,
    guardian: guardianName,
    guardianName,
    guardianRelationship: formData.get("guardianRelationship").trim(),
    guardianPhone,
    phone: guardianPhone,
    transportRouteId: formData.get("transportRouteId") || "",
    medicalConditions: canViewMedicalRecords
  ? (formData.get("medicalConditions") || "").trim()
  : selectedStudent.medicalConditions || "",

allergies: canViewMedicalRecords
  ? (formData.get("allergies") || "").trim()
  : selectedStudent.allergies || "",

currentMedication: canViewMedicalRecords
  ? (formData.get("currentMedication") || "").trim()
  : selectedStudent.currentMedication || "",

emergencyMedicalInstructions: canViewMedicalRecords
  ? (formData.get("emergencyMedicalInstructions") || "").trim()
  : selectedStudent.emergencyMedicalInstructions || "",

additionalMedicalNotes: canViewMedicalRecords
  ? (formData.get("additionalMedicalNotes") || "").trim()
  : selectedStudent.additionalMedicalNotes || "",
  };

  const { error } = await supabase
    .from("students")
    .update({
      first_name: firstName,
      admission_number: admissionNumber,
      surname,
      date_of_birth: updatedStudent.dateOfBirth || null,
      mother_name: updatedStudent.motherName,
      mother_phone: motherPhone,
      father_name: updatedStudent.fatherName,
      father_phone: fatherPhone,
      guardian_name: guardianName,
      guardian_relationship: updatedStudent.guardianRelationship,
      guardian_phone: guardianPhone,
      transport_route_id: updatedStudent.transportRouteId || null,
    })
    .eq("id", selectedStudent.id)
    .eq("school_id", schoolId);

  if (error) {
  if (error.code === "23505") {
    setError(
      "This admission number is already assigned to another learner in your school. Please use a different number."
    );
  } else {
    setError("Could not update learner: " + error.message);
  }

  return;
}
  if (canViewMedicalRecords) {
const { error: medicalError } = await supabase
  .from("student_medical_records")
  .upsert(
    {
      student_id: selectedStudent.id,
      medical_conditions: updatedStudent.medicalConditions || null,
      allergies: updatedStudent.allergies || null,
      current_medication: updatedStudent.currentMedication || null,
      emergency_medical_instructions:
        updatedStudent.emergencyMedicalInstructions || null,
      additional_medical_notes:
        updatedStudent.additionalMedicalNotes || null,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "student_id",
    }
  );

if (medicalError) {
  setError("Could not update medical records: " + medicalError.message);
  return;
}
} // closes if (canViewMedicalRecords)

  setStudents((previous) =>
    previous.map((student) =>
      student.id === selectedStudent.id ? updatedStudent : student
    )
  );

  setSelectedStudent(updatedStudent);
  setIsEditingStudent(false);
  setError("");
}



async function handleDeactivateStudent() {
  if (!selectedStudent || !schoolId) return;

  const confirmed = window.confirm(
    "Are you sure you want to deactivate this student? Their payment history, attendance and medical records will be preserved."
  );

  if (!confirmed) return;

  setError("");

  const { data, error } = await supabase
    .from("students")
    .update({ student_status: "inactive" })
    .eq("id", selectedStudent.id)
    .eq("school_id", schoolId)
    .select()
    .maybeSingle();

  if (error) {
    setError("Could not deactivate student: " + error.message);
    return;
  }

  if (!data) {
    setError("Student was not found or you do not have permission to update this record.");
    return;
  }

  setStudents((previousStudents) =>
    previousStudents.map((student) =>
      student.id === selectedStudent.id
        ? { ...student, studentStatus: "inactive" }
        : student
    )
  );

  setSelectedStudent((previous) => ({
    ...previous,
    studentStatus: "inactive",
  }));

  alert("Student deactivated successfully. Their historical records have been preserved.");
}
async function handleReactivateStudent() {
  if (!selectedStudent || !schoolId) return;

  const confirmed = window.confirm(
    "Are you sure you want to reactivate this student?"
  );

  if (!confirmed) return;

  setError("");

  const { data, error } = await supabase
    .from("students")
    .update({ student_status: "active" })
    .eq("id", selectedStudent.id)
    .eq("school_id", schoolId)
    .select()
    .maybeSingle();

  if (error) {
    setError("Could not reactivate student: " + error.message);
    return;
  }

  if (!data) {
    setError("Student was not found or you do not have permission to update this record.");
    return;
  }

  setStudents((previousStudents) =>
    previousStudents.map((student) =>
      student.id === selectedStudent.id
        ? { ...student, studentStatus: "active" }
        : student
    )
  );

  setSelectedStudent((previous) => ({
    ...previous,
    studentStatus: "active",
  }));

  alert("Student reactivated successfully.");
}

function renderStudentProfile() {
  if (!selectedStudent) return null;

  const student = students.find(
    (item) => item.id === selectedStudent.id
  );

  if (!student) return null;

  const nameParts = (student.name || "").trim().split(/\s+/);

  const firstName = student.firstName || nameParts[0] || "";
  const middleName = student.middleName || "";
  const surname =
    student.surname || nameParts.slice(1).join(" ");

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Student Profile</h2>
          <p>Admission number: {student.admissionNo}</p>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            setSelectedStudent(null);
            setIsEditingStudent(false);
            setError("");
          }}
        >
          Back to Students
        </button>
      </div>

      {!isEditingStudent ? (
        <>
          <h3>Personal Information</h3>

          <div className="profile-details">
            <div>
              <span>Full Name</span>
              <strong>{student.name || "Not provided"}</strong>
            </div>

            <div>
              <span>Class</span>
              <strong>{student.className || "Not provided"}</strong>
            </div>

            <div>
              <span>Date of Birth</span>
              <strong>{student.dateOfBirth || "Not provided"}</strong>
            </div>

            <div>
              <span>Admission Number</span>
              <strong>{student.admissionNo}</strong>
            </div>
          </div>

          <h3>Parent Information</h3>

          <div className="profile-details">
            <div>
              <span>Mother's Name</span>
              <strong>{student.motherName || "Not provided"}</strong>
            </div>

            <div>
              <span>Mother's Phone</span>
              <strong>{student.motherPhone || "Not provided"}</strong>
            </div>

            <div>
              <span>Father's Name</span>
              <strong>{student.fatherName || "Not provided"}</strong>
            </div>

            <div>
              <span>Father's Phone</span>
              <strong>{student.fatherPhone || "Not provided"}</strong>
            </div>
          </div>

          <h3>Guardian Information</h3>

          <div className="profile-details">
            <div>
              <span>Guardian's Name</span>
              <strong>
                {student.guardianName || student.guardian || "Not provided"}
              </strong>
            </div>

            <div>
              <span>Relationship</span>
              <strong>{student.guardianRelationship || "Not provided"}</strong>
            </div>

            <div>
              <span>Guardian Phone</span>
              <strong>
                {student.guardianPhone || student.phone || "Not provided"}
              </strong>
            </div>
                    
                   </div>

          <h3>Transport Information</h3>

          <div className="profile-details">
            <div>
              <span>Transport Route</span>
              <strong>
                {transportRoutes.find(
                  (route) =>
                    String(route.id) === String(student.transportRouteId)
                )?.name || "Does not use school transport"}
              </strong>
            </div>

            <div>
              <span>Transport Fee Per Term</span>
              <strong>
                {transportRoutes.find(
                  (route) =>
                    String(route.id) === String(student.transportRouteId)
                )
                  ? `KSh ${transportRoutes
                      .find(
                        (route) =>
                          String(route.id) === String(student.transportRouteId)
                      )
                      .fee.toLocaleString("en-KE")}`
                  : "KSh 0"}
              </strong>
            </div>
          </div>

         {canViewMedicalRecords && (
  <>
    <h3>Medical Information</h3>

    <div className="profile-details">
      <div>
        <span>Medical Conditions</span>
        <strong>{student.medicalConditions || "None recorded"}</strong>
      </div>

      <div>
        <span>Allergies</span>
        <strong>{student.allergies || "None recorded"}</strong>
      </div>

      <div>
        <span>Current Medication</span>
        <strong>{student.currentMedication || "None recorded"}</strong>
      </div>

      <div>
        <span>Emergency Medical Instructions</span>
        <strong>
          {student.emergencyMedicalInstructions || "None recorded"}
        </strong>
      </div>

      <div>
        <span>Additional Medical Notes</span>
        <strong>{student.additionalMedicalNotes || "None recorded"}</strong>
      </div>
    </div>
  </>
)}

          
<div className="form-actions">
  <button
    type="button"
    className="primary-button"
    onClick={() => {
      setError("");
      setIsEditingStudent(true);
    }}
  >
    Edit Student Details
  </button>

  {student.studentStatus !== "inactive" && (
    <button
      type="button"
      className="secondary-button"
      onClick={handleDeactivateStudent}
    >
      Deactivate Student
    </button>
  )}

  {student.studentStatus === "inactive" && (
    <button
      type="button"
      className="primary-button"
      onClick={handleReactivateStudent}
    >
      Reactivate Student
    </button>
  )}
</div>

{student.studentStatus === "inactive" && (
  <p className="form-success">
    This student is currently inactive.
  </p>
)}

        </>
      ) : (
        <form className="student-form" onSubmit={handleStudentEdit}>
          <h3>Personal Information</h3>

          <label>
            First Name *
            <input
              name="firstName"
              defaultValue={firstName}
              required
            />
          </label>

          <label>
            Middle Name
            <input
              name="middleName"
              defaultValue={middleName}
            />
          </label>

          <label>
            Surname *
            <input
              name="surname"
              defaultValue={surname}
              required
            />
          </label>
          <label>
  Admission Number *
  <input
    name="admissionNumber"
    defaultValue={student.admissionNo || ""}
    required
  />
</label>
          <label>
  Transport Route
  <select
    name="transportRouteId"
    defaultValue={String(student.transportRouteId || "")}
  >
    <option value="">Does not use school transport</option>

    {transportRoutes.map((route) => (
      <option key={route.id} value={String(route.id)}>
        {route.name} - KSh {route.fee.toLocaleString("en-KE")} per term
      </option>
    ))}
  </select>
</label>

          <label>
            Class
            <input
              value={student.className || ""}
              readOnly
            />
          </label>

          <label>
            Date of Birth
            <input
              type="date"
              name="dateOfBirth"
              defaultValue={student.dateOfBirth || ""}
            />
          </label>

          <h3>Parent Information</h3>

          <label>
            Mother's Name
            <input
              name="motherName"
              defaultValue={student.motherName || ""}
            />
          </label>

          <label>
            Mother's Phone
            <input
              name="motherPhone"
              type="tel"
              maxLength={10}
              defaultValue={student.motherPhone || ""}
            />
          </label>

          <label>
            Father's Name
            <input
              name="fatherName"
              defaultValue={student.fatherName || ""}
            />
          </label>

          <label>
            Father's Phone
            <input
              name="fatherPhone"
              type="tel"
              maxLength={10}
              defaultValue={student.fatherPhone || ""}
            />
          </label>

          <h3>Guardian Information</h3>

          <label>
            Guardian's Name *
            <input
              name="guardianName"
              defaultValue={student.guardianName || student.guardian || ""}
              required
            />
          </label>

          <label>
            Relationship to Learner
            <input
              name="guardianRelationship"
              defaultValue={student.guardianRelationship || ""}
            />
          </label>

          <label>
            Guardian's Phone *
            <input
              name="guardianPhone"
              type="tel"
              maxLength={10}
              defaultValue={student.guardianPhone || student.phone || ""}
              required
            />
          </label>

                    <h3>Transport Information</h3>

          <div className="profile-details">
            <div>
              <span>Transport Route</span>
              <strong>
                {transportRoutes.find(
                  (route) =>
                    String(route.id) === String(student.transportRouteId)
                )?.name || "Does not use school transport"}
              </strong>
            </div>

            <div>
              <span>Transport Fee Per Term</span>
              <strong>
                {transportRoutes.find(
                  (route) =>
                    String(route.id) === String(student.transportRouteId)
                )
                  ? `KSh ${transportRoutes
                      .find(
                        (route) =>
                          String(route.id) === String(student.transportRouteId)
                      )
                      .fee.toLocaleString("en-KE")}`
                  : "KSh 0"}
              </strong>
            </div>
          </div>
         {canViewMedicalRecords && (
  <>
    <h3>Medical Information</h3>

    <label>
      Medical Conditions
      <textarea
        name="medicalConditions"
        defaultValue={student.medicalConditions || ""}
      />
    </label>

    <label>
      Allergies
      <textarea
        name="allergies"
        defaultValue={student.allergies || ""}
      />
    </label>

    <label>
      Current Medication
      <textarea
        name="currentMedication"
        defaultValue={student.currentMedication || ""}
      />
    </label>

    <label>
      Emergency Medical Instructions
      <textarea
        name="emergencyMedicalInstructions"
        defaultValue={student.emergencyMedicalInstructions || ""}
      />
    </label>

    <label>
      Additional Medical Notes
      <textarea
        name="additionalMedicalNotes"
        defaultValue={student.additionalMedicalNotes || ""}
      />
    </label>
  </>
)}

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="primary-button">
              Save Changes
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setIsEditingStudent(false);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function renderDashboard() {
    return (
      <>
        <section className="welcome-banner">
          <div>
            <p className="eyebrow">SCHOOLDESK MANAGEMENT SYSTEM</p>
            <h2>Welcome back, {adminName || "Administrator"}!</h2>
            <p>Manage your students, fees and school records in one place.</p>
          </div>

          <button className="primary-button" onClick={openRegistrationForm}>
            + Register Student
          </button>
        </section>

        <section className="summary-grid">
          <article className="summary-card">
            <span className="summary-icon">👨‍🎓</span>
            <p>Total Students</p>
            <h2>{totalStudents}</h2>
          </article>

          <article className="summary-card">
            <span className="summary-icon">💰</span>
            <p>Expected Fees</p>
            <h2>KSh {totalExpected.toLocaleString("en-KE")}</h2>
          </article>

          <article className="summary-card">
            <span className="summary-icon">✅</span>
            <p>Fees Collected</p>
            <h2>KSh {totalCollected.toLocaleString("en-KE")}</h2>
          </article>

          <article className="summary-card">
            <span className="summary-icon">📋</span>
            <p>Outstanding Fees</p>
            <h2>KSh {totalBalance.toLocaleString("en-KE")}</h2>
          </article>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Student Records</h2>
              <p>Overview of registered students and their fees.</p>
            </div>

            <button
              className="secondary-button"
              onClick={() => setActivePage("Students")}
            >
              View All Students
            </button>
          </div>

          {renderStudentsTable(activeStudents.slice(-5).reverse())}
        </section>
      </>
    );
  }

  function renderStudentsPage() {
    if (selectedStudent) {
  return renderStudentProfile();
}
        const classCounts = Object.keys(tuitionFees).map((className) => ({
  name: className,
  count: activeStudents.filter(
    (student) => student.className === className
  ).length,
}));

const enrolledClasses = classCounts.filter(
  (item) => item.count > 0
);

const totalLearners = activeStudents.length;
const classesWithLearners = enrolledClasses.length;
        const chartColors = [
      "#4F46E5",
      "#0891B2",
      "#059669",
      "#D97706",
      "#DB2777",
      "#7C3AED",
      "#DC2626",
      "#65A30D",
      "#2563EB",
      "#9333EA",
      "#0D9488",
      "#EA580C",
    ];

    let currentPercentage = 0;

    const pieGradient = enrolledClasses
      .map((item, index) => {
        const percentage = totalLearners
          ? (item.count / totalLearners) * 100
          : 0;

        const start = currentPercentage;
        currentPercentage += percentage;

        return `${chartColors[index % chartColors.length]} ${start}% ${currentPercentage}%`;
      })
      .join(", ");
      return (
      <>
        <section className="page-heading">
          <div>
            <h2>Student Registration</h2>
            <p>Register students and manage their school records.</p>
          </div>

          {!showForm && (
            <button className="primary-button" onClick={openRegistrationForm}>
              + Register Student
            </button>
          )}
        </section>

        {showForm && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Register a New Student</h2>
                <p>Enter the student and parent or guardian details below.</p>
              </div>

              <button
                className="secondary-button"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
              >
                Cancel
              </button>
            </div>

            <form className="student-form" onSubmit={handleRegister}>
             


<label>
  Child's First Name *
  <input
    name="firstName"
    value={form.firstName}
    onChange={handleInputChange}
    placeholder="Enter first name"
    required
  />
</label>

<label>
  Middle Name
  <input
    name="middleName"
    value={form.middleName}
    onChange={handleInputChange}
    placeholder="Enter middle name (optional)"
  />
</label>

<label>
  Child's Surname *
  <input
    name="surname"
    value={form.surname}
    onChange={handleInputChange}
    placeholder="Enter surname"
    required
  />
</label>

<label>
  Class *
  <select
    name="className"
    value={form.className}
    onChange={handleInputChange}
    required
  >
    {Object.keys(tuitionFees).map((className) => (
      <option key={className} value={className}>
        {className}
      </option>
    ))}
  </select>
</label>
<label>
  Transport Route
  <select
    name="transportRouteId"
    value={form.transportRouteId || ""}
    onChange={handleInputChange}
  >
    <option value="">Does not use school transport</option>

    {transportRoutes.map((route) => (
      <option key={route.id} value={String(route.id)}>
        {route.name} - KSh {route.fee.toLocaleString("en-KE")} per term
      </option>
    ))}
  </select>
</label>

<label>
  Date of Birth (DD/MM/YYYY) *
  <input
    name="dateOfBirth"
    type="text"
    value={form.dateOfBirth}
    onChange={handleInputChange}
    placeholder="e.g. 25/04/2021"
    pattern="(0[1-9]|[12][0-9]|3[01])/(0[1-9]|1[0-2])/[0-9]{4}"
    title="Enter the date in DD/MM/YYYY format"
    required
  />
</label>

<h3>Parent Details</h3>

<label>
  Mother's Full Name
  <input
    name="motherName"
    value={form.motherName}
    onChange={handleInputChange}
    placeholder="Enter mother's full name"
  />
</label>

<label>
  Mother's Phone Number
  <input
    name="motherPhone"
    type="tel"
    value={form.motherPhone}
    onChange={handleInputChange}
    placeholder="e.g. 0712345678"
  />
</label>

<label>
  Father's Full Name
  <input
    name="fatherName"
    value={form.fatherName}
    onChange={handleInputChange}
    placeholder="Enter father's full name"
  />
</label>

<label>
  Father's Phone Number
  <input
    name="fatherPhone"
    type="tel"
    value={form.fatherPhone}
    onChange={handleInputChange}
    placeholder="e.g. 0712345678"
  />
</label>

<h3>Guardian Details</h3>

<label>
  Guardian's Full Name
  <input
    name="guardianName"
    value={form.guardianName}
    onChange={handleInputChange}
    placeholder="Enter guardian's full name"
  />
</label>

<label>
  Relationship to Child
  <input
    name="guardianRelationship"
    value={form.guardianRelationship}
    onChange={handleInputChange}
    placeholder="e.g. Aunt, Uncle, Grandparent"
  />
</label>

<label>
  Guardian's Phone Number
  <input
    name="guardianPhone"
    type="tel"
    value={form.guardianPhone}
    onChange={handleInputChange}
    placeholder="e.g. 0712345678"
  />
</label>

{canViewMedicalRecords && (
  <>
    <h3>Medical Information</h3>

    <label>
      Medical Conditions
      <textarea
        name="medicalConditions"
        value={form.medicalConditions}
        onChange={handleInputChange}
        placeholder="List any medical conditions, or enter None"
        rows={3}
      />
    </label>

    <label>
      Allergies
      <textarea
        name="allergies"
        value={form.allergies}
        onChange={handleInputChange}
        placeholder="List any known allergies, or enter None"
        rows={3}
      />
    </label>
  </>
)}


              {error && <p className="form-error">{error}</p>}

              <div className="form-actions">
                <button type="submit" className="primary-button">
                  Save Student
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

               <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Student Overview</h2>
              <p>A summary of learner enrolment across classes.</p>
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginBottom: "28px"
          }}>
            <div style={{
              padding: "22px",
              borderRadius: "12px",
              background: "#EEF2FF"
            }}>
              <p style={{ margin: 0, color: "#4F46E5" }}>Total Learners</p>
              <h2 style={{ fontSize: "32px", margin: "10px 0 0" }}>
                {totalLearners}
              </h2>
            </div>

            <div style={{
              padding: "22px",
              borderRadius: "12px",
              background: "#ECFDF5"
            }}>
              <p style={{ margin: 0, color: "#059669" }}>Classes With Learners</p>
              <h2 style={{ fontSize: "32px", margin: "10px 0 0" }}>
                {classesWithLearners}
              </h2>
            </div>
          </div>

          <h3 style={{ marginBottom: "20px" }}>
            Learner Distribution by Class
          </h3>

          {totalLearners === 0 ? (
            <p>No learner records yet. Register a learner to see the chart.</p>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "30px",
              alignItems: "center"
            }}>
             <div style={{
  width: "260px",
  height: "260px",
  borderRadius: "50%",
  background: `conic-gradient(${pieGradient})`,
  margin: "0 auto",
  position: "relative"
}}>
  {enrolledClasses.reduce((acc, item, index) => {
    const percentage = totalLearners > 0
      ? (item.count / totalLearners) * 100
      : 0;

    const previousPercentage = enrolledClasses
      .slice(0, index)
      .reduce((sum, classItem) => sum + (classItem.count / totalLearners) * 100, 0);

    const middlePercentage = previousPercentage + percentage / 2;
    const angle = (middlePercentage * 3.6 - 90) * Math.PI / 180;
    const radius = 78;
    const x = 130 + radius * Math.cos(angle);
    const y = 130 + radius * Math.sin(angle);

    acc.push(
      <span
        key={item.name}
        style={{
          position: "absolute",
          left: `${x}px`,
          top: `${y}px`,
          transform: "translate(-50%, -50%)",
          color: "#FFFFFF",
          fontWeight: "bold",
          fontSize: "13px",
          textShadow: "1px 1px 2px #333333"
        }}
      >
        {percentage.toFixed(1)}%
      </span>
    );

    return acc;
  }, [])}
</div>

              
              <div>
                <h3 style={{ marginBottom: "16px" }}>
                  Learners by Class
                </h3>

                <div className="table-wrapper">
                  <table style={{
                    width: "100%",
                    tableLayout: "fixed",
                    borderCollapse: "collapse"
                  }}>
                    <colgroup>
  <col style={{ width: "40%" }} />
  <col style={{ width: "25%" }} />
  <col style={{ width: "35%" }} />
</colgroup>

                    <thead>
                     <tr>
  <th style={{ padding: "14px 12px", textAlign: "left" }}>
    Class Name
  </th>
  <th style={{ padding: "14px 12px", textAlign: "center" }}>
    Learners
  </th>
  <th style={{ padding: "14px 12px", textAlign: "center" }}>
    Action
  </th>
</tr>
                    </thead>
<tbody>
  {enrolledClasses.map((item) => (
    <tr key={item.name}>
      <td style={{ padding: "14px 12px" }}>
        <strong>{item.name}</strong>
      </td>

      <td style={{ padding: "14px 12px", textAlign: "center" }}>
        {item.count}
      </td>

      <td style={{ padding: "14px 12px", textAlign: "center" }}>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setLearnerSearch(item.name);
            setActivePage("Learner Records");
          }}
        >
          View Class
        </button>
      </td>
    </tr>
  ))}
</tbody>
                  </table>
                </div>
              </div>

            </div>
          )}
        </section>
      </>
    );
  }

  

function renderLearnerRecordsPage() {
  const filteredLearners = students.filter((student) => {
    const status = (student.studentStatus || "active").toLowerCase();

    const matchesStatus =
      learnerRecordView === "active"
        ? status !== "inactive"
        : status === "inactive";

    const search = learnerSearch.toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(search) ||
      student.admissionNo.toLowerCase().includes(search) ||
      student.className.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  const activeCount = students.filter(
    (student) =>
      (student.studentStatus || "active").toLowerCase() !== "inactive"
  ).length;

  const inactiveCount = students.filter(
    (student) =>
      (student.studentStatus || "active").toLowerCase() === "inactive"
  ).length;

  return (
    <>
      <section className="page-heading">
        <div>
          <h2>Learner Records</h2>
          <p>Search, view and manage individual learner records.</p>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>
              {learnerRecordView === "active"
                ? "Active Learners"
                : "Deactivated Learners"}
            </h2>
            <p>
              {learnerRecordView === "active"
                ? `${activeCount} active learners`
                : `${inactiveCount} deactivated learners`}
            </p>
          </div>
        </div>

        <div className="button-group">
          <button
            type="button"
            className={
              learnerRecordView === "active"
                ? "primary-button"
                : "secondary-button"
            }
            onClick={() => {
              setLearnerRecordView("active");
              setLearnerSearch("");
            }}
          >
            Active Learners ({activeCount})
          </button>

          <button
            type="button"
            className={
              learnerRecordView === "inactive"
                ? "primary-button"
                : "secondary-button"
            }
            onClick={() => {
              setLearnerRecordView("inactive");
              setLearnerSearch("");
            }}
          >
            Deactivated Learners ({inactiveCount})
          </button>
        </div>

        <input
          type="text"
          placeholder="Search by name, admission number or class..."
          value={learnerSearch}
          onChange={(e) => setLearnerSearch(e.target.value)}
        />

        {renderStudentsTable(filteredLearners)}
      </section>
    </>
  );
}

 
function renderPaymentsPage() {
  const totalPayments = payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );

  const paymentBalance = (student) => {
    return Math.max(0, student.fee - student.paid);
  };

  return (
    <>
      <section className="page-heading">
        <div>
          <h2>Fees & Payments</h2>
          <p>Record payments and review payment history.</p>
        </div>

        {!showPaymentForm && (
          <button
            className="primary-button"
            onClick={() => {
              setPaymentError("");
              setShowPaymentForm(true);
            }}
          >
            + Record Payment
          </button>
        )}
      </section>

      <section className="summary-grid">
        <article className="summary-card">
          <p>Total Payments Recorded</p>
          <h2>KSh {totalPayments.toLocaleString("en-KE")}</h2>
        </article>

        <article className="summary-card">
          <p>Registered Students</p>
          <h2>{activeStudents.length}</h2>
        </article>

        <article className="summary-card">
          <p>Payment Transactions</p>
          <h2>{payments.length}</h2>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Pay School Fees via M-Pesa</h2>
            <p>
              Send an M-Pesa payment prompt directly to the parent's phone.
            </p>
          </div>
        </div>

        <form
          className="student-form"
          onSubmit={handleInitiateMpesaPayment}
        >
          <label>
            Select Student *
            <select
              value={stkStudentId}
              onChange={(e) => setStkStudentId(e.target.value)}
              required
            >
              <option value="">Select a student</option>
              {activeStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.admissionNo})
                </option>
              ))}
            </select>
          </label>

          <label>
            Parent's M-Pesa Phone Number *
            <input
              type="tel"
              value={stkPhoneNumber}
              onChange={(e) => setStkPhoneNumber(e.target.value)}
              placeholder="e.g. 0712345678"
              required
            />
          </label>

          <label>
            Amount to Pay (KSh) *
            <input
              type="number"
              min="1"
              step="1"
              value={stkAmount}
              onChange={(e) => setStkAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </label>

          {stkError && (
            <p className="form-error">{stkError}</p>
          )}

          {stkMessage && (
            <p className="success-message">{stkMessage}</p>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={stkLoading}
            >
              {stkLoading ? "Sending Request..." : "Send M-Pesa STK Push"}
            </button>
          </div>
        </form>
      </section>

      {showPaymentForm && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Record a Student Payment</h2>
              <p>Select a student and enter the payment details.</p>
            </div>

            <button
              className="secondary-button"
              onClick={() => {
                setShowPaymentForm(false);
                setPaymentError("");
              }}
            >
              Cancel
            </button>
          </div>

          <form className="student-form" onSubmit={handleRecordPayment}>
            <label>
              Class *
              <select
                value={paymentForm.className || ""}
                onChange={(e) => {
                  setPaymentForm((previousForm) => ({
                    ...previousForm,
                    className: e.target.value,
                    admissionNo: "",
                  }));
                }}
                required
              >
                <option value="">Select a class</option>
                {[...new Set(activeStudents.map((student) => student.className))]
                  .filter(Boolean)
                  .sort()
                  .map((className) => (
                    <option key={className} value={className}>
                      {className}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Student *
              <select
                name="admissionNo"
                value={paymentForm.admissionNo}
                onChange={handlePaymentInputChange}
                required
              >
                <option value="">Select a student</option>
                {activeStudents
                  .filter(
                    (student) =>
                      student.className === paymentForm.className
                  )
                  .map((student) => (
                    <option
                      key={student.id}
                      value={student.admissionNo}
                    >
                      {student.name} ({student.admissionNo}) — Balance KSh{" "}
                      {paymentBalance(student).toLocaleString("en-KE")}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Amount Paid (KSh) *
              <input
                name="amount"
                type="number"
                min="1"
                step="1"
                value={paymentForm.amount}
                onChange={handlePaymentInputChange}
                required
              />
            </label>

            <label>
              Payment Method *
              <select
                name="method"
                value={paymentForm.method}
                onChange={handlePaymentInputChange}
                required
              >
                <option value="M-Pesa">M-Pesa</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label>
              Payment Date *
              <input
                name="date"
                type="date"
                value={paymentForm.date}
                onChange={handlePaymentInputChange}
                required
              />
            </label>

            <label>
              Receipt / Transaction Reference
              <input
                name="reference"
                value={paymentForm.reference}
                onChange={handlePaymentInputChange}
                placeholder="e.g. M-Pesa transaction code"
              />
            </label>

            {paymentError && (
              <p className="form-error">{paymentError}</p>
            )}

            <div className="form-actions">
              <button type="submit" className="primary-button">
                Save Payment
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setShowPaymentForm(false);
                  setPaymentError("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Payment History</h2>
            <p>All payments recorded for this school.</p>
          </div>
        </div>

        {payments.length === 0 ? (
          <p className="empty-message">
            No payments recorded yet. Select Record Payment to get started.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Admission No.</th>
                  <th>Student</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Reference</th>
                </tr>
              </thead>

              <tbody>
                {[...payments]
                  .sort(
                    (a, b) =>
                      new Date(b.date) - new Date(a.date)
                  )
                  .map((payment) => {
                    const paymentStudent = students.find(
                      (student) => student.id === payment.studentId
                    );

                    return (
                      <tr key={payment.id}>
                        <td>{payment.date}</td>
                        <td>
                          {paymentStudent?.admissionNo || "—"}
                        </td>
                        <td>
                          {paymentStudent?.name || "Student unavailable"}
                        </td>
                        <td>
                          KSh {payment.amount.toLocaleString("en-KE")}
                        </td>
                        <td>{payment.method}</td>
                        <td>{payment.reference || "—"}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}


function renderFeeSettingsPage() {
  const classNames = Object.keys(tuitionFees);

  return (
    <>
      <section className="page-heading">
        <div>
          <h2>Tuition Fee Settings</h2>
          <p>Manage tuition fees for each class.</p>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Fees by Class</h2>
            <p>
              Update the tuition fee charged per term for each class.
            </p>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>Tuition Fee per Term (KSh)</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {classNames.map((className) => (
                <tr key={className}>
                  <td>{className}</td>

                  <td>
                    KSh {tuitionFees[className].toLocaleString("en-KE")}
                  </td>

                  <td>
                    <button
  type="button"
  style={{
    background: "linear-gradient(135deg, #6366F1, #9333EA)",
    color: "#FFFFFF",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "13px",
    cursor: "pointer",
    boxShadow: "0 3px 8px rgba(99, 102, 241, 0.25)",
    transition: "all 0.2s ease"
  }}
  onClick={() => {
                        const newFee = window.prompt(
                          `Enter the new tuition fee per term for ${className}:`,
                          String(tuitionFees[className])
                        );

                        if (newFee === null || newFee.trim() === "") {
                          return;
                        }

                        const feeAmount = Number(newFee);

                        if (
                          !Number.isFinite(feeAmount) ||
                          feeAmount < 0
                        ) {
                          window.alert(
                            "Please enter a valid fee amount."
                          );
                          return;
                        }

                        setTuitionFees((previousFees) => ({
  ...previousFees,
  [className]: feeAmount,
}));

window.alert(`${className} tuition fee updated successfully.`);
                      
                      }}
                    >
                      Edit Fee
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}




function renderPlaceholderPage() {

if (activePage === "Attendance") {
 const classStudents = students.filter(
  (student) =>
    student.className === attendanceClass &&
    (student.studentStatus || "active").toLowerCase() !== "inactive"
);

  const presentCount = classStudents.filter(
    (student) => (attendanceRecords[student.id] || "Present") === "Present"
  ).length;

  const absentCount = classStudents.filter(
    (student) => attendanceRecords[student.id] === "Absent"
  ).length;

  const lateCount = classStudents.filter(
    (student) => attendanceRecords[student.id] === "Late"
  ).length;

  return (
    <section className="panel">
      <h2>Attendance Management</h2>
      <p>Record and manage daily learner attendance.</p>

      <form className="student-form" onSubmit={handleSaveAttendance}>
        <label>
          Attendance Date
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            required
          />
        </label>

        <label>
          Select Class
          <select
            value={attendanceClass}
            onChange={(e) => setAttendanceClass(e.target.value)}
            required
          >
            <option value="">Select a class</option>
            {[...new Set(activeStudents.map((student) => student.className))]
              .filter(Boolean)
              .sort()
              .map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
          </select>
        </label>

        {attendanceClass && (
          <>
            <div className="dashboard-grid">
              <div className="panel">
                <h3>Present</h3>
                <p>{presentCount}</p>
              </div>

              <div className="panel">
                <h3>Absent</h3>
                <p>{absentCount}</p>
              </div>

              <div className="panel">
                <h3>Late</h3>
                <p>{lateCount}</p>
              </div>
            </div>

            {attendanceLoading ? (
              <p>Loading attendance records...</p>
            ) : classStudents.length === 0 ? (
              <p>No learners found in this class.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Admission No.</th>
                      <th>Learner Name</th>
                      <th>Attendance Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {classStudents.map((student) => (
                      <tr key={student.id}>
                        <td>{student.admissionNo}</td>
                        <td>{student.name}</td>
                        <td>
                          <select
                            value={attendanceRecords[student.id] || "Present"}
                            onChange={(e) =>
                              setAttendanceRecords((previous) => ({
                                ...previous,
                                [student.id]: e.target.value,
                              }))
                            }
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Late">Late</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <button
              type="submit"
              className="primary-button"
              disabled={
                attendanceLoading ||
                attendanceSaving ||
                classStudents.length === 0
              }
            >
              {attendanceSaving ? "Saving..." : "Save Attendance"}
            </button>
          </>
        )}

        {attendanceError && (
          <p className="form-error">{attendanceError}</p>
        )}

        {attendanceMessage && (
          <p>{attendanceMessage}</p>
        )}
      </form>
    </section>
  );
}

  if (activePage === "Transport") {
   async function handleAddRoute(event) {
  event.preventDefault();

  const formData = new FormData(event.target);

  const newRoute = {
    school_id: schoolId,
    name: formData.get("routeName").trim(),
    pickup_points: formData.get("pickupPoints").trim(),
    fee: Number(formData.get("transportFee")),
  };

  if (!schoolId) {
    alert("School information is missing. Please refresh and try again.");
    return;
  }

  const { data, error } = await supabase
    .from("transport_routes")
    .insert(newRoute)
    .select()
    .single();

  if (error) {
    console.error("Could not save transport route:", error);
    alert("Could not save route: " + error.message);
    return;
  }

  setTransportRoutes((previousRoutes) => [
    ...previousRoutes,
    {
      id: data.id,
      name: data.name,
      pickupPoints: data.pickup_points,
      fee: Number(data.fee),
    },
  ]);

  event.target.reset();
}

    return (
      <section className="panel">
        <h2>Transport Management</h2>
        <p>Manage school transport routes and termly charges.</p>

        <form onSubmit={handleAddRoute}>
          <div className="form-grid">
            <div>
              <label>Route Name</label>
              <input
                type="text"
                name="routeName"
                placeholder="e.g. Kiambu Route"
                required
              />
            </div>

            <div>
              <label>Pickup Points</label>
              <input
                type="text"
                name="pickupPoints"
                placeholder="e.g. Kiambu, Ndumberi, Town"
                required
              />
            </div>

            <div>
              <label>Transport Fee Per Term (KSh)</label>
              <input
                type="number"
                name="transportFee"
                placeholder="e.g. 8000"
                min="1"
                required
              />
            </div>
          </div>

         <button
  type="submit"
  style={{
    background: "linear-gradient(135deg, #10B981, #059669)",
    color: "#FFFFFF",
    border: "none",
    padding: "11px 24px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 3px 8px rgba(16, 185, 129, 0.3)",
    transition: "all 0.2s ease"
  }}
>
  + Add Route
</button>
        </form>

        <h3>Transport Routes</h3>

        {transportRoutes.length === 0 ? (
          <p>No routes have been added yet.</p>
        ) : (
          <div>
            
{transportRoutes.map((route) => (
  <div key={route.id} className="panel">
    <h3>{route.name}</h3>
    <p><strong>Pickup Points:</strong> {route.pickupPoints}</p>
    <p>
      <strong>Fee Per Term:</strong>{" "}
      KSh {route.fee.toLocaleString()}
    </p>

    <button
      type="button"
      style={{
  background: "linear-gradient(135deg, #6366F1, #9333EA)",
  color: "#FFFFFF",
  border: "none",
  padding: "10px 22px",
  borderRadius: "8px",
  fontWeight: "600",
  fontSize: "13px",
  cursor: "pointer",
  boxShadow: "0 3px 8px rgba(99, 102, 241, 0.3)",
  transition: "all 0.2s ease"
}}
      onClick={async () => {
        const newName = window.prompt(
          "Enter the route name:",
          route.name
        );

        if (newName === null || newName.trim() === "") return;

        const newPickupPoints = window.prompt(
          "Enter the pickup points:",
          route.pickupPoints
        );

        if (
          newPickupPoints === null ||
          newPickupPoints.trim() === ""
        ) return;

        const newFee = window.prompt(
          "Enter the transport fee per term:",
          String(route.fee)
        );

        if (newFee === null || newFee.trim() === "") return;

        const feeAmount = Number(newFee);

        if (!Number.isFinite(feeAmount) || feeAmount <= 0) {
          alert("Please enter a valid fee greater than zero.");
          return;
        }

        const { error } = await supabase
  .from("transport_routes")
  .update({
    name: newName.trim(),
    pickup_points: newPickupPoints.trim(),
    fee: feeAmount,
  })
  .eq("id", route.id)
  .eq("school_id", schoolId);

if (error) {
  console.error("Could not update route:", error);
  alert("Could not update route: " + error.message);
  return;
}

setTransportRoutes((previousRoutes) =>
  previousRoutes.map((item) =>
    String(item.id) === String(route.id)
      ? {
          ...item,
          name: newName.trim(),
          pickupPoints: newPickupPoints.trim(),
          fee: feeAmount,
        }
      : item
  )
);
      }}
    >
      Edit Route
    </button>
  </div>
))}

          </div>
        )}
      </section>
    );
  }


if (activePage === "Reports") {
  const learnersUsingTransport = activeStudents.filter(
    (student) =>
      student.transportRouteId &&
      transportRoutes.some(
        (route) =>
          String(route.id) === String(student.transportRouteId)
      )
  );

  const expectedTransportFees = learnersUsingTransport.reduce(
    (total, student) => {
      const route = transportRoutes.find(
        (item) =>
          String(item.id) === String(student.transportRouteId)
      );

      return total + (route ? Number(route.fee) || 0 : 0);
    },
    0
  );

  const totalExpectedTuition = activeStudents.reduce(
    (total, student) => total + (Number(student.fee) || 0),
    0
  );

  const totalCollectedTuition = activeStudents.reduce(
    (total, student) => total + (Number(student.paid) || 0),
    0
  );

  const outstandingTuition = Math.max(
    0,
    totalExpectedTuition - totalCollectedTuition
  );

  return (
    <section className="panel">
      <h2>School Reports</h2>
      <p>Financial performance and transport summary for the term.</p>

      <h3>Tuition Fees Summary</h3>

      <div className="dashboard-grid">
        <div className="panel">
          <h3>Expected Tuition Fees</h3>
          <p>
            KSh {totalExpectedTuition.toLocaleString("en-KE")}
          </p>
        </div>

        <div className="panel">
          <h3>Fees Collected</h3>
          <p>
            KSh {totalCollectedTuition.toLocaleString("en-KE")}
          </p>
        </div>

        <div className="panel">
          <h3>Outstanding Balances</h3>
          <p>
            KSh {outstandingTuition.toLocaleString("en-KE")}
          </p>
        </div>

        <div className="panel">
          <h3>Payment Transactions</h3>
          <p>{payments.length}</p>
        </div>
      </div>

      <h3>Transport Summary</h3>

      <div className="dashboard-grid">
        <div className="panel">
          <h3>Total Transport Routes</h3>
          <p>{transportRoutes.length}</p>
        </div>

        <div className="panel">
          <h3>Learners Using Transport</h3>
          <p>{learnersUsingTransport.length}</p>
        </div>

        <div className="panel">
          <h3>Expected Transport Fees</h3>
          <p>
            KSh {expectedTransportFees.toLocaleString("en-KE")}
          </p>
        </div>
      </div>

      <h3>Transport Route Summary</h3>

      {transportRoutes.length === 0 ? (
        <p>No transport routes have been added yet.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Route</th>
                <th>Pickup Points</th>
                <th>Learners</th>
                <th>Fee Per Learner</th>
                <th>Expected Fees</th>
              </tr>
            </thead>

            <tbody>
              {transportRoutes.map((route) => {
                const routeLearners = activeStudents.filter(
                  (student) =>
                    String(student.transportRouteId) ===
                    String(route.id)
                );

                const routeExpectedFees =
                  routeLearners.length * (Number(route.fee) || 0);

                return (
                  <tr key={route.id}>
                    <td>{route.name}</td>
                    <td>{route.pickupPoints}</td>
                    <td>{routeLearners.length}</td>
                    <td>
                      KSh {Number(route.fee).toLocaleString("en-KE")}
                    </td>
                    <td>
                      KSh {routeExpectedFees.toLocaleString("en-KE")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}


return (
  <section className="panel placeholder-panel">
    <h2>{activePage}</h2>
    <p>School reports and financial summaries will be available here.</p>
    <p>This section is ready for us to develop next.</p>
  </section>
);
}






  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h1>SchoolDesk</h1>
            <p>Management System</p>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav className="sidebar-nav">
         {[
  "Dashboard",
  "Students",
  "Learner Records",
  "Attendance",
  ...(isSchoolOwner || isSchoolAdmin ? ["Fees & Payments"] : []),
  ...(isSchoolOwner ? ["Fee Settings"] : []),
  "Transport",
  "Reports",
].map(
            (page) => (
              <button
                key={page}
                className={`nav-item ${activePage === page ? "active" : ""}`}
                onClick={() => {
                  setActivePage(page);
                  setShowForm(false);
                  setError("");
                }}
              >
                <span className="nav-dot">
                  {page === "Dashboard"
                    ? "▦"
                    : page === "Students"
                      ? "♙"
                      : page === "Fees & Payments"
                        ? "▤"
                        : page === "Fee Settings"
    ? "⚙"
                        : page === "Transport"
                          ? "▰"
                          : "▥"}
                </span>
                {page}
              </button>
            )
          )}
          
        </nav>

        <div className="sidebar-footer">
          <p>SchoolDesk</p>
          <span>School administration made easier.</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">School Management / {activePage}</p>
            <h2>{activePage}</h2>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>School Admin</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          
{activePage === "Dashboard" && renderDashboard()}
{activePage === "Students" && renderStudentsPage()}
{activePage === "Learner Records" && renderLearnerRecordsPage()}
{activePage === "Fees & Payments" && (
  isSchoolOwner || isSchoolAdmin ? (
    renderPaymentsPage()
  ) : (
    <section className="panel">
      <h2>Access Restricted</h2>
      <p>You do not have permission to access Fees & Payments.</p>
    </section>
  )
)}
{activePage === "Fee Settings" && (
  isSchoolOwner ? (
    renderFeeSettingsPage()
  ) : (
    <section className="panel">
      <h2>Access Restricted</h2>
      <p>Only the School Owner can manage tuition fee settings.</p>
    </section>
  )
)}
{!["Dashboard", "Students", "Learner Records", "Fees & Payments", "Fee Settings"].includes(activePage) &&
  renderPlaceholderPage()}

               </div>
      </main>
    </div>
  );
}

export default App;