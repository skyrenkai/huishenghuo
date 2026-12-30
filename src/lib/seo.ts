// 搜索引擎（Google 等）用到的设置

// 网站正式地址。所有"规范网址"（canonical）、网站地图都用这个，
// 避免 Google 把 vercel.app 等其他地址当成另一个网站。
export const SITE = 'https://www.huishenghuous.com'

// Google Search Console 验证码（在 Search Console 选"HTML 标记"方式时给的 content 值）
export const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || ''

// 各板块在搜索结果里显示的标题和简介：写上大家实际会搜的词（达拉斯、DFW、找工作、租房……）
export const CATEGORY_SEO: Record<string, { title: string; description: string }> = {
  house: {
    title: '达拉斯租房｜达拉斯买房 · DFW华人房屋出租出售',
    description: '达拉斯（DFW）华人租房、合租、房屋出租出售信息：Plano、Frisco、Richardson、Carrollton、Irving 等地房源，免费发布，联系方式直接看。',
  },
  job: {
    title: '达拉斯招聘｜达拉斯找工作 · DFW华人招聘求职',
    description: '达拉斯招聘、找工作信息，DFW 华人招聘求职：餐馆、仓库、办公室、家政、美甲按摩等工作，每天更新，免费发布招聘。',
  },
  used: {
    title: '达拉斯二手买卖｜DFW华人二手闲置',
    description: '达拉斯（DFW）华人二手闲置交易：家具、家电、电子产品、母婴用品，搬家出售、免费送，同城自取。',
  },
  car: {
    title: '达拉斯二手车｜DFW华人汽车买卖租车',
    description: '达拉斯（DFW）华人二手车买卖、求购、租车信息，车主直接联系，免费发布。',
  },
  ride: {
    title: '达拉斯顺风车｜DFW拼车、机场接送',
    description: '达拉斯（DFW）华人顺风车、拼车、DFW 和 Love Field 机场接送，达拉斯往返休斯顿、奥斯汀。',
  },
  biz: {
    title: '达拉斯生意转让｜DFW餐馆店铺转让',
    description: '达拉斯（DFW）餐馆、奶茶店、美甲店、按摩店等店铺转让、求购和寻找合伙人信息。',
  },
  service: {
    title: '达拉斯本地服务｜DFW华人装修搬家保险会计',
    description: '达拉斯（DFW）华人本地服务：装修维修、搬家、家政保洁、接送机、保险、会计报税、地产经纪、贷款、医生牙医。',
  },
  help: {
    title: '达拉斯打听求助｜DFW华人问答推荐',
    description: '在达拉斯（DFW）生活的问题，问问本地华人：求推荐、打听消息、求助。',
  },
  social: {
    title: '达拉斯华人交友活动｜DFW找搭子',
    description: '达拉斯（DFW）华人同城活动、找搭子、交友信息。',
  },
  deal: {
    title: '达拉斯优惠信息｜DFW华人餐馆超市折扣',
    description: '达拉斯（DFW）华人餐馆优惠、超市特价、商家折扣信息。',
  },
  fun: {
    title: '达拉斯吃喝玩乐｜DFW美食探店、周末去哪玩',
    description: '达拉斯（DFW）美食推荐、探店、周末好去处和活动。',
  },
  news: {
    title: '达拉斯本地新闻｜DFW华人资讯',
    description: '达拉斯（DFW）本地新闻和华人社区资讯。',
  },
}
