export const announcements = generateAnnouncements()

function generateAnnouncements() {
  const announcements = []
  const now = new Date()
  
  const titles = [
    '关于2024年清明节放假安排的通知',
    '系统维护升级公告',
    '新医生入驻公告',
    '关于医保政策调整的通知',
    '春季健康体检优惠活动',
    '紧急通知：关于近期流感预防的提醒',
    '医院公众号正式上线',
    '新功能上线：在线问诊服务升级',
    '关于调整门诊时间的通知',
    '专家门诊排班更新公告',
    '医疗服务价格调整公告',
    '关于开展义诊活动的通知',
    '新生儿疫苗接种时间调整',
    '医院停车场改造通知',
    '关于使用电子医保卡的通知'
  ]
  
  const contents = [
    '尊敬的患者朋友：根据国家法定节假日安排，2024年清明节假期为4月4日至4月6日。假期期间，医院急诊科24小时正常开放，门诊时间调整为8:00-16:00。请广大患者朋友合理安排就诊时间。',
    '为提升系统服务质量，我院将于本周六（3月23日）凌晨2:00-5:00进行系统维护升级。维护期间，预约挂号、在线问诊等服务可能暂时无法使用。感谢您的理解与支持！',
    '我院迎来新医生入驻：张小明医生（内科专家，主任医师，原三甲医院工作经验20年）、李芳芳医生（妇产科副主任医师，擅长妇科微创手术）。即日起可预约挂号。',
    '根据医保局最新通知，自2024年4月1日起，部分药品和诊疗项目的医保报销比例将进行调整。具体调整内容请咨询医保窗口或登录医保官网查询。',
    '为回馈广大患者，我院特推出春季健康体检优惠活动。活动期间，套餐体检可享受8折优惠，单项检查可享受9折优惠。活动时间：2024年3月15日至4月15日。预约电话：400-123-4567。',
    '近期流感病例增多，请广大患者朋友注意防护。建议：1. 勤洗手，保持手部卫生；2. 佩戴口罩，避免前往人员密集场所；3. 出现发热、咳嗽等症状及时就医。我院发热门诊24小时开放。',
    '我院官方微信公众号已正式上线，欢迎关注！公众号提供：预约挂号、在线问诊、报告查询、健康资讯等服务。搜索"XX智慧医院"或扫描医院二维码即可关注。',
    '我院在线问诊服务已完成升级！新功能包括：1. 支持视频问诊；2. 图文问诊支持图片上传；3. 问诊记录可随时查看；4. 新增药品配送服务。欢迎体验！',
    '为更好地服务患者，自2024年4月1日起，我院门诊时间调整如下：周一至周五 8:00-17:30，周六、周日及节假日 8:00-16:00。急诊24小时开放。',
    '专家门诊排班已更新。本周新增专家：王教授（心脏内科，每周二上午）、刘教授（神经内科，每周四上午）。具体排班请查看预约挂号页面或咨询导诊台。',
    '根据物价部门最新规定，自2024年4月1日起，我院部分医疗服务价格将进行调整。调整后的价格已在医院公示栏和官网公示，患者朋友可查询了解。',
    '我院将于2024年3月30日（周六）在门诊大厅开展大型义诊活动。参与科室：内科、外科、儿科、妇产科、眼科、口腔科等。义诊当天免挂号费，检查费5折优惠。',
    '自2024年4月1日起，新生儿疫苗接种时间调整为：每周一至周五 上午8:30-11:30，下午14:00-16:30。请家长朋友们携带相关证件按时前往。',
    '因医院停车场改造工程需要，自2024年3月20日起，医院地下停车场将暂时关闭，预计工期1个月。期间请就诊车辆停放至医院周边临时停车场或使用公共交通。',
    '为方便患者就医，我院已开通电子医保卡结算服务。患者朋友可通过手机APP或小程序激活电子医保卡，就诊时无需携带实体卡，直接扫码结算即可。'
  ]
  
  const types = [
    { id: 'notice', name: '通知公告', color: '#409eff' },
    { id: 'system', name: '系统公告', color: '#67c23a' },
    { id: 'activity', name: '活动通知', color: '#e6a23c' },
    { id: 'urgent', name: '紧急通知', color: '#f56c6c' }
  ]
  
  const targetAudiences = [
    ['all'],
    ['patient'],
    ['doctor'],
    ['admin'],
    ['patient', 'doctor']
  ]
  
  const creators = [
    { id: 1, name: '张管理员' },
    { id: 2, name: '李超管' },
    { id: 3, name: '王经理' }
  ]
  
  for (let i = 0; i < 15; i++) {
    const type = types[Math.floor(Math.random() * types.length)]
    const audience = targetAudiences[Math.floor(Math.random() * targetAudiences.length)]
    const creator = creators[Math.floor(Math.random() * creators.length)]
    
    const publishDate = new Date(now.getTime() - Math.random() * 60 * 24 * 60 * 60 * 1000)
    const isPublished = i < 12
    const isTop = i < 3
    
    announcements.push({
      id: i + 1,
      title: titles[i],
      content: contents[i],
      type: type.id,
      typeName: type.name,
      typeColor: type.color,
      targetAudience: audience,
      isTop,
      isPublished,
      readCount: Math.floor(Math.random() * 5000) + 100,
      likeCount: Math.floor(Math.random() * 200) + 10,
      commentCount: Math.floor(Math.random() * 50),
      publisher: creator.name,
      publisherId: creator.id,
      publishTime: isPublished ? publishDate.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-') : null,
      createTime: publishDate.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-'),
      updateTime: new Date(publishDate.getTime() + Math.random() * 24 * 60 * 60 * 1000).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-'),
      expireTime: null,
      attachments: Math.random() > 0.5 ? [
        { id: 1, name: '附件1.pdf', size: 1024 * 1024 * 2, type: 'pdf' },
        { id: 2, name: '附件2.docx', size: 1024 * 1024 * 0.5, type: 'doc' }
      ] : []
    })
  }
  
  return announcements.sort((a, b) => {
    if (a.isTop !== b.isTop) return a.isTop ? -1 : 1
    return new Date(b.createTime) - new Date(a.createTime)
  })
}

export const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'notice', label: '通知公告' },
  { value: 'system', label: '系统公告' },
  { value: 'activity', label: '活动通知' },
  { value: 'urgent', label: '紧急通知' }
]

export const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'published', label: '已发布' },
  { value: 'draft', label: '草稿' }
]

export const audienceOptions = [
  { value: 'all', label: '全部用户' },
  { value: 'patient', label: '患者端用户' },
  { value: 'doctor', label: '医生端用户' },
  { value: 'admin', label: '管理员端用户' }
]

export const getAnnouncements = () => {
  return [...announcements]
}

export const getAnnouncementById = (id) => {
  return announcements.find(a => a.id === id)
}

export const createAnnouncement = (data) => {
  const newAnnouncement = {
    id: announcements.length + 1,
    title: data.title,
    content: data.content,
    type: data.type,
    typeName: typeOptions.find(t => t.value === data.type)?.label || '通知公告',
    typeColor: getTypeColor(data.type),
    targetAudience: data.targetAudience,
    isTop: data.isTop || false,
    isPublished: data.isPublished || false,
    readCount: 0,
    likeCount: 0,
    commentCount: 0,
    publisher: data.isPublished ? '当前管理员' : null,
    publisherId: data.isPublished ? 1 : null,
    publishTime: data.isPublished ? new Date().toLocaleString('zh-CN').replace(/\//g, '-') : null,
    createTime: new Date().toLocaleString('zh-CN').replace(/\//g, '-'),
    updateTime: new Date().toLocaleString('zh-CN').replace(/\//g, '-'),
    expireTime: data.expireTime || null,
    attachments: data.attachments || []
  }
  
  announcements.unshift(newAnnouncement)
  return newAnnouncement
}

export const updateAnnouncement = (id, data) => {
  const index = announcements.findIndex(a => a.id === id)
  if (index !== -1) {
    announcements[index] = {
      ...announcements[index],
      ...data,
      updateTime: new Date().toLocaleString('zh-CN').replace(/\//g, '-')
    }
    return announcements[index]
  }
  return null
}

export const deleteAnnouncement = (id) => {
  const index = announcements.findIndex(a => a.id === id)
  if (index !== -1) {
    return announcements.splice(index, 1)[0]
  }
  return null
}

export const publishAnnouncement = (id) => {
  const announcement = announcements.find(a => a.id === id)
  if (announcement && !announcement.isPublished) {
    announcement.isPublished = true
    announcement.publisher = '当前管理员'
    announcement.publisherId = 1
    announcement.publishTime = new Date().toLocaleString('zh-CN').replace(/\//g, '-')
    return announcement
  }
  return null
}

export const toggleTop = (id) => {
  const announcement = announcements.find(a => a.id === id)
  if (announcement) {
    announcement.isTop = !announcement.isTop
    return announcement
  }
  return null
}

function getTypeColor(type) {
  const colorMap = {
    notice: '#409eff',
    system: '#67c23a',
    activity: '#e6a23c',
    urgent: '#f56c6c'
  }
  return colorMap[type] || '#909399'
}

export const getAudienceLabel = (audience) => {
  if (audience.includes('all')) return '全部用户'
  const labels = []
  if (audience.includes('patient')) labels.push('患者端')
  if (audience.includes('doctor')) labels.push('医生端')
  if (audience.includes('admin')) labels.push('管理员端')
  return labels.join('、')
}

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
