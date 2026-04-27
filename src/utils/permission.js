import { isLoggedIn, isAdmin, isDoctor, getRole } from './auth'

export function hasPermission(requiredRole) {
  if (!requiredRole) return true
  
  const userRole = getRole()
  
  if (requiredRole === 'admin') {
    return isAdmin()
  }
  
  if (requiredRole === 'doctor') {
    return isDoctor()
  }
  
  if (requiredRole === 'user') {
    return isLoggedIn() && !isAdmin() && !isDoctor()
  }
  
  return false
}

export function checkRoutePermission(to) {
  const { requiresAuth, role } = to.meta
  
  if (requiresAuth) {
    if (!isLoggedIn()) {
      let redirectPath = '/login'
      if (role === 'admin') {
        redirectPath = '/admin/login'
      } else if (role === 'doctor') {
        redirectPath = '/doctor/login'
      }
      return {
        allowed: false,
        redirect: redirectPath
      }
    }
    
    if (role && !hasPermission(role)) {
      return {
        allowed: false,
        redirect: '/403'
      }
    }
  }
  
  return {
    allowed: true
  }
}
