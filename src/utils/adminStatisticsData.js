export const adminStatistics = {
  overview: {
    totalUsers: 1286,
    totalDoctors: 36,
    totalAppointments: 4560,
    totalConsultations: 870,
    totalRevenue: 909100,
    todayAppointments: 45,
    todayConsultations: 12,
    todayRevenue: 6750
  },
  
  userGrowth: generateUserGrowthData(),
  appointmentTrend: generateAppointmentTrendData(),
  revenueTrend: generateRevenueTrendData(),
  departmentDistribution: generateDepartmentDistribution(),
  doctorPerformance: generateDoctorPerformance(),
  patientAgeDistribution: generatePatientAgeDistribution(),
  visitTypeDistribution: generateVisitTypeDistribution(),
  hourlyTraffic: generateHourlyTraffic(),
  weeklyPattern: generateWeeklyPattern()
}

function generateUserGrowthData() {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  
  return months.map((month, index) => ({
    month,
    newUsers: Math.floor(50 + Math.random() * 100 + index * 10),
    activeUsers: Math.floor(100 + Math.random() * 200 + index * 20),
    totalUsers: Math.floor(200 + index * 80 + Math.random() * 50)
  }))
}

function generateAppointmentTrendData() {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  
  return months.map((month, index) => ({
    month,
    appointments: Math.floor(300 + Math.random() * 100 + index * 15),
    completed: Math.floor(250 + Math.random() * 80 + index * 12),
    cancelled: Math.floor(20 + Math.random() * 30 + index * 2),
    missed: Math.floor(10 + Math.random() * 15 + index * 1)
  }))
}

function generateRevenueTrendData() {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  
  return months.map((month, index) => ({
    month,
    appointmentRevenue: Math.floor(40000 + Math.random() * 15000 + index * 3000),
    consultationRevenue: Math.floor(15000 + Math.random() * 8000 + index * 1500),
    productRevenue: Math.floor(10000 + Math.random() * 5000 + index * 800),
    totalRevenue: 0
  })).map(item => ({
    ...item,
    totalRevenue: item.appointmentRevenue + item.consultationRevenue + item.productRevenue
  }))
}

function generateDepartmentDistribution() {
  return [
    {
      department: '内科',
      appointments: 1250,
      consultations: 320,
      revenue: 187500,
      patients: 1560,
      satisfaction: 4.8
    },
    {
      department: '外科',
      appointments: 980,
      consultations: 210,
      revenue: 196000,
      patients: 1120,
      satisfaction: 4.6
    },
    {
      department: '儿科',
      appointments: 1560,
      consultations: 180,
      revenue: 140400,
      patients: 1890,
      satisfaction: 4.9
    },
    {
      department: '妇产科',
      appointments: 890,
      consultations: 95,
      revenue: 160200,
      patients: 1020,
      satisfaction: 4.7
    },
    {
      department: '骨科',
      appointments: 750,
      consultations: 65,
      revenue: 225000,
      patients: 860,
      satisfaction: 4.5
    }
  ]
}

function generateDoctorPerformance() {
  return [
    {
      id: 1,
      name: '张明',
      department: '内科',
      title: '主任医师',
      appointments: 450,
      consultations: 120,
      revenue: 67500,
      avgRating: 4.9,
      patients: 560,
      status: 'active'
    },
    {
      id: 2,
      name: '李华',
      department: '内科',
      title: '副主任医师',
      appointments: 380,
      consultations: 95,
      revenue: 57000,
      avgRating: 4.8,
      patients: 480,
      status: 'active'
    },
    {
      id: 3,
      name: '王刚',
      department: '外科',
      title: '主任医师',
      appointments: 420,
      consultations: 85,
      revenue: 84000,
      avgRating: 4.7,
      patients: 510,
      status: 'active'
    },
    {
      id: 4,
      name: '陈静',
      department: '儿科',
      title: '副主任医师',
      appointments: 520,
      consultations: 60,
      revenue: 46800,
      avgRating: 4.9,
      patients: 620,
      status: 'active'
    },
    {
      id: 5,
      name: '刘芳',
      department: '妇产科',
      title: '主任医师',
      appointments: 350,
      consultations: 45,
      revenue: 63000,
      avgRating: 4.8,
      patients: 420,
      status: 'active'
    }
  ]
}

function generatePatientAgeDistribution() {
  return [
    { age: '0-18岁', count: 450, percentage: 15 },
    { age: '19-30岁', count: 680, percentage: 22.7 },
    { age: '31-45岁', count: 720, percentage: 24 },
    { age: '46-60岁', count: 560, percentage: 18.7 },
    { age: '61岁以上', count: 590, percentage: 19.7 }
  ]
}

function generateVisitTypeDistribution() {
  return [
    { type: '初诊', count: 1890, percentage: 31.5 },
    { type: '复诊', count: 3240, percentage: 54 },
    { type: '急诊', count: 520, percentage: 8.7 },
    { type: '体检', count: 350, percentage: 5.8 }
  ]
}

function generateHourlyTraffic() {
  const hours = []
  for (let i = 8; i <= 18; i++) {
    hours.push({
      hour: `${i}:00`,
      appointments: Math.floor(5 + Math.random() * 15),
      consultations: Math.floor(2 + Math.random() * 8),
      checkIns: Math.floor(8 + Math.random() * 20)
    })
  }
  return hours
}

function generateWeeklyPattern() {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  
  return days.map((day, index) => ({
    day,
    appointments: index < 5 ? Math.floor(60 + Math.random() * 20) : Math.floor(30 + Math.random() * 15),
    consultations: index < 5 ? Math.floor(15 + Math.random() * 10) : Math.floor(5 + Math.random() * 5),
    revenue: index < 5 ? Math.floor(9000 + Math.random() * 3000) : Math.floor(4500 + Math.random() * 2000)
  }))
}

export const getOverviewStats = () => {
  return { ...adminStatistics.overview }
}

export const getUserGrowthData = () => {
  return [...adminStatistics.userGrowth]
}

export const getAppointmentTrendData = () => {
  return [...adminStatistics.appointmentTrend]
}

export const getRevenueTrendData = () => {
  return [...adminStatistics.revenueTrend]
}

export const getDepartmentDistribution = () => {
  return [...adminStatistics.departmentDistribution]
}

export const getDoctorPerformance = () => {
  return [...adminStatistics.doctorPerformance]
}

export const getPatientAgeDistribution = () => {
  return [...adminStatistics.patientAgeDistribution]
}

export const getVisitTypeDistribution = () => {
  return [...adminStatistics.visitTypeDistribution]
}

export const getHourlyTraffic = () => {
  return [...adminStatistics.hourlyTraffic]
}

export const getWeeklyPattern = () => {
  return [...adminStatistics.weeklyPattern]
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

export const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

export const calculateGrowthRate = (current, previous) => {
  if (previous === 0) return '0%'
  const rate = ((current - previous) / previous * 100).toFixed(1)
  return (rate >= 0 ? '+' : '') + rate + '%'
}
