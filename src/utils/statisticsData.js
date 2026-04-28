export const statisticsData = {
  doctors: [
    {
      doctorId: 1,
      doctorName: '张明',
      department: 'internal_medicine',
      monthlyData: generateMonthlyData(1),
      weeklyData: generateWeeklyData(1),
      dailyData: generateDailyData(1),
      incomeData: generateIncomeData(1),
      patientTrend: generatePatientTrend(1),
      departmentComparison: generateDepartmentComparison()
    },
    {
      doctorId: 3,
      doctorName: '王刚',
      department: 'surgery',
      monthlyData: generateMonthlyData(3),
      weeklyData: generateWeeklyData(3),
      dailyData: generateDailyData(3),
      incomeData: generateIncomeData(3),
      patientTrend: generatePatientTrend(3),
      departmentComparison: generateDepartmentComparison()
    },
    {
      doctorId: 4,
      doctorName: '陈静',
      department: 'pediatrics',
      monthlyData: generateMonthlyData(4),
      weeklyData: generateWeeklyData(4),
      dailyData: generateDailyData(4),
      incomeData: generateIncomeData(4),
      patientTrend: generatePatientTrend(4),
      departmentComparison: generateDepartmentComparison()
    }
  ]
}

function generateMonthlyData(doctorId) {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const baseValue = doctorId === 1 ? 120 : doctorId === 3 ? 90 : 150
  
  return months.map((month, index) => ({
    month,
    appointments: Math.floor(baseValue + Math.random() * 40 - 20),
    consultations: Math.floor(baseValue * 0.3 + Math.random() * 20),
    completed: Math.floor(baseValue * 0.85 + Math.random() * 15),
    cancelled: Math.floor(baseValue * 0.08 + Math.random() * 5)
  }))
}

function generateWeeklyData(doctorId) {
  const weeks = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const baseValue = doctorId === 1 ? 15 : doctorId === 3 ? 12 : 18
  
  return weeks.map((week, index) => ({
    week,
    appointments: index < 5 ? Math.floor(baseValue + Math.random() * 5) : Math.floor(baseValue * 0.5 + Math.random() * 3),
    consultations: index < 5 ? Math.floor(baseValue * 0.3 + Math.random() * 3) : Math.floor(baseValue * 0.1 + Math.random() * 2),
    revenue: index < 5 ? Math.floor(baseValue * 50 + Math.random() * 200) : Math.floor(baseValue * 25 + Math.random() * 100)
  }))
}

function generateDailyData(doctorId) {
  const hours = []
  for (let i = 8; i <= 17; i++) {
    hours.push(`${i}:00`)
  }
  
  const baseValue = doctorId === 1 ? 3 : doctorId === 3 ? 2 : 4
  
  return hours.map(hour => ({
    hour,
    patients: Math.floor(baseValue + Math.random() * 3),
    consultations: Math.floor(baseValue * 0.2 + Math.random() * 2)
  }))
}

function generateIncomeData(doctorId) {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const baseValue = doctorId === 1 ? 15000 : doctorId === 3 ? 12000 : 18000
  
  return months.map((month, index) => ({
    month,
    appointmentIncome: Math.floor(baseValue * 0.6 + Math.random() * 3000),
    consultationIncome: Math.floor(baseValue * 0.3 + Math.random() * 2000),
    otherIncome: Math.floor(baseValue * 0.1 + Math.random() * 1000),
    totalIncome: 0
  })).map(item => ({
    ...item,
    totalIncome: item.appointmentIncome + item.consultationIncome + item.otherIncome
  }))
}

function generatePatientTrend(doctorId) {
  const days = []
  const today = new Date()
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    days.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      newPatients: Math.floor(5 + Math.random() * 10),
      returnPatients: Math.floor(10 + Math.random() * 15),
      total: 0
    })
  }
  
  return days.map(item => ({
    ...item,
    total: item.newPatients + item.returnPatients
  }))
}

function generateDepartmentComparison() {
  return [
    {
      department: '内科',
      totalPatients: 1250,
      totalRevenue: 187500,
      avgSatisfaction: 4.8
    },
    {
      department: '外科',
      totalPatients: 980,
      totalRevenue: 196000,
      avgSatisfaction: 4.6
    },
    {
      department: '儿科',
      totalPatients: 1560,
      totalRevenue: 140400,
      avgSatisfaction: 4.9
    },
    {
      department: '妇产科',
      totalPatients: 890,
      totalRevenue: 160200,
      avgSatisfaction: 4.7
    },
    {
      department: '骨科',
      totalPatients: 750,
      totalRevenue: 225000,
      avgSatisfaction: 4.5
    }
  ]
}

export const summaryStatistics = {
  totalPatients: 5430,
  totalAppointments: 4560,
  totalConsultations: 870,
  totalRevenue: 909100,
  avgSatisfaction: 4.7,
  todayPatients: 45,
  todayRevenue: 6750,
  pendingAppointments: 23,
  pendingConsultations: 5
}

export const getDoctorStatistics = (doctorId) => {
  return statisticsData.doctors.find(d => d.doctorId === doctorId) || null
}

export const getSummaryStatistics = () => {
  return { ...summaryStatistics }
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
