import { ref, reactive } from 'vue'

export const patientTags = [
  { id: 1, name: '高血压患者', value: 'hypertension', color: '#f56c6c', type: 'danger' },
  { id: 2, name: '糖尿病患者', value: 'diabetes', color: '#e6a23c', type: 'warning' },
  { id: 3, name: '心脏病患者', value: 'heart_disease', color: '#f56c6c', type: 'danger' },
  { id: 4, name: '孕妇', value: 'pregnant', color: '#409eff', type: 'primary' },
  { id: 5, name: '老年人', value: 'elderly', color: '#909399', type: 'info' },
  { id: 6, name: '慢性病', value: 'chronic', color: '#67c23a', type: 'success' },
  { id: 7, name: '过敏体质', value: 'allergy', color: '#409eff', type: 'primary' },
  { id: 8, name: '术后恢复', value: 'post_operative', color: '#e6a23c', type: 'warning' }
]

export const followUpTypes = [
  { id: 1, name: '用药提醒', value: 'medication', icon: 'MedicineBox' },
  { id: 2, name: '复查提醒', value: 'checkup', icon: 'List' },
  { id: 3, name: '生活方式提醒', value: 'lifestyle', icon: 'Warning' },
  { id: 4, name: '定期随访', value: 'regular', icon: 'Calendar' }
]

export const reminderTypes = [
  { id: 1, name: '预约挂号', value: 'appointment', icon: 'Calendar' },
  { id: 2, name: '随访提醒', value: 'follow_up', icon: 'Bell' },
  { id: 3, name: '系统通知', value: 'system', icon: 'InfoFilled' }
]

export const patientTagAssignments = reactive([
  { id: 1, patientName: '张三', tags: ['hypertension', 'chronic'] },
  { id: 2, patientName: '李四', tags: [] },
  { id: 3, patientName: '王小丽', tags: ['pregnant'] },
  { id: 4, patientName: '陈明', tags: [] },
  { id: 5, patientName: '刘小梅', tags: [] }
])

export const followUpPlans = reactive([
  {
    id: 1,
    patientName: '张三',
    doctorId: 1,
    type: 'medication',
    title: '高血压用药提醒',
    description: '每天早上8点提醒患者服用硝苯地平缓释片',
    reminderTime: '08:00',
    frequency: 'daily',
    startDate: '2024-04-25',
    endDate: '2024-06-25',
    status: 'active',
    createTime: '2024-04-25 10:00:00'
  },
  {
    id: 2,
    patientName: '王小丽',
    doctorId: 5,
    type: 'checkup',
    title: '孕期复查提醒',
    description: '每4周提醒患者进行孕期常规检查',
    reminderTime: '09:00',
    frequency: 'weekly',
    interval: 4,
    startDate: '2024-04-23',
    endDate: '2024-10-23',
    status: 'active',
    createTime: '2024-04-23 11:00:00'
  }
])

export const reminders = reactive([
  {
    id: 1,
    doctorId: 1,
    type: 'appointment',
    title: '预约挂号提醒',
    content: '患者张三预约了今天 08:00-08:30 的挂号，请准时接诊',
    patientName: '张三',
    appointmentDate: '2024-04-26',
    timeSlot: '08:00-08:30',
    isRead: false,
    createTime: '2024-04-26 07:30:00'
  },
  {
    id: 2,
    doctorId: 1,
    type: 'follow_up',
    title: '随访提醒',
    content: '患者张三的高血压用药提醒时间到了',
    patientName: '张三',
    isRead: false,
    createTime: '2024-04-26 08:00:00'
  },
  {
    id: 3,
    doctorId: 3,
    type: 'appointment',
    title: '预约挂号提醒',
    content: '患者李四预约了今天 14:00-14:30 的挂号，请准时接诊',
    patientName: '李四',
    appointmentDate: '2024-04-26',
    timeSlot: '14:00-14:30',
    isRead: true,
    createTime: '2024-04-26 13:30:00'
  }
])

export const getTagById = (id) => {
  return patientTags.find(t => t.id === id) || null
}

export const getTagByValue = (value) => {
  return patientTags.find(t => t.value === value) || null
}

export const getTagsByPatient = (patientName) => {
  const assignment = patientTagAssignments.find(a => a.patientName === patientName)
  if (!assignment) return []
  return assignment.tags.map(tagValue => getTagByValue(tagValue)).filter(Boolean)
}

export const getPatientTags = (patientName) => {
  const assignment = patientTagAssignments.find(a => a.patientName === patientName)
  return assignment ? assignment.tags : []
}

export const addPatientTag = (patientName, tagValue) => {
  let assignment = patientTagAssignments.find(a => a.patientName === patientName)
  if (!assignment) {
    assignment = {
      id: patientTagAssignments.length + 1,
      patientName,
      tags: []
    }
    patientTagAssignments.push(assignment)
  }
  if (!assignment.tags.includes(tagValue)) {
    assignment.tags.push(tagValue)
  }
  return true
}

export const removePatientTag = (patientName, tagValue) => {
  const assignment = patientTagAssignments.find(a => a.patientName === patientName)
  if (assignment) {
    const index = assignment.tags.indexOf(tagValue)
    if (index > -1) {
      assignment.tags.splice(index, 1)
    }
  }
  return true
}

export const updatePatientTags = (patientName, newTags) => {
  let assignment = patientTagAssignments.find(a => a.patientName === patientName)
  if (!assignment) {
    assignment = {
      id: patientTagAssignments.length + 1,
      patientName,
      tags: []
    }
    patientTagAssignments.push(assignment)
  }
  assignment.tags = [...newTags]
  return true
}

export const getFollowUpPlansByDoctor = (doctorId) => {
  return followUpPlans.filter(p => p.doctorId === doctorId)
}

export const getFollowUpPlansByPatient = (patientName) => {
  return followUpPlans.filter(p => p.patientName === patientName)
}

export const addFollowUpPlan = (plan) => {
  const newPlan = {
    id: followUpPlans.length + 1,
    ...plan,
    status: 'active',
    createTime: new Date().toLocaleString('zh-CN')
  }
  followUpPlans.push(newPlan)
  return newPlan
}

export const updateFollowUpPlan = (id, updates) => {
  const index = followUpPlans.findIndex(p => p.id === id)
  if (index !== -1) {
    followUpPlans[index] = { ...followUpPlans[index], ...updates }
    return true
  }
  return false
}

export const deleteFollowUpPlan = (id) => {
  const index = followUpPlans.findIndex(p => p.id === id)
  if (index !== -1) {
    followUpPlans.splice(index, 1)
    return true
  }
  return false
}

export const getRemindersByDoctor = (doctorId, unreadOnly = false) => {
  let result = reminders.filter(r => r.doctorId === doctorId)
  if (unreadOnly) {
    result = result.filter(r => !r.isRead)
  }
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const markReminderAsRead = (id) => {
  const reminder = reminders.find(r => r.id === id)
  if (reminder) {
    reminder.isRead = true
    return true
  }
  return false
}

export const markAllRemindersAsRead = (doctorId) => {
  reminders.forEach(r => {
    if (r.doctorId === doctorId) {
      r.isRead = true
    }
  })
  return true
}

export const addReminder = (reminder) => {
  const newReminder = {
    id: reminders.length + 1,
    ...reminder,
    isRead: false,
    createTime: new Date().toLocaleString('zh-CN')
  }
  reminders.push(newReminder)
  return newReminder
}

export const getFollowUpTypeText = (type) => {
  const t = followUpTypes.find(ft => ft.value === type)
  return t ? t.name : type
}

export const getReminderTypeText = (type) => {
  const t = reminderTypes.find(rt => rt.value === type)
  return t ? t.name : type
}

export const getFrequencyText = (frequency) => {
  const texts = {
    once: '一次性',
    daily: '每天',
    weekly: '每周',
    monthly: '每月'
  }
  return texts[frequency] || frequency
}
