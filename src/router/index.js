import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import { checkRoutePermission } from '../utils/permission'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '用户登录' }
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../views/admin/AdminLogin.vue'),
    meta: { title: '管理员登录' }
  },
  {
    path: '/doctor/login',
    name: 'DoctorLogin',
    component: () => import('../views/doctor/DoctorLogin.vue'),
    meta: { title: '医生登录' }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { 
      title: '首页',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/appointment',
    name: 'Appointment',
    component: () => import('../views/Appointment.vue'),
    meta: { 
      title: '在线挂号',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/my-appointments',
    name: 'MyAppointments',
    component: () => import('../views/MyAppointments.vue'),
    meta: { 
      title: '我的挂号记录',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/ai-consultation',
    name: 'AiConsultation',
    component: () => import('../views/AiConsultation.vue'),
    meta: { 
      title: 'AI智能问诊',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/ai-history',
    name: 'AiHistory',
    component: () => import('../views/AiHistory.vue'),
    meta: { 
      title: '历史问诊记录',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/pharmacy',
    name: 'Pharmacy',
    component: () => import('../views/Pharmacy.vue'),
    meta: { 
      title: '在线药房',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/medicine/:id',
    name: 'MedicineDetail',
    component: () => import('../views/MedicineDetail.vue'),
    meta: { 
      title: '药品详情',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/shopping-cart',
    name: 'ShoppingCart',
    component: () => import('../views/ShoppingCart.vue'),
    meta: { 
      title: '购物车',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/order-confirm',
    name: 'OrderConfirm',
    component: () => import('../views/OrderConfirm.vue'),
    meta: { 
      title: '确认订单',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/payment',
    name: 'Payment',
    component: () => import('../views/Payment.vue'),
    meta: { 
      title: '支付',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('../views/Orders.vue'),
    meta: { 
      title: '我的订单',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: () => import('../views/OrderDetail.vue'),
    meta: { 
      title: '订单详情',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/messages',
    name: 'Messages',
    component: () => import('../views/Messages.vue'),
    meta: { 
      title: '消息中心',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/health-records',
    name: 'HealthRecords',
    component: () => import('../views/HealthRecords.vue'),
    meta: { 
      title: '健康档案',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/logistics/:id',
    name: 'Logistics',
    component: () => import('../views/Logistics.vue'),
    meta: { 
      title: '物流跟踪',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/examination-appointment',
    name: 'ExaminationAppointment',
    component: () => import('../views/ExaminationAppointment.vue'),
    meta: { 
      title: '检查预约',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/queue-status',
    name: 'QueueStatus',
    component: () => import('../views/QueueStatus.vue'),
    meta: { 
      title: '排队进度',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/my-queues',
    name: 'MyQueues',
    component: () => import('../views/MyQueues.vue'),
    meta: { 
      title: '我的排队记录',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/my-prescriptions',
    name: 'MyPrescriptions',
    component: () => import('../views/MyPrescriptions.vue'),
    meta: { 
      title: '我的药方',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/prescription-detail',
    name: 'PrescriptionDetail',
    component: () => import('../views/PrescriptionDetail.vue'),
    meta: { 
      title: '处方详情',
      requiresAuth: true,
      role: 'user'
    }
  },
  {
    path: '/admin',
    component: () => import('../views/admin/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    meta: { 
      requiresAuth: true,
      role: 'admin'
    },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('../views/admin/pages/AdminDashboard.vue'),
        meta: { 
          title: '管理首页',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'user-management',
        name: 'UserManagement',
        component: () => import('../views/admin/pages/UserManagement.vue'),
        meta: { 
          title: '用户信息管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'consultation-management',
        name: 'ConsultationManagement',
        component: () => import('../views/admin/pages/ConsultationManagement.vue'),
        meta: { 
          title: '问诊信息管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'product-management',
        name: 'ProductManagement',
        component: () => import('../views/admin/pages/ProductManagement.vue'),
        meta: { 
          title: '售卖产品管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'banner-management',
        name: 'BannerManagement',
        component: () => import('../views/admin/pages/BannerManagement.vue'),
        meta: { 
          title: '首页轮播图管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'doctor-management',
        name: 'DoctorManagement',
        component: () => import('../views/admin/pages/DoctorManagement.vue'),
        meta: { 
          title: '医生信息管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'appointment-management',
        name: 'AppointmentManagement',
        component: () => import('../views/admin/pages/AppointmentManagement.vue'),
        meta: { 
          title: '挂号信息管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'ai-records',
        name: 'AiRecords',
        component: () => import('../views/admin/pages/AiRecords.vue'),
        meta: { 
          title: 'AI问诊记录',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'ai-config',
        name: 'AiConfig',
        component: () => import('../views/admin/pages/AiConfig.vue'),
        meta: { 
          title: 'AI问诊配置',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'statistics',
        name: 'AdminStatistics',
        component: () => import('../views/admin/pages/AdminStatistics.vue'),
        meta: { 
          title: '数据统计',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'rbac',
        name: 'RBACManagement',
        component: () => import('../views/admin/pages/RBACManagement.vue'),
        meta: { 
          title: '权限管理',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'operation-logs',
        name: 'OperationLogs',
        component: () => import('../views/admin/pages/OperationLogs.vue'),
        meta: { 
          title: '操作日志',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'financial-reconciliation',
        name: 'FinancialReconciliation',
        component: () => import('../views/admin/pages/FinancialReconciliation.vue'),
        meta: { 
          title: '财务对账',
          requiresAuth: true,
          role: 'admin'
        }
      },
      {
        path: 'announcements',
        name: 'Announcements',
        component: () => import('../views/admin/pages/Announcements.vue'),
        meta: { 
          title: '系统公告',
          requiresAuth: true,
          role: 'admin'
        }
      }
    ]
  },
  {
    path: '/doctor',
    component: () => import('../views/doctor/DoctorLayout.vue'),
    redirect: '/doctor/schedule',
    meta: { 
      requiresAuth: true,
      role: 'doctor'
    },
    children: [
      {
        path: 'schedule',
        name: 'DoctorSchedule',
        component: () => import('../views/doctor/pages/DoctorSchedule.vue'),
        meta: { 
          title: '排班管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'appointments',
        name: 'DoctorAppointments',
        component: () => import('../views/doctor/pages/DoctorAppointment.vue'),
        meta: { 
          title: '挂号管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'queue',
        name: 'DoctorQueue',
        component: () => import('../views/doctor/pages/DoctorQueue.vue'),
        meta: { 
          title: '排号管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'consultation',
        name: 'DoctorConsultation',
        component: () => import('../views/doctor/pages/DoctorConsultation.vue'),
        meta: { 
          title: '在线问诊',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'medical-records',
        name: 'DoctorMedicalRecords',
        component: () => import('../views/doctor/pages/DoctorMedicalRecords.vue'),
        meta: { 
          title: '病历管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'patients',
        name: 'DoctorPatients',
        component: () => import('../views/doctor/pages/DoctorPatients.vue'),
        meta: { 
          title: '患者管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'statistics',
        name: 'DoctorStatistics',
        component: () => import('../views/doctor/pages/DoctorStatistics.vue'),
        meta: { 
          title: '数据统计',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'dashboard',
        name: 'DoctorDashboard',
        component: () => import('../views/doctor/pages/DoctorDashboard.vue'),
        meta: { 
          title: '工作统计',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'prescriptions',
        name: 'DoctorPrescriptions',
        component: () => import('../views/doctor/pages/DoctorPrescriptions.vue'),
        meta: { 
          title: '处方管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'prescription-create',
        name: 'DoctorPrescriptionCreate',
        component: () => import('../views/doctor/pages/DoctorPrescriptionCreate.vue'),
        meta: { 
          title: '开具处方',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'prescription-edit',
        name: 'DoctorPrescriptionEdit',
        component: () => import('../views/doctor/pages/DoctorPrescriptionCreate.vue'),
        meta: { 
          title: '修改处方',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'prescription-detail',
        name: 'DoctorPrescriptionDetail',
        component: () => import('../views/doctor/pages/DoctorPrescriptionDetail.vue'),
        meta: { 
          title: '处方详情',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'reports',
        name: 'DoctorReports',
        component: () => import('../views/doctor/pages/DoctorReports.vue'),
        meta: { 
          title: '报告管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'prescription-templates',
        name: 'DoctorPrescriptionTemplates',
        component: () => import('../views/doctor/pages/DoctorPrescriptionTemplates.vue'),
        meta: { 
          title: '处方模板管理',
          requiresAuth: true,
          role: 'doctor'
        }
      },
      {
        path: 'medical-record-templates',
        name: 'DoctorMedicalRecordTemplates',
        component: () => import('../views/doctor/pages/DoctorMedicalRecordTemplates.vue'),
        meta: { 
          title: '病历模板管理',
          requiresAuth: true,
          role: 'doctor'
        }
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('../views/NotFound.vue'),
    meta: { title: '无访问权限' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/403'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  document.title = to.meta.title || '智慧医院管理系统'
  
  const result = checkRoutePermission(to)
  
  if (result.allowed) {
    return true
  } else {
    return result.redirect
  }
})

export default router
