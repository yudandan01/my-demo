let S = makeState();
const $ = (q) => document.querySelector(q);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pad = (n) => String(n).padStart(2, '0');
const day = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmt = (t) => { const d = new Date(t); return `${day(t)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const act = (name, a = '', b = '') => `data-act="${name}" data-a="${esc(a)}" data-b="${esc(b)}"`;
const tap = (name, a, b) => `role="button" tabindex="0" ${act(name, a, b)}`;

/* ---------- 查询 ---------- */
const TRASH_DAYS = 30;
const INVITE_DAYS = 7;
const isOwner = () => S.role === 'owner';
const viewer = () => S.members.find((m) => m.id === (isOwner() ? 'u1' : 'u3'));
const myKids = () => S.children.filter((c) => isOwner() || viewer()?.kids.includes(c.id));
const child = () => S.children.find((c) => c.id === S.childId);
const school = () => S.school[S.childId];
const mine = (list) => list.filter((x) => x.child === S.childId);
const messages = () => mine(S.messages).sort((a, b) => b.at - a.at);
const unread = () => messages().filter((m) => !m.read).length;
const liveRecords = () => mine(S.records).filter((r) => !r.deletedAt).sort((a, b) => b.savedAt - a.savedAt);
const trashLeft = (r) => TRASH_DAYS - Math.floor((Date.now() - r.deletedAt) / DAY);
const trashed = () => mine(S.records).filter((r) => r.deletedAt && trashLeft(r) > 0).sort((a, b) => b.deletedAt - a.deletedAt);
const RECORD_VIEWS = {
  all: ['全部', (r) => r.status === 'published'], draft: ['草稿', (r) => r.status === 'draft'], fav: ['收藏', (r) => r.fav && r.status === 'published'],
};
const recordsIn = (view) => liveRecords().filter(RECORD_VIEWS[view][1]);
const kidNames = (ids) => S.children.filter((c) => ids.includes(c.id)).map((c) => c.nick).join('、');
const age = (birth) => { const b = new Date(birth), n = new Date(); const m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth() - (n.getDate() < b.getDate() ? 1 : 0); return `${Math.floor(m / 12)} 岁 ${m % 12} 个月`; };
const CATS = { school: '幼儿园消息', growth: '成长消息', system: '系统消息' };
const ARTICLES = { notices: ['幼儿园通知', '通知'], courses: ['课程内容', '课程'], activities: ['活动墙', '活动'] };
const LEVELS = ['', '正在萌芽', '稳步发展', '表现自如'];
const FEEDBACK_TYPES = ['产品建议', '功能异常', '内容问题', '账号问题', '其他'];

/* ---------- 通用片段 ---------- */
const sec = (title, name, a) => `<div class="sec"><h2>${title}</h2>${name ? `<button ${act('go', name, a)}>查看全部${icon('right', 16)}</button>` : ''}</div>`;
const chips = (items, on, name) => `<div class="chips">${items.map(([k, label]) => `<button class="chip ${k === on ? 'on' : ''}" aria-pressed="${k === on}" ${act(name, k)}>${label}</button>`).join('')}</div>`;
const state = (art, title, text, button = '') => `<div class="state">${art}<div class="t">${title}</div><p class="sub">${text}</p>${button}</div>`;
const empty = (title, text, button) => state(EMPTY_ART, title, text, button);
const mediaCell = (m, list, i) => `<button class="cell" aria-label="${m.type === 'video' ? '播放视频' : '查看照片'}" ${act('view', list, i)}>${scene(m.art)}${m.type === 'video' ? `<span class="play">${icon('play', 20)}</span>` : ''}</button>`;
const mediaGrid = (media, key) => media.length ? `<div class="grid mt3 ${media.length === 1 ? 'n1' : ''}">${media.map((m, i) => mediaCell(m, key, i)).join('')}</div>` : '';
const kidBar = () => `<div class="row"><button class="kid-switch" style="background:#fff;box-shadow:var(--shadow)" ${act('sheet', 'kids')}>${avatar(child().look, 32)}<b>${esc(child().nick)}</b>${icon('down', 16)}</button><span class="sub grow">只显示${esc(child().nick)}的内容</span></div>`;
const listRow = (ic, label, name, a = '', extra = '') => `<button ${act('go', name, a)}>${icon(ic)}<span class="grow">${label}</span>${extra}${icon('right', 18)}</button>`;

function recordCard(r) {
  const open = r.status === 'draft' ? act('editRecord', r.id) : act('go', 'record', r.id);
  return `<div class="card" role="button" tabindex="0" ${open}>
    <div class="row between"><span class="sub">${r.status === 'draft' ? '<span class="tag">草稿</span> ' : ''}发生于 ${fmt(r.happenedAt)}</span>
      ${r.status === 'published' ? `<button class="ib ${r.fav ? 'fav' : ''}" style="margin:-10px -10px -10px 0" aria-label="${r.fav ? '取消收藏' : '收藏'}" ${act('favRecord', r.id)}>${icon('heart', 20, r.fav)}</button>` : ''}</div>
    <p class="mt2">${esc(r.text) || '还没有写文字'}</p>${mediaGrid(r.media, `record:${r.id}`)}
    <p class="sub mt3">最后保存 ${fmt(r.savedAt)}</p></div>`;
}
function photoCell(p, i) {
  if (p.canView) return `<div style="position:relative">${mediaCell(p, 'photos', i)}${p.fav ? `<span class="corner">${icon('heart', 14, true)}</span>` : ''}</div>`;
  return `<div class="cell locked">${icon('lock', 20)}无查看权限</div>`;
}
const more = (key, total) => S.limits[key] < total ? `<p class="foot">${S.loadingMore ? '正在加载…' : '上滑加载更多'}</p>` : `<p class="foot">已经到底啦，共 ${total} 条</p>`;

/* ---------- 页面注册表 ----------
   data: 受演示控制台的“页面状态”影响；owner: 仅主账号可进入 */
const PAGES = {
  home: { tab: true, data: true, render() {
    const c = child(), s = school(), [n1, n2] = s.notices, course = s.courses[0], r = s.reports[0], meal = MEALS[mealIndex()];
    const mods = [['mega', '通知', 'articles', 'notices', '#FFE7A8'], ['book', '课程', 'articles', 'courses', '#FCDCCB'], ['bowl', '每日食谱', 'meals', '', '#E0EFD6'], ['flag', '活动墙', 'articles', 'activities', '#D8EDF3'], ['image', '在园照片', 'photos', '', '#FFE0B8'], ['star', '观察报告', 'reports', '', '#EDE3F5']];
    const h = new Date().getHours();
    return `<div class="hero">${HERO}<div class="hero-top"><div class="brand">向阳成长记</div>
        <div class="row between mt3"><button class="kid-switch" aria-label="切换孩子" ${act('sheet', 'kids')}>${avatar(c.look, 40)}<span><b>${esc(c.name)}</b><small>${esc(c.cls)}</small></span>${icon('down', 18)}</button>
        <button class="bell" aria-label="消息提醒" ${act('tab', 'messages')}>${icon('bell')}${unread() ? '<i class="dot"></i>' : ''}</button></div>
        <p class="mt2" style="font-weight:600">${h < 11 ? '早上好' : h < 18 ? '下午好' : '晚上好'}，慢慢看，不着急</p></div></div>
      <div class="card mods">${mods.map(([i, l, p, a, bg]) => `<button class="mod" ${act('go', p, a)}><i style="background:${bg}">${icon(i, 26)}</i>${l}</button>`).join('')}</div>
      ${sec('幼儿园通知', 'articles', 'notices')}<div class="card list">${[n1, n2].map((n) => `<button style="padding:12px 0" ${act('go', 'article', 'notices')} data-c="${n.id}"><span class="grow"><span class="t one" style="display:block">${n.title}</span><span class="sub">${fmt(n.at)}</span></span>${icon('right', 18)}</button>`).join('')}</div>
      ${sec('今天的课程', 'articles', 'courses')}<div class="card row" ${tap('go', 'article', 'courses')} data-c="${course.id}"><div class="thumb">${scene(course.art)}</div><div class="grow"><div class="t">${course.title}</div><p class="sub">${course.sub}</p><p class="sub one">${course.body[0]}</p></div></div>
      ${sec('今天吃什么', 'meals')}<div class="card" ${tap('go', 'meals')}><div class="meal">${meal.map(([k, v]) => `<div><b>${k}</b><p class="sub">${v}</p></div>`).join('')}</div></div>
      ${sec('活动墙', 'articles', 'activities')}<div class="strip">${s.activities.map((a) => `<div class="card" ${tap('go', 'article', 'activities')} data-c="${a.id}"><div class="cover">${scene(a.art)}</div><div class="t mt2 one">${a.title}</div><p class="sub">${day(a.at)}</p></div>`).join('')}</div>
      <div class="sec" style="margin-top:12px"><h2>在园成长</h2><button ${act('go', 'photos')}>查看照片${icon('right', 16)}</button></div>
      <div class="card"><div class="grid">${s.photos.map((p, i) => [p, i]).filter(([p]) => p.canView).slice(0, 3).map(([p, i]) => photoCell(p, i)).join('')}</div>
        <div class="row mt4" ${tap('go', 'report', r.id)}><span class="tag growth">观察报告</span><span class="grow one">${r.title}</span>${icon('right', 18)}</div></div>`;
  } },

  records: { tab: true, title: '成长记录', data: true, render() {
    const list = recordsIn(S.recordView), shown = list.slice(0, S.limits.records);
    let month = '';
    const cards = shown.map((r) => { const m = day(r.savedAt).slice(0, 7), head = m === month ? '' : `<div class="t">${m.replace('-', ' 年 ')} 月</div>`; month = m; return head + recordCard(r); }).join('');
    const add = isOwner() ? `<button class="btn" ${act('newRecord')}>${icon('edit', 18)}写一条记录</button>` : '';
    const none = { all: ['还没有成长记录', '一句话、一张照片，都值得记下来。'], draft: ['没有草稿', '没写完的记录会放在这里。'], fav: ['还没有收藏', '点一下爱心，喜欢的记录就会出现在这里。'] }[S.recordView];
    return `<div class="stack">${kidBar()}<div class="row between">${chips(Object.entries(RECORD_VIEWS).filter(([k]) => isOwner() || k !== 'draft').map(([k, v]) => [k, v[0]]), S.recordView, 'recordView')}
      ${isOwner() ? `<button class="ib" aria-label="回收站" ${act('go', 'trash')}>${icon('trash')}</button>` : ''}</div>
      ${isOwner() ? '' : '<div class="note">你是授权家庭成员，可以查看记录，不能新建或修改。</div>'}
      ${list.length ? cards + more('records', list.length) : empty(...none, S.recordView === 'all' ? add : '')}</div>`;
  }, float: () => isOwner() && recordsIn(S.recordView).length ? `<button class="btn fab" ${act('newRecord')}>${icon('plus', 20)}记一笔</button>` : '' },

  messages: { tab: true, title: '消息', data: true, render() {
    const list = messages(), n = unread();
    return `<div class="stack">${kidBar()}
      ${S.subscribed ? '' : `<div class="card row pass"><span class="grow"><b>开启重要通知提醒</b><span class="sub" style="display:block;color:var(--ink)">需要你在微信中同意，可随时关闭</span></span><button class="btn small" style="background:#fff" ${act('subscribe')}>开启</button></div>`}
      <div class="row between"><span class="sub">${n ? `${n} 条未读` : '全部已读'}</span><button class="btn soft small" ${n ? '' : 'disabled'} ${act('readAll')}>全部已读</button></div>
      ${list.length ? list.slice(0, S.limits.messages).map((m) => `<div class="card" ${tap('openMsg', m.id)}><div class="row between"><span class="tag ${m.cat}">${CATS[m.cat]}</span><span class="sub">${fmt(m.at)}</span></div>
        <div class="row gap2 mt2">${m.read ? '' : '<i class="dot" aria-label="未读"></i>'}<span class="t one">${m.title}</span></div><p class="sub one">${m.body}</p></div>`).join('') + more('messages', list.length) : empty('还没有消息', '有新内容时会第一时间告诉你。')}</div>`;
  } },

  mine: { tab: true, title: '我的', render() {
    const me = viewer();
    return `<div class="stack"><div class="card row pass" ${tap('go', 'profile')}>${avatar(me.look, 60)}<div class="grow"><div class="t">${esc(me.name)}</div><p class="sub" style="color:var(--ink)">${esc(me.rel)} · ${isOwner() ? '家庭主账号' : '授权家庭成员（仅查看）'}</p></div>${icon('right', 18)}</div>
      <div class="card"><div class="row between"><span class="t">我的孩子</span>${isOwner() ? `<button class="btn soft small" ${act('go', 'bind')}>${icon('plus', 16)}绑定孩子</button>` : ''}</div>
        ${myKids().map((c) => `<div class="row mt3" ${tap('openChild', c.id)}>${avatar(c.look, 48)}<div class="grow"><b>${esc(c.name)}</b><p class="sub">${esc(c.school)} · ${esc(c.cls)}</p></div>${c.id === S.childId ? '<span class="tag">当前</span>' : ''}${icon('right', 18)}</div>`).join('')}</div>
      <div class="card list">${isOwner() ? listRow('family', '家庭成员管理', 'family', '', S.applies.length ? `<span class="tag warn">${S.applies.length} 个申请</span>` : '') : ''}${listRow('heart', '我的收藏', 'favs')}${isOwner() ? listRow('trash', '回收站', 'trash', '', `<span class="sub">${trashed().length} 条</span>`) : ''}</div>
      <div class="card list">${listRow('edit', '意见反馈', 'feedback')}${listRow('shield', '隐私政策', 'doc', 'privacy')}${listRow('doc', '用户协议', 'doc', 'terms')}${listRow('info', '关于我们', 'doc', 'about')}</div></div>`;
  } },

  articles: { title: (k) => ARTICLES[k][0], data: true, render(kind) {
    const list = [...school()[kind]].sort((a, b) => b.at - a.at);
    if (kind === 'notices') return `<div class="stack">${kidBar()}${list.map((n) => `<div class="card" ${tap('go', 'article', kind)} data-c="${n.id}"><div class="t">${n.title}</div><p class="sub two mt1">${n.body[0]}</p><p class="sub mt2">${fmt(n.at)}</p></div>`).join('')}</div>`;
    return `<div class="stack">${kidBar()}${list.map((n) => `<div class="card" ${tap('go', 'article', kind)} data-c="${n.id}"><div class="cover">${scene(n.art)}</div><div class="t mt3">${n.title}</div>${n.sub ? `<p class="sub">${n.sub}</p>` : ''}<p class="sub two mt1">${n.body[0]}</p><p class="sub mt2">${fmt(n.at)}</p></div>`).join('')}</div>`;
  } },
  article: { title: (k) => `${ARTICLES[k][1]}详情`, data: true, render(kind, id) {
    const n = school()[kind].find((x) => x.id === id);
    return `<div class="cover big">${scene(n.art)}</div><div class="card article mt4"><h2 style="font-size:20px">${n.title}</h2><p class="sub" style="font-size:13px;margin-top:4px">${n.sub ? `${n.sub} · ` : ''}${fmt(n.at)}</p>${n.body.map((p) => `<p>${p}</p>`).join('')}
      ${n.media ? mediaGrid(n.media.map((art) => ({ type: 'photo', art })), `activity:${id}`) : ''}</div>`;
  } },

  meals: { title: '每日食谱', data: true, render() {
    const i = S.mealDay ?? mealIndex(), mon = weekMonday();
    return `<div class="stack"><div class="row" style="gap:8px">${MEALS.map((_, k) => { const d = new Date(mon + k * DAY); return `<button class="chip grow ${k === i ? 'on' : ''}" style="padding:6px 0;border-radius:18px;text-align:center" aria-pressed="${k === i}" ${act('mealDay', k)}>周${'一二三四五'[k]}<br>${d.getMonth() + 1}/${d.getDate()}</button>`; }).join('')}</div>
      <div class="cover big">${scene('lunch')}</div>${MEALS[i].map(([k, v], n) => `<div class="card row"><span class="tick" style="width:44px;height:44px;background:${['#FFE7A8', '#D8EDF3', '#E0EFD6', '#FCDCCB'][n]}">${icon('bowl')}</span><div class="grow"><div class="t">${k}</div><p class="sub">${v}</p></div></div>`).join('')}
      <div class="note">孩子有过敏或忌口，请直接告诉班级老师。</div></div>`;
  } },

  photos: { title: '在园照片', data: true, render() {
    const all = school().photos, hidden = all.filter((p) => !p.canView).length, days = [...new Set(all.map((p) => day(p.at)))];
    return `<div class="stack">${kidBar()}${days.map((d) => { const cells = all.map((p, i) => [p, i]).filter(([p]) => day(p.at) === d && (p.canView || S.hiddenPhoto === 'B')); return `<div class="card"><div class="row between"><span class="t">${d}</span><span class="sub">${cells.length} 项</span></div><div class="grid mt3">${cells.map(([p, i]) => photoCell(p, i)).join('')}</div></div>`; }).join('')}
      ${S.hiddenPhoto === 'C' && hidden ? `<div class="note">另有 ${hidden} 张照片未对你开放。</div>` : ''}<p class="foot">每张照片的查看和下载权限由园方设置</p></div>`;
  } },

  reports: { title: '观察报告', data: true, render: () => `<div class="stack">${kidBar()}${school().reports.map((r) => `<div class="card" ${tap('go', 'report', r.id)}><div class="cover">${scene(r.art)}</div><div class="t mt3">${r.title}</div><p class="sub two">${r.text}</p><p class="sub mt2">${r.teacher} · ${fmt(r.at)}</p></div>`).join('')}</div>` },
  report: { title: '报告详情', data: true, render(id) {
    const r = school().reports.find((x) => x.id === id);
    return `<div class="stack"><div class="card pass row">${avatar(child().look, 56)}<div class="grow"><div class="t">${r.title}</div><p class="sub" style="color:var(--ink)">${r.teacher}<br>${fmt(r.at)}</p></div></div>
      <div class="card"><div class="t">老师看到的</div><p class="mt2">${r.text}</p>${mediaGrid(r.media, `report:${id}`)}</div>
      <div class="card"><div class="t">成长维度</div>${r.dims.map(([n, l, d]) => `<div class="mt4"><div class="row between"><b>${n}</b><span class="row gap2"><span class="sub">${LEVELS[l]}</span><span class="dots">${[1, 2, 3].map((k) => `<i class="${k <= l ? 'on' : ''}"></i>`).join('')}</span></span></div><p class="sub mt1">${d}</p></div>`).join('')}</div>
      <div class="card"><div class="t">老师建议</div><p class="mt2">${r.advice}</p></div><p class="foot">每个孩子都有自己的节奏，报告仅供了解</p></div>`;
  } },

  record: { title: '记录详情', data: true, render(id) {
    const r = S.records.find((x) => x.id === id);
    return `<div class="stack"><div class="card"><div class="row">${avatar(child().look, 44)}<div class="grow"><b>${esc(child().nick)}的成长记录</b><p class="sub">发生于 ${fmt(r.happenedAt)}</p></div><button class="ib ${r.fav ? 'fav' : ''}" aria-label="${r.fav ? '取消收藏' : '收藏'}" ${act('favRecord', id)}>${icon('heart', 22, r.fav)}</button></div>
      <p class="mt3" style="font-size:16px;line-height:1.8">${esc(r.text)}</p>${mediaGrid(r.media, `record:${id}`)}</div><p class="foot">最后保存 ${fmt(r.savedAt)}<br>照片和视频仅支持在小程序内查看</p></div>`;
  }, footer: (id) => isOwner() ? `<button class="btn danger" ${act('trashRecord', id)}>${icon('trash', 18)}删除</button><button class="btn" ${act('editRecord', id)}>${icon('edit', 18)}编辑</button>` : '' },

  edit: { owner: true, title: () => (S.edit.id && !S.edit.draft ? '编辑记录' : '写一条记录'), render() {
    const e = S.edit, n = count('photo'), v = count('video');
    return `<div class="stack"><div class="card"><textarea class="input" id="f-text" data-model="edit.text" maxlength="500" aria-label="记录内容" placeholder="今天有什么想记住的小事？">${esc(e.text)}</textarea>
        <div class="row between mt4"><b>照片和视频</b><span class="sub">照片 ${n}/9 · 视频 ${v}/1</span></div>
        <div class="grid mt3">${e.media.map((m) => `<div class="cell">${scene(m.art)}${m.type === 'video' && m.status === 'done' ? `<span class="play">${icon('play', 20)}</span>` : ''}
          ${m.status === 'uploading' ? '<div class="veil"><i class="spin"></i>上传中</div>' : m.status === 'failed' ? `<button class="veil" ${act('retryUpload', m.id)}>${icon('refresh', 20)}失败，点我重试</button>` : ''}
          <button class="rm" aria-label="移除" ${act('rmMedia', m.id)}><span>${icon('close', 12)}</span></button></div>`).join('')}
          <button class="cell adder" ${act('addMedia', 'photo')}>${icon('camera', 24)}加照片</button><button class="cell adder" ${act('addMedia', 'video')}>${icon('video', 24)}加视频</button></div></div>
      <div class="card"><label class="field"><span>发生时间</span><input class="input" id="f-date" type="datetime-local" data-model="edit.happenedAt" value="${fmt(e.happenedAt).replace(' ', 'T')}" max="${fmt(Date.now()).replace(' ', 'T')}"></label><p class="sub mt2">最后保存时间由系统自动记录</p></div></div>`;
  }, footer: () => `${S.edit.id && !S.edit.draft ? '' : `<button class="btn soft" ${act('saveRecord', 'draft')}>存草稿</button>`}<button class="btn" ${act('saveRecord', 'published')}>保存记录</button>` },

  trash: { owner: true, title: '回收站', data: true, render: () => { const list = trashed(); return `<div class="stack">${kidBar()}<div class="note">记录会保留 30 天，到期后自动永久删除。</div>${list.length ? list.map((r) => `<div class="card"><div class="row between"><span class="sub">删除于 ${fmt(r.deletedAt)}</span><span class="tag ${trashLeft(r) <= 5 ? 'warn' : ''}">剩余 ${trashLeft(r)} 天</span></div><p class="mt2">${esc(r.text) || '没有文字'}</p>
      <div class="row mt3"><button class="btn danger small grow" ${act('purge', r.id)}>永久删除</button><button class="btn small grow" ${act('restore', r.id)}>恢复</button></div></div>`).join('') : empty('回收站是空的', '删除的记录会先放在这里。')}</div>`; } },

  favs: { title: '我的收藏', data: true, render() {
    const recs = recordsIn('fav'), pics = school().photos.map((p, i) => [p, i]).filter(([p]) => p.fav && p.canView);
    const body = S.favView === 'records' ? recs.map(recordCard).join('') : pics.length ? `<div class="card"><div class="grid">${pics.map(([p, i]) => photoCell(p, i)).join('')}</div></div>` : '';
    return `<div class="stack">${kidBar()}${chips([['records', `成长记录 ${recs.length}`], ['photos', `在园照片 ${pics.length}`]], S.favView, 'favView')}${body || empty('还没有收藏', '点一下爱心，就能在这里找到它。')}</div>`;
  } },

  msg: { title: '消息详情', data: true, render(id) {
    const m = S.messages.find((x) => x.id === id);
    const link = m.link || (m.title === '有人申请加入家庭' && isOwner() ? ['family'] : null);
    return `<div class="card article"><span class="tag ${m.cat}">${CATS[m.cat]}</span><h2 class="mt3" style="font-size:20px">${m.title}</h2><p class="sub" style="font-size:13px;margin-top:4px">${fmt(m.at)}</p><p>${m.body}</p>${link ? `<button class="btn full mt4" ${act('go', link[0], link[1])} data-c="${link[2] || ''}">去看看</button>` : ''}</div>`;
  } },

  child: { title: '孩子档案', data: true, render() {
    const c = child(), f = S.archive, opts = (i) => ['全部', ...new Set(c.history.map((h) => h[i]))];
    const rows = c.history.filter((h) => ['school', 'term', 'cls'].every((k, i) => f[k] === '全部' || f[k] === h[i]));
    const sel = (k, i, label) => `<label><span class="sub">${label}</span><select class="input" data-model="archive.${k}" data-rerender="1">${opts(i).map((o) => `<option ${o === f[k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    return `<div class="stack">${kidBar()}<div class="card pass row">${avatar(c.look, 68)}<div class="grow"><div class="t">${esc(c.name)}</div><p class="sub" style="color:var(--ink)">${c.gender ? `${c.gender} · ` : ''}${age(c.birth)}<br>${esc(c.school)} · ${esc(c.cls)}</p></div></div>
      <div class="card list"><div><span class="grow">出生日期</span><span class="sub">${c.birth}</span></div>${listRow('star', '成长观察报告', 'reports')}${listRow('image', '在园照片', 'photos')}<button ${act('tab', 'records')}>${icon('book')}<span class="grow">家庭成长记录</span><span class="sub">${recordsIn('all').length} 条</span>${icon('right', 18)}</button></div>
      <div class="card"><div class="t">历史档案</div><div class="filter mt3">${sel('school', 0, '幼儿园')}${sel('term', 1, '学期')}${sel('cls', 2, '班级')}</div>
        ${rows.length ? rows.map((h) => `<div class="row mt4"><span class="tick">${icon('flag', 14)}</span><div class="grow"><b>${h[1]} · ${h[2]}</b><p class="sub">${h[0]}</p></div>${h === c.history[0] ? '<span class="tag">当前</span>' : ''}</div>`).join('') : '<p class="sub mt4 center">没有符合条件的档案，换个条件试试</p>'}<p class="sub mt4">升班或转班后，这里的内容都会保留。</p></div></div>`;
  } },

  bind: { owner: true, title: '绑定孩子', render: () => `<div class="stack"><div class="note">请填写在幼儿园登记的信息，用于核对身份。</div><div class="card stack">${field('孩子姓名', 'bindName', 'text', '例如：林小果')}${field('出生日期', 'bindBirth', 'date')}${field('家长手机号', 'bindPhone', 'tel', '在园登记的手机号')}</div></div>`,
    footer: () => `<button class="btn" ${act('bindChild')}>验证并绑定</button>` },

  family: { owner: true, title: '家庭成员', data: true, render: () => `<div class="stack">
    ${S.applies.map((a) => `<div class="card pass"><div class="row">${avatar(a.look, 48)}<div class="grow"><b>${esc(a.name)}（${esc(a.rel)}）</b><p class="sub" style="color:var(--ink)">申请查看${kidNames(a.kids)} · ${fmt(a.at)}</p></div></div><div class="row mt3"><button class="btn small grow" style="background:#fff" ${act('applyNo', a.id)}>拒绝</button><button class="btn small grow" ${act('applyYes', a.id)}>同意加入</button></div></div>`).join('')}
    <div class="card"><div class="t">成员 ${S.members.length} 人</div>${S.members.map((m) => `<div class="row mt4">${avatar(m.look, 48)}<div class="grow"><b>${esc(m.name)}（${esc(m.rel)}）</b><p class="sub">${m.owner ? '主账号' : `仅查看 · ${kidNames(m.kids)}`}</p></div>${m.owner ? '' : `<button class="btn danger small" ${act('removeMember', m.id)}>移除</button>`}</div>`).join('')}</div>
    ${S.invites.length ? `<div class="card"><div class="t">邀请链接</div>${S.invites.map((v) => { const end = v.createdAt + INVITE_DAYS * DAY, dead = end < Date.now(); return `<div class="row mt4"><div class="grow"><b>可查看：${kidNames(v.kids)}</b><p class="sub">${dead ? '已于' : '有效至'} ${fmt(end)}${dead ? ' 失效' : ''}</p></div>${dead ? `<button class="btn soft small" ${act('renewInvite', v.id)}>重新生成</button>` : '<span class="tag growth">有效</span>'}</div>`; }).join('')}</div>` : ''}</div>`,
    footer: () => `<button class="btn" ${act('sheet', 'invite')}>${icon('plus', 18)}邀请家人</button>` },

  profile: { title: '个人资料', render: () => { const m = viewer(); return `<div class="card center">${avatar(m.look, 88).replace('style="', 'style="margin:0 auto;')}<div class="t mt3">${esc(m.name)}</div><p class="sub">${esc(m.rel)}</p></div><div class="card list mt3"><div><span class="grow">账号身份</span><span class="sub">${isOwner() ? '家庭主账号' : '授权家庭成员'}</span></div><div><span class="grow">可查看的孩子</span><span class="sub">${kidNames(myKids().map((c) => c.id))}</span></div><div><span class="grow">重要通知提醒</span><span class="sub">${S.subscribed ? '已开启' : '未开启'}</span></div></div>`; } },

  feedback: { title: '意见反馈', render: () => { const pics = S.form.fbPics || []; return `<div class="stack"><div class="card"><div class="t">反馈类型</div><div class="mt3">${chips(FEEDBACK_TYPES.map((t) => [t, t]), S.form.fbType, 'fbType')}</div></div>
    <div class="card"><label class="field"><span>想说的话</span><textarea class="input" id="f-fb" data-model="form.fbText" placeholder="遇到了什么，或希望我们怎么改进">${esc(S.form.fbText || '')}</textarea></label><div class="grid mt3">${pics.map((a, i) => `<div class="cell">${scene(a)}<button class="rm" aria-label="移除" ${act('fbRm', i)}><span>${icon('close', 12)}</span></button></div>`).join('')}${pics.length < 3 ? `<button class="cell adder" ${act('fbAdd')}>${icon('camera', 24)}加图片</button>` : ''}</div></div>
    <div class="card">${field('联系方式（选填）', 'fbContact', 'text', '手机号或微信号')}</div></div>`; }, footer: () => `<button class="btn" ${act('sendFeedback')}>提交反馈</button>` },

  doc: { title: (k) => DOCS[k][0], render: (k) => `<div class="card article">${k === 'about' ? `<div class="center">${EMPTY_ART}</div>` : ''}${DOCS[k][1].map((p) => `<p>${p}</p>`).join('')}</div>` },
};

const field = (label, key, type, ph = '') => `<label class="field"><span>${label}</span><input class="input" id="f-${key}" type="${type}" data-model="form.${key}" placeholder="${ph}" value="${esc(S.form[key] || '')}"></label>`;
const mealIndex = () => { const d = new Date().getDay(); return d === 0 || d === 6 ? 4 : d - 1; };
const weekMonday = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d.getTime() - ((d.getDay() + 6) % 7) * DAY; };
const count = (type) => S.edit.media.filter((m) => m.type === type).length;

/* ---------- 底部弹层 ---------- */
const SHEETS = {
  kids: () => `<div class="t center">切换孩子</div><p class="sub center">首页、成长记录、消息和档案会一起切换</p><div class="stack mt4">${myKids().map((c) => `<div class="card row pick ${c.id === S.childId ? 'on' : ''}" ${tap('switchKid', c.id)}>${avatar(c.look, 52)}<div class="grow"><b>${esc(c.name)}</b><p class="sub">${esc(c.school)} · ${esc(c.cls)}</p></div><span class="tick ${c.id === S.childId ? '' : 'off'}">${icon('check', 16)}</span></div>`).join('')}</div>`,
  album: ({ type, picked }) => { const arts = Object.keys(SCENES), left = (type === 'photo' ? 9 : 1) - count(type); return `<div class="row between"><span class="t">${type === 'photo' ? '选择照片' : '选择视频'}</span><span class="sub">还可以选 ${left - picked.length} 个</span></div><div class="grid mt4">${arts.map((a) => `<button class="cell" aria-pressed="${picked.includes(a)}" ${act('pick', a)}>${scene(a)}${type === 'video' ? `<span class="play">${icon('play', 20)}</span>` : ''}${picked.includes(a) ? `<span class="tick" style="position:absolute;top:6px;right:6px">${icon('check', 16)}</span>` : ''}</button>`).join('')}</div><button class="btn full mt4" ${picked.length ? '' : 'disabled'} ${act('confirmPick')}>添加${picked.length ? ` ${picked.length} 个` : ''}</button>`; },
  invite: ({ kids = [S.childId] }) => `<div class="t center">邀请家人一起看</div><p class="sub center">选择对方可以查看的孩子</p><div class="stack mt4">${S.children.map((c) => `<div class="card row pick ${kids.includes(c.id) ? 'on' : ''}" ${tap('inviteKid', c.id)}>${avatar(c.look, 44)}<b class="grow">${esc(c.name)}</b><span class="tick ${kids.includes(c.id) ? '' : 'off'}">${icon('check', 16)}</span></div>`).join('')}</div><div class="note mt3">链接 7 天内有效。对方提交申请后，需要你确认才能加入。</div><button class="btn full mt4" ${kids.length ? '' : 'disabled'} ${act('sendInvite')}>分享到微信</button>`,
};

/* ---------- 渲染 ---------- */
const current = () => S.stack[S.stack.length - 1] || { name: S.tab, args: [] };
let lastKey = '';
let scrolls = {};
const pageKey = () => `${S.stack.length}|${current().name}|${current().args.join()}`;

function simulated() {
  const retry = `<button class="btn" ${act('retry')}>${icon('refresh', 18)}重新加载</button>`;
  return {
    loading: () => `<div class="stack">${[52, 180, 120, 120].map((h) => `<div class="sk" style="height:${h}px"></div>`).join('')}<p class="foot">正在加载…</p></div>`,
    empty: () => empty('这里还没有内容', '老师发布后，你会在这里看到。'),
    error: () => state(SAD_ART, '没有加载成功', '不是你的问题，稍等一下再试试。', retry),
    offline: () => state(SAD_ART, '网络好像断开了', '请检查网络，恢复后可以重新加载。', retry),
    denied: () => state(SAD_ART, '暂时没有查看权限', '这部分内容未对你开放，可以联系家庭主账号或班级老师。', S.stack.length ? `<button class="btn" ${act('back')}>返回上一页</button>` : ''),
  }[S.sim];
}

function phoneHtml() {
  if (!viewer()) return `<div class="nav"><h1>向阳成长记</h1></div><div class="body">${state(SAD_ART, '你的权限已变更', '家庭主账号已将你移出，线上内容不再可见。如需继续查看，请联系主账号重新邀请。', `<button class="btn" ${act('role', 'owner')}>回到主账号视角</button>`)}</div>`;
  if (S.sim === 'expired') return `<div class="nav"><h1>向阳成长记</h1></div><div class="body">${state(EMPTY_ART, '登录已过期', '重新登录后，会回到你刚才看的页面。', `<button class="btn" ${act('relogin')}>微信重新登录</button>`)}</div>`;
  const { name, args } = current(), p = PAGES[name], sim = p.data && simulated();
  const title = typeof p.title === 'function' ? p.title(...args) : p.title;
  const home = name === 'home' && !sim, foot = !sim && p.footer ? p.footer(...args) : '';
  const tabs = [['home', 'home', '首页'], ['records', 'book', '成长记录'], ['messages', 'chat', '消息'], ['mine', 'user', '我的']];
  return `${home ? '' : `<header class="nav">${S.stack.length ? `<button class="back" aria-label="返回" ${act('back')}>${icon('back')}</button>` : ''}<h1>${title || '首页'}</h1></header>`}
    ${S.sim === 'offline' && p.data ? '<div class="offline">当前网络不可用</div>' : ''}
    <div class="body ${home ? 'home' : ''} ${lastKey !== pageKey() && S.stack.length ? 'enter' : ''}" id="body">${sim ? sim() : p.render(...args)}</div>
    ${!sim && p.float ? p.float() : ''}${foot ? `<div class="actions">${foot}</div>` : ''}
    ${S.stack.length ? '' : `<nav class="tabbar">${tabs.map(([k, i, l]) => `<button class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''} ${act('tab', k)}><span>${icon(i, 24)}${k === 'messages' && unread() ? `<em class="badge" style="font-style:normal">${unread()}</em>` : ''}</span>${l}</button>`).join('')}</nav>`}
    ${S.viewer ? viewerHtml() : ''}
    ${S.sheet ? `<div class="mask" ${act('closeSheet')}><div class="sheet" data-act="noop" role="dialog" aria-modal="true">${SHEETS[S.sheet.name](S.sheet)}</div></div>` : ''}
    ${S.dialog ? `<div class="mask mid"><div class="dialog" role="alertdialog" aria-modal="true"><div class="t">${S.dialog.title}</div><p class="sub mt2">${S.dialog.text}</p><div class="row">${S.dialog.buttons.map((b, i) => `<button class="btn ${b[2] || ''}" ${act('dialog', i)}>${b[0]}</button>`).join('')}</div></div></div>` : ''}`;
}

function mediaOf(key) {
  const [kind, id] = key.split(':');
  return { photos: () => school().photos, record: () => S.records.find((r) => r.id === id).media, report: () => school().reports.find((r) => r.id === id).media,
    activity: () => school().activities.find((a) => a.id === id).media.map((art) => ({ type: 'photo', art })) }[kind]();
}
function viewerHtml() {
  const { key, i, zoom } = S.viewer, list = mediaOf(key), m = list[i], isPhoto = key === 'photos';
  const next = (d) => { let k = i + d; while (list[k] && list[k].canView === false) k += d; return list[k] ? k : -1; };
  const arrow = (d, ic, l) => next(d) < 0 ? '<span class="ib"></span>' : `<button class="ib" aria-label="${l}" ${act('viewAt', next(d))}>${icon(ic, 26)}</button>`;
  return `<div class="viewer"><button class="ib top" aria-label="关闭" ${act('closeViewer')}>${icon('close', 26)}</button>
    <div class="pic" ${m.type === 'video' ? '' : tap('zoom')}>${scene(m.art, zoom ? 'zoom' : '')}</div>${m.type === 'video' ? '<div class="bar"><i></i></div>' : ''}
    <div class="row between">${arrow(-1, 'back', '上一张')}<span class="sub">${m.type === 'video' ? '视频播放中（模拟）' : '点按图片可放大'}</span>${arrow(1, 'right', '下一张')}</div>
    <div class="info">${isPhoto ? `<div class="t">${m.caption}</div><p class="sub">${fmt(m.at)}</p><div class="row mt4"><button class="btn soft grow" ${act('favPhoto', m.id)}>${icon('heart', 18, m.fav)}${m.fav ? '已收藏' : '收藏'}</button><button class="btn grow" ${m.canDownload ? '' : 'disabled'} ${act('download')}>${icon('download', 18)}${m.canDownload ? '保存到手机' : '不可下载'}</button></div>` : '<p class="sub center">仅支持在小程序内查看</p>'}</div></div>`;
}

function render() {
  const old = $('#body'), focus = document.activeElement, keep = focus?.id && focus.dataset.model ? [focus.id, focus.selectionStart, focus.selectionEnd] : null;
  if (old && lastKey) scrolls[lastKey] = old.scrollTop;
  $('#app').innerHTML = phoneHtml();
  const key = pageKey(), body = $('#body');
  if (body) { body.scrollTop = scrolls[key] || 0; body.onscroll = onScroll; }
  lastKey = key;
  if (keep) { const el = document.getElementById(keep[0]); el?.focus({ preventScroll: true }); try { el?.setSelectionRange(keep[1], keep[2]); } catch { /* 日期输入框不支持选区 */ } }
  renderPanel();
}
function renderPanel() {
  $('#panel').innerHTML = `<h2>演示控制台</h2><p>左侧手机可以直接点击。这里用来切换身份和各种状态。</p>
    <h3>当前身份</h3>${chips([['owner', '主账号（妈妈）'], ['member', '家庭成员（外婆）']], S.role, 'role')}
    <h3>页面状态</h3>${chips([['normal', '正常'], ['loading', '加载中'], ['empty', '空'], ['error', '加载失败'], ['offline', '断网'], ['denied', '无权限'], ['expired', '登录过期']], S.sim, 'sim')}
    <h3>媒体上传</h3>${chips([['ok', '上传成功'], ['fail', '上传中断']], S.uploadFail ? 'fail' : 'ok', 'uploadMode')}
    <h3>无权限照片（Q52 待确认）</h3>${chips([['A', '完全隐藏'], ['B', '占位提示'], ['C', '仅显示数量']], S.hiddenPhoto, 'hiddenPhoto')}
    <h3>数据</h3>${chips([['x', '恢复初始数据']], '', 'reset')}<p>刷新页面也会恢复初始数据。</p>`;
}
let toastTimer;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1900); }
const ask = (title, text, ...buttons) => { S.dialog = { title, text, buttons }; };
const CANCEL = ['取消', () => {}, 'soft'];

function onScroll(e) {
  const b = e.target, key = current().name, total = { records: () => recordsIn(S.recordView).length, messages: () => messages().length }[key];
  if (!total || S.stack.length || S.loadingMore || S.sim !== 'normal' || S.limits[key] >= total() || b.scrollTop + b.clientHeight < b.scrollHeight - 40) return;
  S.loadingMore = true; render();
  setTimeout(() => { S.loadingMore = false; S.limits[key] += 10; render(); }, 600);
}

/* ---------- 操作 ---------- */
function resetLists() { S.limits = { records: 10, messages: 10 }; S.archive = { school: '全部', term: '全部', cls: '全部' }; scrolls = {}; }
function flash() { S.sim = 'loading'; const mark = S; setTimeout(() => { if (S === mark && S.sim === 'loading') { S.sim = 'normal'; render(); } }, 450); }
function go(name, ...args) { S.stack.push({ name, args }); delete scrolls[pageKey()]; }
function upload(m) {
  m.status = 'uploading';
  const fail = S.uploadFail;
  setTimeout(() => { m.status = fail ? 'failed' : 'done'; if (S.edit) render(); }, 900 + Math.random() * 700);
}
function startEdit(r) {
  S.edit = r ? { id: r.id, draft: r.status === 'draft', text: r.text, media: r.media.map((m) => ({ ...m })), happenedAt: r.happenedAt } : { id: null, draft: true, text: '', media: [], happenedAt: Date.now() };
  S.edit.before = snapshot(); go('edit');
}
const snapshot = () => JSON.stringify([S.edit.text, S.edit.media.map((m) => m.id), fmt(S.edit.happenedAt)]);
function leaveEdit() { S.edit = null; S.stack.pop(); }
function saveRecord(status) {
  const e = S.edit;
  if (!e.text.trim() && !e.media.length) return toast('写一句话或加一张照片吧');
  if (e.media.some((m) => m.status === 'uploading')) return toast('还有内容在上传，请稍等');
  if (status === 'published' && e.media.some((m) => m.status === 'failed')) return toast('有内容上传失败，请重试或移除，也可以先存草稿');
  let r = S.records.find((x) => x.id === e.id);
  if (!r) { r = { id: uid('r'), child: S.childId, fav: false, deletedAt: null }; S.records.push(r); }
  Object.assign(r, { text: e.text.trim(), media: e.media, happenedAt: e.happenedAt, savedAt: Date.now(), status });
  leaveEdit(); S.recordView = status === 'draft' ? 'draft' : 'all'; S.tab = 'records'; S.stack = []; scrolls = {};
  toast(status === 'draft' ? '草稿已保存' : '记录已保存');
}

const OWNER_ONLY = new Set(['newRecord', 'editRecord', 'saveRecord', 'trashRecord', 'restore', 'purge', 'bindChild', 'applyYes', 'applyNo', 'removeMember', 'sendInvite', 'renewInvite']);
const find = (list, id) => list.find((x) => x.id === id);
const ACTIONS = {
  noop() { return false; },
  tab(k) { S.tab = k; S.stack = []; delete scrolls[`0|${k}|`]; },
  go(name, a, b, c) { if (PAGES[name].owner && !isOwner()) return toast('只有主账号可以操作'); const args = [a, c || b].filter(Boolean); go(name, ...args); if (name === 'meals') S.mealDay = null; if (name === 'feedback') S.form = { fbType: FEEDBACK_TYPES[0] }; if (name === 'bind') S.form = {}; },
  back() {
    if (current().name !== 'edit') return void S.stack.pop();
    if (snapshot() === S.edit.before) return leaveEdit();
    if (S.edit.draft) ask('要保存草稿吗？', '下次可以接着写。', ['不保存', leaveEdit, 'soft'], ['存草稿', () => saveRecord('draft')]);
    else ask('放弃这次修改吗？', '原来的记录会保持不变。', ['继续编辑', () => {}, 'soft'], ['放弃修改', leaveEdit, 'danger']);
  },
  sheet(name) { S.sheet = { name }; }, closeSheet() { S.sheet = null; },
  dialog(i) { const fn = S.dialog.buttons[i][1]; S.dialog = null; fn(); },
  switchKid(id) {
    S.sheet = null; if (id === S.childId) return;
    S.childId = id; resetLists();
    // 详情页属于上一个孩子，切换后退回到仍然成立的列表页
    S.stack = S.stack.filter((p) => !['article', 'report', 'record', 'msg'].includes(p.name));
    flash(); toast(`已切换到${child().nick}`);
  },
  openChild(id) { if (id !== S.childId) { S.childId = id; resetLists(); toast(`已切换到${child().nick}`); } go('child'); },
  recordView(k) { S.recordView = k; S.limits.records = 10; }, favView(k) { S.favView = k; }, mealDay(k) { S.mealDay = Number(k); },
  favRecord(id) { const r = find(S.records, id); r.fav = !r.fav; toast(r.fav ? '已收藏' : '已取消收藏'); },
  favPhoto(id) { const p = find(school().photos, id); p.fav = !p.fav; toast(p.fav ? '已收藏' : '已取消收藏'); },
  view(key, i) { S.viewer = { key, i: Number(i), zoom: false }; }, viewAt(i) { S.viewer.i = Number(i); S.viewer.zoom = false; }, zoom() { S.viewer.zoom = !S.viewer.zoom; }, closeViewer() { S.viewer = null; },
  download() { toast('已保存到手机（模拟）'); },
  newRecord() { startEdit(null); }, editRecord(id) { startEdit(find(S.records, id)); }, saveRecord,
  addMedia(type) { const max = type === 'photo' ? 9 : 1; if (count(type) >= max) return toast(type === 'photo' ? '最多添加 9 张照片' : '最多添加 1 个视频'); S.sheet = { name: 'album', type, picked: [] }; },
  pick(a) { const s = S.sheet, max = (s.type === 'photo' ? 9 : 1) - count(s.type); if (s.picked.includes(a)) s.picked = s.picked.filter((x) => x !== a); else if (s.picked.length >= max) toast(s.type === 'photo' ? '最多添加 9 张照片' : '最多添加 1 个视频'); else s.picked.push(a); },
  confirmPick() { const { type, picked } = S.sheet; picked.forEach((art) => { const m = { id: uid('m'), type, art }; upload(m); S.edit.media.push(m); }); S.sheet = null; },
  retryUpload(id) { upload(find(S.edit.media, id)); }, rmMedia(id) { S.edit.media = S.edit.media.filter((m) => m.id !== id); },
  trashRecord(id) { ask('删除这条记录？', '会先放进回收站，30 天内可以恢复。', CANCEL, ['删除', () => { find(S.records, id).deletedAt = Date.now(); S.stack.pop(); toast('已移到回收站'); }, 'danger']); },
  restore(id) { find(S.records, id).deletedAt = null; toast('记录已恢复'); },
  purge(id) { ask('永久删除这条记录？', '删除后无法找回。', CANCEL, ['永久删除', () => { S.records = S.records.filter((r) => r.id !== id); toast('已永久删除'); }, 'danger']); },
  openMsg(id) { find(S.messages, id).read = true; go('msg', id); },
  readAll() { messages().forEach((m) => { m.read = true; }); toast('已全部标为已读'); },
  subscribe() { ask('允许发送重要通知？', '“向阳成长记”申请通过微信订阅消息提醒你。送达情况以微信规则为准。', ['暂不', () => {}, 'soft'], ['允许', () => { S.subscribed = true; toast('提醒已开启'); }]); },
  bindChild() {
    const { bindName = '', bindBirth, bindPhone = '' } = S.form, name = bindName.trim();
    if (!name || !bindBirth) return toast('请填写姓名和出生日期');
    if (new Date(bindBirth) > new Date()) return toast('出生日期不能晚于今天');
    if (!/^1\d{10}$/.test(bindPhone)) return toast('请填写 11 位手机号');
    if (S.children.some((c) => c.name === name && c.birth === bindBirth)) return toast('这个孩子已经绑定过了');
    const id = uid('k'), nick = name.length > 2 ? name.slice(-2) : name;
    S.children.push({ id, name, nick, look: 'boy', gender: '', birth: bindBirth, school: '向阳幼儿园', cls: '小三班', history: [['向阳幼儿园', '2026 秋季', '小三班']] });
    S.school[id] = makeSchool(id, esc(nick), '小三班'); S.messages.push(...makeMessages(id, esc(nick), S.school[id]).slice(0, 4)); S.members[0].kids.push(id);
    S.childId = id; resetLists(); S.stack.pop(); toast(`已绑定${nick}`);
  },
  inviteKid(id) { const k = S.sheet.kids || [S.childId]; S.sheet.kids = k.includes(id) ? k.filter((x) => x !== id) : [...k, id]; },
  sendInvite() {
    const kids = S.sheet.kids || [S.childId], mark = S; S.invites.unshift({ id: uid('i'), kids, createdAt: Date.now() }); S.sheet = null; toast('邀请已分享（模拟）');
    setTimeout(() => { if (S !== mark) return; S.applies.push({ id: uid('y'), name: '林晓', rel: '姑姑', look: 'mom', kids, at: Date.now() }); toast('姑姑提交了加入申请'); render(); }, 2600);
  },
  renewInvite(id) { find(S.invites, id).createdAt = Date.now(); toast('已生成新链接，7 天内有效'); },
  applyYes(id) { const a = find(S.applies, id); S.members.push({ id: uid('u'), name: a.name, rel: a.rel, look: a.look, kids: a.kids }); S.applies = S.applies.filter((x) => x !== a); toast(`${a.rel}已加入家庭`); },
  applyNo(id) { S.applies = S.applies.filter((x) => x.id !== id); toast('已拒绝申请'); },
  removeMember(id) { const m = find(S.members, id); ask(`移除${esc(m.rel)}？`, '对方会立即失去线上访问权限。', CANCEL, ['移除', () => { S.members = S.members.filter((x) => x !== m); toast(`已移除${m.rel}`); }, 'danger']); },
  fbType(t) { S.form.fbType = t; }, fbAdd() { const arts = Object.keys(SCENES), p = S.form.fbPics ||= []; p.push(arts[p.length]); }, fbRm(i) { S.form.fbPics.splice(i, 1); },
  sendFeedback() { if (!(S.form.fbText || '').trim()) return toast('请先写下想说的话'); S.form = {}; S.stack.pop(); toast('收到啦，谢谢你的反馈'); },
  retry() { flash(); }, relogin() { S.sim = 'normal'; toast('登录成功，已回到刚才的页面'); },
  role(k) { Object.assign(S, { role: k, tab: 'home', stack: [], sheet: null, dialog: null, viewer: null, edit: null, recordView: 'all', sim: 'normal' }); if (viewer() && !myKids().some((c) => c.id === S.childId)) S.childId = myKids()[0].id; resetLists(); },
  sim(k) { S.sim = k; }, uploadMode(k) { S.uploadFail = k === 'fail'; toast(S.uploadFail ? '新添加的内容会上传失败' : '上传恢复正常'); }, hiddenPhoto(k) { S.hiddenPhoto = k; },
  reset() { S = makeState(); scrolls = {}; toast('已恢复初始数据'); },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const { act: name, a, b, c } = el.dataset;
  if (OWNER_ONLY.has(name) && !isOwner()) return toast('只有主账号可以操作');
  if (ACTIONS[name](a, b, c) !== false) render();
});
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', (e) => {
  const path = e.target.dataset.model; if (!path) return;
  const [group, key] = path.split('.');
  if (key === 'happenedAt') { const t = new Date(e.target.value).getTime(); if (t) S.edit.happenedAt = t; } else S[group][key] = e.target.value;
  if (e.target.dataset.rerender) render();
});
const tick = () => { const d = new Date(); $('#clock').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
tick(); setInterval(tick, 10000);
render();
