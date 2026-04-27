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
    userId: 2,
    type: 'appointment_reschedule',
    title: '预约时间已调整',
    content: '您的预约 APT202404250002 时间已调整。\n原时间：2024-04-26 14:00-14:30\n新时间：2024-04-27 09:00-09:30',
    read: true,
    createTime: '2024-04-24 16:30:00'
  }
]

export const messageTypes = {
  appointment_confirmation: '预约确认',
  appointment_reschedule: '预约调整',
  appointment_cancellation: '预约取消',
  appointment_completion: '预约完成',
  system_notice: '系统通知'
}

export const getMessageTypeText = (type) => {
  return messageTypes[type] || '其他消息'
}

export const getUnreadCount = (userId) => {
  return messages.filter(m => m.userId === userId && !m.read).length
}

export const getMessagesByUserId = (userId) => {
  return messages
    .filter(m => m.userId === userId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const markAsRead = (messageId) => {
  const message = messages.find(m => m.id === messageId)
  if (message) {
    message.read = true
  }
}

export const markAllAsRead = (userId) => {
  messages.forEach(m => {
    if (m.userId === userId) {
      m.read = true
    }
  })
}

let messageIdCounter = messages.length

export const generateMessageId = () => {
  messageIdCounter++
  return messageIdCounter
}
