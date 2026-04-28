export const financialRecords = generateFinancialRecords()

function generateFinancialRecords() {
  const records = []
  const now = new Date()
  
  const paymentTypes = [
    { id: 'wechat', name: '微信支付', icon: 'W' },
    { id: 'alipay', name: '支付宝', icon: 'A' },
    { id: 'cash', name: '现金', icon: 'C' },
    { id: 'card', name: '银行卡', icon: 'B' },
    { id: 'insurance', name: '医保', icon: 'I' }
  ]
  
  const recordTypes = [
    { id: 'appointment', name: '预约挂号', type: 'income' },
    { id: 'consultation', name: '在线问诊', type: 'income' },
    { id: 'product', name: '药品/产品', type: 'income' },
    { id: 'service', name: '服务费用', type: 'income' },
    { id: 'refund', name: '退款', type: 'expense' },
    { id: 'commission', name: '平台佣金', type: 'expense' },
    { id: 'salary', name: '工资发放', type: 'expense' }
  ]
  
  const doctors = [
    { id: 1, name: '张明', department: '内科' },
    { id: 2, name: '李华', department: '内科' },
    { id: 3, name: '王刚', department: '外科' },
    { id: 4, name: '陈静', department: '儿科' },
    { id: 5, name: '刘芳', department: '妇产科' }
  ]
  
  for (let i = 1; i <= 80; i++) {
    const paymentType = paymentTypes[Math.floor(Math.random() * paymentTypes.length)]
    const recordType = recordTypes[Math.floor(Math.random() * recordTypes.length)]
    const doctor = doctors[Math.floor(Math.random() * doctors.length)]
    
    const amount = recordType.type === 'income' 
      ? Math.floor(Math.random() * 500) + 50 
      : -Math.floor(Math.random() * 200) - 50
    
    const recordDate = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000)
    
    const statuses = ['completed', 'pending', 'failed']
    const status = statuses[Math.floor(Math.random() * 10) < 7 ? 0 : Math.random() > 0.5 ? 1 : 2]
    
    records.push({
      id: `REC${String(10000 + i).padStart(6, '0')}`,
      orderNo: `ORD${String(20000 + i).padStart(8, '0')}`,
      type: recordType.id,
      typeName: recordType.name,
      transType: recordType.type,
      amount: amount,
      paymentType: paymentType.id,
      paymentTypeName: paymentType.name,
      paymentIcon: paymentType.icon,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorDepartment: doctor.department,
      patientName: generatePatientName(),
      patientPhone: generatePhoneNumber(),
      status: status,
      createTime: recordDate.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/\//g, '-'),
      completeTime: status === 'completed' 
        ? new Date(recordDate.getTime() + Math.random() * 60 * 60 * 1000).toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          }).replace(/\//g, '-')
        : null,
      remark: generateRemark(recordType.id)
    })
  }
  
  return records.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

function generatePatientName() {
  const surnames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴']
  const names = ['明', '华', '强', '芳', '静', '伟', '丽', '勇', '娟', '涛', '杰', '敏', '磊', '军', '洋']
  
  const surname = surnames[Math.floor(Math.random() * surnames.length)]
  const name = names[Math.floor(Math.random() * names.length)]
  const hasMiddle = Math.random() > 0.5
  
  if (hasMiddle) {
    return surname + name + names[Math.floor(Math.random() * names.length)]
  }
  return surname + name
}

function generatePhoneNumber() {
  const prefixes = ['138', '139', '150', '151', '186', '187', '188', '136', '137', '159']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0')
  return prefix + suffix
}

function generateRemark(type) {
  const remarks = {
    appointment: [
      '普通门诊挂号费',
      '专家门诊挂号费',
      '特需门诊挂号费',
      '预约挂号成功'
    ],
    consultation: [
      '图文问诊费',
      '视频问诊费',
      '电话问诊费',
      '在线咨询费'
    ],
    product: [
      '药品费用',
      '医疗器械购买',
      '保健品购买',
      '一次性用品'
    ],
    service: [
      '检查费',
      '化验费',
      '治疗费',
      '护理费'
    ],
    refund: [
      '预约取消退款',
      '问诊取消退款',
      '药品退单退款',
      '服务取消退款'
    ],
    commission: [
      '平台技术服务费',
      '渠道服务费',
      '推广佣金'
    ],
    salary: [
      '医生服务费',
      '分成结算',
      '绩效奖金'
    ]
  }
  
  const typeRemarks = remarks[type] || ['交易记录']
  return typeRemarks[Math.floor(Math.random() * typeRemarks.length)]
}

export const reconciliationDaily = generateReconciliationDaily()

function generateReconciliationDaily() {
  const records = []
  const now = new Date()
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const dateStr = date.toISOString().split('T')[0]
    
    const appointmentIncome = Math.floor(Math.random() * 5000) + 2000
    const consultationIncome = Math.floor(Math.random() * 2000) + 500
    const productIncome = Math.floor(Math.random() * 3000) + 1000
    const totalIncome = appointmentIncome + consultationIncome + productIncome
    
    const refundExpense = Math.floor(Math.random() * 500) + 100
    const commissionExpense = Math.floor(totalIncome * 0.05)
    const totalExpense = refundExpense + commissionExpense
    
    const netProfit = totalIncome - totalExpense
    
    const transactionCount = Math.floor(Math.random() * 50) + 20
    const wechatCount = Math.floor(transactionCount * 0.4)
    const alipayCount = Math.floor(transactionCount * 0.35)
    const otherCount = transactionCount - wechatCount - alipayCount
    
    records.push({
      id: i + 1,
      date: dateStr,
      dateWeekday: getWeekDay(dateStr),
      appointmentIncome,
      consultationIncome,
      productIncome,
      totalIncome,
      refundExpense,
      commissionExpense,
      totalExpense,
      netProfit,
      transactionCount,
      wechatCount,
      alipayCount,
      otherCount,
      status: i === 0 ? 'pending' : i === 1 ? 'reviewing' : 'reconciled',
      reconciledAt: i >= 2 ? new Date(date.getTime() + 24 * 60 * 60 * 1000).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-') : null,
      reconciledBy: i >= 2 ? '张财务' : null
    })
  }
  
  return records
}

function getWeekDay(dateStr) {
  const date = new Date(dateStr)
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekdays[date.getDay()]
}

export const paymentTypeOptions = [
  { value: '', label: '全部支付方式' },
  { value: 'wechat', label: '微信支付' },
  { value: 'alipay', label: '支付宝' },
  { value: 'cash', label: '现金' },
  { value: 'card', label: '银行卡' },
  { value: 'insurance', label: '医保' }
]

export const transTypeOptions = [
  { value: '', label: '全部交易类型' },
  { value: 'income', label: '收入' },
  { value: 'expense', label: '支出' }
]

export const recordTypeOptions = [
  { value: '', label: '全部类型' },
  { value: 'appointment', label: '预约挂号' },
  { value: 'consultation', label: '在线问诊' },
  { value: 'product', label: '药品/产品' },
  { value: 'service', label: '服务费用' },
  { value: 'refund', label: '退款' },
  { value: 'commission', label: '平台佣金' },
  { value: 'salary', label: '工资发放' }
]

export const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'completed', label: '已完成' },
  { value: 'pending', label: '处理中' },
  { value: 'failed', label: '失败' }
]

export const reconciliationStatusOptions = [
  { value: '', label: '全部状态' },
  { value: 'reconciled', label: '已对账' },
  { value: 'reviewing', label: '审核中' },
  { value: 'pending', label: '待对账' }
]

export const getFinancialRecords = () => {
  return [...financialRecords]
}

export const getReconciliationDaily = () => {
  return [...reconciliationDaily]
}

export const getFinancialStatistics = () => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  
  const todayRecords = financialRecords.filter(r => new Date(r.createTime) >= today)
  const weekRecords = financialRecords.filter(r => new Date(r.createTime) >= weekAgo)
  const monthRecords = financialRecords.filter(r => new Date(r.createTime) >= monthAgo)
  
  const todayIncome = todayRecords.filter(r => r.transType === 'income').reduce((sum, r) => sum + r.amount, 0)
  const todayExpense = todayRecords.filter(r => r.transType === 'expense').reduce((sum, r) => sum + Math.abs(r.amount), 0)
  
  const weekIncome = weekRecords.filter(r => r.transType === 'income').reduce((sum, r) => sum + r.amount, 0)
  const weekExpense = weekRecords.filter(r => r.transType === 'expense').reduce((sum, r) => sum + Math.abs(r.amount), 0)
  
  const monthIncome = monthRecords.filter(r => r.transType === 'income').reduce((sum, r) => sum + r.amount, 0)
  const monthExpense = monthRecords.filter(r => r.transType === 'expense').reduce((sum, r) => sum + Math.abs(r.amount), 0)
  
  const totalIncome = financialRecords.filter(r => r.transType === 'income').reduce((sum, r) => sum + r.amount, 0)
  const totalExpense = financialRecords.filter(r => r.transType === 'expense').reduce((sum, r) => sum + Math.abs(r.amount), 0)
  
  return {
    today: {
      income: todayIncome,
      expense: todayExpense,
      net: todayIncome - todayExpense,
      count: todayRecords.length
    },
    week: {
      income: weekIncome,
      expense: weekExpense,
      net: weekIncome - weekExpense,
      count: weekRecords.length
    },
    month: {
      income: monthIncome,
      expense: monthExpense,
      net: monthIncome - monthExpense,
      count: monthRecords.length
    },
    total: {
      income: totalIncome,
      expense: totalExpense,
      net: totalIncome - totalExpense,
      count: financialRecords.length
    },
    pendingReconciliation: reconciliationDaily.filter(r => r.status === 'pending').length,
    reviewingReconciliation: reconciliationDaily.filter(r => r.status === 'reviewing').length
  }
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

export const getStatusTag = (status) => {
  const statusMap = {
    completed: { type: 'success', text: '已完成' },
    pending: { type: 'warning', text: '处理中' },
    failed: { type: 'danger', text: '失败' }
  }
  return statusMap[status] || { type: 'info', text: status }
}

export const getReconciliationStatusTag = (status) => {
  const statusMap = {
    reconciled: { type: 'success', text: '已对账' },
    reviewing: { type: 'warning', text: '审核中' },
    pending: { type: 'info', text: '待对账' }
  }
  return statusMap[status] || { type: 'info', text: status }
}

export const exportFinancialRecords = (records) => {
  const headers = ['交易ID', '订单号', '交易类型', '交易名称', '金额', '支付方式', '医生', '科室', '患者', '手机号', '状态', '创建时间', '完成时间', '备注']
  const csvContent = [
    headers.join(','),
    ...records.map(r => [
      r.id,
      r.orderNo,
      r.transType === 'income' ? '收入' : '支出',
      r.typeName,
      r.amount,
      r.paymentTypeName,
      r.doctorName,
      r.doctorDepartment,
      r.patientName,
      r.patientPhone,
      getStatusTag(r.status).text,
      r.createTime,
      r.completeTime || '-',
      `"${r.remark}"`
    ].join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `财务记录_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  
  return records.length
}
