// 模拟数据。时间都相对“现在”生成，所以任何一天打开 demo 都不会过期。
const DAY = 864e5;
const at = (days, h = 9, m = 0) => {
  const d = new Date(Date.now() - days * DAY);
  d.setHours(h, m, 0, 0);
  return Math.min(d.getTime(), Date.now() - 6e4);
};
const future = (days, h = 18, m = 0) => {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
let seq = 0;
const uid = (p) => `${p}${++seq}`;
const photo = (art) => ({ id: uid('m'), type: 'photo', art, status: 'done' });
const video = (art) => ({ id: uid('m'), type: 'video', art, status: 'done' });
const docFile = (name) => ({ id: uid('m'), type: 'file', name, status: 'done' });

const RECORD_SEEDS = [
  ['第一次自己系好了鞋带，左边有点松，右边很漂亮。她说明天要教弟弟。', ['slide', 'leaf']],
  ['睡前自己挑了绘本，把小熊的故事讲给我们听，中间还加了一只恐龙。', ['night', 'reading', 'blocks']],
  ['今天尝了一口西兰花，表情很丰富，最后还是吃完了。', ['lunch']],
  ['周末去公园捡叶子，按颜色排成了一条小路。', ['leaf', 'garden', 'slide', 'paint']],
  ['画了一张全家福，每个人的手都特别大，因为“要抱抱”。', ['paint']],
  ['在客厅开了一场小小音乐会，观众是六个毛绒玩具。', ['v:music', 'music']],
  ['种下的小豆子发芽了，每天早上都要去说早安。', ['garden', 'leaf']],
  ['搭了一座很高的塔，倒了三次，第四次成功了。', ['blocks', 'v:blocks']],
  ['主动把滑梯让给了更小的小朋友，回家路上一直在说这件事。', ['slide']],
  ['今天学会了自己洗袖子上的颜料，水花比颜料多。', []],
  ['给外婆打电话，唱了幼儿园新学的歌。', ['music']],
  ['一起做了水果沙拉，负责把香蕉切成“月亮”。', ['lunch', 'reading']],
];

function makeRecords(child, count) {
  return Array.from({ length: count }, (_, i) => {
    const [text, media] = RECORD_SEEDS[i % RECORD_SEEDS.length];
    return {
      id: uid('r'), child, text, fav: i % 5 === 1, status: 'published', deletedAt: null,
      media: media.map((a) => (a.startsWith('v:') ? video(a.slice(2)) : photo(a))),
      happenedAt: at(i * 3 + 1, 18, (i * 7) % 60), savedAt: at(i * 3, 20 + (i % 3), (i * 11) % 60),
    };
  });
}

function makeSchool(child, name, cls) {
  const article = (o) => ({ id: uid('a'), child, ...o });
  return {
    notices: [
      article({ title: '冬季入园时间调整', at: at(0, 8, 20), art: 'slide', body: [`${cls}的家长朋友们，天气转冷，入园时间调整为 08:10 至 08:50，早餐相应顺延到 08:50。`, '请给孩子准备一件方便穿脱的外套，并在衣领处写好姓名。', '如果当天会晚到，提前告诉班级老师就好，不用着急。'] }),
      article({ title: '家长开放日活动安排', at: at(2, 16, 5), art: 'reading', body: ['下周五上午 09:30 至 11:00 是家长开放日，欢迎来班级看看孩子的一天。', '每个家庭可以来一到两位家人。到园后在门厅签到，由老师带到教室。'] }),
      article({ title: '本月体检结果已发放', at: at(5, 11, 30), art: 'garden', body: ['体检结果已装入孩子的小书包，请查收。', '有疑问可以在接送时与保健老师聊一聊。'] }),
      article({ title: '玩具分享日提醒', at: at(9, 15, 0), art: 'blocks', body: ['周三是玩具分享日，可以带一件愿意和朋友一起玩的玩具。', '请不要带有尖角或很小零件的玩具。'] }),
    ],
    courses: [
      article({ title: '颜色变变变', sub: '艺术领域 · 40 分钟', at: at(0, 10, 0), art: 'paint', body: ['孩子们把红、黄、蓝三种颜料两两混合，记录自己变出了什么颜色。', '在家可以试试：用透明杯装上彩色的水，一起猜猜混合后的颜色。'] }),
      article({ title: '小种子去旅行', sub: '科学领域 · 30 分钟', at: at(1, 10, 0), art: 'garden', body: ['我们观察了蒲公英、苍耳和豆荚，聊了聊种子怎样离开妈妈。', '在家可以试试：散步时找一找路边的种子。'] }),
      article({ title: '咚咚哒节奏游戏', sub: '音乐活动 · 25 分钟', at: at(2, 10, 0), art: 'music', body: ['用小鼓和拍手模仿下雨、走路和小马跑的声音。', '在家可以试试：用两把勺子接一段节奏。'] }),
      article({ title: '一起搭一座桥', sub: '建构活动 · 40 分钟', at: at(4, 10, 0), art: 'blocks', body: ['孩子们分组搭桥，再让小汽车开过去检验。', '在家可以试试：用书和纸搭一座能放下苹果的桥。'] }),
    ],
    activities: [
      article({ title: '落叶拼贴画展', at: at(1, 15, 20), art: 'leaf', media: ['leaf', 'paint', 'garden'], body: [`${cls}用捡来的落叶做了一面拼贴墙，有狐狸、房子和一条很长的鱼。`] }),
      article({ title: '小小种植日', at: at(3, 14, 40), art: 'garden', media: ['garden', 'leaf'], body: ['大家给菜地松土、浇水，每个人都有一棵自己照顾的小苗。'] }),
      article({ title: '户外大循环', at: at(6, 10, 30), art: 'slide', media: ['slide', 'blocks', 'music'], body: ['滑梯、平衡木和跳圈连成了一条路线，孩子们按自己的节奏完成。'] }),
    ],
    photos: [
      ['paint', '专心调颜色', true, true], ['blocks', '和朋友一起搭塔', true, true], ['garden', '给小苗浇水', true, false],
      ['reading', '安静的阅读角', false, false], ['lunch', '今天吃光光', true, true], ['v:music', '咚咚哒小乐队', true, false],
      ['slide', '滑下来啦', true, true], ['leaf', '找到一片大叶子', false, false], ['night', '午睡时间', true, false],
    ].map(([a, caption, canView, canDownload], i) => ({
      ...(a.startsWith('v:') ? video(a.slice(2)) : photo(a)), child, caption, canView, canDownload, fav: i === 1, at: at(Math.floor(i / 3), 15 - (i % 3), 12),
    })),
    reports: [
      { id: uid('p'), child, title: '本月成长观察', teacher: '小林老师', at: at(2, 17, 10), art: 'reading', media: [photo('reading'), photo('blocks'), video('music')],
        text: `${name}这个月更愿意在小组里表达想法。搭桥时，${name}先看了一会儿，然后提出“把下面垫宽一点”，大家试过之后桥真的稳了。`,
        dims: [['语言表达', 3, '能用完整的句子说明自己的想法'], ['社会交往', 2, '开始尝试邀请同伴一起玩'], ['动手探索', 3, '遇到问题愿意换一种方法再试'], ['生活自理', 2, '能自己穿外套，拉链偶尔需要帮忙']],
        advice: '在家可以多问“你是怎么想到的”。先听完，再一起试一试，不用急着给出答案。' },
      { id: uid('p'), child, title: '艺术活动观察', teacher: '小周老师', at: at(20, 16, 30), art: 'paint', media: [photo('paint')],
        text: `${name}在调色时很专注，会给每种新颜色取名字，比如“太阳睡觉的颜色”。`,
        dims: [['艺术表现', 3, '乐于用颜色表达感受'], ['专注程度', 2, '能持续投入约十五分钟']],
        advice: '可以在家留一个不怕弄脏的小角落，让画画随时发生。' },
    ],
  };
}

function makeTasks(child, name, cls) {
  return [
    {
      id: uid('t'), child, title: '亲子秋叶拼贴画材料准备', teacher: '小林老师', cls, publishedAt: at(2, 16, 30),
      dueAt: future(1, 20, 0), status: 'todo', art: 'leaf',
      desc: `请和${name}一起在户外捡拾 5 至 8 片不同形状的落叶，压平晾干后拍照上传，周四带到班级一起做拼贴墙。`,
      steps: ['和孩子一起观察落叶的颜色和形状', '用厚书压平一晚，避免碎裂', '拍照上传成品材料，方便老师提前分组'],
      note: '注意避开马路边捡拾，捡完后记得洗手。',
      attachments: [photo('leaf'), docFile('落叶拼贴示例参考.pdf')],
      supplementNote: '',
      submissions: [],
    },
    {
      id: uid('t'), child, title: '家庭阅读 10 分钟打卡', teacher: '小周老师', cls, publishedAt: at(4, 17, 0),
      dueAt: future(2, 21, 0), status: 'supplement', art: 'reading',
      desc: '选一本孩子喜欢的绘本共读 10 分钟，记录孩子最喜欢的一页和他说的一句话。',
      steps: ['由孩子自主挑选绘本', '共读结束后聊聊最喜欢的角色', '上传文字感受和一张共读照片'],
      note: '不追求认字，重在轻松陪伴。',
      attachments: [photo('reading'), video('reading')],
      supplementNote: '收到文字啦！方便的话再补一张绘本封面或共读小照片，周五班级展示要用哦。',
      submissions: [
        { id: uid('s'), at: at(1, 20, 15), overdue: false, text: `${name}挑了《小熊和月亮》，说想给月亮盖被子。`, media: [] },
      ],
    },
    {
      id: uid('t'), child, title: '冬季安全穿衣小练习', teacher: '小林老师', cls, publishedAt: at(6, 15, 0),
      dueAt: at(1, 18, 0), status: 'todo', art: 'slide',
      desc: '在家练习自己穿脱拉链外套，记录孩子独立完成的过程或遇到的困难，方便老师在园针对性鼓励。',
      steps: ['准备一件平时常穿的拉链外套', '先让孩子自己尝试，卡住时再轻声提示', '拍照或录一小段短视频提交'],
      note: '已超过截止时间，仍可继续提交。',
      attachments: [photo('slide')],
      supplementNote: '',
      submissions: [],
    },
    {
      id: uid('t'), child, title: '“我的小豆子”观察日记', teacher: '小周老师', cls, publishedAt: at(7, 14, 20),
      dueAt: future(4, 20, 0), status: 'viewed', art: 'garden',
      desc: '给班级带回的小豆子浇水并观察发芽情况，上传一张近照。',
      steps: ['每天早晚观察一次湿润度', '让孩子用自己的话形容豆芽的样子'],
      note: '不要放太多水，盖住豆子底部即可。',
      attachments: [photo('garden')],
      supplementNote: '',
      submissions: [
        { id: uid('s'), at: at(2, 19, 10), overdue: false, text: '第三天冒出小白芽啦，孩子兴奋得一直拍手。', media: [photo('garden')] },
      ],
    },
    {
      id: uid('t'), child, title: '家庭美食小帮手', teacher: '小林老师', cls, publishedAt: at(12, 16, 0),
      dueAt: at(5, 20, 0), status: 'done', art: 'lunch',
      desc: '周末让孩子参与洗菜、摆碗筷或做水果沙拉，体验劳动的快乐。',
      steps: ['选择安全、孩子力所能及的环节', '完成后给孩子一个大大的拥抱'],
      note: '远离刀具和热锅。',
      attachments: [photo('lunch')],
      supplementNote: '',
      submissions: [
        { id: uid('s'), at: at(6, 18, 40), overdue: false, text: '帮忙洗了小番茄，还把筷子摆得整整齐齐。', media: [photo('lunch')] },
      ],
    },
  ];
}

const GAMES = [
  {
    id: 'g1', title: '颜色侦探大搜索', cat: '观察探索', age: '3-5 岁', ageKey: '3-5', duration: '10 分钟', people: '2-3 人',
    level: '轻松', teacherPick: true, art: 'paint', goal: '观察力与色彩认知',
    materials: ['家里常见的彩色物品（无需额外购买）'],
    steps: ['家长说出一种颜色，例如“暖暖的黄色”。', '和孩子一起在客厅找出 3 件这种颜色的物品。', '轮流当“出题官”，让孩子来考考家长。'],
    guide: '孩子找错颜色时，先肯定他找到了特别的东西，再一起对比看看像什么颜色。',
    variants: ['进阶玩法：加上形状限制，比如“红色的圆形”。', '户外版：散步时在小区里寻找不同颜色的树叶。'],
    safety: '避开高处和易碎物品，只在安全区域内寻找。',
    template: '【亲子小游戏：颜色侦探大搜索】\n孩子参与情况：很积极地当了小侦探\n互动过程：我们一起在客厅找出了黄色和绿色的东西\n孩子表达/表现：\n家长观察与感受：',
  },
  {
    id: 'g2', title: '小动物走一走', cat: '动作模仿', age: '2-4 岁', ageKey: '2-4', duration: '15 分钟', people: '2 人',
    level: '轻松', teacherPick: true, art: 'slide', goal: '大运动与身体协调',
    materials: ['空旷的客厅地面或爬行垫'],
    steps: ['家长说一种小动物，比如“小青蛙”“大象”“企鹅”。', '一起模仿它的走路姿势，从沙发走到门口。', '可以放一段轻快的音乐，音乐停就定住不动。'],
    guide: '家长动作夸张一点，孩子会笑得很开心，也更愿意跟着动起来。',
    variants: ['加上动物叫声，变成“动物游行队”。'],
    safety: '提前移开地上的硬质玩具，避免奔跑滑倒。',
    template: '【亲子小游戏：小动物走一走】\n孩子参与情况：\n互动过程：一起模仿了小青蛙和大象走路\n孩子表达/表现：\n家长观察与感受：',
  },
  {
    id: 'g3', title: '故事接龙小剧场', cat: '语言表达', age: '4-6 岁', ageKey: '4-6', duration: '15 分钟', people: '2-4 人',
    level: '适中', teacherPick: false, art: 'reading', goal: '语言组织与想象力',
    materials: ['2-3 个手边的小玩具或毛绒玩偶'],
    steps: ['各自挑一个玩具当主角。', '家长先说第一句：“有一天，小熊在门口捡到一把发光的钥匙……”', '轮流每人接一句话，把故事编完。'],
    guide: '不管孩子接出多天马行空的剧情，都顺着说“哇，然后呢？”，保护表达欲。',
    variants: ['睡前关灯版：只用声音讲故事，帮助安静入睡。'],
    safety: '选择无尖角、不易脱落小零件的玩具。',
    template: '【亲子小游戏：故事接龙小剧场】\n孩子参与情况：\n互动过程：用小熊玩偶编了一个新故事\n孩子表达/表现：\n家长观察与感受：',
  },
  {
    id: 'g4', title: '厨房里的数一数', cat: '数学认知', age: '3-6 岁', ageKey: '3-5', duration: '10 分钟', people: '2 人',
    level: '轻松', teacherPick: false, art: 'lunch', goal: '数感与分类思维',
    materials: ['水果、勺子或干净的豆子若干'],
    steps: ['把水果按大小排排队，数一数一共有几个。', '玩“分一分”：给爸爸妈妈和自己每人分同样多的葡萄。', '比一比哪一盘更多，多几个。'],
    guide: '用实物触摸点数比背数字更有效，答错也没关系，一起重新数一遍就好。',
    variants: ['超市采购版：请孩子帮忙拿 3 个苹果放进袋子。'],
    safety: '使用小颗食物时家长全程看护，避免边玩边跑。',
    template: '【亲子小游戏：厨房里的数一数】\n孩子参与情况：\n互动过程：一起给水果排队、分盘子\n孩子表达/表现：\n家长观察与感受：',
  },
  {
    id: 'g5', title: '节奏拍拍乐', cat: '艺术创造', age: '2-5 岁', ageKey: '2-4', duration: '10 分钟', people: '2-3 人',
    level: '轻松', teacherPick: true, art: 'music', goal: '节奏感与专注聆听',
    materials: ['两把木勺、纸杯或直接拍手'],
    steps: ['家长先拍一段简单节奏（如：拍、拍、拍拍拍）。', '孩子像小回声一样跟着拍出来。', '交换角色，让孩子编节奏，家长来学。'],
    guide: '从 3 拍开始慢慢增加，孩子当“小老师”时会特别有成就感。',
    variants: ['快慢变化：像小乌龟一样慢拍，像小兔子一样快拍。'],
    safety: '使用圆润无毛刺的木勺或纸杯。',
    template: '【亲子小游戏：节奏拍拍乐】\n孩子参与情况：\n互动过程：轮流当小老师拍节奏\n孩子表达/表现：\n家长观察与感受：',
  },
  {
    id: 'g6', title: '为什么小问答', cat: '亲子问答', age: '4-6 岁', ageKey: '4-6', duration: '10 分钟', people: '2 人',
    level: '适中', teacherPick: false, art: 'night', goal: '好奇心与逻辑表达',
    materials: ['无需材料，散步或睡前都能玩'],
    steps: ['互相提 3 个“如果……”的问题，比如“如果云朵可以吃，会是什么味道？”。', '认真听完对方的回答，再追问一个小问题。'],
    guide: '没有标准答案，重点是陪伴孩子把脑海里的画面说出来。',
    variants: ['画下来：选一个最喜欢的回答，第二天画成小画。'],
    safety: '轻松聊天场景，注意睡前不过度兴奋。',
    template: '【亲子小游戏：为什么小问答】\n孩子参与情况：\n互动过程：聊了几个有趣的小问题\n孩子表达/表现：\n家长观察与感受：',
  },
];

const COURSES = [
  {
    id: 'cr1', type: 'free', dir: '语言表达', title: '绘本共读的 5 个轻松方法', age: '3-6 岁', price: 0,
    lessons: 4, duration: '共 32 分钟', provider: '向阳教研室', teacher: '林晓晴老师', art: 'reading',
    desc: '不用背词、不用考问，用孩子喜欢的方式把每天 10 分钟变成最放松的亲子时光。',
    goals: ['掌握不同年龄段的选书小技巧', '学会用开放式提问引发孩子表达', '把绘本故事延伸到日常对话'],
    chapters: [
      { id: 'ch1', title: '第 1 节：孩子总只看同一本书怎么办', dur: '08:15' },
      { id: 'ch2', title: '第 2 节：指读、提问还是安静听', dur: '07:40' },
      { id: 'ch3', title: '第 3 节：用声音和表情演出来', dur: '08:50' },
      { id: 'ch4', title: '第 4 节：读完后的三句暖心收尾', dur: '07:20' },
    ],
    quiz: [
      { q: '共读绘本时，哪种互动方式更适合保护孩子的表达欲？', opts: ['每页都考孩子认几个字', '顺着孩子的关注点聊“你觉得小熊在想什么”', '严格要求孩子必须从头读到尾'], ans: 1 },
      { q: '孩子反复要求讲同一本绘本，通常说明什么？', opts: ['孩子在熟悉的故事里获得安全感与掌控感', '孩子记性不好', '这本书太难了'], ans: 0 },
    ],
  },
  {
    id: 'cr2', type: 'trial', dir: '艺术启蒙', title: '小小色彩创意涂鸦体验课', age: '3-5 岁', price: 0,
    lessons: 1, duration: '45 分钟线下/线上体验', provider: '彩虹树儿童美育馆', teacher: '苏安老师', art: 'paint',
    externalUrl: 'https://example.org/rainbow-art-booking',
    desc: '通过手指画、海绵拓印与自然色彩游戏，引导孩子大胆表达对颜色的感受。',
    goals: ['认识三原色混合变化', '在无评判氛围中自由创作', '完成一幅可带回家的绘本风小画'],
    chapters: [{ id: 'ch1', title: '体验课：暖暖的太阳与会跳舞的颜料', dur: '45:00' }],
    quiz: [],
  },
  {
    id: 'cr3', type: 'paid', dir: '数学思维', title: '生活中的趣味数感启蒙课', age: '3-6 岁', price: 99,
    lessons: 6, duration: '共 60 分钟', provider: '小种子早教工坊', teacher: '陈明宇老师', art: 'blocks',
    desc: '把数数、分类、空间方位融进积木、水果和绘本里，让孩子在玩中自然建立数感。',
    goals: ['理解数量守恒与对应关系', '用积木和生活物品感知空间与图形', '每周 2 次、每次 10 分钟的家庭陪玩方案'],
    notice: '购买后课程权益仅归属所选孩子，支持小程序内录播学习与断点续播。',
    chapters: [
      { id: 'ch1', title: '第 1 节：唱数不等于懂数，从一一对应开始', dur: '09:30' },
      { id: 'ch2', title: '第 2 节：分类与配对，帮袜子找朋友', dur: '10:15' },
      { id: 'ch3', title: '第 3 节：比高矮与长短，生活里的测量', dur: '10:00' },
      { id: 'ch4', title: '第 4 节：积木里的对称与空间感', dur: '11:20' },
      { id: 'ch5', title: '第 5 节：规律小火车，发现身边的秩序', dur: '09:40' },
      { id: 'ch6', title: '第 6 节：家庭数感游戏一周安排', dur: '09:15' },
    ],
    quiz: [
      { q: '帮孩子建立“一一对应”概念，最适合的日常活动是？', opts: ['背诵 1 到 100', '给家里每个人摆一双筷子和一个碗', '抄写数字 1 到 10'], ans: 1 },
      { q: '在积木游戏中，哪种引导更有助于空间思维？', opts: ['直接帮孩子搭好', '聊聊“大积木放下面为什么更稳”', '只允许按图纸搭'], ans: 1 },
    ],
  },
  {
    id: 'cr4', type: 'paid', dir: '科学探索', title: '阳台上的小小自然实验室', age: '4-6 岁', price: 129,
    lessons: 5, duration: '共 50 分钟', provider: '向阳自然学堂', teacher: '周禾老师', art: 'garden',
    desc: '5 个用厨房和阳台常见材料就能完成的亲子小实验，陪孩子观察植物、水与光。',
    goals: ['激发好奇心与观察记录习惯', '学会“猜一猜—试一试—看一看”的探索步骤'],
    notice: '购买后课程权益仅归属所选孩子，支持小程序内录播学习与课后练习。',
    chapters: [
      { id: 'ch1', title: '第 1 节：小豆子喝水变身记', dur: '09:40' },
      { id: 'ch2', title: '第 2 节：会爬楼梯的彩色水', dur: '10:10' },
      { id: 'ch3', title: '第 3 节：影子的长短秘密', dur: '09:50' },
      { id: 'ch4', title: '第 4 节：沉下去还是浮起来', dur: '10:20' },
      { id: 'ch5', title: '第 5 节：做一本自己的自然观察本', dur: '10:00' },
    ],
    quiz: [
      { q: '陪孩子做家庭小实验时，最重要的是哪一步？', opts: ['先让孩子猜一猜会发生什么', '立刻告诉孩子科学原理', '实验必须一次成功'], ans: 0 },
    ],
  },
  {
    id: 'cr5', type: 'free', dir: '运动体能', title: '客厅 10 分钟亲子体能操', age: '2-5 岁', price: 0,
    lessons: 3, duration: '共 24 分钟', provider: '向阳教研室', teacher: '阿乐老师', art: 'slide',
    desc: '雨天不出门也能释放精力，专为小空间设计的低冲击、趣味动作跟练。',
    goals: ['锻炼平衡感与核心力量', '在轻松互动中释放多余精力'],
    chapters: [
      { id: 'ch1', title: '第 1 节：热身小动物伸懒腰', dur: '07:30' },
      { id: 'ch2', title: '第 2 节：枕头小桥平衡走', dur: '08:20' },
      { id: 'ch3', title: '第 3 节：睡前放松呼吸操', dur: '08:10' },
    ],
    quiz: [],
  },
  {
    id: 'cr6', type: 'trial', dir: '语言表达', title: '故事小主播表达体验课', age: '4-6 岁', price: 0,
    lessons: 1, duration: '40 分钟小班体验', provider: '朵朵声绘故事馆', teacher: '麦芽老师', art: 'music',
    externalUrl: '',
    desc: '通过声音模仿与绘本角色扮演，帮助害羞的孩子在轻松氛围中开口讲故事。',
    goals: ['敢于在 3-5 人小圈子里发声', '练习用完整句子描述画面'],
    chapters: [{ id: 'ch1', title: '体验课：我是故事小主播', dur: '40:00' }],
    quiz: [],
  },
];

function makeMessages(child, name, school) {
  const linked = [
    ['school', '家园协作：截止前 1 天提醒', `“亲子秋叶拼贴画材料准备”明天截止，记得和${name}一起完成哦。`, ['tasks'], 0, 9, 0],
    ['school', '家园协作：老师建议补充内容', '“家庭阅读 10 分钟打卡”需要补充一张绘本或共读照片。', ['tasks'], 0, 8, 30],
    ['school', school.notices[0].title, '入园时间有小调整，点开看看新的安排。', ['article', 'notices', school.notices[0].id], 0, 8, 21],
    ['growth', '新的成长观察报告', `老师为${name}写了一份新的观察报告。`, ['report', school.reports[0].id], 2, 17, 11],
    ['school', school.notices[1].title, '下周五上午，欢迎来班级看看。', ['article', 'notices', school.notices[1].id], 2, 16, 6],
    ['growth', '今天有新照片', `${name}有新的在园照片，去看看吧。`, ['photos'], 3, 15, 30],
    ['system', '有人申请加入家庭', '爷爷通过邀请链接提交了加入申请，请主账号确认。', null, 4, 12, 0],
  ];
  const older = Array.from({ length: 11 }, (_, i) => [
    ['school', 'growth', 'system'][i % 3], ['每周食谱已更新', '活动墙有新内容', '服务维护完成'][i % 3],
    ['新一周的食谱已经发布，可以在每日食谱里查看。', '班级发布了新的活动记录。', '系统维护已完成，所有内容可正常查看。'][i % 3],
    [['meals'], ['articles', 'activities'], null][i % 3], 6 + i * 2, 10, i * 5]);
  return [...linked, ...older].map(([cat, title, body, link, d, h, m], i) => ({ id: uid('g'), child, cat, title, body, link, at: at(d, h, m), read: i > 3 }));
}

const MEALS = [
  [['早餐', '南瓜小米粥、鸡蛋羹'], ['上午点心', '温牛奶、小饼干'], ['午餐', '番茄牛腩、清炒西兰花、米饭'], ['下午点心', '苹果片、酸奶']],
  [['早餐', '青菜瘦肉粥、奶香馒头'], ['上午点心', '温牛奶、香蕉'], ['午餐', '香菇蒸鸡、胡萝卜丝、米饭'], ['下午点心', '红枣银耳羹']],
  [['早餐', '鲜虾小馄饨'], ['上午点心', '豆浆、全麦面包'], ['午餐', '清蒸鳕鱼、上汤娃娃菜、米饭'], ['下午点心', '橙子、小蛋糕']],
  [['早餐', '山药粥、肉末花卷'], ['上午点心', '温牛奶、蓝莓'], ['午餐', '土豆烧排骨、蒜香菠菜、米饭'], ['下午点心', '玉米段、梨片']],
  [['早餐', '番茄鸡蛋面'], ['上午点心', '酸奶、坚果碎'], ['午餐', '彩椒牛柳、冬瓜汤、米饭'], ['下午点心', '紫薯球、火龙果']],
];

const DOCS = {
  privacy: ['隐私政策', ['孩子的个人信息、照片和观察报告，只对孩子的家庭开放。', '每张在园照片都单独设置查看和下载权限，小程序会按授权结果展示。', '家庭成员被移除后会立即失去线上访问权限。已经保存到对方手机里的内容无法远程收回。', '回收站中的记录保留 30 天，到期自动永久删除。']],
  terms: ['用户协议', ['本小程序供幼儿家长及经主账号授权的家庭成员使用。', '主账号负责管理孩子信息和家庭成员，授权成员仅可查看。', '请尊重其他孩子的隐私，不要对外传播班级内容。']],
  about: ['关于我们', ['向阳成长记，陪家长看见孩子在园的每一天，也记下家里的小事。', '当前为交互演示版本，所有人物与内容均为虚构。']],
};

function makeState() {
  const children = [
    { id: 'c1', name: '林小满', nick: '小满', look: 'girl', gender: '女孩', birth: '2021-05-20', school: '向阳幼儿园', cls: '中二班',
      history: [['向阳幼儿园', '2026 秋季', '中二班'], ['向阳幼儿园', '2026 春季', '小二班'], ['向阳幼儿园', '2025 秋季', '小二班'], ['小树苗托育园', '2025 春季', '托大班']] },
    { id: 'c2', name: '林小禾', nick: '小禾', look: 'boy', gender: '男孩', birth: '2023-03-12', school: '向阳幼儿园', cls: '小一班',
      history: [['向阳幼儿园', '2026 秋季', '小一班']] },
  ];
  const school = Object.fromEntries(children.map((c) => [c.id, makeSchool(c.id, c.nick, c.cls)]));
  const tasks = Object.fromEntries(children.map((c) => [c.id, makeTasks(c.id, c.nick, c.cls)]));
  const records = [...makeRecords('c1', 24), ...makeRecords('c2', 7)];
  records.push(
    { id: uid('r'), child: 'c1', text: '今天的晚霞很好看，小满说像', media: [photo('leaf')], happenedAt: at(1, 18, 0), savedAt: at(1, 18, 30), fav: false, status: 'draft', deletedAt: null },
    { id: uid('r'), child: 'c1', text: '第一次自己扣好了全部扣子。', media: [photo('paint')], happenedAt: at(40, 8, 0), savedAt: at(39, 20, 0), fav: false, status: 'published', deletedAt: at(4, 21, 0) },
    { id: uid('r'), child: 'c1', text: '下雨天在窗边数雨滴，数到了二十七。', media: [], happenedAt: at(60, 17, 0), savedAt: at(59, 20, 0), fav: false, status: 'published', deletedAt: at(27, 9, 0) },
  );
  return {
    role: 'owner', childId: 'c1', children, school, tasks, records,
    games: GAMES, courses: COURSES,
    enrollments: {
      c1: {
        cr1: { unlockedAt: at(5, 10, 0), done: ['ch1', 'ch2'], lastCh: 'ch3', playing: false, quizAns: {}, quizDone: false },
      },
      c2: {},
    },
    bookings: [],
    aiPlans: { c1: null, c2: null },
    aiDraft: { age: '3-5 岁', interests: ['语言表达', '艺术启蒙'], goal: '培养日常表达与观察兴趣', freq: '每周 2-3 次' },
    aiLoading: false,
    messages: children.flatMap((c) => makeMessages(c.id, c.nick, school[c.id])),
    members: [
      { id: 'u1', name: '陈悦', rel: '妈妈', look: 'mom', owner: true, kids: ['c1', 'c2'] },
      { id: 'u2', name: '林浩', rel: '爸爸', look: 'dad', kids: ['c1', 'c2'] },
      { id: 'u3', name: '周玉兰', rel: '外婆', look: 'elder', kids: ['c1'] },
    ],
    applies: [{ id: uid('y'), name: '林建国', rel: '爷爷', look: 'elder', kids: ['c1'], at: at(0, 7, 40) }],
    invites: [{ id: uid('i'), kids: ['c1', 'c2'], createdAt: at(12, 10, 0) }],
    subscribed: false,
    tab: 'home', stack: [], sheet: null, dialog: null, viewer: null, edit: null, taskDraft: null, form: {},
    limits: { records: 10, messages: 10 }, recordView: 'all', msgCat: 'all',
    taskFilter: 'all', gameCat: '全部', gameAge: '全部', courseType: 'all', courseDir: '全部',
    mealDay: null, archive: { school: '全部', term: '全部', cls: '全部' }, favView: 'records',
    sim: 'normal', uploadFail: false, hiddenPhoto: 'B', loadingMore: false,
  };
}
