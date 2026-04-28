export const recordStatus = {
  DRAFT: 'draft',
  COMPLETED: 'completed',
  LOCKED: 'locked'
}

export const recordStatusOptions = [
  { label: '草稿', value: 'draft', type: 'info' },
  { label: '已完成', value: 'completed', type: 'success' },
  { label: '已锁定', value: 'locked', type: 'warning' }
]

export const visitTypes = [
  { label: '初诊', value: 'initial' },
  { label: '复诊', value: 'follow_up' },
  { label: '急诊', value: 'emergency' },
  { label: '门诊', value: 'outpatient' },
  { label: '住院', value: 'inpatient' }
]

export const medicalRecords = [
  {
    id: 1,
    recordNo: 'MR202404250001',
    patientId: 1,
    patientName: '张三',
    patientGender: '男',
    patientAge: 34,
    patientPhone: '13800138001',
    patientIdCard: '110101199001011234',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    visitType: 'outpatient',
    visitDate: '2024-04-25',
    chiefComplaint: '胸闷、胸痛3天',
    presentIllness: '患者3天前无明显诱因出现胸闷、胸痛，活动后加重，休息后可缓解，无放射痛，无恶心、呕吐，无发热、咳嗽。',
    pastHistory: '高血压病史5年，规律服用硝苯地平缓释片，血压控制尚可。否认糖尿病、心脏病病史。',
    personalHistory: '吸烟史10年，每日20支，饮酒史15年，每日白酒2两。',
    familyHistory: '父亲有高血压病史，母亲体健。',
    physicalExamination: `体温：36.5℃，脉搏：78次/分，呼吸：18次/分，血压：145/90mmHg。
一般情况：神志清楚，精神尚可，发育正常，营养中等。
皮肤黏膜：无黄染、皮疹及出血点。
淋巴结：全身浅表淋巴结未触及肿大。
头部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。
颈部：软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。
胸部：胸廓对称，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界不大，心率78次/分，律齐，各瓣膜听诊区未闻及病理性杂音。
腹部：平软，无压痛、反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。
脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢无水肿。
神经系统：生理反射存在，病理反射未引出。`,
    auxiliaryExamination: `心电图：窦性心律，ST-T段改变。
心肌酶谱：肌钙蛋白I 0.05ng/ml，肌酸激酶同工酶 12U/L。
血常规：白细胞 6.5×10^9/L，中性粒细胞 65%，血红蛋白 145g/L，血小板 220×10^9/L。
生化：肝肾功能正常，血糖 5.8mmol/L，血脂：总胆固醇 5.2mmol/L，甘油三酯 1.8mmol/L。`,
    preliminaryDiagnosis: '1. 冠心病 不稳定型心绞痛\n2. 高血压病2级（很高危）',
    treatmentPlan: `1. 进一步检查：冠脉造影检查，明确冠脉病变情况。
2. 药物治疗：
   - 阿司匹林肠溶片 100mg 口服 每日1次
   - 氯吡格雷片 75mg 口服 每日1次
   - 阿托伐他汀钙片 20mg 口服 每晚1次
   - 美托洛尔缓释片 23.75mg 口服 每日1次
   - 单硝酸异山梨酯缓释片 40mg 口服 每日1次
3. 生活方式干预：戒烟限酒，低盐低脂饮食，适当运动，避免劳累及情绪激动。
4. 随诊：如有胸痛加重或持续不缓解，立即就医。`,
    prescription: [
      {
        id: 1,
        drugName: '阿司匹林肠溶片',
        specification: '100mg',
        dosage: '100mg',
        frequency: '每日1次',
        route: '口服',
        quantity: '30片',
        instructions: '早餐后服用'
      },
      {
        id: 2,
        drugName: '氯吡格雷片',
        specification: '75mg',
        dosage: '75mg',
        frequency: '每日1次',
        route: '口服',
        quantity: '30片',
        instructions: '早餐后服用'
      },
      {
        id: 3,
        drugName: '阿托伐他汀钙片',
        specification: '20mg',
        dosage: '20mg',
        frequency: '每晚1次',
        route: '口服',
        quantity: '30片',
        instructions: '睡前服用'
      }
    ],
    status: 'completed',
    createTime: '2024-04-25 10:30:00',
    updateTime: '2024-04-25 11:00:00'
  },
  {
    id: 2,
    recordNo: 'MR202404240002',
    patientId: 3,
    patientName: '王小丽',
    patientGender: '女',
    patientAge: 29,
    patientPhone: '13800138006',
    patientIdCard: '110101199505053456',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    visitType: 'initial',
    visitDate: '2024-04-24',
    chiefComplaint: '停经45天，确认怀孕',
    presentIllness: '患者末次月经2024年3月10日，自测尿妊娠试验阳性，今日来院确认怀孕。无腹痛、阴道流血，无恶心、呕吐等早孕反应。',
    pastHistory: '体健，无手术、外伤史，无药物过敏史。',
    personalHistory: '无吸烟、饮酒史。',
    familyHistory: '父母体健，否认家族遗传病史。',
    physicalExamination: `体温：36.7℃，脉搏：80次/分，呼吸：18次/分，血压：110/70mmHg。
一般情况：神志清楚，精神可。
妇科检查：外阴已婚未产型，阴道通畅，宫颈光滑，子宫前倾位，如孕40天大小，质软，活动可，无压痛，双附件区未触及异常。`,
    auxiliaryExamination: `血HCG：15680mIU/ml
孕酮：28ng/ml
B超：宫内可见孕囊，大小约15×12mm，可见卵黄囊，未见明显胚芽及原始心管搏动。`,
    preliminaryDiagnosis: '宫内早孕（约6周）',
    treatmentPlan: `1. 补充叶酸：叶酸片 0.4mg 口服 每日1次，至孕12周。
2. 定期产检：建议孕8周复查B超，了解胚胎发育情况。
3. 注意休息，避免劳累，禁止性生活。
4. 如有腹痛、阴道流血等异常情况，及时就诊。`,
    prescription: [
      {
        id: 1,
        drugName: '叶酸片',
        specification: '0.4mg',
        dosage: '0.4mg',
        frequency: '每日1次',
        route: '口服',
        quantity: '93片',
        instructions: '早餐后服用'
      }
    ],
    status: 'completed',
    createTime: '2024-04-24 15:00:00',
    updateTime: '2024-04-24 15:30:00'
  },
  {
    id: 3,
    recordNo: 'MR202404230003',
    patientId: 2,
    patientName: '李四',
    patientGender: '男',
    patientAge: 32,
    patientPhone: '13800138002',
    patientIdCard: '110101199202022345',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    visitType: 'outpatient',
    visitDate: '2024-04-23',
    chiefComplaint: '咳嗽、咳痰伴发热3天',
    presentIllness: '患者3天前受凉后出现咳嗽，咳黄痰，伴发热，体温最高38.5℃，无胸痛、咯血，无呼吸困难。自行服用感冒灵颗粒，效果不佳。',
    pastHistory: '体健，无慢性病史。',
    personalHistory: '吸烟史8年，每日15支，偶尔饮酒。',
    familyHistory: '父母体健。',
    physicalExamination: `体温：38.2℃，脉搏：92次/分，呼吸：20次/分，血压：125/80mmHg。
咽部充血，扁桃体Ⅰ度肿大。双肺呼吸音粗，右下肺可闻及少量湿性啰音。心率92次/分，律齐，未闻及杂音。腹软，无压痛，肝脾肋下未触及。`,
    auxiliaryExamination: `血常规：白细胞 12.5×10^9/L，中性粒细胞 85%，淋巴细胞 12%。
胸片：右下肺纹理增粗，可见小片状模糊影。`,
    preliminaryDiagnosis: '社区获得性肺炎',
    treatmentPlan: `1. 抗感染治疗：
   - 头孢克洛缓释片 0.375g 口服 每日2次
   - 氨溴索口服液 10ml 口服 每日3次
2. 对症治疗：体温超过38.5℃时服用布洛芬退热。
3. 休息，多饮水，清淡饮食。
4. 用药3天后复诊，如症状加重及时就医。`,
    prescription: [
      {
        id: 1,
        drugName: '头孢克洛缓释片',
        specification: '0.375g',
        dosage: '0.375g',
        frequency: '每日2次',
        route: '口服',
        quantity: '14片',
        instructions: '早晚餐后服用'
      },
      {
        id: 2,
        drugName: '盐酸氨溴索口服溶液',
        specification: '100ml:300mg',
        dosage: '10ml',
        frequency: '每日3次',
        route: '口服',
        quantity: '2瓶',
        instructions: '餐后服用'
      }
    ],
    status: 'completed',
    createTime: '2024-04-23 11:00:00',
    updateTime: '2024-04-23 11:30:00'
  },
  {
    id: 4,
    recordNo: 'MR202404260004',
    patientId: 6,
    patientName: '赵小明',
    patientGender: '男',
    patientAge: 45,
    patientPhone: '13800138009',
    patientIdCard: '110101197909094567',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    visitType: 'follow_up',
    visitDate: '2024-04-26',
    chiefComplaint: '糖尿病复诊',
    presentIllness: '患者2型糖尿病病史3年，规律服用二甲双胍治疗，近期自测血糖控制不佳，空腹血糖约8-9mmol/L，餐后2小时血糖约12-14mmol/L。无明显口渴、多饮、多尿症状。',
    pastHistory: '2型糖尿病病史3年，高血压病史2年，服用缬沙坦治疗。',
    personalHistory: '吸烟史20年，每日20支，已戒烟1年。偶尔饮酒。',
    familyHistory: '母亲有糖尿病病史。',
    physicalExamination: `体温：36.5℃，脉搏：76次/分，呼吸：18次/分，血压：135/85mmHg。
身高：172cm，体重：78kg，BMI：26.4kg/m²。
一般情况：神志清楚，精神可。
心肺腹未见明显异常。双下肢无水肿，足背动脉搏动可。`,
    auxiliaryExamination: `空腹血糖：8.5mmol/L
餐后2小时血糖：13.2mmol/L
糖化血红蛋白：7.8%
肝肾功能：正常
尿常规：尿糖（+），尿酮体（-）`,
    preliminaryDiagnosis: '1. 2型糖尿病\n2. 高血压病1级',
    treatmentPlan: `1. 调整降糖方案：
   - 二甲双胍缓释片 1000mg 口服 每日2次
   - 加用阿卡波糖片 50mg 口服 每日3次（与第一口饭同服）
2. 继续降压治疗：缬沙坦胶囊 80mg 口服 每日1次
3. 生活方式干预：
   - 糖尿病饮食，控制总热量摄入
   - 适当运动，每周至少150分钟中等强度运动
   - 监测血糖，记录血糖值
4. 1个月后复诊，复查糖化血红蛋白。`,
    prescription: [],
    status: 'draft',
    createTime: '2024-04-26 09:00:00',
    updateTime: '2024-04-26 09:30:00'
  }
]

export const getRecordStatusText = (status) => {
  const option = recordStatusOptions.find(item => item.value === status)
  return option ? option.label : status
}

export const getRecordStatusType = (status) => {
  const option = recordStatusOptions.find(item => item.value === status)
  return option ? option.type : 'info'
}

export const getVisitTypeText = (type) => {
  const option = visitTypes.find(item => item.value === type)
  return option ? option.label : type
}

export const getRecordsByDoctor = (doctorId) => {
  return medicalRecords.filter(r => r.doctorId === doctorId)
}

export const getRecordById = (id) => {
  return medicalRecords.find(r => r.id === id) || null
}

let recordIdCounter = medicalRecords.length

export const generateRecordId = () => {
  recordIdCounter++
  return recordIdCounter
}

export const generateRecordNo = () => {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `MR${dateStr}${random}`
}

export const getMockMedicalRecords = () => [...medicalRecords]
