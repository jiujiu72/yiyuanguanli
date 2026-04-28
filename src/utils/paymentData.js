export const paymentMethods = {
  ALIPAY: 'alipay',
  WECHAT: 'wechat',
  BANK_CARD: 'bank_card',
  BALANCE: 'balance'
}

export const paymentMethodTexts = {
  alipay: '支付宝',
  wechat: '微信支付',
  bank_card: '银行卡',
  balance: '余额支付'
}

export const paymentStatuses = {
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
}

export const paymentStatusTexts = {
  pending: '待支付',
  success: '支付成功',
  failed: '支付失败',
  cancelled: '已取消',
  refunded: '已退款'
}

export const payments = [
  {
    id: 1,
    paymentNo: 'PAY202404250001',
    orderId: 1,
    orderNo: 'ORD202404250001',
    userId: 1,
    amount: 68.0,
    method: 'wechat',
    status: 'success',
    createTime: '2024-04-25 10:15:00',
    payTime: '2024-04-25 10:30:00'
  },
  {
    id: 2,
    paymentNo: 'PAY202404240002',
    orderId: 2,
    orderNo: 'ORD202404240002',
    userId: 1,
    amount: 50.0,
    method: 'alipay',
    status: 'success',
    createTime: '2024-04-24 08:45:00',
    payTime: '2024-04-24 09:00:00'
  },
  {
    id: 3,
    paymentNo: 'PAY202404260003',
    orderId: 3,
    orderNo: 'ORD202404260003',
    userId: 1,
    amount: 114.0,
    method: 'wechat',
    status: 'success',
    createTime: '2024-04-26 15:00:00',
    payTime: '2024-04-26 15:20:00'
  },
  {
    id: 4,
    paymentNo: 'PAY202404260004',
    orderId: 4,
    orderNo: 'ORD202404260004',
    userId: 1,
    amount: 100.0,
    method: 'alipay',
    status: 'success',
    createTime: '2024-04-26 13:50:00',
    payTime: '2024-04-26 14:00:00'
  }
]

export const getPaymentById = (id) => {
  return payments.find(p => p.id === id) || null
}

export const getPaymentByOrderId = (orderId) => {
  return payments.find(p => p.orderId === orderId) || null
}

export const getPaymentByNo = (paymentNo) => {
  return payments.find(p => p.paymentNo === paymentNo) || null
}

export const getPaymentsByUserId = (userId) => {
  return payments
    .filter(p => p.userId === userId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

let paymentIdCounter = payments.length

export const generatePaymentId = () => {
  paymentIdCounter++
  return paymentIdCounter
}

export const generatePaymentNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `PAY${dateStr}${random}`
}

export const createPayment = (paymentData) => {
  const newPayment = {
    id: generatePaymentId(),
    paymentNo: generatePaymentNo(),
    status: 'pending',
    createTime: new Date().toLocaleString('zh-CN'),
    ...paymentData
  }
  payments.unshift(newPayment)
  return newPayment
}

export const processPayment = (paymentId) => {
  const payment = getPaymentById(paymentId)
  if (payment && payment.status === 'pending') {
    payment.status = 'success'
    payment.payTime = new Date().toLocaleString('zh-CN')
    return true
  }
  return false
}
