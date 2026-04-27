const AI_CONFIG_KEY = 'hospital_ai_config'
const AI_CONVERSATIONS_KEY = 'hospital_ai_conversations'
const AI_SENSITIVE_WORDS_KEY = 'hospital_ai_sensitive_words'
const AI_QUICK_REPLIES_KEY = 'hospital_ai_quick_replies'

export const defaultAiConfig = {
  enabled: true,
  welcomeMessage: '您好！我是智能问诊助手，可以为您提供健康咨询、科室推荐、用药建议等服务。请问有什么可以帮您的？',
  disclaimer: '温馨提示：本AI助手仅提供健康咨询参考，不替代专业医生诊断。如有不适，请及时就医。',
  enableSensitiveFilter: true,
  maxConversationDays: 30
}

export const symptomDepartmentRules = [
  {
    keywords: ['头痛', '头晕', '头疼', '偏头痛', '眩晕'],
    department: 'internal_medicine',
    departmentName: '内科',
    suggestions: ['建议您先测量血压', '如果头痛持续，请及时就医检查'],
    doctors: [1, 2]
  },
  {
    keywords: ['咳嗽', '感冒', '发烧', '发热', '流鼻涕', '鼻塞', '喉咙痛', '嗓子疼', '咽炎', '支气管炎'],
    department: 'internal_medicine',
    departmentName: '内科',
    suggestions: ['多喝温水，注意休息', '如症状加重或持续3天以上，请就医'],
    doctors: [1, 2]
  },
  {
    keywords: ['胃痛', '肚子痛', '腹痛', '腹泻', '便秘', '胃胀', '消化不良', '恶心', '呕吐', '胃炎'],
    department: 'internal_medicine',
    departmentName: '内科',
    suggestions: ['注意饮食清淡，避免辛辣刺激食物', '如持续腹痛或呕血黑便，请立即就医'],
    doctors: [2]
  },
  {
    keywords: ['高血压', '高血糖', '糖尿病', '心脏病', '冠心病', '胸闷', '胸痛', '心慌', '心悸'],
    department: 'internal_medicine',
    departmentName: '内科',
    suggestions: ['定期监测血压血糖', '保持情绪稳定，避免剧烈运动', '建议到心内科进一步检查'],
    doctors: [1]
  },
  {
    keywords: ['外伤', '伤口', '骨折', '扭伤', '撞伤', '砸伤', '刀伤', '出血', '疼痛', '红肿', '摔伤'],
    department: 'surgery',
    departmentName: '外科',
    suggestions: ['如有开放性伤口，请先止血包扎', '怀疑骨折请不要随意移动', '尽快到医院拍片检查'],
    doctors: [3]
  },
  {
    keywords: ['阑尾炎', '胆囊', '结石', '疝气', '肿瘤', '肿块', '手术'],
    department: 'surgery',
    departmentName: '外科',
    suggestions: ['建议到医院进行详细检查', '根据检查结果确定治疗方案'],
    doctors: [3]
  },
  {
    keywords: ['孩子', '小孩', '宝宝', '婴儿', '儿科', '发烧', '咳嗽', '拉肚子', '呕吐', '黄疸', '疫苗'],
    department: 'pediatrics',
    departmentName: '儿科',
    suggestions: ['儿童病情变化快，建议及时就医', '注意观察孩子的精神状态和体温', '带好既往病历和用药记录'],
    doctors: [4]
  },
  {
    keywords: ['发烧', '发热', '高热', '低烧'],
    department: 'pediatrics',
    departmentName: '儿科',
    suggestions: ['物理降温，多喝水', '体温超过38.5℃可考虑退烧药', '如持续高烧或抽搐，请立即就医'],
    doctors: [4]
  },
  {
    keywords: ['妇科', '月经', '白带', '怀孕', '妊娠', '流产', '分娩', '产前', '产后', '阴道炎', '宫颈', '卵巢', '子宫'],
    department: 'obstetrics_gynecology',
    departmentName: '妇产科',
    suggestions: ['注意个人卫生', '建议进行妇科检查', '怀孕请定期产检'],
    doctors: [5]
  },
  {
    keywords: ['避孕', '人流', '药流', '宫外孕', '不孕'],
    department: 'obstetrics_gynecology',
    departmentName: '妇产科',
    suggestions: ['请咨询专业医生意见', '建议到医院进行检查'],
    doctors: [5]
  },
  {
    keywords: ['腰痛', '腰间盘', '腰椎', '颈椎', '肩膀', '肩周炎', '关节炎', '风湿', '骨刺', '骨质疏松', '骨痛'],
    department: 'orthopedics',
    departmentName: '骨科',
    suggestions: ['注意休息，避免剧烈运动', '可以适当热敷缓解', '如疼痛加重或活动受限，请就医'],
    doctors: [6]
  },
  {
    keywords: ['骨折', '脱臼', '扭伤', '拉伤', '韧带', '半月板'],
    department: 'orthopedics',
    departmentName: '骨科',
    suggestions: ['立即停止活动', '适当冷敷', '尽快到医院拍片检查'],
    doctors: [6]
  },
  {
    keywords: ['眼睛', '视力', '近视', '远视', '散光', '白内障', '青光眼', '红眼', '结膜炎', '眼睛疼', '视力模糊', '失明'],
    department: 'ophthalmology',
    departmentName: '眼科',
    suggestions: ['注意用眼卫生', '避免长时间用眼', '如视力急剧下降，请立即就医'],
    doctors: []
  },
  {
    keywords: ['耳朵', '鼻子', '喉咙', '耳鸣', '耳聋', '鼻炎', '鼻窦炎', '鼻出血', '扁桃体', '咽炎', '喉炎', '声音嘶哑'],
    department: 'ent',
    departmentName: '耳鼻喉科',
    suggestions: ['避免用力擤鼻', '如有异物进入不要自行取出', '建议到耳鼻喉科检查'],
    doctors: []
  },
  {
    keywords: ['皮肤', '过敏', '湿疹', '荨麻疹', '皮炎', '痤疮', '痘痘', '红斑', '瘙痒', '癣', '疱疹', '白癜风', '牛皮癣'],
    department: 'dermatology',
    departmentName: '皮肤科',
    suggestions: ['避免搔抓，防止感染', '注意皮肤保湿', '避免接触过敏原', '建议到皮肤科就诊'],
    doctors: []
  },
  {
    keywords: ['牙齿', '牙疼', '牙痛', '牙龈', '蛀牙', '龋齿', '智齿', '拔牙', '洗牙', '牙周', '口腔溃疡'],
    department: 'dentistry',
    departmentName: '口腔科',
    suggestions: ['保持口腔卫生，正确刷牙', '少吃甜食', '定期口腔检查', '牙疼建议尽早就医'],
    doctors: []
  },
  {
    keywords: ['中医', '中药', '调理', '气血', '肾虚', '脾虚', '湿气', '上火', '失眠', '针灸', '艾灸', '推拿', '拔罐'],
    department: 'chinese_medicine',
    departmentName: '中医科',
    suggestions: ['中医调理需要辨证论治', '建议咨询专业中医师', '中药请遵医嘱服用'],
    doctors: []
  },
  {
    keywords: ['失眠', '睡不着', '睡眠', '焦虑', '抑郁', '情绪', '压力', '烦躁', '易怒', '神经衰弱'],
    department: 'internal_medicine',
    departmentName: '内科',
    suggestions: ['保持规律作息', '适当运动放松', '如持续影响生活，建议就医'],
    doctors: [1]
  }
]

export const quickReplies = [
  { id: 1, keyword: '你好', reply: '您好！我是智能问诊助手，可以为您提供健康咨询服务。请问您有什么不适症状吗？' },
  { id: 2, keyword: '谢谢', reply: '不客气！如果您还有其他问题，随时可以问我。祝您身体健康！' },
  { id: 3, keyword: '再见', reply: '再见！祝您身体健康，生活愉快！如有需要，随时可以再来咨询。' },
  { id: 4, keyword: '预约', reply: '您可以点击首页的"在线挂号"按钮进行预约挂号。如有疑问，也可以咨询我们的客服。' },
  { id: 5, keyword: '挂号', reply: '请点击首页的"在线挂号"按钮，选择科室和医生即可完成挂号。如有问题，欢迎继续咨询。' }
]

export const sensitiveWords = [
  '自杀', '死', '死亡', '杀人', '暴力', '毒品', '毒药', '吸毒',
  '色情', '淫秽', '赌博', '诈骗', '造假', '假药',
  '非法', '违法', '犯罪', '枪支', '弹药', '爆炸物',
  '邪教', '传销', '高利贷', '诈骗', '勒索', '恐吓'
]

export const healthKnowledge = [
  {
    title: '春季养生小贴士',
    content: '春季是万物复苏的季节，养生应注意：\n1. 早睡早起，顺应阳气生发\n2. 适当增加户外活动，舒展筋骨\n3. 饮食宜清淡，多吃新鲜蔬果\n4. 注意保暖，预防倒春寒'
  },
  {
    title: '正确洗手方法',
    content: '七步洗手法：\n1. 掌心相对，手指并拢相互揉搓\n2. 手心对手背沿指缝相互揉搓\n3. 掌心相对，双手交叉沿指缝揉搓\n4. 弯曲手指使关节在另一掌心揉搓\n5. 右手握住左手大拇指旋转揉搓\n6. 将五个手指尖并拢放在另一掌心揉搓\n7. 螺旋式清洗手腕，交换进行\n\n每次洗手时间不少于20秒。'
  },
  {
    title: '合理膳食指南',
    content: '中国居民膳食指南核心推荐：\n1. 食物多样，谷类为主\n2. 吃动平衡，健康体重\n3. 多吃蔬果、奶类、大豆\n4. 适量吃鱼、禽、蛋、瘦肉\n5. 少盐少油，控糖限酒\n6. 杜绝浪费，新鲜卫生'
  },
  {
    title: '运动健身注意事项',
    content: '运动健身小贴士：\n1. 运动前做好热身准备\n2. 根据自身情况选择运动强度\n3. 运动过程中注意补充水分\n4. 运动后做好拉伸放松\n5. 每周至少进行150分钟中等强度有氧运动\n6. 如运动中出现不适，立即停止'
  }
]

export const medicationSuggestions = {
  common_cold: {
    name: '普通感冒',
    suggestions: [
      '普通感冒多为病毒感染，一般无需使用抗生素',
      '如发热超过38.5℃，可考虑使用对乙酰氨基酚或布洛芬退热',
      '鼻塞流涕可使用生理盐水滴鼻或口服氯雷他定等抗组胺药',
      '咳嗽可使用右美沙芬等镇咳药，有痰可使用氨溴索祛痰',
      '请仔细阅读药品说明书，按剂量服用，避免重复用药'
    ],
    warning: '如症状持续超过7天或加重，请及时就医。'
  },
  fever: {
    name: '发热',
    suggestions: [
      '体温38.5℃以下可优先选择物理降温（温水擦浴、冰敷等）',
      '体温超过38.5℃可使用对乙酰氨基酚或布洛芬',
      '退热药两次间隔至少4-6小时，24小时不超过4次',
      '发热期间多喝水，补充水分',
      '儿童发热请谨慎用药，建议咨询医生'
    ],
    warning: '如持续高热、抽搐、精神萎靡，请立即就医。'
  },
  diarrhea: {
    name: '腹泻',
    suggestions: [
      '腹泻最重要的是补充水分和电解质，可使用口服补液盐',
      '轻度腹泻可使用蒙脱石散止泻',
      '如为细菌感染引起，需在医生指导下使用抗生素',
      '饮食清淡，避免辛辣、油腻、生冷食物',
      '注意观察是否有脱水症状'
    ],
    warning: '如腹泻严重、持续不止、便血或脱水，请及时就医。'
  }
}

let conversationIdCounter = 1

export function getAiConfig() {
  const config = localStorage.getItem(AI_CONFIG_KEY)
  return config ? JSON.parse(config) : { ...defaultAiConfig }
}

export function setAiConfig(config) {
  localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config))
}

export function isAiEnabled() {
  const config = getAiConfig()
  return config.enabled !== false
}

export function getConversations() {
  const data = localStorage.getItem(AI_CONVERSATIONS_KEY)
  return data ? JSON.parse(data) : []
}

export function saveConversations(conversations) {
  localStorage.setItem(AI_CONVERSATIONS_KEY, JSON.stringify(conversations))
}

export function createConversation(userId, username) {
  const conversations = getConversations()
  const config = getAiConfig()
  const newConversation = {
    id: conversationIdCounter++,
    userId,
    username,
    title: '新的问诊',
    messages: [
      {
        id: 1,
        role: 'assistant',
        content: config.welcomeMessage,
        timestamp: new Date().toISOString()
      }
    ],
    createTime: new Date().toISOString(),
    updateTime: new Date().toISOString(),
    department: null,
    departmentName: null
  }
  conversations.unshift(newConversation)
  saveConversations(conversations)
  return newConversation
}

export function getConversationById(id) {
  const conversations = getConversations()
  return conversations.find(c => c.id === parseInt(id)) || null
}

export function getUserConversations(userId) {
  const conversations = getConversations()
  return conversations.filter(c => c.userId === userId)
}

export function addMessageToConversation(conversationId, role, content) {
  const conversations = getConversations()
  const conversation = conversations.find(c => c.id === parseInt(conversationId))
  
  if (!conversation) return null
  
  const message = {
    id: conversation.messages.length + 1,
    role,
    content,
    timestamp: new Date().toISOString()
  }
  
  conversation.messages.push(message)
  conversation.updateTime = new Date().toISOString()
  
  if (conversation.messages.length === 2 && content.length > 0) {
    conversation.title = content.length > 20 ? content.substring(0, 20) + '...' : content
  }
  
  saveConversations(conversations)
  return conversation
}

export function updateConversationDepartment(conversationId, department, departmentName) {
  const conversations = getConversations()
  const conversation = conversations.find(c => c.id === parseInt(conversationId))
  
  if (!conversation) return null
  
  conversation.department = department
  conversation.departmentName = departmentName
  saveConversations(conversations)
  return conversation
}

export function deleteConversation(conversationId) {
  const conversations = getConversations()
  const index = conversations.findIndex(c => c.id === parseInt(conversationId))
  if (index > -1) {
    conversations.splice(index, 1)
    saveConversations(conversations)
    return true
  }
  return false
}

export function matchDepartmentBySymptom(symptom) {
  const lowerSymptom = symptom.toLowerCase()
  
  for (const rule of symptomDepartmentRules) {
    for (const keyword of rule.keywords) {
      if (lowerSymptom.includes(keyword)) {
        return rule
      }
    }
  }
  
  return null
}

export function generateAiResponse(message, conversationId) {
  const lowerMessage = message.toLowerCase()
  const config = getAiConfig()
  
  for (const reply of quickReplies) {
    if (lowerMessage.includes(reply.keyword)) {
      return {
        type: 'quick',
        content: reply.reply,
        showDisclaimer: false
      }
    }
  }
  
  const departmentMatch = matchDepartmentBySymptom(message)
  
  if (departmentMatch) {
    let content = `根据您描述的症状，建议您前往${departmentMatch.departmentName}就诊。\n\n`
    content += `📋 建议：\n`
    departmentMatch.suggestions.forEach((s, i) => {
      content += `${i + 1}. ${s}\n`
    })
    
    if (departmentMatch.doctors && departmentMatch.doctors.length > 0) {
      const { doctors } = require('./appointmentData')
      const matchedDoctors = doctors.filter(d => departmentMatch.doctors.includes(d.id))
      if (matchedDoctors.length > 0) {
        content += `\n👨‍⚕️ 推荐医生：\n`
        matchedDoctors.forEach(doctor => {
          content += `- ${doctor.name} ${doctor.title}\n  ${doctor.introduction}\n`
        })
      }
    }
    
    if (conversationId) {
      updateConversationDepartment(conversationId, departmentMatch.department, departmentMatch.departmentName)
    }
    
    return {
      type: 'department',
      content,
      department: departmentMatch.department,
      departmentName: departmentMatch.departmentName,
      showDisclaimer: true
    }
  }
  
  if (lowerMessage.includes('健康') || lowerMessage.includes('养生') || lowerMessage.includes('知识')) {
    const randomKnowledge = healthKnowledge[Math.floor(Math.random() * healthKnowledge.length)]
    return {
      type: 'knowledge',
      content: `📚 ${randomKnowledge.title}\n\n${randomKnowledge.content}`,
      showDisclaimer: false
    }
  }
  
  if (lowerMessage.includes('药') || lowerMessage.includes('用药') || lowerMessage.includes('吃什么药')) {
    let content = '💊 用药建议：\n\n'
    content += '1. 请仔细阅读药品说明书，了解适应症、用法用量和不良反应\n'
    content += '2. 处方药需凭医生处方购买和使用\n'
    content += '3. 避免自行用药，尤其是抗生素类药物\n'
    content += '4. 多种药物同时使用需咨询医生或药师，避免药物相互作用\n'
    content += '5. 儿童、孕妇、老年人用药需特别谨慎\n\n'
    content += '⚠️ 如症状持续或加重，请及时就医，在医生指导下用药。'
    
    return {
      type: 'medication',
      content,
      showDisclaimer: true
    }
  }
  
  let content = '感谢您的咨询。根据您描述的情况，我为您提供以下建议：\n\n'
  content += '1. 注意观察症状变化，如症状加重或持续不缓解，请及时就医\n'
  content += '2. 保持良好的生活习惯，注意休息，避免劳累\n'
  content += '3. 饮食宜清淡，避免辛辣、油腻、生冷等刺激性食物\n'
  content += '4. 保持心情舒畅，避免过度紧张和焦虑\n\n'
  content += '如果您能描述更具体的症状（如症状持续时间、疼痛部位、是否有其他伴随症状等），我可以为您提供更有针对性的建议。\n\n'
  content += '您也可以告诉我具体哪里不舒服，我会帮您推荐合适的科室。'
  
  return {
    type: 'general',
    content,
    showDisclaimer: true
  }
}

export function containsSensitiveWord(text) {
  const config = getAiConfig()
  if (!config.enableSensitiveFilter) return false
  
  const lowerText = text.toLowerCase()
  const sensitiveList = getSensitiveWords()
  
  for (const word of sensitiveList) {
    if (lowerText.includes(word)) {
      return true
    }
  }
  return false
}

export function filterSensitiveWords(text) {
  const config = getAiConfig()
  if (!config.enableSensitiveFilter) return text
  
  const sensitiveList = getSensitiveWords()
  let filteredText = text
  
  for (const word of sensitiveList) {
    const regex = new RegExp(word, 'gi')
    filteredText = filteredText.replace(regex, '***')
  }
  
  return filteredText
}

export function getSensitiveWords() {
  const stored = localStorage.getItem(AI_SENSITIVE_WORDS_KEY)
  return stored ? JSON.parse(stored) : [...sensitiveWords]
}

export function setSensitiveWords(words) {
  localStorage.setItem(AI_SENSITIVE_WORDS_KEY, JSON.stringify(words))
}

export function addSensitiveWord(word) {
  const words = getSensitiveWords()
  if (!words.includes(word)) {
    words.push(word)
    setSensitiveWords(words)
    return true
  }
  return false
}

export function removeSensitiveWord(word) {
  const words = getSensitiveWords()
  const index = words.indexOf(word)
  if (index > -1) {
    words.splice(index, 1)
    setSensitiveWords(words)
    return true
  }
  return false
}

export function getQuickReplies() {
  const stored = localStorage.getItem(AI_QUICK_REPLIES_KEY)
  return stored ? JSON.parse(stored) : [...quickReplies]
}

export function setQuickReplies(replies) {
  localStorage.setItem(AI_QUICK_REPLIES_KEY, JSON.stringify(replies))
}

export function addQuickReply(keyword, reply) {
  const replies = getQuickReplies()
  const maxId = replies.length > 0 ? Math.max(...replies.map(r => r.id)) : 0
  
  replies.push({
    id: maxId + 1,
    keyword,
    reply
  })
  setQuickReplies(replies)
  return true
}

export function updateQuickReply(id, keyword, reply) {
  const replies = getQuickReplies()
  const index = replies.findIndex(r => r.id === parseInt(id))
  if (index > -1) {
    replies[index].keyword = keyword
    replies[index].reply = reply
    setQuickReplies(replies)
    return true
  }
  return false
}

export function deleteQuickReply(id) {
  const replies = getQuickReplies()
  const index = replies.findIndex(r => r.id === parseInt(id))
  if (index > -1) {
    replies.splice(index, 1)
    setQuickReplies(replies)
    return true
  }
  return false
}

export function getAiStatistics() {
  const conversations = getConversations()
  const totalConversations = conversations.length
  
  const last7Days = new Date()
  last7Days.setDate(last7Days.getDate() - 7)
  
  const last7DaysConversations = conversations.filter(c => 
    new Date(c.createTime) > last7Days
  )
  
  const departmentStats = {}
  conversations.forEach(c => {
    if (c.department) {
      departmentStats[c.department] = (departmentStats[c.department] || 0) + 1
    }
  })
  
  const userStats = {}
  conversations.forEach(c => {
    if (c.userId) {
      userStats[c.userId] = (userStats[c.userId] || 0) + 1
    }
  })
  
  return {
    totalConversations,
    last7DaysCount: last7DaysConversations.length,
    departmentStats,
    uniqueUsers: Object.keys(userStats).length,
    avgMessagesPerConversation: totalConversations > 0 
      ? Math.round(conversations.reduce((sum, c) => sum + c.messages.length, 0) / totalConversations)
      : 0
  }
}

export function getHotQuestions(limit = 10) {
  const conversations = getConversations()
  const questionCount = {}
  
  conversations.forEach(c => {
    if (c.messages.length >= 2) {
      const userMessage = c.messages.find(m => m.role === 'user')
      if (userMessage) {
        const content = userMessage.content
        if (questionCount[content]) {
          questionCount[content]++
        } else {
          questionCount[content] = 1
        }
      }
    }
  })
  
  const sortedQuestions = Object.entries(questionCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }))
  
  return sortedQuestions
}
