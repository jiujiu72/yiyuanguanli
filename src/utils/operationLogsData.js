export const operationLogs = generateOperationLogs()

function generateOperationLogs() {
  const logs = []
  const actionTypes = [
    { id: 'create', name: '创建', type: 'success' },
    { id: 'update', name: '更新', type: 'primary' },
    { id: 'delete', name: '删除', type: 'danger' },
    { id: 'query', name: '查询', type: 'info' },
    { id: 'login', name: '登录', type: 'success' },
    { id: 'logout', name: '登出', type: 'info' },
    { id: 'assign', name: '分配', type: 'warning' },
    { id: 'export', name: '导出', type: 'info' },
    { id: 'import', name: '导入', type: 'primary' },
    { id: 'enable', name: '启用', type: 'success' },
    { id: 'disable', name: '禁用', type: 'danger' }
  ]
  
  const modules = [
    { id: 'user', name: '用户管理' },
    { id: 'doctor', name: '医生管理' },
    { id: 'appointment', name: '预约管理' },
    { id: 'consultation', name: '问诊管理' },
    { id: 'role', name: '角色管理' },
    { id: 'permission', name: '权限管理' },
    { id: 'system', name: '系统管理' },
    { id: 'finance', name: '财务管理' },
    { id: 'content', name: '内容管理' },
    { id: 'product', name: '产品管理' },
    { id: 'banner', name: '轮播图管理' }
  ]
  
  const operators = [
    { id: 1, name: '张管理员', username: 'admin', ip: '192.168.1.101' },
    { id: 2, name: '李超管', username: 'super_admin', ip: '192.168.1.100' },
    { id: 3, name: '王经理', username: 'manager_wang', ip: '192.168.1.102' },
    { id: 4, name: '张财务', username: 'finance_zhang', ip: '192.168.1.103' },
    { id: 5, name: '刘编辑', username: 'content_liu', ip: '192.168.1.104' }
  ]
  
  const details = [
    '创建了新用户 张三',
    '更新了医生 李医生 的排班信息',
    '删除了预约记录 #20240320001',
    '查询了今日预约列表',
    '分配了角色 管理员 给用户 王经理',
    '导出了3月份财务报表',
    '导入了医生信息Excel文件',
    '启用了用户 刘医生 的账户',
    '禁用了用户 张某 的账户',
    '修改了系统配置参数',
    '添加了新的轮播图 春季义诊',
    '删除了产品 感冒灵颗粒',
    '更新了公告 系统维护通知',
    '登录系统成功',
    '退出系统',
    '查看了操作日志',
    '修改了角色权限配置',
    '重置了用户 张三 的密码',
    '确认了预约 #20240320005',
    '取消了预约 #20240320008'
  ]
  
  const now = new Date()
  
  for (let i = 1; i <= 100; i++) {
    const operator = operators[Math.floor(Math.random() * operators.length)]
    const action = actionTypes[Math.floor(Math.random() * actionTypes.length)]
    const module = modules[Math.floor(Math.random() * modules.length)]
    const detail = details[Math.floor(Math.random() * details.length)]
    
    const logDate = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000)
    
    logs.push({
      id: i,
      operatorId: operator.id,
      operatorName: operator.name,
      operatorUsername: operator.username,
      actionId: action.id,
      actionName: action.name,
      actionType: action.type,
      moduleId: module.id,
      moduleName: module.name,
      detail: detail,
      ip: operator.ip,
      userAgent: generateUserAgent(),
      requestUrl: generateRequestUrl(module.id, action.id),
      requestMethod: generateRequestMethod(action.id),
      status: Math.random() > 0.1 ? 'success' : 'failed',
      responseTime: Math.floor(Math.random() * 500) + 50,
      createTime: logDate.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/\//g, '-')
    })
  }
  
  return logs.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

function generateUserAgent() {
  const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge']
  const systems = ['Windows 10', 'Windows 11', 'macOS 12', 'macOS 13', 'Ubuntu 20.04']
  const browser = browsers[Math.floor(Math.random() * browsers.length)]
  const system = systems[Math.floor(Math.random() * systems.length)]
  return `${browser} ${Math.floor(Math.random() * 20) + 100}.0 (${system})`
}

function generateRequestUrl(moduleId, actionId) {
  const urls = {
    user: {
      create: '/api/users',
      update: '/api/users/123',
      delete: '/api/users/123',
      query: '/api/users/list'
    },
    doctor: {
      create: '/api/doctors',
      update: '/api/doctors/45',
      delete: '/api/doctors/45',
      query: '/api/doctors/list'
    },
    appointment: {
      query: '/api/appointments/list',
      update: '/api/appointments/20240320001',
      delete: '/api/appointments/20240320001'
    },
    role: {
      create: '/api/roles',
      update: '/api/roles/3',
      delete: '/api/roles/5',
      query: '/api/roles/list',
      assign: '/api/roles/2/permissions'
    },
    system: {
      login: '/api/auth/login',
      logout: '/api/auth/logout',
      query: '/api/system/logs'
    }
  }
  
  const defaultUrl = `/api/${moduleId}/${actionId}`
  return urls[moduleId]?.[actionId] || defaultUrl
}

function generateRequestMethod(actionId) {
  const methods = {
    create: 'POST',
    update: 'PUT',
    delete: 'DELETE',
    query: 'GET',
    login: 'POST',
    logout: 'POST',
    assign: 'PUT',
    export: 'GET',
    import: 'POST',
    enable: 'PUT',
    disable: 'PUT'
  }
  return methods[actionId] || 'GET'
}

export const actionTypeOptions = [
  { value: '', label: '全部操作' },
  { value: 'create', label: '创建' },
  { value: 'update', label: '更新' },
  { value: 'delete', label: '删除' },
  { value: 'query', label: '查询' },
  { value: 'login', label: '登录' },
  { value: 'logout', label: '登出' },
  { value: 'assign', label: '分配' },
  { value: 'export', label: '导出' },
  { value: 'import', label: '导入' },
  { value: 'enable', label: '启用' },
  { value: 'disable', label: '禁用' }
]

export const moduleTypeOptions = [
  { value: '', label: '全部模块' },
  { value: 'user', label: '用户管理' },
  { value: 'doctor', label: '医生管理' },
  { value: 'appointment', label: '预约管理' },
  { value: 'consultation', label: '问诊管理' },
  { value: 'role', label: '角色管理' },
  { value: 'permission', label: '权限管理' },
  { value: 'system', label: '系统管理' },
  { value: 'finance', label: '财务管理' },
  { value: 'content', label: '内容管理' },
  { value: 'product', label: '产品管理' },
  { value: 'banner', label: '轮播图管理' }
]

export const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'success', label: '成功' },
  { value: 'failed', label: '失败' }
]

export const getOperationLogs = () => {
  return [...operationLogs]
}

export const getLogById = (id) => {
  return operationLogs.find(log => log.id === id)
}

export const getLogStatistics = () => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  
  const todayLogs = operationLogs.filter(log => new Date(log.createTime) >= today)
  const yesterdayLogs = operationLogs.filter(log => {
    const logDate = new Date(log.createTime)
    return logDate >= yesterday && logDate < today
  })
  const weekLogs = operationLogs.filter(log => new Date(log.createTime) >= weekAgo)
  const monthLogs = operationLogs.filter(log => new Date(log.createTime) >= monthAgo)
  
  return {
    todayCount: todayLogs.length,
    todaySuccessCount: todayLogs.filter(l => l.status === 'success').length,
    todayFailedCount: todayLogs.filter(l => l.status === 'failed').length,
    yesterdayCount: yesterdayLogs.length,
    weekCount: weekLogs.length,
    monthCount: monthLogs.length,
    totalCount: operationLogs.length,
    uniqueUsers: new Set(operationLogs.map(l => l.operatorId)).size,
    avgResponseTime: Math.round(operationLogs.reduce((sum, l) => sum + l.responseTime, 0) / operationLogs.length)
  }
}

export const exportLogs = (logs) => {
  const headers = ['ID', '操作人', '用户名', '操作类型', '模块', '详情', 'IP地址', '请求URL', '请求方法', '状态', '响应时间', '操作时间']
  const csvContent = [
    headers.join(','),
    ...logs.map(log => [
      log.id,
      log.operatorName,
      log.operatorUsername,
      log.actionName,
      log.moduleName,
      `"${log.detail}"`,
      log.ip,
      log.requestUrl,
      log.requestMethod,
      log.status === 'success' ? '成功' : '失败',
      `${log.responseTime}ms`,
      log.createTime
    ].join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `操作日志_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  
  return logs.length
}
