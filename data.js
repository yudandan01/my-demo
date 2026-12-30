// 模拟数据。时间都相对“现在”生成，所以任何一天打开 demo 都不会过期。
const DAY = 864e5;
const at = (days, h = 9, m = 0) => {
  const d = new Date(Date.now() - days * DAY);
  d.setHours(h, m, 0, 0);
  return Math.min(d.getTime(), Date.now() - 6e4);
};
let seq = 0;
const uid = (p) => `${p}${++seq}`;
const photo = (art) => ({ id: uid('m'), type: 'photo', art, status: 'done' });
const video = (art) => ({ id: uid('m'), type: 'video', art, status: 'done' });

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

function makeMessages(child, name, school) {
  const linked = [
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
  return [...linked, ...older].map(([cat, title, body, link, d, h, m], i) => ({ id: uid('g'), child, cat, title, body, link, at: at(d, h, m), read: i > 2 }));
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
  const records = [...makeRecords('c1', 24), ...makeRecords('c2', 7)];
  records.push(
    { id: uid('r'), child: 'c1', text: '今天的晚霞很好看，小满说像', media: [photo('leaf')], happenedAt: at(1, 18, 0), savedAt: at(1, 18, 30), fav: false, status: 'draft', deletedAt: null },
    { id: uid('r'), child: 'c1', text: '第一次自己扣好了全部扣子。', media: [photo('paint')], happenedAt: at(40, 8, 0), savedAt: at(39, 20, 0), fav: false, status: 'published', deletedAt: at(4, 21, 0) },
    { id: uid('r'), child: 'c1', text: '下雨天在窗边数雨滴，数到了二十七。', media: [], happenedAt: at(60, 17, 0), savedAt: at(59, 20, 0), fav: false, status: 'published', deletedAt: at(27, 9, 0) },
  );
  return {
    role: 'owner', childId: 'c1', children, school, records,
    messages: children.flatMap((c) => makeMessages(c.id, c.nick, school[c.id])),
    members: [
      { id: 'u1', name: '陈悦', rel: '妈妈', look: 'mom', owner: true, kids: ['c1', 'c2'] },
      { id: 'u2', name: '林浩', rel: '爸爸', look: 'dad', kids: ['c1', 'c2'] },
      { id: 'u3', name: '周玉兰', rel: '外婆', look: 'elder', kids: ['c1'] },
    ],
    applies: [{ id: uid('y'), name: '林建国', rel: '爷爷', look: 'elder', kids: ['c1'], at: at(0, 7, 40) }],
    invites: [{ id: uid('i'), kids: ['c1', 'c2'], createdAt: at(12, 10, 0) }],
    subscribed: false,
    tab: 'home', stack: [], sheet: null, dialog: null, viewer: null, edit: null, form: {},
    limits: { records: 10, messages: 10 }, recordView: 'all', mealDay: null, archive: { school: '全部', term: '全部', cls: '全部' }, favView: 'records',
    sim: 'normal', uploadFail: false, hiddenPhoto: 'B', loadingMore: false,
  };
}
