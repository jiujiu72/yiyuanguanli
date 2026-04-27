import { isLoggedIn, isAdmin, getRole } from './auth'

export function hasPermission(requiredRole) {
  if (!requiredRole) return true
  
  const userRole = getRole()
  
  if (requiredRole === 'admin') {
    return isAdmin()
  }
  
  if (requiredRole === 'user') {
    return isLoggedIn()
  }
  
  return false
}

export function checkRoutePermission(to) {
  const { requiresAuth, role } = to.meta
  
  if (requiresAuth) {
    if (!isLoggedIn()) {
      return {
        allowed: false,
        redirect: role === 'admin' ? '/admin/login' : '/login'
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
