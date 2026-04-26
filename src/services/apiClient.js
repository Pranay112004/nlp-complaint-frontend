const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
const backendMode = (import.meta.env.VITE_BACKEND_MODE ?? 'mock').toLowerCase()

export const isBackendEnabled = backendMode === 'live'

export const apiRoutes = {
  login: '/api/login',
  complaints: '/api/complaints',
  predict: '/api/predict',
}

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

const buildUrl = (path) => `${API_BASE_URL}${path}`

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  if (!text) {
    return {}
  }

  return { message: text }
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers = {} } = {},
) {
  if (!isBackendEnabled) {
    throw new ApiError(
      'Backend mode is disabled. Set VITE_BACKEND_MODE=live to use APIs.',
      0,
      null,
    )
  }

  const requestConfig = {
    method,
    headers: {
      ...headers,
    },
  }

  if (body !== undefined) {
    requestConfig.headers['Content-Type'] = 'application/json'
    requestConfig.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(buildUrl(path), requestConfig)
  } catch {
    throw new ApiError('Unable to connect to backend service.', 0, null)
  }

  const data = await parseResponse(response)
  if (!response.ok) {
    const message =
      data?.message ?? `Request failed with status code ${response.status}.`
    throw new ApiError(message, response.status, data)
  }

  return data
}

export async function withApiFallback(apiCall, fallbackCall) {
  try {
    return await apiCall()
  } catch (error) {
    return fallbackCall(error)
  }
}
