export const medicineCategories = [
  { id: 1, name: '处方药', value: 'prescription' },
  { id: 2, name: '非处方药', value: 'otc' },
  { id: 3, name: '中成药', value: 'chinese_medicine' },
  { id: 4, name: '西药', value: 'western_medicine' },
  { id: 5, name: '外用药', value: 'external_use' },
  { id: 6, name: '注射剂', value: 'injection' }
]

export const medicines = [
  {
    id: 1,
    name: '阿莫西林胶囊',
    category: 'western_medicine',
    specification: '0.25g*24粒/盒',
    unit: '盒',
    price: 25.50,
    manufacturer: '某制药有限公司',
    usage: '口服',
    dosage: '一次0.5g，一日3次',
    description: '用于敏感菌所致的感染',
    status: 'active'
  },
  {
    id: 2,
    name: '布洛芬缓释胶囊',
    category: 'otc',
    specification: '0.3g*20粒/盒',
    unit: '盒',
    price: 18.80,
    manufacturer: '某药业股份有限公司',
    usage: '口服',
    dosage: '一次1粒，一日2次',
    description: '用于缓解轻至中度疼痛',
    status: 'active'
  },
  {
    id: 3,
    name: '感冒灵颗粒',
    category: 'chinese_medicine',
    specification: '10g*9袋/盒',
    unit: '盒',
    price: 15.00,
    manufacturer: '某制药集团',
    usage: '冲服',
    dosage: '一次1袋，一日3次',
    description: '用于感冒引起的头痛、发热等',
    status: 'active'
  },
  {
    id: 4,
    name: '头孢克肟分散片',
    category: 'prescription',
    specification: '0.1g*6片/盒',
    unit: '盒',
    price: 42.00,
    manufacturer: '某医药有限公司',
    usage: '口服',
    dosage: '成人和体重30公斤以上的儿童一次0.1g，一日2次',
    description: '用于敏感菌所致的感染',
    status: 'active'
  },
  {
    id: 5,
    name: '云南白药气雾剂',
    category: 'external_use',
    specification: '85g+30g/盒',
    unit: '盒',
    price: 38.50,
    manufacturer: '云南白药集团',
    usage: '外用',
    dosage: '外用，喷于伤患处',
    description: '用于跌打损伤、瘀血肿痛',
    status: 'active'
  },
  {
    id: 6,
    name: '维生素C片',
    category: 'otc',
    specification: '0.1g*100片/瓶',
    unit: '瓶',
    price: 8.50,
    manufacturer: '某制药厂',
    usage: '口服',
    dosage: '一次1-2片，一日3次',
    description: '用于预防和治疗坏血病',
    status: 'active'
  },
  {
    id: 7,
    name: '奥美拉唑肠溶胶囊',
    category: 'prescription',
    specification: '20mg*14粒/盒',
    unit: '盒',
    price: 56.00,
    manufacturer: '某药业有限公司',
    usage: '口服',
    dosage: '一次20mg，一日1-2次',
    description: '用于胃溃疡、十二指肠溃疡等',
    status: 'active'
  },
  {
    id: 8,
    name: '盐酸氨溴索口服溶液',
    category: 'western_medicine',
    specification: '100ml:0.6g/瓶',
    unit: '瓶',
    price: 28.00,
    manufacturer: '某制药股份有限公司',
    usage: '口服',
    dosage: '成人及12岁以上儿童一次10ml，一日2次',
    description: '用于痰液粘稠不易咳出者',
    status: 'active'
  }
]

export const prescriptionStatusOptions = [
  { label: '待审核', value: 'pending_review', type: 'warning' },
  { label: '已审核', value: 'reviewed', type: 'primary' },
  { label: '已取药', value: 'dispensed', type: 'success' },
  { label: '已作废', value: 'cancelled', type: 'danger' },
  { label: '已过期', value: 'expired', type: 'info' }
]

export const prescriptions = [
  {
    id: 1,
    prescriptionNo: 'RX202404250001',
    patientId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    diagnosis: '上呼吸道感染',
    remark: '注意休息，多饮水',
    status: 'reviewed',
    totalAmount: 89.50,
    createTime: '2024-04-25 09:30:00',
    updateTime: '2024-04-25 09:45:00',
    dispenseTime: null,
    dispenseBy: null,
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
        id: 3,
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
    prescriptionNo: 'RX202404240002',
    patientId: 3,
    patientName: '王小丽',
    patientGender: '女',
    patientAge: 29,
    doctorId: 5,
    doctorName: '刘芳',
    department: 'obstetrics_gynecology',
    departmentName: '妇产科',
    diagnosis: '早孕检查',
    remark: '补充叶酸，注意休息',
    status: 'dispensed',
    totalAmount: 45.00,
    createTime: '2024-04-24 14:20:00',
    updateTime: '2024-04-24 14:35:00',
    dispenseTime: '2024-04-24 15:10:00',
    dispenseBy: '李药师',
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
        dosage: '一次1片，一日1次',
        course: '30天',
        remark: '每日早餐后服用'
      },
      {
        id: 2,
        medicineId: 3,
        medicineName: '感冒灵颗粒',
        specification: '10g*9袋/盒',
        unit: '盒',
        quantity: 2,
        price: 14.00,
        subtotal: 28.00,
        usage: '冲服',
        dosage: '一次1袋，一日3次',
        course: '3天',
        remark: ''
      }
    ]
  },
  {
    id: 3,
    prescriptionNo: 'RX202404230003',
    patientId: 2,
    patientName: '李四',
    patientGender: '男',
    patientAge: 32,
    doctorId: 3,
    doctorName: '王刚',
    department: 'surgery',
    departmentName: '外科',
    diagnosis: '急性胃肠炎',
    remark: '清淡饮食，避免辛辣刺激',
    status: 'cancelled',
    totalAmount: 68.50,
    createTime: '2024-04-23 10:15:00',
    updateTime: '2024-04-23 10:30:00',
    dispenseTime: null,
    dispenseBy: null,
    cancelReason: '患者症状缓解，无需用药',
    cancelledBy: '王刚',
    cancelledTime: '2024-04-23 10:30:00',
    medicines: [
      {
        id: 1,
        medicineId: 7,
        medicineName: '奥美拉唑肠溶胶囊',
        specification: '20mg*14粒/盒',
        unit: '盒',
        quantity: 1,
        price: 56.00,
        subtotal: 56.00,
        usage: '口服',
        dosage: '一次20mg，一日1次',
        course: '7天',
        remark: '晨起空腹服用'
      },
      {
        id: 2,
        medicineId: 2,
        medicineName: '布洛芬缓释胶囊',
        specification: '0.3g*20粒/盒',
        unit: '盒',
        quantity: 1,
        price: 12.50,
        subtotal: 12.50,
        usage: '口服',
        dosage: '疼痛时服用1粒',
        course: '按需',
        remark: '饭后服用'
      }
    ]
  }
]

export const getCategoryName = (value) => {
  const category = medicineCategories.find(item => item.value === value)
  return category ? category.name : value
}

export const getPrescriptionStatusText = (status) => {
  const option = prescriptionStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getPrescriptionStatusType = (status) => {
  const option = prescriptionStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getMedicineById = (id) => {
  return medicines.find(medicine => medicine.id === id) || null
}

export const getMedicinesByCategory = (category) => {
  return medicines.filter(medicine => medicine.category === category)
}

export const searchMedicines = (keyword) => {
  if (!keyword) return medicines
  const lowerKeyword = keyword.toLowerCase()
  return medicines.filter(medicine => 
    medicine.name.toLowerCase().includes(lowerKeyword) ||
    medicine.specification.toLowerCase().includes(lowerKeyword) ||
    medicine.manufacturer.toLowerCase().includes(lowerKeyword)
  )
}

export const getPrescriptionsByPatientId = (patientId) => {
  return prescriptions.filter(prescription => prescription.patientId === patientId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getPrescriptionsByDoctorId = (doctorId) => {
  return prescriptions.filter(prescription => prescription.doctorId === doctorId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getPrescriptionById = (id) => {
  return prescriptions.find(prescription => prescription.id === id) || null
}

export const getPrescriptionByNo = (prescriptionNo) => {
  return prescriptions.find(prescription => prescription.prescriptionNo === prescriptionNo) || null
}

let prescriptionIdCounter = prescriptions.length
let medicineItemIdCounter = 100

export const generatePrescriptionId = () => {
  prescriptionIdCounter++
  return prescriptionIdCounter
}

export const generateMedicineItemId = () => {
  medicineItemIdCounter++
  return medicineItemIdCounter
}

export const generatePrescriptionNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `RX${dateStr}${random}`
}

export const getMockMedicines = () => [...medicines]
export const getMockMedicineCategories = () => [...medicineCategories]
export const getMockPrescriptions = () => [...prescriptions]