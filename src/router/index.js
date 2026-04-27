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
      }
    ]
  },
  {
    path: '/doctor',
    component: () => import('../views/doctor/DoctorLayout.vue'),
    redirect: '/doctor/appointments',
    meta: { 
      requiresAuth: true,
      role: 'doctor'
    },
    children: [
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
        path: 'dashboard',
        name: 'DoctorDashboard',
        component: () => import('../views/doctor/pages/DoctorDashboard.vue'),
        meta: { 
          title: '工作统计',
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
