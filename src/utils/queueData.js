export const examinationTypes = [
  {
    id: 1,
    name: 'CT检查',
    department: 'radiology',
    icon: 'Picture',
    description: '计算机断层扫描检查',
    avgWaitTime: 30,
    status: 'active'
  },
  {
    id: 2,
    name: 'MRI检查',
    department: 'radiology',
    icon: 'Monitor',
    description: '磁共振成像检查',
    avgWaitTime: 45,
    status: 'active'
  },
  {
    id: 3,
    name: 'X光检查',
    department: 'radiology',
    icon: 'Camera',
    description: 'X射线摄影检查',
    avgWaitTime: 15,
    status: 'active'
  },
  {
    id: 4,
    name: '超声检查',
    department: 'ultrasound',
    icon: 'Microphone',
    description: 'B超/彩超检查',
    avgWaitTime: 20,
    status: 'active'
  },
  {
    id: 5,
    name: '心电图',
    department: 'cardiology',
    icon: 'Connection',
    description: '心电图检查',
    avgWaitTime: 10,
    status: 'active'
  },
  {
    id: 6,
    name: '血液检验',
    department: 'laboratory',
    icon: 'Document',
    description: '血常规、生化等血液检查',
    avgWaitTime: 25,
    status: 'active'
  },
  {
    id: 7,
    name: 'CT增强扫描',
    department: 'radiology',
    icon: 'ZoomIn',
    description: 'CT增强扫描检查',
    avgWaitTime: 40,
    status: 'active'
  },
  {
    id: 8,
    name: '核磁共振增强',
    department: 'radiology',
    icon: 'View',
    description: 'MRI增强扫描检查',
    avgWaitTime: 50,
    status: 'active'
  }
]

export const departments = [
  { id: 1, name: '放射科', value: 'radiology' },
  { id: 2, name: '超声科', value: 'ultrasound' },
  { id: 3, name: '心内科', value: 'cardiology' },
  { id: 4, name: '检验科', value: 'laboratory' }
]

export const queueStatusOptions = [
  { label: '等待中', value: 'waiting', type: 'warning' },
  { label: '检查中', value: 'in_progress', type: 'primary' },
  { label: '已完成', value: 'completed', type: 'success' },
  { label: '已过号', value: 'missed', type: 'danger' },
  { label: '已取消', value: 'cancelled', type: 'info' }
]

export const queueRecords = [
  {
    id: 1,
    queueNo: 'CT-001',
    patientName: '张三',
    patientId: 1,
    patientPhone: '13800138001',
    examinationTypeId: 1,
    examinationName: 'CT检查',
    department: 'radiology',
    appointmentDate: '2024-04-26',
    appointmentTime: '08:00-08:30',
    actualTime: null,
    currentPosition: 3,
    waitingCount: 2,
    estimatedWaitTime: 45,
    status: 'waiting',
    roomNo: 'CT-1室',
    doctorName: '李医生',
    createTime: '2024-04-26 07:45:00',
    updateTime: '2024-04-26 07:45:00'
  },
  {
    id: 2,
    queueNo: 'MRI-005',
    patientName: '李四',
    patientId: 2,
    patientPhone: '13800138002',
    examinationTypeId: 2,
    examinationName: 'MRI检查',
    department: 'radiology',
    appointmentDate: '2024-04-26',
    appointmentTime: '09:00-09:30',
    actualTime: '2024-04-26 09:15:00',
    currentPosition: 0,
    waitingCount: 0,
    estimatedWaitTime: 0,
    status: 'in_progress',
    roomNo: 'MRI-1室',
    doctorName: '王医生',
    createTime: '2024-04-25 14:20:00',
    updateTime: '2024-04-26 09:15:00'
  },
  {
    id: 3,
    queueNo: 'US-012',
    patientName: '王小丽',
    patientId: 3,
    patientPhone: '13800138006',
    examinationTypeId: 4,
    examinationName: '超声检查',
    department: 'ultrasound',
    appointmentDate: '2024-04-25',
    appointmentTime: '14:00-14:30',
    actualTime: '2024-04-25 14:20:00',
    currentPosition: 0,
    waitingCount: 0,
    estimatedWaitTime: 0,
    status: 'completed',
    roomNo: '超声-2室',
    doctorName: '陈医生',
    createTime: '2024-04-24 11:00:00',
    updateTime: '2024-04-25 14:45:00'
  },
  {
    id: 4,
    queueNo: 'ECG-008',
    patientName: '陈明',
    patientId: 4,
    patientPhone: '13800138007',
    examinationTypeId: 5,
    examinationName: '心电图',
    department: 'cardiology',
    appointmentDate: '2024-04-24',
    appointmentTime: '10:00-10:30',
    actualTime: null,
    currentPosition: 0,
    waitingCount: 0,
    estimatedWaitTime: 0,
    status: 'missed',
    roomNo: '心电-1室',
    doctorName: '张医生',
    createTime: '2024-04-23 09:00:00',
    updateTime: '2024-04-24 10:35:00'
  }
]

export const queueMessages = [
  {
    id: 1,
    patientId: 1,
    queueRecordId: 1,
    type: 'reminder',
    title: '排队提醒',
    content: '您的CT检查排队号为CT-001，当前前方还有2人等候，预计等待时间约45分钟。',
    isRead: false,
    createTime: '2024-04-26 07:45:00'
  },
  {
    id: 2,
    patientId: 1,
    queueRecordId: 1,
    type: 'urgent',
    title: '临近叫号提醒',
    content: '您的CT检查即将叫号，当前前方还有1人等候，请您尽快前往CT-1室等候。',
    isRead: false,
    createTime: '2024-04-26 08:20:00'
  },
  {
    id: 3,
    patientId: 2,
    queueRecordId: 2,
    type: 'reminder',
    title: '检查开始提醒',
    content: '您的MRI检查已开始，请前往MRI-1室进行检查。',
    isRead: true,
    createTime: '2024-04-26 09:15:00'
  },
  {
    id: 4,
    patientId: 3,
    queueRecordId: 3,
    type: 'completed',
    title: '检查完成通知',
    content: '您的超声检查已完成，报告将在2小时内出具，请留意查询。',
    isRead: true,
    createTime: '2024-04-25 14:45:00'
  }
]

export const getExaminationTypeName = (id) => {
  const type = examinationTypes.find(item => item.id === id)
  return type ? type.name : ''
}

export const getDepartmentName = (value) => {
  const dept = departments.find(item => item.value === value)
  return dept ? dept.name : value
}

export const getQueueStatusText = (status) => {
  const option = queueStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getQueueStatusType = (status) => {
  const option = queueStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getQueueRecordsByPatientId = (patientId) => {
  return queueRecords.filter(record => record.patientId === patientId)
}

export const getActiveQueueRecords = (patientId) => {
  return queueRecords.filter(record => 
    record.patientId === patientId && 
    ['waiting', 'in_progress'].includes(record.status)
  )
}

export const getQueueMessagesByPatientId = (patientId, unreadOnly = false) => {
  let messages = queueMessages.filter(msg => msg.patientId === patientId)
  if (unreadOnly) {
    messages = messages.filter(msg => !msg.isRead)
  }
  return messages.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getQueueRecordById = (id) => {
  return queueRecords.find(record => record.id === id) || null
}

let queueIdCounter = queueRecords.length
let messageIdCounter = queueMessages.length

export const generateQueueId = () => {
  queueIdCounter++
  return queueIdCounter
}

export const generateMessageId = () => {
  messageIdCounter++
  return messageIdCounter
}

export const generateQueueNo = (examinationType) => {
  const prefixMap = {
    'CT检查': 'CT',
    'MRI检查': 'MRI',
    'X光检查': 'XR',
    '超声检查': 'US',
    '心电图': 'ECG',
    '血液检验': 'LAB',
    'CT增强扫描': 'CT',
    '核磁共振增强': 'MRI'
  }
  const prefix = prefixMap[examinationType] || 'Q'
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `${prefix}-${random}`
}

export const getMockExaminationTypes = () => [...examinationTypes]
export const getMockDepartments = () => [...departments]
export const getMockQueueRecords = () => [...queueRecords]
export const getMockQueueMessages = () => [...queueMessages]