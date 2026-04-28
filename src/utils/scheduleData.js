export const scheduleStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  FULL: 'full',
  CANCELLED: 'cancelled'
}

export const scheduleStatusOptions = [
  { label: '正常', value: 'active', type: 'success' },
  { label: '停用', value: 'inactive', type: 'info' },
  { label: '约满', value: 'full', type: 'warning' },
  { label: '已取消', value: 'cancelled', type: 'danger' }
]

export const weekDays = [
  { id: 0, name: '周日', value: 0 },
  { id: 1, name: '周一', value: 1 },
  { id: 2, name: '周二', value: 2 },
  { id: 3, name: '周三', value: 3 },
  { id: 4, name: '周四', value: 4 },
  { id: 5, name: '周五', value: 5 },
  { id: 6, name: '周六', value: 6 }
]

export const schedules = [
  {
    id: 1,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    date: '2024-04-26',
    dayOfWeek: 5,
    timeSlotId: 1,
    timeSlot: '08:00-08:30',
    period: 'morning',
    maxQuota: 5,
    currentQuota: 3,
    status: 'active',
    price: 50,
    createTime: '2024-04-20 09:00:00',
    updateTime: '2024-04-25 10:30:00'
  },
  {
    id: 2,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    date: '2024-04-26',
    dayOfWeek: 5,
    timeSlotId: 2,
    timeSlot: '08:30-09:00',
    period: 'morning',
    maxQuota: 5,
    currentQuota: 5,
    status: 'full',
    price: 50,
    createTime: '2024-04-20 09:00:00',
    updateTime: '2024-04-25 11:00:00'
  },
  {
    id: 3,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    date: '2024-04-26',
    dayOfWeek: 5,
    timeSlotId: 3,
    timeSlot: '09:00-09:30',
    period: 'morning',
    maxQuota: 5,
    currentQuota: 2,
    status: 'active',
    price: 50,
    createTime: '2024-04-20 09:00:00',
    updateTime: '2024-04-25 09:00:00'
  },
  {
    id: 4,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    date: '2024-04-27',
    dayOfWeek: 6,
    timeSlotId: 8,
    timeSlot: '14:00-14:30',
    period: 'afternoon',
    maxQuota: 5,
    currentQuota: 0,
    status: 'active',
    price: 50,
    createTime: '2024-04-20 09:00:00',
    updateTime: '2024-04-25 08:00:00'
  },
  {
    id: 5,
    doctorId: 3,
    doctorName: '王刚',
    department: 'surgery',
    date: '2024-04-26',
    dayOfWeek: 5,
    timeSlotId: 1,
    timeSlot: '08:00-08:30',
    period: 'morning',
    maxQuota: 4,
    currentQuota: 1,
    status: 'active',
    price: 60,
    createTime: '2024-04-21 09:00:00',
    updateTime: '2024-04-25 09:30:00'
  },
  {
    id: 6,
    doctorId: 4,
    doctorName: '陈静',
    department: 'pediatrics',
    date: '2024-04-26',
    dayOfWeek: 5,
    timeSlotId: 1,
    timeSlot: '08:00-08:30',
    period: 'morning',
    maxQuota: 6,
    currentQuota: 4,
    status: 'active',
    price: 45,
    createTime: '2024-04-22 09:00:00',
    updateTime: '2024-04-25 10:00:00'
  }
]

export const recurringSchedules = [
  {
    id: 1,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    dayOfWeek: 1,
    dayName: '周一',
    timeSlots: [1, 2, 3, 4, 5],
    period: 'morning',
    maxQuota: 5,
    price: 50,
    status: 'active',
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-04-20 10:00:00'
  },
  {
    id: 2,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    dayOfWeek: 1,
    dayName: '周一',
    timeSlots: [8, 9, 10],
    period: 'afternoon',
    maxQuota: 5,
    price: 50,
    status: 'active',
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-04-20 10:00:00'
  },
  {
    id: 3,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    dayOfWeek: 2,
    dayName: '周二',
    timeSlots: [1, 2, 3, 4, 5],
    period: 'morning',
    maxQuota: 5,
    price: 50,
    status: 'active',
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-04-20 10:00:00'
  },
  {
    id: 4,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    dayOfWeek: 3,
    dayName: '周三',
    timeSlots: [1, 2, 3, 4, 5],
    period: 'morning',
    maxQuota: 5,
    price: 50,
    status: 'active',
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-04-20 10:00:00'
  },
  {
    id: 5,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    dayOfWeek: 4,
    dayName: '周四',
    timeSlots: [1, 2, 3],
    period: 'morning',
    maxQuota: 5,
    price: 50,
    status: 'inactive',
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-04-25 09:00:00'
  },
  {
    id: 6,
    doctorId: 3,
    doctorName: '王刚',
    department: 'surgery',
    dayOfWeek: 1,
    dayName: '周一',
    timeSlots: [1, 2],
    period: 'morning',
    maxQuota: 4,
    price: 60,
    status: 'active',
    createTime: '2024-02-01 09:00:00',
    updateTime: '2024-04-20 10:00:00'
  }
]

export const getScheduleStatusText = (status) => {
  const option = scheduleStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getScheduleStatusType = (status) => {
  const option = scheduleStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getWeekDayName = (dayOfWeek) => {
  const day = weekDays.find(item => item.value === dayOfWeek)
  return day ? day.name : '未知'
}

export const getSchedulesByDoctor = (doctorId) => {
  return schedules.filter(s => s.doctorId === doctorId)
}

export const getRecurringSchedulesByDoctor = (doctorId) => {
  return recurringSchedules.filter(s => s.doctorId === doctorId)
}

export const generateDatesForNextWeeks = (weeks = 4) => {
  const dates = []
  const today = new Date()
  
  for (let i = 0; i < weeks * 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    
    const dayOfWeek = date.getDay()
    const dayName = getWeekDayName(dayOfWeek)
    
    dates.push({
      date: date.toISOString().slice(0, 10),
      dayOfWeek,
      dayName,
      isToday: i === 0,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6
    })
  }
  
  return dates
}

let scheduleIdCounter = schedules.length
let recurringScheduleIdCounter = recurringSchedules.length

export const generateScheduleId = () => {
  scheduleIdCounter++
  return scheduleIdCounter
}

export const generateRecurringScheduleId = () => {
  recurringScheduleIdCounter++
  return recurringScheduleIdCounter
}

export const getMockSchedules = () => [...schedules]
export const getMockRecurringSchedules = () => [...recurringSchedules]
