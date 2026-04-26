import {
  createComplaint as createLocalComplaint,
  getComplaints,
  getUserComplaints,
  updateComplaint as updateLocalComplaint,
} from '../utils/storage.js'
import { apiRequest, apiRoutes, withApiFallback } from './apiClient.js'

const toComplaintList = (payload) => {
  if (Array.isArray(payload)) {
    return payload
  }
  if (Array.isArray(payload?.complaints)) {
    return payload.complaints
  }
  if (Array.isArray(payload?.data)) {
    return payload.data
  }
  return []
}

const toComplaint = (payload) => {
  if (payload?.complaint) {
    return payload.complaint
  }
  if (payload?.data && !Array.isArray(payload.data)) {
    return payload.data
  }
  if (payload && !Array.isArray(payload)) {
    return payload
  }
  return null
}

export async function listComplaints({ regNo } = {}) {
  return withApiFallback(
    async () => {
      const query = regNo ? `?regNo=${encodeURIComponent(regNo)}` : ''
      const payload = await apiRequest(`${apiRoutes.complaints}${query}`, {
        method: 'GET',
      })
      return toComplaintList(payload)
    },
    () => (regNo ? getUserComplaints(regNo) : getComplaints()),
  )
}

export async function submitComplaint(payload) {
  return withApiFallback(
    async () => {
      const result = await apiRequest(apiRoutes.complaints, {
        method: 'POST',
        body: payload,
      })
      const complaint = toComplaint(result)
      if (!complaint) {
        throw new Error('Invalid complaint response from backend.')
      }
      return complaint
    },
    () => createLocalComplaint(payload),
  )
}

export async function patchComplaint(complaintId, updates) {
  return withApiFallback(
    async () => {
      const result = await apiRequest(apiRoutes.complaints, {
        method: 'PATCH',
        body: {
          complaintId,
          ...updates,
        },
      })
      const complaint = toComplaint(result)
      if (!complaint) {
        throw new Error('Invalid complaint update response from backend.')
      }
      return complaint
    },
    () => updateLocalComplaint(complaintId, updates),
  )
}
