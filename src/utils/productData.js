export const products = [
  {
    id: 1,
    name: '感冒灵颗粒',
    category: '感冒药',
    price: 25.5,
    originalPrice: 35.0,
    stock: 100,
    sales: 256,
    status: 'on',
    description: '用于感冒引起的头痛、发热、鼻塞、流涕、咽痛等症状。',
    specification: '10g×10袋',
    manufacturer: '某药业集团股份有限公司',
    dosage: '开水冲服，一次1袋，一日3次。',
    precautions: '忌烟、酒及辛辣、生冷、油腻食物。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medicine%20box%20cold%20remedy&image_size=square'
  },
  {
    id: 2,
    name: '阿莫西林胶囊',
    category: '抗生素',
    price: 45.0,
    originalPrice: 58.0,
    stock: 80,
    sales: 189,
    status: 'on',
    description: '用于敏感菌所致的感染，如呼吸道感染、泌尿道感染等。',
    specification: '0.25g×24粒',
    manufacturer: '某制药有限公司',
    dosage: '口服，成人一次0.5g，每6-8小时1次。',
    precautions: '青霉素过敏及青霉素皮肤试验阳性患者禁用。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=antibiotic%20capsule%20box&image_size=square'
  },
  {
    id: 3,
    name: '布洛芬缓释胶囊',
    category: '止痛药',
    price: 38.0,
    originalPrice: 48.0,
    stock: 0,
    sales: 156,
    status: 'off',
    description: '用于缓解轻至中度疼痛，如头痛、关节痛、牙痛等。',
    specification: '0.3g×20粒',
    manufacturer: '某药业有限公司',
    dosage: '口服，成人一次1粒，一日2次（早晚各一次）。',
    precautions: '对其他非甾体抗炎药过敏者禁用。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pain%20relief%20capsule%20box&image_size=square'
  },
  {
    id: 4,
    name: '复合维生素B片',
    category: '维生素',
    price: 18.5,
    originalPrice: 25.0,
    stock: 200,
    sales: 89,
    status: 'on',
    description: '用于预防和治疗B族维生素缺乏所致的营养不良等。',
    specification: '100片',
    manufacturer: '某药业集团股份有限公司',
    dosage: '口服，成人一次1-3片，一日3次。',
    precautions: '大剂量服用可出现烦躁、疲倦、食欲减退等。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vitamin%20b%20tablet%20bottle&image_size=square'
  },
  {
    id: 5,
    name: '奥美拉唑肠溶胶囊',
    category: '消化系统',
    price: 68.0,
    originalPrice: 85.0,
    stock: 50,
    sales: 234,
    status: 'on',
    description: '用于胃溃疡、十二指肠溃疡、应激性溃疡等。',
    specification: '20mg×14粒',
    manufacturer: '某制药有限公司',
    dosage: '口服，不可咀嚼。一次20mg，一日1-2次。',
    precautions: '对本品过敏者、严重肾功能不全者及婴幼儿禁用。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stomach%20medicine%20box&image_size=square'
  },
  {
    id: 6,
    name: '克林霉素凝胶',
    category: '皮肤用药',
    price: 32.0,
    originalPrice: 42.0,
    stock: 120,
    sales: 145,
    status: 'on',
    description: '用于治疗痤疮等皮肤感染。',
    specification: '10g',
    manufacturer: '某药业有限公司',
    dosage: '外用，一日2次。',
    precautions: '对克林霉素或林可霉素过敏者禁用。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=skin%20cream%20tube&image_size=square'
  },
  {
    id: 7,
    name: '盐酸氨溴索口服溶液',
    category: '呼吸系统',
    price: 28.0,
    originalPrice: 36.0,
    stock: 90,
    sales: 178,
    status: 'on',
    description: '用于急、慢性支气管炎引起的痰液粘稠、咳痰困难。',
    specification: '100ml:300mg',
    manufacturer: '某药业集团股份有限公司',
    dosage: '口服，成人及12岁以上的儿童：通常在治疗的最初2-3天，一次10ml，一日3次；然后减少为一次10ml，一日2次。',
    precautions: '对氨溴索过敏者禁用。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cough%20syrup%20bottle&image_size=square'
  },
  {
    id: 8,
    name: '碳酸钙D3片',
    category: '维生素',
    price: 58.0,
    originalPrice: 72.0,
    stock: 150,
    sales: 267,
    status: 'on',
    description: '用于妊娠和哺乳期妇女、更年期妇女、老年人等的钙补充剂。',
    specification: '60片',
    manufacturer: '某制药有限公司',
    dosage: '口服。一次1片，一日1-2次。',
    precautions: '高钙血症、高尿酸血症禁用。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=calcium%20tablet%20bottle&image_size=square'
  }
]

export const productCategories = [
  { id: 1, name: '全部', value: '' },
  { id: 2, name: '感冒药', value: '感冒药' },
  { id: 3, name: '抗生素', value: '抗生素' },
  { id: 4, name: '止痛药', value: '止痛药' },
  { id: 5, name: '维生素', value: '维生素' },
  { id: 6, name: '皮肤用药', value: '皮肤用药' },
  { id: 7, name: '消化系统', value: '消化系统' },
  { id: 8, name: '呼吸系统', value: '呼吸系统' }
]

export const getProducts = (options = {}) => {
  let result = [...products]
  
  if (options.category) {
    result = result.filter(p => p.category === options.category)
  }
  
  if (options.keyword) {
    const keyword = options.keyword.toLowerCase()
    result = result.filter(p => 
      p.name.toLowerCase().includes(keyword) ||
      p.description.toLowerCase().includes(keyword)
    )
  }
  
  if (options.status) {
    result = result.filter(p => p.status === options.status)
  }
  
  return result
}

export const getProductById = (id) => {
  return products.find(p => p.id === id) || null
}

let productIdCounter = products.length

export const generateProductId = () => {
  productIdCounter++
  return productIdCounter
}
