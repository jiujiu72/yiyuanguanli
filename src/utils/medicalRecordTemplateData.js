export const medicalRecordTemplateCategories = [
  { id: 1, name: '内科常见病', value: 'internal_medicine_common' },
  { id: 2, name: '心血管疾病', value: 'cardiovascular' },
  { id: 3, name: '呼吸系统疾病', value: 'respiratory' },
  { id: 4, name: '消化系统疾病', value: 'digestive' },
  { id: 5, name: '内分泌疾病', value: 'endocrine' },
  { id: 6, name: '神经系统疾病', value: 'neurological' },
  { id: 7, name: '妇科疾病', value: 'gynecology' },
  { id: 8, name: '儿科疾病', value: 'pediatrics' },
  { id: 9, name: '外科疾病', value: 'surgery' },
  { id: 10, name: '其他', value: 'other' }
]

export const medicalRecordTemplates = [
  {
    id: 1,
    templateNo: 'MRT001',
    name: '上呼吸道感染（感冒）',
    category: 'respiratory',
    categoryName: '呼吸系统疾病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于普通感冒、流行性感冒等上呼吸道感染的病历记录',
    isPublic: true,
    useCount: 234,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    content: {
      chiefComplaint: '鼻塞、流涕、咽痛{days}天',
      presentIllness: '患者{days}天前无明显诱因出现鼻塞、流涕，为{nasalDischargeType}，伴咽痛，{hasFever}发热，体温最高{maxTemp}℃，{hasCough}咳嗽，{hasSputum}咳痰，痰为{sputumType}。自行服用{selfMedication}，效果{effect}。为进一步诊治来院。发病以来，精神{mentalStatus}，食欲{appetite}，睡眠{sleep}，大小便{bowelMovement}正常。',
      pastHistory: '既往{hasPastHistory}特殊病史。{hasAllergy}药物过敏史。{hasSmoking}吸烟史，{hasDrinking}饮酒史。',
      personalHistory: '个人史无特殊。',
      familyHistory: '家族中{hasFamilyHistory}类似病史。',
      physicalExamination: `体温：{temp}℃，脉搏：{pulse}次/分，呼吸：{respiration}次/分，血压：{bloodPressure}mmHg。
一般情况：神志清楚，精神{mentalStatus}，发育正常，营养{nutrition}。
皮肤黏膜：{skinMucosa}
淋巴结：{lymphNodes}
头部：头颅无畸形，眼睑{eyelids}，结膜{conjunctiva}，巩膜{sclera}，双瞳孔等大等圆，对光反射{pupilReflex}。
咽部：{pharynx}
颈部：软，无抵抗，颈静脉{neckVein}，气管居中，甲状腺{thyroid}未触及肿大。
胸部：胸廓对称，双肺呼吸音{breathSound}，{hasRales}干湿性啰音。心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界{heartBorder}，心率{pulse}次/分，律齐，各瓣膜听诊区{heartMurmur}病理性杂音。
腹部：平软，{hasAbdominalPain}压痛、反跳痛，肝脾肋下{liverSpleen}触及，移动性浊音{ascites}阴性，肠鸣音{bowelSound}正常。
脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢{lowerLimbEdema}水肿。
神经系统：生理反射存在，病理反射未引出。`,
      auxiliaryExamination: '{examDate}{examType}：{examResult}',
      preliminaryDiagnosis: '上呼吸道感染',
      treatmentPlan: `1. 一般治疗：休息，多饮水，清淡饮食。
2. 对症治疗：{symptomaticTreatment}
3. 抗感染治疗：{antiInfectionTreatment}
4. 随诊：如有{warningSymptoms}等加重症状，及时就医。`
    },
    quickInputFields: [
      {
        key: 'days',
        label: '病程天数',
        type: 'number',
        placeholder: '如：3',
        defaultValue: ''
      },
      {
        key: 'nasalDischargeType',
        label: '鼻涕性质',
        type: 'select',
        options: [
          { label: '清涕', value: '清涕' },
          { label: '黄脓涕', value: '黄脓涕' },
          { label: '粘涕', value: '粘涕' }
        ],
        defaultValue: '清涕'
      },
      {
        key: 'hasFever',
        label: '有无发热',
        type: 'select',
        options: [
          { label: '有', value: '有' },
          { label: '无', value: '无' }
        ],
        defaultValue: '有'
      },
      {
        key: 'maxTemp',
        label: '最高体温',
        type: 'number',
        placeholder: '如：38.5',
        defaultValue: ''
      },
      {
        key: 'hasCough',
        label: '有无咳嗽',
        type: 'select',
        options: [
          { label: '有', value: '伴' },
          { label: '无', value: '无' }
        ],
        defaultValue: '伴'
      },
      {
        key: 'hasSputum',
        label: '有无咳痰',
        type: 'select',
        options: [
          { label: '有', value: '有' },
          { label: '无', value: '无' }
        ],
        defaultValue: '有'
      },
      {
        key: 'sputumType',
        label: '痰液性质',
        type: 'select',
        options: [
          { label: '白痰', value: '白色粘痰' },
          { label: '黄痰', value: '黄色脓痰' },
          { label: '稀痰', value: '白色稀痰' }
        ],
        defaultValue: '白色粘痰'
      },
      {
        key: 'hasPastHistory',
        label: '既往史',
        type: 'select',
        options: [
          { label: '无', value: '无' },
          { label: '有', value: '有' }
        ],
        defaultValue: '无'
      },
      {
        key: 'hasAllergy',
        label: '过敏史',
        type: 'select',
        options: [
          { label: '无', value: '否认' },
          { label: '有', value: '有' }
        ],
        defaultValue: '否认'
      },
      {
        key: 'pharynx',
        label: '咽部检查',
        type: 'select',
        options: [
          { label: '咽部充血', value: '咽部充血，扁桃体Ⅰ度肿大' },
          { label: '咽部红肿', value: '咽部红肿，可见脓性分泌物' },
          { label: '咽部正常', value: '咽部无充血，扁桃体无肿大' }
        ],
        defaultValue: '咽部充血，扁桃体Ⅰ度肿大'
      }
    ]
  },
  {
    id: 2,
    templateNo: 'MRT002',
    name: '高血压病复诊',
    category: 'cardiovascular',
    categoryName: '心血管疾病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于高血压病患者的定期复诊病历记录',
    isPublic: true,
    useCount: 178,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    content: {
      chiefComplaint: '发现血压升高{years}年，规律服药{medicationYears}年，复诊',
      presentIllness: '患者{years}年前体检发现血压升高，最高血压{maxBP}mmHg，诊断为高血压病，规律服用{currentMedication}治疗，近期自测血压{recentBP}mmHg，{hasSymptoms}头晕、头痛等不适。今来院复诊。发病以来，精神尚可，食欲正常，睡眠{sleepQuality}，大小便正常。',
      pastHistory: '既往{hasHistory}糖尿病、冠心病等病史。{hasAllergy}药物过敏史。吸烟{smokingDetails}，饮酒{drinkingDetails}。',
      personalHistory: '个人史无特殊。',
      familyHistory: '家族中{hasFamilyHistory}高血压病史。',
      physicalExamination: `体温：{temp}℃，脉搏：{pulse}次/分，呼吸：{respiration}次/分，血压：左{leftBP}mmHg，右{rightBP}mmHg。身高：{height}cm，体重：{weight}kg，BMI：{bmi}kg/m²。
一般情况：神志清楚，精神尚可，发育正常，营养{nutrition}。
皮肤黏膜：无黄染、皮疹及出血点。
淋巴结：全身浅表淋巴结未触及肿大。
头部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。
颈部：软，无抵抗，颈静脉{neckVein}，气管居中，甲状腺{thyroid}未触及肿大。未闻及血管杂音。
胸部：胸廓对称，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界{heartBorder}，心率{pulse}次/分，律齐，各瓣膜听诊区未闻及病理性杂音。
腹部：平软，无压痛、反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。
脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢{lowerLimbEdema}水肿。足背动脉搏动{footPulse}。
神经系统：生理反射存在，病理反射未引出。`,
      auxiliaryExamination: '今日{examType}：{examResult}',
      preliminaryDiagnosis: '高血压病{level}级（{riskLevel}）',
      treatmentPlan: `1. 生活方式干预：
   - 低盐低脂饮食，每日钠盐摄入＜6g
   - 适当运动，每周至少150分钟中等强度运动
   - 戒烟限酒
   - 控制体重，目标BMI＜24kg/m²
   - 避免劳累及情绪激动

2. 药物治疗：
   - {medicationAdjustment}

3. 监测血压：每日早晚测量血压并记录

4. 随诊：{followUpDays}天后复诊，如有{warningSymptoms}等不适及时就医。`
    },
    quickInputFields: [
      {
        key: 'years',
        label: '高血压病史年数',
        type: 'number',
        placeholder: '如：5',
        defaultValue: ''
      },
      {
        key: 'maxBP',
        label: '最高血压',
        type: 'text',
        placeholder: '如：160/100',
        defaultValue: ''
      },
      {
        key: 'currentMedication',
        label: '当前用药',
        type: 'text',
        placeholder: '如：硝苯地平缓释片',
        defaultValue: ''
      },
      {
        key: 'recentBP',
        label: '近期血压',
        type: 'text',
        placeholder: '如：135/85',
        defaultValue: ''
      },
      {
        key: 'hasSymptoms',
        label: '有无症状',
        type: 'select',
        options: [
          { label: '无', value: '无' },
          { label: '偶有', value: '偶有' },
          { label: '有', value: '有' }
        ],
        defaultValue: '无'
      },
      {
        key: 'level',
        label: '高血压分级',
        type: 'select',
        options: [
          { label: '1级', value: '1' },
          { label: '2级', value: '2' },
          { label: '3级', value: '3' }
        ],
        defaultValue: '2'
      },
      {
        key: 'riskLevel',
        label: '危险分层',
        type: 'select',
        options: [
          { label: '低危', value: '低危' },
          { label: '中危', value: '中危' },
          { label: '高危', value: '高危' },
          { label: '很高危', value: '很高危' }
        ],
        defaultValue: '中危'
      },
      {
        key: 'followUpDays',
        label: '复诊天数',
        type: 'number',
        placeholder: '如：30',
        defaultValue: '30'
      }
    ]
  },
  {
    id: 3,
    templateNo: 'MRT003',
    name: '糖尿病复诊',
    category: 'endocrine',
    categoryName: '内分泌疾病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于糖尿病患者的定期复诊病历记录',
    isPublic: true,
    useCount: 145,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    content: {
      chiefComplaint: '发现血糖升高{years}年，规律服药{medicationYears}年，复诊',
      presentIllness: '患者{years}年前体检发现血糖升高，诊断为{diabetesType}糖尿病，规律服用{currentMedication}治疗，近期自测空腹血糖{fastingGlu}mmol/L，餐后2小时血糖{postprandialGlu}mmol/L，{hasSymptoms}多饮、多尿、多食等不适。今来院复诊。发病以来，精神尚可，食欲{appetite}，睡眠{sleep}，大小便正常。',
      pastHistory: '既往{hasHistory}高血压、冠心病等病史。{hasAllergy}药物过敏史。吸烟{smokingDetails}，饮酒{drinkingDetails}。',
      personalHistory: '个人史无特殊。',
      familyHistory: '家族中{hasFamilyHistory}糖尿病病史。',
      physicalExamination: `体温：{temp}℃，脉搏：{pulse}次/分，呼吸：{respiration}次/分，血压：{bloodPressure}mmHg。身高：{height}cm，体重：{weight}kg，BMI：{bmi}kg/m²。腰围：{waistCircumference}cm。
一般情况：神志清楚，精神尚可，发育正常，营养{nutrition}。
皮肤黏膜：无黄染、皮疹及出血点，{skinCondition}
淋巴结：全身浅表淋巴结未触及肿大。
头部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。
颈部：软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。未闻及血管杂音。
胸部：胸廓对称，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界不大，心率{pulse}次/分，律齐，各瓣膜听诊区未闻及病理性杂音。
腹部：平软，无压痛、反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。
脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢{lowerLimbEdema}水肿。足背动脉搏动{footPulse}。双下肢{hasNumbness}麻木感。
神经系统：生理反射存在，病理反射未引出。`,
      auxiliaryExamination: '今日{examType}：{examResult}',
      preliminaryDiagnosis: '{diabetesType}糖尿病',
      treatmentPlan: `1. 糖尿病教育：了解糖尿病相关知识，掌握自我管理技能。

2. 饮食控制：
   - 控制总热量摄入，每日主食{stapleFood}两
   - 低糖、低脂、高纤维饮食
   - 定时定量进餐，避免甜食

3. 运动治疗：
   - 每周至少150分钟中等强度有氧运动
   - 避免空腹运动，运动时随身携带糖果

4. 药物治疗：
   - {medicationAdjustment}

5. 血糖监测：
   - 每日监测空腹及三餐后2小时血糖
   - 定期监测糖化血红蛋白

6. 并发症筛查：
   - 定期检查眼底、肾功能、心电图等

7. 随诊：{followUpDays}天后复诊，如有{warningSymptoms}等不适及时就医。`
    },
    quickInputFields: [
      {
        key: 'years',
        label: '糖尿病史年数',
        type: 'number',
        placeholder: '如：3',
        defaultValue: ''
      },
      {
        key: 'diabetesType',
        label: '糖尿病类型',
        type: 'select',
        options: [
          { label: '2型', value: '2型' },
          { label: '1型', value: '1型' },
          { label: '妊娠期', value: '妊娠期' }
        ],
        defaultValue: '2型'
      },
      {
        key: 'currentMedication',
        label: '当前用药',
        type: 'text',
        placeholder: '如：二甲双胍',
        defaultValue: ''
      },
      {
        key: 'fastingGlu',
        label: '空腹血糖',
        type: 'number',
        placeholder: '如：7.5',
        defaultValue: ''
      },
      {
        key: 'postprandialGlu',
        label: '餐后2小时血糖',
        type: 'number',
        placeholder: '如：12.5',
        defaultValue: ''
      },
      {
        key: 'hasSymptoms',
        label: '有无症状',
        type: 'select',
        options: [
          { label: '无', value: '无' },
          { label: '偶有', value: '偶有' },
          { label: '有', value: '有' }
        ],
        defaultValue: '无'
      },
      {
        key: 'followUpDays',
        label: '复诊天数',
        type: 'number',
        placeholder: '如：30',
        defaultValue: '30'
      }
    ]
  },
  {
    id: 4,
    templateNo: 'MRT004',
    name: '胃炎/胃溃疡',
    category: 'digestive',
    categoryName: '消化系统疾病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于胃炎、胃溃疡等消化系统疾病的病历记录',
    isPublic: true,
    useCount: 132,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    content: {
      chiefComplaint: '上腹痛{days}天',
      presentIllness: '患者{days}天前{inducement}出现上腹痛，为{painType}，{painLocation}，{hasRadiation}放射痛，疼痛{painPattern}发作，{hasRelationMeal}与进食相关，{hasNausea}恶心、{hasVomiting}呕吐，{hasHeartburn}反酸、烧心，{hasBloating}腹胀。自行服用{selfMedication}，效果{effect}。为进一步诊治来院。发病以来，精神{mentalStatus}，食欲{appetite}，睡眠{sleep}，大小便{bowelMovement}。',
      pastHistory: '既往{hasPastHistory}消化性溃疡病史。{hasAllergy}药物过敏史。{hasSmoking}吸烟史，{hasDrinking}饮酒史。',
      personalHistory: '个人史无特殊。',
      familyHistory: '家族中{hasFamilyHistory}类似病史。',
      physicalExamination: `体温：{temp}℃，脉搏：{pulse}次/分，呼吸：{respiration}次/分，血压：{bloodPressure}mmHg。
一般情况：神志清楚，精神{mentalStatus}，发育正常，营养{nutrition}。
皮肤黏膜：无黄染、皮疹及出血点。
淋巴结：全身浅表淋巴结未触及肿大。
头部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。
咽部：无充血，扁桃体无肿大。
颈部：软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。
胸部：胸廓对称，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心界不大，心率{pulse}次/分，律齐，各瓣膜听诊区未闻及病理性杂音。
腹部：平软，{hasTenderness}上腹部压痛，{hasReboundTenderness}反跳痛，肝脾肋下未触及，Murphy征{murphySign}，移动性浊音阴性，肠鸣音{bowelSound}正常。
脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢无水肿。
神经系统：生理反射存在，病理反射未引出。`,
      auxiliaryExamination: '{examDate}{examType}：{examResult}',
      preliminaryDiagnosis: '{diagnosis}',
      treatmentPlan: `1. 一般治疗：
   - 规律饮食，定时定量
   - 避免辛辣刺激、油腻食物
   - 戒烟限酒
   - 避免服用非甾体类抗炎药
   - 保持心情舒畅

2. 药物治疗：
   - 抑制胃酸分泌：{acidSuppression}
   - 胃黏膜保护剂：{mucosaProtection}
   - 促胃肠动力药：{prokinetics}
   - 根除幽门螺杆菌（如阳性）：{hPyloriTreatment}

3. 随诊：
   - 用药{treatmentDays}天后症状无缓解及时就医
   - 必要时行胃镜检查
   - 如有呕血、黑便等情况立即就医`
    },
    quickInputFields: [
      {
        key: 'days',
        label: '病程天数',
        type: 'number',
        placeholder: '如：5',
        defaultValue: ''
      },
      {
        key: 'painType',
        label: '疼痛性质',
        type: 'select',
        options: [
          { label: '隐痛', value: '隐痛' },
          { label: '胀痛', value: '胀痛' },
          { label: '烧灼痛', value: '烧灼痛' },
          { label: '绞痛', value: '绞痛' },
          { label: '钝痛', value: '钝痛' }
        ],
        defaultValue: '隐痛'
      },
      {
        key: 'painLocation',
        label: '疼痛部位',
        type: 'select',
        options: [
          { label: '剑突下', value: '剑突下明显' },
          { label: '左上腹', value: '左上腹为主' },
          { label: '右上腹', value: '右上腹为主' },
          { label: '脐周', value: '脐周为主' }
        ],
        defaultValue: '剑突下明显'
      },
      {
        key: 'hasNausea',
        label: '有无恶心',
        type: 'select',
        options: [
          { label: '有', value: '伴' },
          { label: '无', value: '无' }
        ],
        defaultValue: '伴'
      },
      {
        key: 'hasHeartburn',
        label: '有无反酸烧心',
        type: 'select',
        options: [
          { label: '有', value: '伴' },
          { label: '无', value: '无' }
        ],
        defaultValue: '伴'
      },
      {
        key: 'diagnosis',
        label: '初步诊断',
        type: 'select',
        options: [
          { label: '急性胃炎', value: '急性胃炎' },
          { label: '慢性胃炎', value: '慢性胃炎' },
          { label: '胃溃疡', value: '胃溃疡' },
          { label: '十二指肠溃疡', value: '十二指肠溃疡' },
          { label: '功能性消化不良', value: '功能性消化不良' }
        ],
        defaultValue: '慢性胃炎'
      },
      {
        key: 'treatmentDays',
        label: '治疗天数',
        type: 'number',
        placeholder: '如：7',
        defaultValue: '7'
      }
    ]
  },
  {
    id: 5,
    templateNo: 'MRT005',
    name: '早孕检查',
    category: 'gynecology',
    categoryName: '妇科疾病',
    doctorId: 1,
    doctorName: '张明',
    department: 'internal_medicine',
    departmentName: '内科',
    description: '适用于早孕确认、孕期检查的病历记录',
    isPublic: true,
    useCount: 98,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-04-01 00:00:00',
    content: {
      chiefComplaint: '停经{weeks}周，确认怀孕',
      presentIllness: '患者平素月经{menstrualRule}，周期{cycle}天，经期{period}天，量{menstrualVolume}，{hasDysmenorrhea}痛经。末次月经{LMP}，停经后{hasSymptoms}恶心、呕吐等早孕反应，{hasVaginalBleeding}阴道流血，{hasAbdominalPain}腹痛。自测尿妊娠试验{testResult}，今来院确认怀孕。发病以来，精神{mentalStatus}，食欲{appetite}，睡眠{sleep}，大小便正常。',
      pastHistory: '既往{hasPastHistory}特殊病史。{hasAllergy}药物过敏史。{hasPregnancyHistory}孕{gestation}产{parity}。',
      personalHistory: '个人史无特殊。',
      familyHistory: '家族中{hasFamilyHistory}遗传病史。',
      physicalExamination: `体温：{temp}℃，脉搏：{pulse}次/分，呼吸：{respiration}次/分，血压：{bloodPressure}mmHg。
一般情况：神志清楚，精神尚可，发育正常，营养{nutrition}。
皮肤黏膜：无黄染、皮疹及出血点。
淋巴结：全身浅表淋巴结未触及肿大。
头部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。
颈部：软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。
胸部：胸廓对称，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心界不大，心率{pulse}次/分，律齐，各瓣膜听诊区未闻及病理性杂音。
腹部：平软，无压痛、反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。
妇科检查：外阴{exteriorVulva}，阴道{vagina}，宫颈{cervix}，子宫{uterus}，双附件{adnexa}。
脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢无水肿。
神经系统：生理反射存在，病理反射未引出。`,
      auxiliaryExamination: '血HCG：{hCG}mIU/ml，孕酮：{progesterone}ng/ml。B超：{ultrasoundResult}',
      preliminaryDiagnosis: '宫内早孕（约{gestationalWeeks}周）',
      treatmentPlan: `1. 孕期保健指导：
   - 补充叶酸：叶酸片 0.4mg 口服 每日1次，至孕12周
   - 合理饮食，营养均衡
   - 避免接触有害物质
   - 避免剧烈运动及重体力劳动
   - 孕前3个月及孕后3个月禁止性生活

2. 定期产检：
   - 孕8周复查B超，了解胚胎发育情况
   - 孕11-13+6周行NT检查
   - 孕15-20周行唐氏筛查
   - 孕20-24周行系统超声检查
   - 孕24-28周行OGTT检查

3. 异常情况就诊：
   - 如有腹痛、阴道流血等异常情况及时就医
   - 如有剧烈呕吐、无法进食等情况及时就医`
    },
    quickInputFields: [
      {
        key: 'weeks',
        label: '停经周数',
        type: 'number',
        placeholder: '如：6',
        defaultValue: ''
      },
      {
        key: 'menstrualRule',
        label: '平素月经',
        type: 'select',
        options: [
          { label: '规律', value: '规律' },
          { label: '不规律', value: '不规律' }
        ],
        defaultValue: '规律'
      },
      {
        key: 'cycle',
        label: '月经周期',
        type: 'text',
        placeholder: '如：28-30',
        defaultValue: '28-30'
      },
      {
        key: 'LMP',
        label: '末次月经',
        type: 'text',
        placeholder: '如：2024-03-10',
        defaultValue: ''
      },
      {
        key: 'hasSymptoms',
        label: '有无早孕反应',
        type: 'select',
        options: [
          { label: '有', value: '有轻度' },
          { label: '无', value: '无明显' },
          { label: '明显', value: '有明显' }
        ],
        defaultValue: '有轻度'
      },
      {
        key: 'gestationalWeeks',
        label: '孕周',
        type: 'number',
        placeholder: '如：6',
        defaultValue: ''
      },
      {
        key: 'hCG',
        label: '血HCG值',
        type: 'number',
        placeholder: '如：15680',
        defaultValue: ''
      },
      {
        key: 'progesterone',
        label: '孕酮值',
        type: 'number',
        placeholder: '如：28',
        defaultValue: ''
      }
    ]
  }
]

export const quickInputSnippets = {
  chiefComplaint: [
    { id: 1, text: '发热{days}天', variables: ['days'] },
    { id: 2, text: '咳嗽、咳痰{days}天', variables: ['days'] },
    { id: 3, text: '腹痛{days}天', variables: ['days'] },
    { id: 4, text: '头晕{days}天', variables: ['days'] },
    { id: 5, text: '胸闷、胸痛{days}天', variables: ['days'] },
    { id: 6, text: '查体发现异常', variables: [] },
    { id: 7, text: '复诊', variables: [] },
    { id: 8, text: '健康体检', variables: [] }
  ],
  physicalExamination: [
    { id: 1, text: '一般情况：神志清楚，精神尚可，发育正常，营养中等。' },
    { id: 2, text: '皮肤黏膜：无黄染、皮疹及出血点。' },
    { id: 3, text: '淋巴结：全身浅表淋巴结未触及肿大。' },
    { id: 4, text: '头部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。' },
    { id: 5, text: '颈部：软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。' },
    { id: 6, text: '胸部：胸廓对称，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心界不大，心率{heartRate}次/分，律齐，各瓣膜听诊区未闻及病理性杂音。', variables: ['heartRate'] },
    { id: 7, text: '腹部：平软，无压痛、反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。' },
    { id: 8, text: '脊柱四肢：脊柱生理弯曲存在，四肢活动自如，双下肢无水肿。' },
    { id: 9, text: '神经系统：生理反射存在，病理反射未引出。' }
  ],
  treatmentPlan: [
    { id: 1, text: '1. 休息，多饮水，清淡饮食。' },
    { id: 2, text: '2. 对症治疗。' },
    { id: 3, text: '3. 如有加重及时就医。' },
    { id: 4, text: '4. 定期复诊。' },
    { id: 5, text: '5. 戒烟限酒。' },
    { id: 6, text: '6. 避免劳累及情绪激动。' }
  ]
}

export const getRecordTemplateCategoryName = (value) => {
  const category = medicalRecordTemplateCategories.find(item => item.value === value)
  return category ? category.name : value
}

export const getRecordTemplatesByDoctor = (doctorId, includePublic = true) => {
  let templates = medicalRecordTemplates.filter(t => t.doctorId === doctorId)
  if (includePublic) {
    const publicTemplates = medicalRecordTemplates.filter(t => t.isPublic && t.doctorId !== doctorId)
    templates = [...templates, ...publicTemplates]
  }
  return templates.sort((a, b) => b.useCount - a.useCount)
}

export const getRecordTemplatesByCategory = (category, doctorId = null) => {
  let templates = medicalRecordTemplates.filter(t => t.category === category)
  if (doctorId) {
    templates = templates.filter(t => t.doctorId === doctorId || t.isPublic)
  }
  return templates.sort((a, b) => b.useCount - a.useCount)
}

export const getPublicRecordTemplates = () => {
  return medicalRecordTemplates.filter(t => t.isPublic)
    .sort((a, b) => b.useCount - a.useCount)
}

export const getRecordTemplateById = (id) => {
  return medicalRecordTemplates.find(t => t.id === id) || null
}

export const getRecordTemplateByNo = (templateNo) => {
  return medicalRecordTemplates.find(t => t.templateNo === templateNo) || null
}

export const searchRecordTemplates = (keyword, doctorId = null) => {
  let templates = medicalRecordTemplates
  if (doctorId) {
    templates = templates.filter(t => t.doctorId === doctorId || t.isPublic)
  }
  if (!keyword) return templates
  
  const lowerKeyword = keyword.toLowerCase()
  return templates.filter(t => 
    t.name.toLowerCase().includes(lowerKeyword) ||
    t.description.toLowerCase().includes(lowerKeyword) ||
    t.categoryName.toLowerCase().includes(lowerKeyword)
  ).sort((a, b) => b.useCount - a.useCount)
}

export const incrementRecordTemplateUseCount = (templateId) => {
  const template = getRecordTemplateById(templateId)
  if (template) {
    template.useCount++
  }
}

export const fillTemplateWithQuickInput = (templateContent, quickInputValues) => {
  let content = JSON.parse(JSON.stringify(templateContent))
  
  Object.keys(content).forEach(key => {
    if (typeof content[key] === 'string') {
      Object.keys(quickInputValues).forEach(varKey => {
        const regex = new RegExp(`\\{${varKey}\\}`, 'g')
        content[key] = content[key].replace(regex, quickInputValues[varKey] || `{${varKey}}`)
      })
    }
  })
  
  return content
}

export const createMedicalRecordFromTemplate = (template, patientInfo, doctorInfo, quickInputValues = {}) => {
  const { generateRecordId, generateRecordNo } = require('./medicalRecordData')
  
  incrementRecordTemplateUseCount(template.id)
  
  const filledContent = fillTemplateWithQuickInput(template.content, quickInputValues)
  
  return {
    id: generateRecordId(),
    recordNo: generateRecordNo(),
    patientId: patientInfo.patientId || null,
    patientName: patientInfo.patientName || '',
    patientGender: patientInfo.patientGender || '男',
    patientAge: patientInfo.patientAge || null,
    patientPhone: patientInfo.patientPhone || '',
    patientIdCard: patientInfo.patientIdCard || '',
    doctorId: doctorInfo.id || template.doctorId,
    doctorName: doctorInfo.name || template.doctorName,
    department: doctorInfo.department || template.department,
    visitType: patientInfo.visitType || 'outpatient',
    visitDate: new Date().toISOString().slice(0, 10),
    chiefComplaint: filledContent.chiefComplaint,
    presentIllness: filledContent.presentIllness,
    pastHistory: filledContent.pastHistory,
    personalHistory: filledContent.personalHistory,
    familyHistory: filledContent.familyHistory,
    physicalExamination: filledContent.physicalExamination,
    auxiliaryExamination: filledContent.auxiliaryExamination,
    preliminaryDiagnosis: filledContent.preliminaryDiagnosis,
    treatmentPlan: filledContent.treatmentPlan,
    prescription: [],
    status: 'draft',
    createTime: new Date().toLocaleString('zh-CN'),
    updateTime: new Date().toLocaleString('zh-CN')
  }
}

let templateIdCounter = medicalRecordTemplates.length

export const generateRecordTemplateId = () => {
  templateIdCounter++
  return templateIdCounter
}

export const generateRecordTemplateNo = () => {
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `MRT${random}`
}

export const getMockMedicalRecordTemplates = () => [...medicalRecordTemplates]
export const getMockMedicalRecordTemplateCategories = () => [...medicalRecordTemplateCategories]
export const getMockQuickInputSnippets = () => JSON.parse(JSON.stringify(quickInputSnippets))
