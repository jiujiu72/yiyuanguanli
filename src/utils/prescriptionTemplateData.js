export const prescriptionTemplateCategories = [
  { id: 1, name: '感冒发热', value: 'cold_fever' },
  { id: 2, name: '咳嗽咳痰', value: 'cough' },
  { id: 3, name: '高血压', value: 'hypertension' },
  { id: 4, name: '糖尿病', value: 'diabetes' },
  { id: 5, name: '胃肠道疾病', value: 'gastrointestinal' },
  { id: 6, name: '皮肤病', value: 'dermatology' },
  { id: 7, name: '抗过敏', value: 'allergy' },
  { id: 8, name: '止痛镇痛', value: 'pain_relief' },
  { id: 9, name: '维生素补充', value: 'vitamins' },
  { id: 10, name: '其他', value: 'other' }
]

export const prescriptionTemplates = [
  {
    id: 1,
    templateNo: 'PT001',
    name: '上呼吸道感染（细菌感染）',
    category: 'cold_fever',
    categoryName: '感冒发热',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于细菌感染引起的上呼吸道感染，如急性扁桃体炎、急性咽炎等',
    diagnosis: '上呼吸道感染',
    remark: '注意休息，多饮水，清淡饮食',
    isPublic: true,
    useCount: 156,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 1,
        medicineName: '阿莫西林胶囊',
        specification: '0.25g*24粒/盒',
        unit: '盒',
        quantity: 2,
        price: 25.50,
        subtotal: 51.00,
        usage: '口服',
        dosage: '一次0.5g，一日3次',
        course: '7天',
        remark: '饭后服用'
      },
      {
        id: 2,
        medicineId: 6,
        medicineName: '维生素C片',
        specification: '0.1g*100片/瓶',
        unit: '瓶',
        quantity: 1,
        price: 8.50,
        subtotal: 8.50,
        usage: '口服',
        dosage: '一次2片，一日3次',
        course: '7天',
        remark: ''
      }
    ]
  },
  {
    id: 2,
    templateNo: 'PT002',
    name: '感冒（病毒感染）',
    category: 'cold_fever',
    categoryName: '感冒发热',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于病毒感染引起的普通感冒，如鼻塞、流涕、咽痛等症状',
    diagnosis: '上呼吸道感染（病毒性）',
    remark: '多休息，多饮水，如症状加重及时就医',
    isPublic: true,
    useCount: 98,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 3,
        medicineName: '感冒灵颗粒',
        specification: '10g*9袋/盒',
        unit: '盒',
        quantity: 2,
        price: 15.00,
        subtotal: 30.00,
        usage: '冲服',
        dosage: '一次1袋，一日3次',
        course: '5天',
        remark: ''
      },
      {
        id: 2,
        medicineId: 2,
        medicineName: '布洛芬缓释胶囊',
        specification: '0.3g*20粒/盒',
        unit: '盒',
        quantity: 1,
        price: 18.80,
        subtotal: 18.80,
        usage: '口服',
        dosage: '疼痛时服用1粒',
        course: '按需',
        remark: '饭后服用，体温超过38.5℃时服用'
      }
    ]
  },
  {
    id: 3,
    templateNo: 'PT003',
    name: '咳嗽咳痰（支气管炎）',
    category: 'cough',
    categoryName: '咳嗽咳痰',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于急性支气管炎引起的咳嗽、咳痰症状',
    diagnosis: '急性支气管炎',
    remark: '戒烟限酒，避免辛辣刺激食物，如有呼吸困难及时就医',
    isPublic: true,
    useCount: 76,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 8,
        medicineName: '盐酸氨溴索口服溶液',
        specification: '100ml:0.6g/瓶',
        unit: '瓶',
        quantity: 2,
        price: 28.00,
        subtotal: 56.00,
        usage: '口服',
        dosage: '成人及12岁以上儿童一次10ml，一日2次',
        course: '7天',
        remark: '餐后服用'
      },
      {
        id: 2,
        medicineId: 4,
        medicineName: '头孢克肟分散片',
        specification: '0.1g*6片/盒',
        unit: '盒',
        quantity: 2,
        price: 42.00,
        subtotal: 84.00,
        usage: '口服',
        dosage: '成人和体重30公斤以上的儿童一次0.1g，一日2次',
        course: '7天',
        remark: '无头孢过敏史者使用'
      }
    ]
  },
  {
    id: 4,
    templateNo: 'PT004',
    name: '高血压基础治疗',
    category: 'hypertension',
    categoryName: '高血压',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于原发性高血压的基础治疗，需监测血压',
    diagnosis: '高血压病',
    remark: '定期监测血压，低盐低脂饮食，适当运动，避免情绪激动',
    isPublic: true,
    useCount: 124,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 7,
        medicineName: '奥美拉唑肠溶胶囊',
        specification: '20mg*14粒/盒',
        unit: '盒',
        quantity: 2,
        price: 56.00,
        subtotal: 112.00,
        usage: '口服',
        dosage: '一次20mg，一日1-2次',
        course: '长期',
        remark: '晨起空腹服用'
      }
    ]
  },
  {
    id: 5,
    templateNo: 'PT005',
    name: '糖尿病基础治疗',
    category: 'diabetes',
    categoryName: '糖尿病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于2型糖尿病的基础治疗，需监测血糖',
    diagnosis: '2型糖尿病',
    remark: '糖尿病饮食，适当运动，监测血糖，定期复诊',
    isPublic: true,
    useCount: 89,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 6,
        medicineName: '维生素C片',
        specification: '0.1g*100片/瓶',
        unit: '瓶',
        quantity: 2,
        price: 8.50,
        subtotal: 17.00,
        usage: '口服',
        dosage: '一次1-2片，一日3次',
        course: '长期',
        remark: ''
      }
    ]
  },
  {
    id: 6,
    templateNo: 'PT006',
    name: '胃炎/胃溃疡',
    category: 'gastrointestinal',
    categoryName: '胃肠道疾病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于胃炎、胃溃疡等胃酸过多相关疾病',
    diagnosis: '慢性胃炎 / 胃溃疡',
    remark: '规律饮食，避免辛辣刺激食物，戒烟限酒，避免熬夜',
    isPublic: true,
    useCount: 112,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 7,
        medicineName: '奥美拉唑肠溶胶囊',
        specification: '20mg*14粒/盒',
        unit: '盒',
        quantity: 3,
        price: 56.00,
        subtotal: 168.00,
        usage: '口服',
        dosage: '一次20mg，一日1-2次',
        course: '4-8周',
        remark: '晨起空腹服用'
      }
    ]
  },
  {
    id: 7,
    templateNo: 'PT007',
    name: '过敏性鼻炎/荨麻疹',
    category: 'allergy',
    categoryName: '抗过敏',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于过敏性鼻炎、荨麻疹等过敏性疾病',
    diagnosis: '过敏性鼻炎 / 荨麻疹',
    remark: '避免接触过敏原，如症状持续或加重及时就医',
    isPublic: true,
    useCount: 67,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 6,
        medicineName: '维生素C片',
        specification: '0.1g*100片/瓶',
        unit: '瓶',
        quantity: 1,
        price: 8.50,
        subtotal: 8.50,
        usage: '口服',
        dosage: '一次2片，一日3次',
        course: '7天',
        remark: ''
      }
    ]
  },
  {
    id: 8,
    templateNo: 'PT008',
    name: '外伤/跌打损伤',
    category: 'pain_relief',
    categoryName: '止痛镇痛',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于跌打损伤、瘀血肿痛等外伤',
    diagnosis: '软组织损伤',
    remark: '如有骨折、剧烈疼痛或活动受限，请及时就医',
    isPublic: true,
    useCount: 45,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    medicines: [
      {
        id: 1,
        medicineId: 5,
        medicineName: '云南白药气雾剂',
        specification: '85g+30g/盒',
        unit: '盒',
        quantity: 1,
        price: 38.50,
        subtotal: 38.50,
        usage: '外用',
        dosage: '外用，喷于伤患处',
        course: '7天',
        remark: '皮肤破损处禁用'
      },
      {
        id: 2,
        medicineId: 2,
        medicineName: '布洛芬缓释胶囊',
        specification: '0.3g*20粒/盒',
        unit: '盒',
        quantity: 1,
        price: 18.80,
        subtotal: 18.80,
        usage: '口服',
        dosage: '一次1粒，一日2次',
        course: '5天',
        remark: '饭后服用'
      }
    ]
  }
]

export const getTemplateCategoryName = (value) => {
  const category = prescriptionTemplateCategories.find(item => item.value === value)
  return category ? category.name : value
}

export const getTemplatesByDoctor = (doctorId, includePublic = true) => {
  let templates = prescriptionTemplates.filter(t => t.doctorId === doctorId)
  if (includePublic) {
    const publicTemplates = prescriptionTemplates.filter(t => t.isPublic && t.doctorId !== doctorId)
    templates = [...templates, ...publicTemplates]
  }
  return templates.sort((a, b) => b.useCount - a.useCount)
}

export const getTemplatesByCategory = (category, doctorId = null) => {
  let templates = prescriptionTemplates.filter(t => t.category === category)
  if (doctorId) {
    templates = templates.filter(t => t.doctorId === doctorId || t.isPublic)
  }
  return templates.sort((a, b) => b.useCount - a.useCount)
}

export const getPublicTemplates = () => {
  return prescriptionTemplates.filter(t => t.isPublic)
    .sort((a, b) => b.useCount - a.useCount)
}

export const getTemplateById = (id) => {
  return prescriptionTemplates.find(t => t.id === id) || null
}

export const getTemplateByNo = (templateNo) => {
  return prescriptionTemplates.find(t => t.templateNo === templateNo) || null
}

export const searchTemplates = (keyword, doctorId = null) => {
  let templates = prescriptionTemplates
  if (doctorId) {
    templates = templates.filter(t => t.doctorId === doctorId || t.isPublic)
  }
  if (!keyword) return templates
  
  const lowerKeyword = keyword.toLowerCase()
  return templates.filter(t => 
    t.name.toLowerCase().includes(lowerKeyword) ||
    t.description.toLowerCase().includes(lowerKeyword) ||
    t.diagnosis.toLowerCase().includes(lowerKeyword) ||
    t.categoryName.toLowerCase().includes(lowerKeyword)
  ).sort((a, b) => b.useCount - a.useCount)
}

export const incrementTemplateUseCount = (templateId) => {
  const template = getTemplateById(templateId)
  if (template) {
    template.useCount++
  }
}

export const createPrescriptionFromTemplate = (template, patientInfo, doctorInfo) => {
  const { generatePrescriptionId, generatePrescriptionNo, generateMedicineItemId } = require('./prescriptionData')
  
  incrementTemplateUseCount(template.id)
  
  return {
    id: generatePrescriptionId(),
    prescriptionNo: generatePrescriptionNo(),
    patientId: patientInfo.patientId || null,
    patientName: patientInfo.patientName || '',
    patientGender: patientInfo.patientGender || '男',
    patientAge: patientInfo.patientAge || null,
    patientIdCard: patientInfo.patientIdCard || '',
    doctorId: doctorInfo.id || template.doctorId,
    doctorName: doctorInfo.name || template.doctorName,
    department: doctorInfo.department || template.department,
    departmentName: doctorInfo.departmentName || template.departmentName,
    diagnosis: template.diagnosis,
    remark: template.remark,
    status: 'pending_review',
    totalAmount: template.medicines.reduce((sum, m) => sum + m.subtotal, 0),
    createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    updateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    dispenseTime: null,
    dispenseBy: null,
    medicines: template.medicines.map(m => ({
      ...m,
      id: generateMedicineItemId()
    }))
  }
}

let templateIdCounter = prescriptionTemplates.length

export const generateTemplateId = () => {
  templateIdCounter++
  return templateIdCounter
}

export const generateTemplateNo = () => {
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `PT${random}`
}

export const getMockPrescriptionTemplates = () => [...prescriptionTemplates]
export const getMockPrescriptionTemplateCategories = () => [...prescriptionTemplateCategories]
