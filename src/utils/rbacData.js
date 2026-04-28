export const permissions = {
  userManagement: {
    id: 'user:management',
    name: '用户管理',
    children: {
      userView: {
        id: 'user:view',
        name: '查看用户'
      },
      userCreate: {
        id: 'user:create',
        name: '创建用户'
      },
      userEdit: {
        id: 'user:edit',
        name: '编辑用户'
      },
      userDelete: {
        id: 'user:delete',
        name: '删除用户'
      }
    }
  },
  doctorManagement: {
    id: 'doctor:management',
    name: '医生管理',
    children: {
      doctorView: {
        id: 'doctor:view',
        name: '查看医生'
      },
      doctorCreate: {
        id: 'doctor:create',
        name: '创建医生'
      },
      doctorEdit: {
        id: 'doctor:edit',
        name: '编辑医生'
      },
      doctorDelete: {
        id: 'doctor:delete',
        name: '删除医生'
      },
      scheduleManagement: {
        id: 'schedule:management',
        name: '排班管理'
      }
    }
  },
  appointmentManagement: {
    id: 'appointment:management',
    name: '预约管理',
    children: {
      appointmentView: {
        id: 'appointment:view',
        name: '查看预约'
      },
      appointmentEdit: {
        id: 'appointment:edit',
        name: '编辑预约'
      },
      appointmentCancel: {
        id: 'appointment:cancel',
        name: '取消预约'
      },
      appointmentConfirm: {
        id: 'appointment:confirm',
        name: '确认预约'
      }
    }
  },
  consultationManagement: {
    id: 'consultation:management',
    name: '问诊管理',
    children: {
      consultationView: {
        id: 'consultation:view',
        name: '查看问诊'
      },
      consultationAssign: {
        id: 'consultation:assign',
        name: '分配问诊'
      },
      consultationClose: {
        id: 'consultation:close',
        name: '关闭问诊'
      }
    }
  },
  statistics: {
    id: 'statistics:view',
    name: '数据统计',
    children: {
      statisticsOverview: {
        id: 'statistics:overview',
        name: '概览统计'
      },
      statisticsDetailed: {
        id: 'statistics:detailed',
        name: '详细统计'
      },
      statisticsExport: {
        id: 'statistics:export',
        name: '导出报表'
      }
    }
  },
  rbacManagement: {
    id: 'rbac:management',
    name: '权限管理',
    children: {
      roleView: {
        id: 'role:view',
        name: '查看角色'
      },
      roleCreate: {
        id: 'role:create',
        name: '创建角色'
      },
      roleEdit: {
        id: 'role:edit',
        name: '编辑角色'
      },
      roleDelete: {
        id: 'role:delete',
        name: '删除角色'
      },
      permissionView: {
        id: 'permission:view',
        name: '查看权限'
      },
      permissionAssign: {
        id: 'permission:assign',
        name: '分配权限'
      }
    }
  },
  financeManagement: {
    id: 'finance:management',
    name: '财务管理',
    children: {
      financeView: {
        id: 'finance:view',
        name: '查看财务'
      },
      financeReconciliation: {
        id: 'finance:reconciliation',
        name: '财务对账'
      },
      financeExport: {
        id: 'finance:export',
        name: '导出账单'
      }
    }
  },
  contentManagement: {
    id: 'content:management',
    name: '内容管理',
    children: {
      contentView: {
        id: 'content:view',
        name: '查看内容'
      },
      contentCreate: {
        id: 'content:create',
        name: '创建内容'
      },
      contentEdit: {
        id: 'content:edit',
        name: '编辑内容'
      },
      contentDelete: {
        id: 'content:delete',
        name: '删除内容'
      }
    }
  },
  systemManagement: {
    id: 'system:management',
    name: '系统管理',
    children: {
      logView: {
        id: 'log:view',
        name: '查看日志'
      },
      logExport: {
        id: 'log:export',
        name: '导出日志'
      },
      systemConfig: {
        id: 'system:config',
        name: '系统配置'
      },
      announcementManagement: {
        id: 'announcement:management',
        name: '公告管理'
      }
    }
  }
}

export const roles = [
  {
    id: 1,
    name: '超级管理员',
    code: 'super_admin',
    description: '拥有系统所有权限的超级管理员',
    status: 'active',
    userCount: 2,
    createTime: '2024-01-01 00:00:00',
    permissions: getAllPermissions()
  },
  {
    id: 2,
    name: '管理员',
    code: 'admin',
    description: '拥有大部分管理权限的管理员',
    status: 'active',
    userCount: 5,
    createTime: '2024-01-01 00:00:00',
    permissions: [
      'user:management',
      'user:view',
      'user:create',
      'user:edit',
      'user:delete',
      'doctor:management',
      'doctor:view',
      'doctor:create',
      'doctor:edit',
      'doctor:delete',
      'schedule:management',
      'appointment:management',
      'appointment:view',
      'appointment:edit',
      'appointment:cancel',
      'appointment:confirm',
      'consultation:management',
      'consultation:view',
      'consultation:assign',
      'consultation:close',
      'statistics:view',
      'statistics:overview',
      'statistics:detailed',
      'statistics:export',
      'finance:management',
      'finance:view',
      'finance:reconciliation',
      'finance:export',
      'content:management',
      'content:view',
      'content:create',
      'content:edit',
      'content:delete',
      'system:management',
      'log:view',
      'log:export',
      'announcement:management'
    ]
  },
  {
    id: 3,
    name: '财务管理员',
    code: 'finance_admin',
    description: '负责财务管理和对账的管理员',
    status: 'active',
    userCount: 3,
    createTime: '2024-01-15 10:30:00',
    permissions: [
      'statistics:view',
      'statistics:overview',
      'statistics:detailed',
      'statistics:export',
      'finance:management',
      'finance:view',
      'finance:reconciliation',
      'finance:export'
    ]
  },
  {
    id: 4,
    name: '内容管理员',
    code: 'content_admin',
    description: '负责内容管理和公告发布的管理员',
    status: 'active',
    userCount: 2,
    createTime: '2024-02-01 14:00:00',
    permissions: [
      'content:management',
      'content:view',
      'content:create',
      'content:edit',
      'content:delete',
      'system:management',
      'announcement:management'
    ]
  },
  {
    id: 5,
    name: '只读管理员',
    code: 'readonly_admin',
    description: '只有查看权限的管理员',
    status: 'inactive',
    userCount: 1,
    createTime: '2024-02-15 09:00:00',
    permissions: [
      'user:management',
      'user:view',
      'doctor:management',
      'doctor:view',
      'appointment:management',
      'appointment:view',
      'consultation:management',
      'consultation:view',
      'statistics:view',
      'statistics:overview',
      'statistics:detailed',
      'content:management',
      'content:view',
      'system:management',
      'log:view'
    ]
  }
]

export const adminUsers = [
  {
    id: 1,
    username: 'admin',
    realName: '张管理员',
    email: 'admin@hospital.com',
    phone: '13800138001',
    roleId: 1,
    roleName: '超级管理员',
    status: 'active',
    lastLoginTime: '2024-03-20 15:30:00',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    username: 'super_admin',
    realName: '李超管',
    email: 'super_admin@hospital.com',
    phone: '13800138002',
    roleId: 1,
    roleName: '超级管理员',
    status: 'active',
    lastLoginTime: '2024-03-19 10:00:00',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 3,
    username: 'manager_wang',
    realName: '王经理',
    email: 'wang@hospital.com',
    phone: '13800138003',
    roleId: 2,
    roleName: '管理员',
    status: 'active',
    lastLoginTime: '2024-03-20 14:00:00',
    createTime: '2024-01-05 09:00:00'
  },
  {
    id: 4,
    username: 'finance_zhang',
    realName: '张财务',
    email: 'zhang@hospital.com',
    phone: '13800138004',
    roleId: 3,
    roleName: '财务管理员',
    status: 'active',
    lastLoginTime: '2024-03-20 11:00:00',
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: 5,
    username: 'content_liu',
    realName: '刘编辑',
    email: 'liu@hospital.com',
    phone: '13800138005',
    roleId: 4,
    roleName: '内容管理员',
    status: 'active',
    lastLoginTime: '2024-03-19 16:00:00',
    createTime: '2024-02-01 14:00:00'
  }
]

function getAllPermissions() {
  const allPermissions = []
  
  Object.values(permissions).forEach(perm => {
    allPermissions.push(perm.id)
    if (perm.children) {
      Object.values(perm.children).forEach(child => {
        allPermissions.push(child.id)
      })
    }
  })
  
  return allPermissions
}

export const getRoles = () => {
  return [...roles]
}

export const getAdminUsers = () => {
  return [...adminUsers]
}

export const getPermissions = () => {
  return JSON.parse(JSON.stringify(permissions))
}

export const getRoleById = (id) => {
  return roles.find(role => role.id === id)
}

export const getAdminUserById = (id) => {
  return adminUsers.find(user => user.id === id)
}

export const createRole = (roleData) => {
  const newRole = {
    id: roles.length + 1,
    name: roleData.name,
    code: roleData.code,
    description: roleData.description,
    status: 'active',
    userCount: 0,
    createTime: new Date().toLocaleString('zh-CN'),
    permissions: roleData.permissions || []
  }
  
  roles.push(newRole)
  return newRole
}

export const updateRole = (id, roleData) => {
  const index = roles.findIndex(role => role.id === id)
  if (index !== -1) {
    roles[index] = {
      ...roles[index],
      ...roleData
    }
    return roles[index]
  }
  return null
}

export const deleteRole = (id) => {
  const index = roles.findIndex(role => role.id === id)
  if (index !== -1) {
    return roles.splice(index, 1)[0]
  }
  return null
}

export const createAdminUser = (userData) => {
  const role = roles.find(r => r.id === userData.roleId)
  const newUser = {
    id: adminUsers.length + 1,
    username: userData.username,
    realName: userData.realName,
    email: userData.email,
    phone: userData.phone,
    roleId: userData.roleId,
    roleName: role ? role.name : '',
    status: 'active',
    lastLoginTime: '-',
    createTime: new Date().toLocaleString('zh-CN')
  }
  
  adminUsers.push(newUser)
  return newUser
}

export const updateAdminUser = (id, userData) => {
  const index = adminUsers.findIndex(user => user.id === id)
  if (index !== -1) {
    const role = roles.find(r => r.id === userData.roleId)
    adminUsers[index] = {
      ...adminUsers[index],
      ...userData,
      roleName: role ? role.name : adminUsers[index].roleName
    }
    return adminUsers[index]
  }
  return null
}

export const deleteAdminUser = (id) => {
  const index = adminUsers.findIndex(user => user.id === id)
  if (index !== -1) {
    return adminUsers.splice(index, 1)[0]
  }
  return null
}

export const updateAdminUserStatus = (id, status) => {
  const index = adminUsers.findIndex(user => user.id === id)
  if (index !== -1) {
    adminUsers[index].status = status
    return adminUsers[index]
  }
  return null
}

export const hasPermission = (userPermissions, requiredPermission) => {
  return userPermissions.includes(requiredPermission)
}
