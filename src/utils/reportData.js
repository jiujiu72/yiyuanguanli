export const reportTypes = [
  { id: 1, name: '血常规', value: 'blood_routine' },
  { id: 2, name: '尿常规', value: 'urine_routine' },
  { id: 3, name: '肝功能', value: 'liver_function' },
  { id: 4, name: '肾功能', value: 'kidney_function' },
  { id: 5, name: '心电图', value: 'ecg' },
  { id: 6, name: 'CT检查', value: 'ct' },
  { id: 7, name: 'X光检查', value: 'xray' },
  { id: 8, name: 'B超检查', value: 'ultrasound' },
  { id: 9, name: '生化检查', value: 'biochemistry' },
  { id: 10, name: '其他', value: 'other' }
]

export const reportStatus = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  ABNORMAL: 'abnormal',
  REVIEWED: 'reviewed'
}

export const reportStatusOptions = [
  { label: '待检查', value: 'pending', type: 'info' },
  { label: '检查中', value: 'processing', type: 'warning' },
  { label: '已完成', value: 'completed', type: 'success' },
  { label: '异常', value: 'abnormal', type: 'danger' },
  { label: '已审阅', value: 'reviewed', type: 'primary' }
]

export const reports = [
  {
    id: 1,
    reportNo: 'RPT202404250001',
    patientId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    reportType: 'blood_routine',
    reportTypeName: '血常规',
    status: 'abnormal',
    appointmentDate: '2024-04-25',
    examDate: '2024-04-25',
    resultDate: '2024-04-25',
    reviewDate: null,
    reviewedBy: null,
    isAbnormal: true,
    abnormalCount: 3,
    description: '血常规检查报告',
    conclusion: '白细胞计数升高，中性粒细胞比例增高，提示细菌感染可能。',
    suggestions: '建议结合临床症状，必要时抗感染治疗。',
    createTime: '2024-04-25 08:00:00',
    updateTime: '2024-04-25 10:30:00',
    items: [
      { id: 1, name: '白细胞计数', value: '12.5', unit: '×10^9/L', referenceRange: '4.0-10.0', status: 'high', isAbnormal: true },
      { id: 2, name: '中性粒细胞比例', value: '85', unit: '%', referenceRange: '50-70', status: 'high', isAbnormal: true },
      { id: 3, name: '淋巴细胞比例', value: '12', unit: '%', referenceRange: '20-40', status: 'low', isAbnormal: true },
      { id: 4, name: '红细胞计数', value: '4.8', unit: '×10^12/L', referenceRange: '4.0-5.5', status: 'normal', isAbnormal: false },
      { id: 5, name: '血红蛋白', value: '145', unit: 'g/L', referenceRange: '120-160', status: 'normal', isAbnormal: false },
      { id: 6, name: '血小板计数', value: '220', unit: '×10^9/L', referenceRange: '100-300', status: 'normal', isAbnormal: false }
    ],
    attachments: []
  },
  {
    id: 2,
    reportNo: 'RPT202404240002',
    patientId: 3,
    patientName: '王小丽',
    patientGender: '女',
    patientAge: 29,
    doctorId: 5,
    doctorName: '刘芳',
    department: 'obstetrics_gynecology',
    departmentName: '妇产科',
    reportType: 'ultrasound',
    reportTypeName: 'B超检查',
    status: 'completed',
    appointmentDate: '2024-04-24',
    examDate: '2024-04-24',
    resultDate: '2024-04-24',
    reviewDate: '2024-04-24',
    reviewedBy: '刘芳',
    isAbnormal: false,
    abnormalCount: 0,
    description: '早孕B超检查',
    conclusion: '宫内早孕，约6周，可见卵黄囊，未见明显胚芽及原始心管搏动。',
    suggestions: '建议孕8周复查B超，了解胚胎发育情况。',
    createTime: '2024-04-24 09:00:00',
    updateTime: '2024-04-24 11:00:00',
    items: [
      { id: 1, name: '孕囊位置', value: '宫内', unit: '', referenceRange: '宫内', status: 'normal', isAbnormal: false },
      { id: 2, name: '孕囊大小', value: '15×12', unit: 'mm', referenceRange: '10-20', status: 'normal', isAbnormal: false },
      { id: 3, name: '卵黄囊', value: '可见', unit: '', referenceRange: '可见', status: 'normal', isAbnormal: false },
      { id: 4, name: '胚芽', value: '未见', unit: '', referenceRange: '可见（≥7周）', status: 'normal', isAbnormal: false },
      { id: 5, name: '原始心管搏动', value: '未见', unit: '', referenceRange: '可见（≥7周）', status: 'normal', isAbnormal: false }
    ],
    attachments: []
  },
  {
    id: 3,
    reportNo: 'RPT202404230003',
    patientId: 2,
    patientName: '李四',
    patientGender: '男',
    patientAge: 32,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    reportType: 'xray',
    reportTypeName: 'X光检查',
    status: 'abnormal',
    appointmentDate: '2024-04-23',
    examDate: '2024-04-23',
    resultDate: '2024-04-23',
    reviewDate: null,
    reviewedBy: null,
    isAbnormal: true,
    abnormalCount: 1,
    description: '胸部X光检查',
    conclusion: '右下肺纹理增粗，可见小片状模糊影，考虑肺炎。',
    suggestions: '建议抗感染治疗后复查。',
    createTime: '2024-04-23 10:00:00',
    updateTime: '2024-04-23 12:30:00',
    items: [
      { id: 1, name: '肺野', value: '右下肺纹理增粗，可见小片状模糊影', unit: '', referenceRange: '清晰', status: 'abnormal', isAbnormal: true },
      { id: 2, name: '心影', value: '大小正常', unit: '', referenceRange: '正常', status: 'normal', isAbnormal: false },
      { id: 3, name: '膈面', value: '光滑', unit: '', referenceRange: '光滑', status: 'normal', isAbnormal: false },
      { id: 4, name: '肋膈角', value: '锐利', unit: '', referenceRange: '锐利', status: 'normal', isAbnormal: false }
    ],
    attachments: []
  }
]

export const abnormalAlertTemplates = [
  {
    id: 1,
    name: '血常规异常模板',
    reportType: 'blood_routine',
    reportTypeName: '血常规',
    templateType: 'alert',
    title: '血常规检查异常提醒',
    content: '您的血常规检查结果显示有异常指标，主要包括：{abnormalItems}。建议您及时咨询医生，医生会根据您的具体情况给出专业建议。',
    suggestions: [
      '请携带检查报告到医院复诊',
      '医生可能会建议进一步检查',
      '如有发热、乏力等症状请及时就医'
    ],
    severity: 'medium',
    isActive: true,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    name: '肝功能异常模板',
    reportType: 'liver_function',
    reportTypeName: '肝功能',
    templateType: 'alert',
    title: '肝功能检查异常提醒',
    content: '您的肝功能检查结果显示有异常指标，主要包括：{abnormalItems}。肝功能异常可能与多种因素有关，建议您及时就医进一步检查。',
    suggestions: [
      '避免饮酒和服用肝毒性药物',
      '保持规律作息，避免熬夜',
      '饮食清淡，避免油腻食物',
      '定期复查肝功能'
    ],
    severity: 'high',
    isActive: true,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00'
  },
  {
    id: 3,
    name: '心电图异常模板',
    reportType: 'ecg',
    reportTypeName: '心电图',
    templateType: 'alert',
    title: '心电图检查异常提醒',
    content: '您的心电图检查结果显示有异常：{abnormalItems}。请务必重视，及时到心血管内科就诊。',
    suggestions: [
      '如有胸闷、胸痛等症状请立即就医',
      '避免剧烈运动和情绪激动',
      '随身携带急救药物（如有）',
      '尽快到心内科进一步检查'
    ],
    severity: 'high',
    isActive: true,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00'
  },
  {
    id: 4,
    name: '影像检查异常模板',
    reportType: 'other',
    reportTypeName: '影像检查',
    templateType: 'alert',
    title: '影像检查异常提醒',
    content: '您的{reportTypeName}检查结果显示有异常发现：{abnormalItems}。建议您及时咨询开单医生，医生会根据具体情况给出进一步的诊疗建议。',
    suggestions: [
      '请携带影像片子和报告到医院复诊',
      '医生可能会建议进一步检查',
      '如有相关症状请及时告知医生'
    ],
    severity: 'medium',
    isActive: true,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00'
  }
]

export const getReportTypeName = (value) => {
  const type = reportTypes.find(item => item.value === value)
  return type ? type.name : value
}

export const getReportStatusText = (status) => {
  const option = reportStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getReportStatusType = (status) => {
  const option = reportStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getReportsByDoctor = (doctorId) => {
  return reports.filter(r => r.doctorId === doctorId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getReportsByPatient = (patientId) => {
  return reports.filter(r => r.patientId === patientId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getReportById = (id) => {
  return reports.find(r => r.id === id) || null
}

export const getReportByNo = (reportNo) => {
  return reports.find(r => r.reportNo === reportNo) || null
}

export const getAbnormalReportsByDoctor = (doctorId) => {
  return reports.filter(r => r.doctorId === doctorId && r.isAbnormal)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getPendingReviewReports = (doctorId) => {
  return reports.filter(r => r.doctorId === doctorId && r.status !== 'reviewed')
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getAbnormalAlertTemplatesByType = (reportType) => {
  return abnormalAlertTemplates.filter(t => t.reportType === reportType || t.reportType === 'other')
}

export const getAbnormalAlertTemplateById = (id) => {
  return abnormalAlertTemplates.find(t => t.id === id) || null
}

export const generateAbnormalAlertMessage = (report, template) => {
  let content = template.content
  const abnormalItems = report.items
    .filter(item => item.isAbnormal)
    .map(item => `${item.name}(${item.value}${item.unit})`)
    .join('、')
  
  content = content.replace('{abnormalItems}', abnormalItems)
  content = content.replace('{reportTypeName}', report.reportTypeName)
  
  return {
    title: template.title,
    content: content,
    suggestions: [...template.suggestions],
    severity: template.severity
  }
}

let reportIdCounter = reports.length
let templateIdCounter = abnormalAlertTemplates.length

export const generateReportId = () => {
  reportIdCounter++
  return reportIdCounter
}

export const generateReportNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `RPT${dateStr}${random}`
}

export const generateTemplateId = () => {
  templateIdCounter++
  return templateIdCounter
}

export const getMockReports = () => [...reports]
export const getMockReportTypes = () => [...reportTypes]
export const getMockAbnormalAlertTemplates = () => [...abnormalAlertTemplates]
