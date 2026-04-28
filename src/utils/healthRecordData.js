export const examinationTypes = [
  { id: 1, name: '血常规', value: 'blood_routine' },
  { id: 2, name: '尿常规', value: 'urine_routine' },
  { id: 3, name: '肝功能', value: 'liver_function' },
  { id: 4, name: '肾功能', value: 'kidney_function' },
  { id: 5, name: '心电图', value: 'ecg' },
  { id: 6, name: '胸部CT', value: 'chest_ct' },
  { id: 7, name: 'B超', value: 'ultrasound' },
  { id: 8, name: '生化检查', value: 'biochemical' }
]

export const examinationStatuses = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
}

export const examinationStatusTexts = {
  pending: '待检查',
  processing: '检查中',
  completed: '已完成',
  cancelled: '已取消'
}

export const examinationStatusTypes = {
  pending: 'warning',
  processing: 'primary',
  completed: 'success',
  cancelled: 'info'
}

export const examinationOrders = [
  {
    id: 1,
    orderNo: 'EXM202404250001',
    userId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    type: 'blood_routine',
    typeName: '血常规',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    appointmentDate: '2024-04-25',
    status: 'completed',
    createTime: '2024-04-24 10:00:00',
    completeTime: '2024-04-25 11:30:00',
    result: {
      whiteBloodCell: { value: '6.5', unit: '×10^9/L', reference: '4.0-10.0', status: 'normal' },
      redBloodCell: { value: '4.8', unit: '×10^12/L', reference: '4.0-5.5', status: 'normal' },
      hemoglobin: { value: '145', unit: 'g/L', reference: '120-160', status: 'normal' },
      platelet: { value: '220', unit: '×10^9/L', reference: '100-300', status: 'normal' },
      neutrophil: { value: '65', unit: '%', reference: '50-70', status: 'normal' },
      lymphocyte: { value: '28', unit: '%', reference: '20-40', status: 'normal' },
      eosinophil: { value: '3', unit: '%', reference: '0.5-5', status: 'normal' },
      monocyte: { value: '6', unit: '%', reference: '3-8', status: 'normal' }
    },
    abnormalItems: [],
    conclusion: '各项指标均在正常范围内'
  },
  {
    id: 2,
    orderNo: 'EXM202404250002',
    userId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    type: 'liver_function',
    typeName: '肝功能',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    appointmentDate: '2024-04-25',
    status: 'completed',
    createTime: '2024-04-24 10:00:00',
    completeTime: '2024-04-25 14:00:00',
    result: {
      alt: { value: '45', unit: 'U/L', reference: '0-40', status: 'high' },
      ast: { value: '38', unit: 'U/L', reference: '0-40', status: 'normal' },
      totalBilirubin: { value: '18.5', unit: 'μmol/L', reference: '3.4-17.1', status: 'high' },
      directBilirubin: { value: '6.2', unit: 'μmol/L', reference: '0-6.8', status: 'normal' },
      indirectBilirubin: { value: '12.3', unit: 'μmol/L', reference: '1.7-10.2', status: 'high' },
      totalProtein: { value: '72', unit: 'g/L', reference: '60-80', status: 'normal' },
      albumin: { value: '45', unit: 'g/L', reference: '35-55', status: 'normal' },
      globulin: { value: '27', unit: 'g/L', reference: '20-30', status: 'normal' }
    },
    abnormalItems: [
      { name: '谷丙转氨酶(ALT)', value: '45 U/L', reference: '0-40 U/L', status: 'high' },
      { name: '总胆红素', value: '18.5 μmol/L', reference: '3.4-17.1 μmol/L', status: 'high' },
      { name: '间接胆红素', value: '12.3 μmol/L', reference: '1.7-10.2 μmol/L', status: 'high' }
    ],
    conclusion: '谷丙转氨酶、总胆红素、间接胆红素略高，建议定期复查'
  },
  {
    id: 3,
    orderNo: 'EXM202404230003',
    userId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    type: 'ecg',
    typeName: '心电图',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    appointmentDate: '2024-04-23',
    status: 'completed',
    createTime: '2024-04-22 14:00:00',
    completeTime: '2024-04-23 10:30:00',
    result: {
      heartRate: { value: '78', unit: 'bpm', reference: '60-100', status: 'normal' },
      prInterval: { value: '0.16', unit: 's', reference: '0.12-0.20', status: 'normal' },
      qrsDuration: { value: '0.08', unit: 's', reference: '0.06-0.10', status: 'normal' },
      qtInterval: { value: '0.38', unit: 's', reference: '0.32-0.44', status: 'normal' },
      axis: { value: '正常', unit: '', reference: '正常', status: 'normal' },
      rhythm: { value: '窦性心律', unit: '', reference: '', status: 'normal' }
    },
    abnormalItems: [],
    conclusion: '窦性心律，心电图大致正常'
  },
  {
    id: 4,
    orderNo: 'EXM202404270004',
    userId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    type: 'chest_ct',
    typeName: '胸部CT',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    appointmentDate: '2024-04-27',
    status: 'pending',
    createTime: '2024-04-26 16:00:00',
    completeTime: null,
    result: null,
    abnormalItems: [],
    conclusion: ''
  }
]

export const getExaminationById = (id) => {
  return examinationOrders.find(e => e.id === id) || null
}

export const getExaminationsByUserId = (userId, options = {}) => {
  let result = examinationOrders.filter(e => e.userId === userId)
  
  if (options.status) {
    result = result.filter(e => e.status === options.status)
  }
  
  if (options.type) {
    result = result.filter(e => e.type === options.type)
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getExaminationTypeText = (type) => {
  const examType = examinationTypes.find(t => t.value === type)
  return examType ? examType.name : type
}

export const getExaminationStatusText = (status) => {
  return examinationStatusTexts[status] || status
}

export const getExaminationStatusType = (status) => {
  return examinationStatusTypes[status] || 'info'
}

let examinationIdCounter = examinationOrders.length

export const generateExaminationId = () => {
  examinationIdCounter++
  return examinationIdCounter
}

export const generateExaminationNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `EXM${dateStr}${random}`
}
