import { predictDepartment as localPredictDepartment } from '../utils/storage.js'
import { apiRequest, apiRoutes, withApiFallback } from './apiClient.js'

const fallbackDepartment = 'General Administration'

const extractDepartment = (payload) =>
  payload?.department ??
  payload?.predictedDepartment ??
  payload?.data?.department ??
  payload?.data?.predictedDepartment

export async function predictComplaintDepartment(text) {
  const cleanText = text.trim()
  if (!cleanText) {
    return fallbackDepartment
  }

  return withApiFallback(
    async () => {
      const payload = await apiRequest(apiRoutes.predict, {
        method: 'POST',
        body: { text: cleanText },
      })
      const department = extractDepartment(payload)
      if (!department) {
        throw new Error('Invalid prediction response from backend.')
      }
      return department
    },
    () => localPredictDepartment(cleanText),
  )
}
