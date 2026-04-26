import { createUser, validateAdmin, validateUser } from '../utils/storage.js'
import { apiRequest, apiRoutes, withApiFallback } from './apiClient.js'

const toStudentSession = (payload) => {
  const source = payload?.session ?? payload?.data ?? payload
  const regNo = source?.regNo ?? source?.registrationNumber
  if (!source?.name || !regNo) {
    throw new Error('Invalid login response from backend.')
  }

  return {
    role: 'user',
    name: source.name,
    regNo,
  }
}

const toAdminSession = (payload) => {
  const source = payload?.session ?? payload?.data ?? payload
  const adminId = source?.adminId ?? source?.id
  if (!source?.name || !adminId) {
    throw new Error('Invalid admin login response from backend.')
  }

  return {
    role: 'admin',
    name: source.name,
    adminId,
  }
}

export async function loginStudent({ regNo, password }) {
  return withApiFallback(
    async () => {
      const payload = await apiRequest(apiRoutes.login, {
        method: 'POST',
        body: {
          role: 'user',
          regNo,
          password,
        },
      })
      return toStudentSession(payload)
    },
    () => {
      const user = validateUser(regNo, password)
      if (!user) {
        throw new Error('Invalid registration number or password.')
      }
      return {
        role: 'user',
        name: user.name,
        regNo: user.regNo,
      }
    },
  )
}

export async function loginAdmin({ adminId, password }) {
  return withApiFallback(
    async () => {
      const payload = await apiRequest(apiRoutes.login, {
        method: 'POST',
        body: {
          role: 'admin',
          adminId,
          password,
        },
      })
      return toAdminSession(payload)
    },
    () => {
      const admin = validateAdmin(adminId, password)
      if (!admin) {
        throw new Error('Invalid admin ID or password.')
      }
      return {
        role: 'admin',
        name: admin.name,
        adminId: admin.adminId,
      }
    },
  )
}

export async function registerStudent({ name, regNo, password }) {
  return withApiFallback(
    async () => {
      const payload = await apiRequest('/api/register', {
        method: 'POST',
        body: { name, regNo, password },
      })
      const source = payload?.user ?? payload?.data ?? payload
      if (!source?.name || !(source?.regNo ?? source?.registrationNumber)) {
        throw new Error('Invalid registration response from backend.')
      }
      return { ok: true, user: source }
    },
    () => createUser({ name, regNo, password }),
  )
}
