export const departments = [
  { id: 1, name: '内科', value: 'internal_medicine' },
  { id: 2, name: '外科', value: 'surgery' },
  { id: 3, name: '儿科', value: 'pediatrics' },
  { id: 4, name: '妇产科', value: 'obstetrics_gynecology' },
  { id: 5, name: '骨科', value: 'orthopedics' },
  { id: 6, name: '眼科', value: 'ophthalmology' },
  { id: 7, name: '耳鼻喉科', value: 'ent' },
  { id: 8, name: '皮肤科', value: 'dermatology' },
  { id: 9, name: '口腔科', value: 'dentistry' },
  { id: 10, name: '中医科', value: 'chinese_medicine' }
]

export const timeSlots = [
  { id: 1, time: '08:00-08:30', period: 'morning' },
  { id: 2, time: '08:30-09:00', period: 'morning' },
  { id: 3, time: '09:00-09:30', period: 'morning' },
  { id: 4, time: '09:30-10:00', period: 'morning' },
  { id: 5, time: '10:00-10:30', period: 'morning' },
  { id: 6, time: '10:30-11:00', period: 'morning' },
  { id: 7, time: '11:00-11:30', period: 'morning' },
  { id: 8, time: '14:00-14:30', period: 'afternoon' },
  { id: 9, time: '14:30-15:00', period: 'afternoon' },
  { id: 10, time: '15:00-15:30', period: 'afternoon' },
  { id: 11, time: '15:30-16:00', period: 'afternoon' },
  { id: 12, time: '16:00-16:30', period: 'afternoon' }
]

export const doctors = [
  {
    id: 1,
    name: '张明',
    gender: '男',
    department: 'internal_medicine',
    title: '主任医师',
    position: '内科主任',
    avatar: '',
    introduction: '从医30年，擅长心血管疾病、高血压、糖尿病等内科常见病的诊治。',
    specialties: ['心血管疾病', '高血压', '糖尿病'],
    workingDays: [1, 2, 3, 4, 5],
    availableSlots: [1, 2, 3, 4, 5, 8, 9, 10],
    maxQuota: 30,
    currentQuota: 25,
    status: 'active',
    createTime: '2024-01-01 09:00:00'
  },
  {
    id: 2,
    name: '李华',
    gender: '女',
    department: 'internal_medicine',
    title: '副主任医师',
    position: '内科副主任',
    avatar: '',
    introduction: '从医20年，擅长呼吸系统疾病、消化系统疾病的诊治。',
    specialties: ['呼吸系统疾病', '消化系统疾病'],
    workingDays: [1, 2, 4, 5],
    availableSlots: [1, 2, 3, 8, 9, 10],
    maxQuota: 25,
    currentQuota: 18,
    status: 'active',
    createTime: '2024-01-15 10:00:00'
  },
  {
    id: 3,
    name: '王刚',
    gender: '男',
    department: 'surgery',
    title: '主任医师',
    position: '外科主任',
    avatar: '',
    introduction: '从医25年，擅长普外科手术、胃肠肿瘤手术治疗。',
    specialties: ['普外科手术', '胃肠肿瘤'],
    workingDays: [1, 3, 5],
    availableSlots: [1, 2, 8, 9],
    maxQuota: 20,
    currentQuota: 12,
    status: 'active',
    createTime: '2024-02-01 09:00:00'
  },
  {
    id: 4,
    name: '陈静',
    gender: '女',
    department: 'pediatrics',
    title: '副主任医师',
    position: '儿科副主任',
    avatar: '',
    introduction: '从医18年，擅长儿科常见病、儿童生长发育问题。',
    specialties: ['儿科常见病', '儿童发育'],
    workingDays: [1, 2, 3, 4, 5],
    availableSlots: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    maxQuota: 40,
    currentQuota: 35,
    status: 'active',
    createTime: '2024-02-10 10:30:00'
  },
  {
    id: 5,
    name: '刘芳',
    gender: '女',
    department: 'obstetrics_gynecology',
    title: '主任医师',
    position: '妇产科主任',
    avatar: '',
    introduction: '从医22年，擅长妇科肿瘤、产前检查、高危妊娠管理。',
    specialties: ['妇科肿瘤', '产前检查', '高危妊娠'],
    workingDays: [2, 3, 4],
    availableSlots: [1, 2, 8, 9, 10],
    maxQuota: 25,
    currentQuota: 20,
    status: 'active',
    createTime: '2024-03-01 09:00:00'
  },
  {
    id: 6,
    name: '赵伟',
    gender: '男',
    department: 'orthopedics',
    title: '副主任医师',
    position: '',
    avatar: '',
    introduction: '从医15年，擅长骨关节疾病、脊柱外科、运动损伤。',
    specialties: ['骨关节疾病', '脊柱外科', '运动损伤'],
    workingDays: [1, 3, 5],
    availableSlots: [1, 2, 3, 8, 9],
    maxQuota: 20,
    currentQuota: 10,
    status: 'active',
    createTime: '2024-03-15 10:00:00'
  }
]

export const appointments = [
  {
    id: 1,
    orderNo: 'APT202404250001',
    patientName: '张三',
    patientPhone: '13800138001',
    patientIdCard: '110101199001011234',
    patientGender: '男',
    patientAge: 34,
    department: 'internal_medicine',
    doctorId: 1,
    doctorName: '张明',
    appointmentDate: '2024-04-26',
    timeSlotId: 1,
    timeSlot: '08:00-08:30',
    symptoms: '胸闷、胸痛，持续约3天',
    status: 'pending',
    userId: 1,
    createTime: '2024-04-25 09:15:00',
    updateTime: '2024-04-25 09:15:00'
  },
  {
    id: 2,
    orderNo: 'APT202404250002',
    patientName: '李四',
    patientPhone: '13800138002',
    patientIdCard: '110101199202022345',
    patientGender: '男',
    patientAge: 32,
    department: 'surgery',
    doctorId: 3,
    doctorName: '王刚',
    appointmentDate: '2024-04-26',
    timeSlotId: 8,
    timeSlot: '14:00-14:30',
    symptoms: '腹痛、腹胀，食欲不振',
    status: 'confirmed',
    userId: 2,
    createTime: '2024-04-24 14:20:00',
    updateTime: '2024-04-25 10:30:00'
  },
  {
    id: 3,
    orderNo: 'APT202404250003',
    patientName: '王小丽',
    patientPhone: '13800138006',
    patientIdCard: '110101199505053456',
    patientGender: '女',
    patientAge: 29,
    department: 'obstetrics_gynecology',
    doctorId: 5,
    doctorName: '刘芳',
    appointmentDate: '2024-04-23',
    timeSlotId: 2,
    timeSlot: '08:30-09:00',
    symptoms: '停经45天，确认怀孕',
    status: 'completed',
    userId: 3,
    createTime: '2024-04-20 11:00:00',
    updateTime: '2024-04-23 09:30:00'
  },
  {
    id: 4,
    orderNo: 'APT202404250004',
    patientName: '陈明',
    patientPhone: '13800138007',
    patientIdCard: '110101198808084567',
    patientGender: '男',
    patientAge: 36,
    department: 'orthopedics',
    doctorId: 6,
    doctorName: '赵伟',
    appointmentDate: '2024-04-22',
    timeSlotId: 3,
    timeSlot: '09:00-09:30',
    symptoms: '膝盖疼痛，行走困难',
    status: 'cancelled',
    userId: 4,
    createTime: '2024-04-21 09:00:00',
    updateTime: '2024-04-21 15:30:00'
  },
  {
    id: 5,
    orderNo: 'APT202404250005',
    patientName: '刘小梅',
    patientPhone: '13800138008',
    patientIdCard: '110101199111115678',
    patientGender: '女',
    patientAge: 33,
    department: 'pediatrics',
    doctorId: 4,
    doctorName: '陈静',
    appointmentDate: '2024-04-20',
    timeSlotId: 5,
    timeSlot: '10:00-10:30',
    symptoms: '患儿发热、咳嗽',
    status: 'missed',
    userId: 5,
    createTime: '2024-04-19 16:10:00',
    updateTime: '2024-04-20 11:00:00'
  }
]

export const appointmentStatusOptions = [
  { label: '待确认', value: 'pending', type: 'warning' },
  { label: '已确认', value: 'confirmed', type: 'primary' },
  { label: '已就诊', value: 'completed', type: 'success' },
  { label: '已取消', value: 'cancelled', type: 'info' },
  { label: '爽约', value: 'missed', type: 'danger' }
]

export const getAppointmentStatusText = (status) => {
  const option = appointmentStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getAppointmentStatusType = (status) => {
  const option = appointmentStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getDepartmentName = (value) => {
  const dept = departments.find(item => item.value === value)
  return dept ? dept.name : value
}

export const getTimeSlotTime = (slotId) => {
  const slot = timeSlots.find(item => item.id === slotId)
  return slot ? slot.time : ''
}

export const getDoctorById = (id) => {
  return doctors.find(item => item.id === id) || null
}

let appointmentIdCounter = appointments.length
let doctorIdCounter = doctors.length

export const generateAppointmentId = () => {
  appointmentIdCounter++
  return appointmentIdCounter
}

export const generateOrderNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `APT${dateStr}${random}`
}

export const generateDoctorId = () => {
  doctorIdCounter++
  return doctorIdCounter
}

export const getMockDoctors = () => [...doctors]
export const getMockAppointments = () => [...appointments]
export const getMockDepartments = () => [...departments]
export const getMockTimeSlots = () => [...timeSlots]
