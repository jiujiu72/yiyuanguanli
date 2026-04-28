export const orderTypes = {
  APPOINTMENT: 'appointment',
  CONSULTATION: 'consultation',
  MEDICINE: 'medicine'
}

export const orderTypeTexts = {
  appointment: '挂号订单',
  consultation: '问诊订单',
  medicine: '药品订单'
}

export const orderStatuses = {
  PENDING_PAYMENT: 'pending_payment',
  PAID: 'paid',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
}

export const orderStatusTexts = {
  pending_payment: '待支付',
  paid: '已支付',
  processing: '处理中',
  shipped: '已发货',
  delivered: '已送达',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款'
}

export const orderStatusTypes = {
  pending_payment: 'warning',
  paid: 'primary',
  processing: 'info',
  shipped: 'primary',
  delivered: 'success',
  completed: 'success',
  cancelled: 'info',
  refunded: 'danger'
}

export const orders = [
  {
    id: 1,
    orderNo: 'ORD202404250001',
    type: 'medicine',
    userId: 1,
    totalAmount: 68.0,
    discountAmount: 0,
    actualAmount: 68.0,
    status: 'delivered',
    payTime: '2024-04-25 10:30:00',
    createTime: '2024-04-25 10:15:00',
    updateTime: '2024-04-27 14:30:00',
    receiverName: '张三',
    receiverPhone: '13800138001',
    receiverAddress: '北京市朝阳区某某街道123号',
    items: [
      {
        id: 1,
        orderId: 1,
        productId: 5,
        productName: '奥美拉唑肠溶胶囊',
        specification: '20mg×14粒',
        price: 68.0,
        quantity: 1,
        subtotal: 68.0,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stomach%20medicine%20box&image_size=square'
      }
    ],
    logistics: {
      company: '顺丰速运',
      trackingNo: 'SF1234567890123',
      status: 'delivered'
    }
  },
  {
    id: 2,
    orderNo: 'ORD202404240002',
    type: 'appointment',
    userId: 1,
    totalAmount: 50.0,
    discountAmount: 0,
    actualAmount: 50.0,
    status: 'completed',
    payTime: '2024-04-24 09:00:00',
    createTime: '2024-04-24 08:45:00',
    updateTime: '2024-04-24 11:30:00',
    appointmentInfo: {
      appointmentId: 1,
      doctorName: '张明',
      department: 'internal_medicine',
      departmentName: '内科',
      appointmentDate: '2024-04-24',
      timeSlot: '08:00-08:30'
    }
  },
  {
    id: 3,
    orderNo: 'ORD202404260003',
    type: 'medicine',
    userId: 1,
    totalAmount: 124.0,
    discountAmount: 10.0,
    actualAmount: 114.0,
    status: 'shipped',
    payTime: '2024-04-26 15:20:00',
    createTime: '2024-04-26 15:00:00',
    updateTime: '2024-04-27 09:00:00',
    receiverName: '张三',
    receiverPhone: '13800138001',
    receiverAddress: '北京市朝阳区某某街道123号',
    items: [
      {
        id: 2,
        orderId: 3,
        productId: 1,
        productName: '感冒灵颗粒',
        specification: '10g×10袋',
        price: 25.5,
        quantity: 2,
        subtotal: 51.0,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medicine%20box%20cold%20remedy&image_size=square'
      },
      {
        id: 3,
        orderId: 3,
        productId: 7,
        productName: '盐酸氨溴索口服溶液',
        specification: '100ml:300mg',
        price: 28.0,
        quantity: 2,
        subtotal: 56.0,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cough%20syrup%20bottle&image_size=square'
      },
      {
        id: 4,
        orderId: 3,
        productId: 4,
        productName: '复合维生素B片',
        specification: '100片',
        price: 18.5,
        quantity: 1,
        subtotal: 18.5,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vitamin%20b%20tablet%20bottle&image_size=square'
      }
    ],
    logistics: {
      company: '中通快递',
      trackingNo: 'ZT9876543210987',
      status: 'shipped'
    }
  },
  {
    id: 4,
    orderNo: 'ORD202404260004',
    type: 'consultation',
    userId: 1,
    totalAmount: 100.0,
    discountAmount: 0,
    actualAmount: 100.0,
    status: 'paid',
    payTime: '2024-04-26 14:00:00',
    createTime: '2024-04-26 13:50:00',
    updateTime: '2024-04-26 14:00:00',
    consultationInfo: {
      consultationId: 1,
      doctorName: '张明',
      department: 'internal_medicine',
      departmentName: '内科',
      consultationType: '图文问诊'
    }
  },
  {
    id: 5,
    orderNo: 'ORD202404270005',
    type: 'medicine',
    userId: 1,
    totalAmount: 125.5,
    discountAmount: 0,
    actualAmount: 125.5,
    status: 'pending_payment',
    payTime: null,
    createTime: '2024-04-27 10:30:00',
    updateTime: '2024-04-27 10:30:00',
    receiverName: '张三',
    receiverPhone: '13800138001',
    receiverAddress: '北京市朝阳区某某街道123号',
    items: [
      {
        id: 5,
        orderId: 5,
        productId: 2,
        productName: '阿莫西林胶囊',
        specification: '0.25g×24粒',
        price: 45.0,
        quantity: 2,
        subtotal: 90.0,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=antibiotic%20capsule%20box&image_size=square'
      },
      {
        id: 6,
        orderId: 5,
        productId: 8,
        productName: '碳酸钙D3片',
        specification: '60片',
        price: 35.5,
        quantity: 1,
        subtotal: 35.5,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=calcium%20tablet%20bottle&image_size=square'
      }
    ]
  }
]

export const getOrders = (options = {}) => {
  let result = [...orders]
  
  if (options.userId) {
    result = result.filter(o => o.userId === options.userId)
  }
  
  if (options.type) {
    result = result.filter(o => o.type === options.type)
  }
  
  if (options.status) {
    result = result.filter(o => o.status === options.status)
  }
  
  if (options.keyword) {
    const keyword = options.keyword.toLowerCase()
    result = result.filter(o => 
      o.orderNo.toLowerCase().includes(keyword) ||
      (o.items && o.items.some(item => item.productName.toLowerCase().includes(keyword)))
    )
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getOrderById = (id) => {
  return orders.find(o => o.id === id) || null
}

export const getOrderByNo = (orderNo) => {
  return orders.find(o => o.orderNo === orderNo) || null
}

let orderIdCounter = orders.length

export const generateOrderId = () => {
  orderIdCounter++
  return orderIdCounter
}

export const generateOrderNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `ORD${dateStr}${random}`
}

export const createOrder = (orderData) => {
  const newOrder = {
    id: generateOrderId(),
    orderNo: generateOrderNo(),
    status: 'pending_payment',
    createTime: new Date().toLocaleString('zh-CN'),
    updateTime: new Date().toLocaleString('zh-CN'),
    ...orderData
  }
  orders.unshift(newOrder)
  return newOrder
}

export const cancelOrder = (orderId) => {
  const order = getOrderById(orderId)
  if (order && order.status === 'pending_payment') {
    order.status = 'cancelled'
    order.updateTime = new Date().toLocaleString('zh-CN')
    return true
  }
  return false
}
