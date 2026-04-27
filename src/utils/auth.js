const TOKEN_KEY = 'hospital_token'
const USER_INFO_KEY = 'hospital_user_info'
const ROLE_KEY = 'hospital_user_role'

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  DOCTOR: 'doctor'
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  return localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken() {
  return localStorage.removeItem(TOKEN_KEY)
}

export function getUserInfo() {
  const userInfo = localStorage.getItem(USER_INFO_KEY)
  return userInfo ? JSON.parse(userInfo) : null
}

export function setUserInfo(userInfo) {
  return localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo))
}

export function removeUserInfo() {
  return localStorage.removeItem(USER_INFO_KEY)
}

export function getRole() {
  return localStorage.getItem(ROLE_KEY)
}

export function setRole(role) {
  return localStorage.setItem(ROLE_KEY, role)
}

export function removeRole() {
  return localStorage.removeItem(ROLE_KEY)
}

export function isAdmin() {
  return getRole() === ROLES.ADMIN
}

export function isUser() {
  return getRole() === ROLES.USER
}

export function isDoctor() {
  return getRole() === ROLES.DOCTOR
}

export function isLoggedIn() {
  return !!getToken()
}

export function clearAuth() {
  removeToken()
  removeUserInfo()
  removeRole()
}

export function login(token, userInfo, role) {
  setToken(token)
  setUserInfo(userInfo)
  setRole(role)
}

export function logout() {
  clearAuth()
}
