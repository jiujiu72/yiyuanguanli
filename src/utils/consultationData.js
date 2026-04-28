export const consultationTypes = {
  TEXT: 'text',
  VIDEO: 'video',
  VOICE: 'voice'
}

export const consultationTypeOptions = [
  { label: '图文问诊', value: 'text', icon: 'Document' },
  { label: '视频问诊', value: 'video', icon: 'VideoCamera' },
  { label: '电话问诊', value: 'voice', icon: 'Phone' }
]

export const consultationStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  TIMEOUT: 'timeout'
}

export const consultationStatusOptions = [
  { label: '待接诊', value: 'pending', type: 'warning' },
  { label: '问诊中', value: 'in_progress', type: 'primary' },
  { label: '已完成', value: 'completed', type: 'success' },
  { label: '已取消', value: 'cancelled', type: 'info' },
  { label: '已超时', value: 'timeout', type: 'danger' }
]

export const consultations = [
  {
    id: 1,
    orderNo: 'CON202404250001',
    patientId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    patientPhone: '13800138001',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    type: 'text',
    status: 'pending',
    symptoms: '胸闷、胸痛，持续约3天，活动后加重',
    medicalHistory: '高血压病史5年，规律服药',
    allergyHistory: '无',
    currentMedications: '硝苯地平缓释片',
    price: 30,
    createTime: '2024-04-25 09:15:00',
    updateTime: '2024-04-25 09:15:00',
    startTime: null,
    endTime: null,
    duration: null,
    rating: null,
    comment: null
  },
  {
    id: 2,
    orderNo: 'CON202404250002',
    patientId: 2,
    patientName: '李四',
    patientGender: '男',
    patientAge: 32,
    patientPhone: '13800138002',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    type: 'video',
    status: 'in_progress',
    symptoms: '咳嗽、咳痰，伴发热3天',
    medicalHistory: '体健，无慢性病病史',
    allergyHistory: '青霉素过敏',
    currentMedications: '感冒灵颗粒',
    price: 80,
    createTime: '2024-04-25 08:30:00',
    updateTime: '2024-04-25 09:00:00',
    startTime: '2024-04-25 09:00:00',
    endTime: null,
    duration: null,
    rating: null,
    comment: null
  },
  {
    id: 3,
    orderNo: 'CON202404240003',
    patientId: 3,
    patientName: '王小丽',
    patientGender: '女',
    patientAge: 29,
    patientPhone: '13800138006',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    type: 'text',
    status: 'completed',
    symptoms: '停经45天，确认怀孕，咨询孕期注意事项',
    medicalHistory: '体健，无慢性病病史',
    allergyHistory: '无',
    currentMedications: '叶酸片',
    price: 30,
    createTime: '2024-04-24 14:20:00',
    updateTime: '2024-04-24 15:00:00',
    startTime: '2024-04-24 14:30:00',
    endTime: '2024-04-24 15:00:00',
    duration: 30,
    rating: 5,
    comment: '医生很有耐心，解答了我所有的疑问，非常满意！'
  },
  {
    id: 4,
    orderNo: 'CON202404230004',
    patientId: 4,
    patientName: '陈明',
    patientGender: '男',
    patientAge: 36,
    patientPhone: '13800138007',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    type: 'voice',
    status: 'completed',
    symptoms: '膝盖疼痛，行走困难，持续约1周',
    medicalHistory: '体健，无慢性病病史',
    allergyHistory: '无',
    currentMedications: '布洛芬缓释胶囊',
    price: 50,
    createTime: '2024-04-23 10:00:00',
    updateTime: '2024-04-23 10:45:00',
    startTime: '2024-04-23 10:15:00',
    endTime: '2024-04-23 10:45:00',
    duration: 30,
    rating: 4,
    comment: '医生很专业，给出的建议很实用'
  },
  {
    id: 5,
    orderNo: 'CON202404220005',
    patientId: 5,
    patientName: '刘小梅',
    patientGender: '女',
    patientAge: 33,
    patientPhone: '13800138008',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    type: 'text',
    status: 'cancelled',
    symptoms: '患儿发热、咳嗽，咨询用药建议',
    medicalHistory: '体健',
    allergyHistory: '无',
    currentMedications: '无',
    price: 30,
    createTime: '2024-04-22 16:10:00',
    updateTime: '2024-04-22 16:20:00',
    startTime: null,
    endTime: null,
    duration: null,
    rating: null,
    comment: null
  }
]

export const messages = [
  {
    id: 1,
    consultationId: 2,
    senderType: 'patient',
    senderId: 2,
    senderName: '李四',
    content: '医生您好，我咳嗽已经3天了，还有痰，今天开始有点发热，体温37.8度',
    type: 'text',
    createTime: '2024-04-25 09:05:00'
  },
  {
    id: 2,
    consultationId: 2,
    senderType: 'doctor',
    senderId: 1,
    senderName: '张明',
    content: '您好，请问痰是什么颜色的？有没有胸闷、呼吸困难的情况？',
    type: 'text',
    createTime: '2024-04-25 09:08:00'
  },
  {
    id: 3,
    consultationId: 2,
    senderType: 'patient',
    senderId: 2,
    senderName: '李四',
    content: '痰是黄色的，没有胸闷，就是咳嗽的时候有点胸痛',
    type: 'text',
    createTime: '2024-04-25 09:10:00'
  },
  {
    id: 4,
    consultationId: 2,
    senderType: 'doctor',
    senderId: 1,
    senderName: '张明',
    content: '好的，根据您的症状，考虑可能是细菌性呼吸道感染。建议您：\n1. 多喝水，注意休息\n2. 可以服用头孢类抗生素（如果不过敏的话）\n3. 服用止咳化痰药物\n4. 如果体温超过38.5度，可以服用退烧药\n5. 如果症状加重或持续不缓解，请及时就医',
    type: 'text',
    createTime: '2024-04-25 09:15:00'
  },
  {
    id: 5,
    consultationId: 3,
    senderType: 'patient',
    senderId: 3,
    senderName: '王小丽',
    content: '医生您好，我刚刚用验孕棒测试显示怀孕了，想咨询一下孕期需要注意什么',
    type: 'text',
    createTime: '2024-04-24 14:30:00'
  }
]

export const getConsultationTypeText = (type) => {
  const option = consultationTypeOptions.find(item => item.value === type)
  return option ? option.label : type
}

export const getConsultationStatusText = (status) => {
  const option = consultationStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getConsultationStatusType = (status) => {
  const option = consultationStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getConsultationsByDoctor = (doctorId) => {
  return consultations.filter(c => c.doctorId === doctorId)
}

export const getMessagesByConsultation = (consultationId) => {
  return messages.filter(m => m.consultationId === consultationId)
}

export const getConsultationById = (id) => {
  return consultations.find(c => c.id === id) || null
}

let consultationIdCounter = consultations.length
let messageIdCounter = messages.length

export const generateConsultationId = () => {
  consultationIdCounter++
  return consultationIdCounter
}

export const generateMessageId = () => {
  messageIdCounter++
  return messageIdCounter
}

export const generateConsultationOrderNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `CON${dateStr}${random}`
}

export const getMockConsultations = () => [...consultations]
export const getMockMessages = () => [...messages]
