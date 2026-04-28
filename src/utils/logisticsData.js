export const logisticsStatuses = {
  PENDING: 'pending',
  PICKED_UP: 'picked_up',
  IN_TRANSIT: 'in_transit',
  ARRIVED: 'arrived',
  DELIVERED: 'delivered',
  RETURNED: 'returned'
}

export const logisticsStatusTexts = {
  pending: '待发货',
  picked_up: '已揽收',
  in_transit: '运输中',
  arrived: '已到达',
  delivered: '已签收',
  returned: '已退回'
}

export const logistics = [
  {
    id: 1,
    trackingNo: 'SF1234567890123',
    orderId: 1,
    orderNo: 'ORD202404250001',
    userId: 1,
    company: '顺丰速运',
    status: 'delivered',
    receiverName: '张三',
    receiverPhone: '13800138001',
    receiverAddress: '北京市朝阳区某某街道123号',
    senderName: '智慧大药房',
    senderPhone: '400-123-4567',
    senderAddress: '北京市海淀区医药产业园A座',
    estimatedDelivery: '2024-04-27',
    actualDelivery: '2024-04-27 14:30:00',
    createTime: '2024-04-25 16:00:00',
    tracks: [
      {
        id: 1,
        logisticsId: 1,
        status: 'delivered',
        title: '已签收',
        content: '您的快递已被本人签收，感谢使用顺丰速运！',
        time: '2024-04-27 14:30:00',
        location: '北京市朝阳区'
      },
      {
        id: 2,
        logisticsId: 1,
        status: 'in_transit',
        title: '派送中',
        content: '快递员张师傅正在为您派送，电话：13800138002',
        time: '2024-04-27 09:00:00',
        location: '北京市朝阳区营业点'
      },
      {
        id: 3,
        logisticsId: 1,
        status: 'in_transit',
        title: '到达站点',
        content: '快件已到达【北京市朝阳区营业点】',
        time: '2024-04-27 07:30:00',
        location: '北京市朝阳区营业点'
      },
      {
        id: 4,
        logisticsId: 1,
        status: 'in_transit',
        title: '运输中',
        content: '快件已到达【北京市转运中心】，正在分拣中',
        time: '2024-04-26 22:00:00',
        location: '北京市转运中心'
      },
      {
        id: 5,
        logisticsId: 1,
        status: 'picked_up',
        title: '已揽收',
        content: '顺丰速运已收取快件',
        time: '2024-04-25 18:30:00',
        location: '北京市海淀区医药产业园'
      },
      {
        id: 6,
        logisticsId: 1,
        status: 'pending',
        title: '待发货',
        content: '商家正在备货中，请耐心等待',
        time: '2024-04-25 16:00:00',
        location: '北京市海淀区医药产业园'
      }
    ]
  },
  {
    id: 2,
    trackingNo: 'ZT9876543210987',
    orderId: 3,
    orderNo: 'ORD202404260003',
    userId: 1,
    company: '中通快递',
    status: 'in_transit',
    receiverName: '张三',
    receiverPhone: '13800138001',
    receiverAddress: '北京市朝阳区某某街道123号',
    senderName: '智慧大药房',
    senderPhone: '400-123-4567',
    senderAddress: '北京市海淀区医药产业园A座',
    estimatedDelivery: '2024-04-28',
    actualDelivery: null,
    createTime: '2024-04-26 20:00:00',
    tracks: [
      {
        id: 1,
        logisticsId: 2,
        status: 'in_transit',
        title: '运输中',
        content: '快件已到达【北京市转运中心】',
        time: '2024-04-27 14:00:00',
        location: '北京市转运中心'
      },
      {
        id: 2,
        logisticsId: 2,
        status: 'in_transit',
        title: '运输中',
        content: '快件已从【济南市转运中心】发出，正在运往【北京市转运中心】',
        time: '2024-04-27 08:00:00',
        location: '济南市转运中心'
      },
      {
        id: 3,
        logisticsId: 2,
        status: 'in_transit',
        title: '运输中',
        content: '快件已到达【济南市转运中心】',
        time: '2024-04-27 02:00:00',
        location: '济南市转运中心'
      },
      {
        id: 4,
        logisticsId: 2,
        status: 'picked_up',
        title: '已揽收',
        content: '中通快递已收取快件',
        time: '2024-04-26 20:30:00',
        location: '北京市海淀区医药产业园'
      },
      {
        id: 5,
        logisticsId: 2,
        status: 'pending',
        title: '待发货',
        content: '商家正在备货中，请耐心等待',
        time: '2024-04-26 20:00:00',
        location: '北京市海淀区医药产业园'
      }
    ]
  }
]

export const getLogisticsById = (id) => {
  return logistics.find(l => l.id === id) || null
}

export const getLogisticsByOrderId = (orderId) => {
  return logistics.find(l => l.orderId === orderId) || null
}

export const getLogisticsByTrackingNo = (trackingNo) => {
  return logistics.find(l => l.trackingNo === trackingNo) || null
}

export const getLogisticsByUserId = (userId) => {
  return logistics
    .filter(l => l.userId === userId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

export const getLatestTrack = (logistics) => {
  if (!logistics || !logistics.tracks || logistics.tracks.length === 0) {
    return null
  }
  return logistics.tracks[0]
}

let logisticsIdCounter = logistics.length

export const generateLogisticsId = () => {
  logisticsIdCounter++
  return logisticsIdCounter
}

export const generateTrackingNo = (companyCode = 'SF') => {
  const code = companyCode || 'SF'
  const timestamp = Date.now().toString().slice(-10)
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `${code}${timestamp}${random}`
}
