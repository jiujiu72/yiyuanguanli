export const messages = [
  {
    id: 1,
    userId: 1,
    type: 'appointment_confirmation',
    title: '预约已确认',
    content: '您的预约 APT202404250001 已被医生确认，请按时就诊。就诊时间：2024-04-26 08:00-08:30',
    read: false,
    createTime: '2024-04-25 10:00:00'
  },
  {
    id: 2,
    userId: 1,
    type: 'payment_success',
    title: '支付成功',
    content: '您的药品订单 ORD202404250001 已支付成功，支付金额：¥68.00。我们将尽快为您发货。',
    read: false,
    createTime: '2024-04-25 10:30:00'
  },
  {
    id: 3,
    userId: 1,
    type: 'order_shipped',
    title: '订单已发货',
    content: '您的药品订单 ORD202404250001 已发货，物流公司：顺丰速运，运单号：SF1234567890123。您可在订单详情中查看物流信息。',
    read: true,
    createTime: '2024-04-25 18:30:00'
  },
  {
    id: 4,
    userId: 1,
    type: 'order_delivered',
    title: '订单已签收',
    content: '您的药品订单 ORD202404250001 已签收。如对商品有任何疑问，请联系客服：400-123-4567。',
    read: true,
    createTime: '2024-04-27 14:35:00'
  },
  {
    id: 5,
    userId: 1,
    type: 'consultation_reply',
    title: '医生已回复您的问诊',
    content: '张明医生已回复您的在线问诊。医生建议：您的症状可能是普通感冒引起的，建议多休息，多饮水，如症状持续加重请及时就医。',
    read: false,
    createTime: '2024-04-26 15:00:00'
  },
  {
    id: 6,
    userId: 1,
    type: 'examination_ready',
    title: '检验报告已出',
    content: '您的检验报告 血常规（EXM202404250001）已出结果，请前往健康档案查看详情。',
    read: true,
    createTime: '2024-04-25 12:00:00'
  },
  {
    id: 7,
    userId: 1,
    type: 'appointment_reminder',
    title: '就诊提醒',
    content: '您预约的 张明 医生 2024-04-26 08:00-08:30 就诊时间即将到来，请提前15分钟到达医院，携带好相关证件。',
    read: false,
    createTime: '2024-04-26 07:00:00'
  },
  {
    id: 8,
    userId: 1,
    type: 'system_notice',
    title: '系统维护通知',
    content: '系统将于 2024-04-28 00:00-06:00 进行升级维护，届时部分功能可能无法正常使用，请您提前安排好相关事务。感谢您的理解与支持！',
    read: true,
    createTime: '2024-04-25 09:00:00'
  },
  {
    id: 9,
    userId: 1,
    type: 'prescription_issued',
    title: '处方已开具',
    content: '张明医生已为您开具处方，包含：阿司匹林肠溶片、氯吡格雷片、阿托伐他汀钙片。您可前往药房直接购药。',
    read: true,
    createTime: '2024-04-25 11:00:00'
  },
  {
    id: 10,
    userId: 1,
    type: 'refund_completed',
    title: '退款已到账',
    content: '您的订单 ORD202404240002 已完成退款，退款金额 ¥50.00 已原路返回您的支付账户。',
    read: true,
    createTime: '2024-04-24 16:00:00'
  }
]

export const messageTypes = {
  appointment_confirmation: '预约确认',
  appointment_reschedule: '预约调整',
  appointment_cancellation: '预约取消',
  appointment_completion: '预约完成',
  appointment_reminder: '就诊提醒',
  payment_success: '支付成功',
  payment_failed: '支付失败',
  order_shipped: '订单发货',
  order_delivered: '订单签收',
  order_cancelled: '订单取消',
  consultation_reply: '问诊回复',
  consultation_completed: '问诊完成',
  examination_ready: '检验报告',
  prescription_issued: '处方开具',
  refund_completed: '退款通知',
  system_notice: '系统通知'
}

export const messageTypeIcons = {
  appointment_confirmation: 'Calendar',
  appointment_reschedule: 'Calendar',
  appointment_cancellation: 'Calendar',
  appointment_completion: 'Calendar',
  appointment_reminder: 'Bell',
  payment_success: 'Wallet',
  payment_failed: 'Wallet',
  order_shipped: 'ShoppingCart',
  order_delivered: 'Check',
  order_cancelled: 'CircleCheck',
  consultation_reply: 'ChatDotRound',
  consultation_completed: 'ChatDotRound',
  examination_ready: 'Document',
  prescription_issued: 'Document',
  refund_completed: 'Wallet',
  system_notice: 'InfoFilled'
}

export const messageTypeColors = {
  appointment_confirmation: '#409eff',
  appointment_reschedule: '#e6a23c',
  appointment_cancellation: '#909399',
  appointment_completion: '#67c23a',
  appointment_reminder: '#e6a23c',
  payment_success: '#67c23a',
  payment_failed: '#f56c6c',
  order_shipped: '#409eff',
  order_delivered: '#67c23a',
  order_cancelled: '#909399',
  consultation_reply: '#409eff',
  consultation_completed: '#67c23a',
  examination_ready: '#409eff',
  prescription_issued: '#e6a23c',
  refund_completed: '#67c23a',
  system_notice: '#909399'
}

export const getMessageTypeText = (type) => {
  return messageTypes[type] || '其他消息'
}

export const getMessageTypeIcon = (type) => {
  return messageTypeIcons[type] || 'InfoFilled'
}

export const getMessageTypeColor = (type) => {
  return messageTypeColors[type] || '#909399'
}

export const getUnreadCount = (userId) => {
  return messages.filter(m => m.userId === userId && !m.read).length
}

export const getMessagesByUserId = (userId, type = null) => {
  let result = messages.filter(m => m.userId === userId)
  
  if (type) {
    result = result.filter(m => m.type === type)
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getMessageById = (id) => {
  return messages.find(m => m.id === id) || null
}

export const markAsRead = (messageId) => {
  const message = messages.find(m => m.id === messageId)
  if (message) {
    message.read = true
    return true
  }
  return false
}

export const markAllAsRead = (userId) => {
  let count = 0
  messages.forEach(m => {
    if (m.userId === userId && !m.read) {
      m.read = true
      count++
    }
  })
  return count
}

let messageIdCounter = messages.length

export const generateMessageId = () => {
  messageIdCounter++
  return messageIdCounter
}

export const addMessage = (messageData) => {
  const newMessage = {
    id: generateMessageId(),
    read: false,
    createTime: new Date().toLocaleString('zh-CN'),
    ...messageData
  }
  messages.unshift(newMessage)
  return newMessage
}
