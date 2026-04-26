const STORAGE_KEYS = {
  users: 'nlp_portal_users',
  admins: 'nlp_portal_admins',
  complaints: 'nlp_portal_complaints',
  session: 'nlp_portal_session',
}

const DEPARTMENTS = [
  'Academic Section',
  'Account Section',
  'Scholarship Section',
  'General Administration',
]

const COMPLAINT_STATUSES = ['Pending', 'In Review', 'Resolved']

const defaultUsers = [
  {
    name: 'Demo Student',
    regNo: '2024CS101',
    password: 'student123',
    createdAt: '2026-01-05T09:10:00.000Z',
  },
  {
    name: 'Priya Patil',
    regNo: '2023ME044',
    password: 'student123',
    createdAt: '2026-01-06T10:20:00.000Z',
  },
]

const defaultAdmins = [
  {
    name: 'College Admin',
    adminId: 'ADMIN001',
    password: 'admin123',
  },
]

const defaultComplaints = [
  {
    complaintId: 'CMP-240901',
    regNo: '2024CS101',
    studentName: 'Demo Student',
    text: 'My exam grades are not showing on student portal.',
    predictedDepartment: 'Academic Section',
    assignedDepartment: 'Academic Section',
    priority: 'High',
    status: 'In Review',
    createdAt: '2026-04-19T11:35:00.000Z',
    updatedAt: '2026-04-20T07:55:00.000Z',
  },
  {
    complaintId: 'CMP-240902',
    regNo: '2023ME044',
    studentName: 'Priya Patil',
    text: 'My scholarship funds are not disbursed to my bank account yet.',
    predictedDepartment: 'Scholarship Section',
    assignedDepartment: 'Scholarship Section',
    priority: 'Medium',
    status: 'Pending',
    createdAt: '2026-04-21T14:10:00.000Z',
    updatedAt: '2026-04-21T14:10:00.000Z',
  },
]

const normalizeId = (value = '') => value.trim().toUpperCase()

const readJson = (key, fallback) => {
  const raw = localStorage.getItem(key)
  if (!raw) {
    return fallback
  }
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export const departments = [...DEPARTMENTS]
export const complaintStatuses = [...COMPLAINT_STATUSES]

export function initializeAppData() {
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    writeJson(STORAGE_KEYS.users, defaultUsers)
  }
  if (!localStorage.getItem(STORAGE_KEYS.admins)) {
    writeJson(STORAGE_KEYS.admins, defaultAdmins)
  }
  if (!localStorage.getItem(STORAGE_KEYS.complaints)) {
    writeJson(STORAGE_KEYS.complaints, defaultComplaints)
  }
}

export function getUsers() {
  return readJson(STORAGE_KEYS.users, [])
}

export function getAdmins() {
  return readJson(STORAGE_KEYS.admins, [])
}

export function createUser({ name, regNo, password }) {
  const trimmedName = name.trim()
  const normalizedRegNo = normalizeId(regNo)
  const users = getUsers()
  const exists = users.some(
    (user) => normalizeId(user.regNo) === normalizedRegNo,
  )

  if (exists) {
    return { ok: false, message: 'Registration number already exists.' }
  }

  const newUser = {
    name: trimmedName,
    regNo: normalizedRegNo,
    password: password.trim(),
    createdAt: new Date().toISOString(),
  }
  users.push(newUser)
  writeJson(STORAGE_KEYS.users, users)
  return { ok: true, user: newUser }
}

export function validateUser(regNo, password) {
  const normalizedRegNo = normalizeId(regNo)
  const safePassword = password.trim()
  const users = getUsers()
  return (
    users.find(
      (user) =>
        normalizeId(user.regNo) === normalizedRegNo &&
        user.password === safePassword,
    ) ?? null
  )
}

export function validateAdmin(adminId, password) {
  const normalizedAdminId = normalizeId(adminId)
  const safePassword = password.trim()
  const admins = getAdmins()
  return (
    admins.find(
      (admin) =>
        normalizeId(admin.adminId) === normalizedAdminId &&
        admin.password === safePassword,
    ) ?? null
  )
}

export function getSession() {
  return readJson(STORAGE_KEYS.session, null)
}

export function setSession(session) {
  writeJson(STORAGE_KEYS.session, session)
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session)
}

export function getComplaints() {
  const complaints = readJson(STORAGE_KEYS.complaints, [])
  return complaints.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export function getUserComplaints(regNo) {
  const normalizedRegNo = normalizeId(regNo)
  return getComplaints().filter(
    (complaint) => normalizeId(complaint.regNo) === normalizedRegNo,
  )
}

const buildComplaintId = () =>
  `CMP-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 90)}`

export function createComplaint({
  regNo,
  studentName,
  text,
  predictedDepartment,
  priority,
}) {
  const complaints = getComplaints()
  const now = new Date().toISOString()
  const complaint = {
    complaintId: buildComplaintId(),
    regNo: normalizeId(regNo),
    studentName: studentName.trim(),
    text: text.trim(),
    predictedDepartment,
    assignedDepartment: predictedDepartment,
    priority,
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  }

  complaints.unshift(complaint)
  writeJson(STORAGE_KEYS.complaints, complaints)
  return complaint
}

export function updateComplaint(complaintId, updates) {
  const complaints = getComplaints()
  const nextComplaints = complaints.map((complaint) => {
    if (complaint.complaintId !== complaintId) {
      return complaint
    }
    return {
      ...complaint,
      ...updates,
      updatedAt: new Date().toISOString(),
    }
  })
  writeJson(STORAGE_KEYS.complaints, nextComplaints)
  return nextComplaints.find((complaint) => complaint.complaintId === complaintId)
}

export function getComplaintStats(items) {
  return {
    total: items.length,
    pending: items.filter((item) => item.status === 'Pending').length,
    inReview: items.filter((item) => item.status === 'In Review').length,
    resolved: items.filter((item) => item.status === 'Resolved').length,
  }
}

export function predictDepartment(complaintText) {
  const text = complaintText.toLowerCase()
  const keywordMap = [
    {
      department: 'Academic Section',
      keywords: [
        'course',
        'syllabus',
        'major',
        'exam',
        'grade',
        'transcript',
        'certificate',
        'semester',
        'degree',
        'marksheet',
        'professor',
      ],
    },
    {
      department: 'Account Section',
      keywords: [
        'fee',
        'tuition',
        'hostel',
        'mess',
        'payment',
        'receipt',
        'refund',
        'penalty',
        'overcharged',
        'deposit',
      ],
    },
    {
      department: 'Scholarship Section',
      keywords: [
        'scholarship',
        'disbursed',
        'income certificate',
        'renewal',
        'merit',
        'stipend',
      ],
    },
  ]

  let bestMatch = {
    department: 'General Administration',
    score: 0,
  }

  keywordMap.forEach((entry) => {
    const score = entry.keywords.reduce((total, keyword) => {
      if (text.includes(keyword)) {
        return total + 1
      }
      return total
    }, 0)

    if (score > bestMatch.score) {
      bestMatch = {
        department: entry.department,
        score,
      }
    }
  })

  return bestMatch.department
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
