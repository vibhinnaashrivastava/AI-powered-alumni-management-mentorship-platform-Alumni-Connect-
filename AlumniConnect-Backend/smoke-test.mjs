// End-to-end API smoke test against a running backend.
// Usage: node smoke-test.mjs [baseUrl]
// Against the in-memory profile:
//   mvn spring-boot:run -Dspring-boot.run.profiles=local-h2
//   node smoke-test.mjs

const BASE = (process.argv[2] || "http://localhost:8081").replace(/\/$/, "") + "/api/v1";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let passed = 0;
let failed = 0;

async function request(method, path, { token, body } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

function check(label, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${label}`);
  } else {
    failed += 1;
    console.error(`  FAIL  ${label}${detail ? ` -> ${detail}` : ""}`);
  }
}

async function waitForHealth() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const result = await request("GET", "/health");
      if (result.status === 200 && result.data?.status === "UP") return;
    } catch {
      // Server still starting
    }
    await sleep(1000);
  }
  throw new Error(`Backend did not become healthy at ${BASE}/health`);
}

async function main() {
  console.log(`AlumniConnect API smoke test -> ${BASE}`);
  await waitForHealth();
  check("GET /health is UP", true);

  const departments = await request("GET", "/departments");
  check(
    "GET /departments returns seeded departments",
    departments.status === 200 &&
      Array.isArray(departments.data?.data) &&
      departments.data.data.length >= 7,
    JSON.stringify(departments.data)
  );

  const adminLogin = await request("POST", "/auth/login", {
    body: { email: "admin@alumniconnect.edu", password: "Alumni@123" },
  });
  check("Admin login succeeds", adminLogin.status === 200 && Boolean(adminLogin.data?.token));
  const adminToken = adminLogin.data?.token;

  const studentLogin = await request("POST", "/auth/login", {
    body: { email: "student@alumniconnect.edu", password: "Alumni@123" },
  });
  check("Student login succeeds", studentLogin.status === 200 && Boolean(studentLogin.data?.token));
  const studentToken = studentLogin.data?.token;

  const me = await request("GET", "/auth/me", { token: studentToken });
  check(
    "GET /auth/me returns the authenticated student",
    me.status === 200 && me.data?.data?.role === "STUDENT",
    JSON.stringify(me.data)
  );

  const forbidden = await request("GET", "/admin/stats", { token: studentToken });
  check("Student cannot access admin endpoints (403)", forbidden.status === 403);

  const directory = await request("GET", "/alumni/directory?size=20");
  const initialContent = directory.data?.content || [];
  check(
    "Directory returns only verified alumni",
    directory.status === 200 &&
      initialContent.length >= 9 &&
      initialContent.every((item) => item.verified === true),
    JSON.stringify({ count: initialContent.length, total: directory.data?.totalElements })
  );

  const filtered = await request("GET", "/alumni/directory?search=Java&department=CSE");
  check(
    "Directory search + department filter works",
    filtered.status === 200 &&
      filtered.data.content.length > 0 &&
      filtered.data.content.every(
        (item) =>
          item.department === "CSE" &&
          (JSON.stringify(item).toLowerCase().includes("java"))
      ),
    JSON.stringify(filtered.data?.content?.map((i) => i.fullName))
  );

  const firstAlumni = initialContent[0];
  const publicProfile = await request("GET", `/alumni/${firstAlumni.id}`);
  check(
    "GET /alumni/{id} returns a verified alumni profile",
    publicProfile.status === 200 &&
      publicProfile.data?.fullName === firstAlumni.fullName,
    JSON.stringify(publicProfile.data)
  );

  const uniqueEmail = `smoke.${Date.now()}@alumniconnect.edu`;
  const register = await request("POST", "/auth/register", {
    body: {
      fullName: "Smoke Test Alumni",
      email: uniqueEmail,
      password: "SmokeTest@123",
      role: "ALUMNI",
      department: "CSE",
      graduationYear: 2024,
      collegeCode: "GEC-SMOKE-001",
    },
  });
  check(
    "New alumni registration starts as PENDING",
    register.status === 200 &&
      register.data?.user?.verificationStatus === "PENDING" &&
      Boolean(register.data?.token),
    JSON.stringify(register.data)
  );
  const newAlumniToken = register.data?.token;
  const newAlumniId = register.data?.user?.id;

  const hidden = await request("GET", "/alumni/directory?size=50");
  check(
    "Pending alumni are hidden from public directory",
    !hidden.data?.content?.some((item) => item.userId === newAlumniId)
  );

  const pending = await request("GET", "/admin/verification/pending", { token: adminToken });
  check(
    "Pending verification appears in admin queue",
    pending.status === 200 &&
      pending.data?.data?.some((item) => item.id === newAlumniId),
    JSON.stringify(pending.data)
  );

  const stats = await request("GET", "/admin/stats", { token: adminToken });
  check(
    "GET /admin/stats returns aggregate counts",
    stats.status === 200 &&
      typeof stats.data?.data?.totalUsers === "number" &&
      Boolean(stats.data?.data?.departmentWiseAlumni),
    JSON.stringify(stats.data)
  );

  const approve = await request("PUT", `/admin/verification/${newAlumniId}`, {
    token: adminToken,
    body: { status: "VERIFIED" },
  });
  check("Admin can approve alumni verification", approve.status === 200, JSON.stringify(approve.data));

  const visible = await request("GET", "/alumni/directory?size=50");
  check(
    "Approved alumni now appears in public directory",
    visible.data?.content?.some((item) => item.userId === newAlumniId)
  );

  const updateProfile = await request("PUT", "/alumni/me/profile", {
    token: newAlumniToken,
    body: {
      currentJobTitle: "Software Engineer",
      company: "Smoke Corp",
      industry: "IT",
      location: "Bengaluru",
      skills: ["Java", "Testing"],
      bio: "Created by an automated smoke test.",
      availableForMentorship: true,
    },
  });
  check(
    "Alumni can update own profile",
    updateProfile.status === 200 &&
      updateProfile.data?.company === "Smoke Corp",
    JSON.stringify(updateProfile.data)
  );

  const studentProfile = await request("GET", "/student/me/profile", { token: studentToken });
  check(
    "Student can read career profile",
    studentProfile.status === 200 &&
      studentProfile.data?.careerGoal === "Java Backend Developer",
    JSON.stringify(studentProfile.data)
  );

  const updateCareer = await request("PUT", "/student/me/profile", {
    token: studentToken,
    body: {
      careerGoal: "Java Backend Developer",
      preferredIndustry: "IT",
      interests: "Backend Development, Spring Boot",
      currentYear: "Third Year",
      skills: ["Java", "SQL"],
    },
  });
  check("Student can update career profile", updateCareer.status === 200, JSON.stringify(updateCareer.data));

  const resetEmail = `reset.${Date.now()}@alumniconnect.edu`;
  await request("POST", "/auth/register", {
    body: {
      fullName: "Reset Test Student",
      email: resetEmail,
      password: "OldPassword@123",
      role: "STUDENT",
      department: "IT",
      graduationYear: 2028,
    },
  });
  const forgot = await request("POST", "/auth/forgot-password", { body: { email: resetEmail } });
  const resetToken =
    forgot.data?.data?.resetToken ||
    forgot.data?.resetToken ||
    forgot.data?.message?.match(/Dev token:\s*([0-9a-f-]{36})/i)?.[1];
  check("Forgot password returns a dev-mode reset token", Boolean(resetToken), JSON.stringify(forgot.data));

  if (resetToken) {
    const reset = await request("POST", "/auth/reset-password", {
      body: { token: resetToken, newPassword: "NewPassword@123" },
    });
    check("Reset password succeeds", reset.status === 200, JSON.stringify(reset.data));

    const loginWithNew = await request("POST", "/auth/login", {
      body: { email: resetEmail, password: "NewPassword@123" },
    });
    check("Login works with the new password", loginWithNew.status === 200 && Boolean(loginWithNew.data?.token));
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
