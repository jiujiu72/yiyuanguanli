import { isLoggedIn, isAdmin, isDoctor, isUser, getRole, getToken, getUserInfo } from './auth'

export function hasPermission(requiredRole) {
  if (!requiredRole) return true
  
  const userRole = getRole()
  const token = getToken()
  const userInfo = getUserInfo()
  
  console.log('[权限检查] requiredRole:', requiredRole)
  console.log('[权限检查] userRole:', userRole)
  console.log('[权限检查] token:', token ? '存在' : '不存在')
  console.log('[权限检查] userInfo:', userInfo)
  
  if (requiredRole === 'admin') {
    return isAdmin()
  }
  
  if (requiredRole === 'doctor') {
    return isDoctor()
  }
  
  if (requiredRole === 'user') {
    const result = isLoggedIn() && isUser()
    console.log('[权限检查] isUser()结果:', isUser())
    console.log('[权限检查] user权限验证结果:', result)
    return result
  }
  
  return false
}

export function checkRoutePermission(to) {
  const { requiresAuth, role } = to.meta
  
  console.log('[路由守卫] 检查路由:', to.path)
  console.log('[路由守卫] requiresAuth:', requiresAuth)
  console.log('[路由守卫] required role:', role)
  console.log('[路由守卫] 当前登录状态:', isLoggedIn() ? '已登录' : '未登录')
  console.log('[路由守卫] 当前用户角色:', getRole())
  
  if (requiresAuth) {
    if (!isLoggedIn()) {
      let redirectPath = '/login'
      if (role === 'admin') {
        redirectPath = '/admin/login'
      } else if (role === 'doctor') {
        redirectPath = '/doctor/login'
      }
      console.log('[路由守卫] 未登录，重定向到:', redirectPath)
      return {
        allowed: false,
        redirect: redirectPath
      }
    }
    
    if (role && !hasPermission(role)) {
      console.log('[路由守卫] 权限不足，重定向到 /403')
      return {
        allowed: false,
        redirect: '/403'
      }
    }
  }
  
  console.log('[路由守卫] 允许访问')
  return {
    allowed: true
  }
}
