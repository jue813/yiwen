/* 译问 · 子页面渲染：通知 / 竞赛 / 活动 / 社团 / 学分 / 问答 */

(function () {
  'use strict';
  const app = document.getElementById('pageApp');
  if (!app || typeof YW === 'undefined') return;

  const page = document.body.dataset.page;
  const days = (d) => {
    const t = new Date(d.replace(/-/g, '/'));
    return Math.max(0, Math.ceil((t - new Date()) / 86400000));
  };
  const uniq = (arr) => Array.from(new Set(arr));

  /* ---------- 通用工具条 ---------- */
  function toolbar(cats, count, label) {
    return `
      <div class="sub-toolbar">
        <div class="chips" id="chips">
          <button class="chip is-on" data-cat="all">全部</button>
          ${cats.map(c => `<button class="chip" data-cat="${c}">${c}</button>`).join('')}
        </div>
        <span class="sub-count">共 ${count} ${label}</span>
      </div>`;
  }
  function bindFilter(listEl, renderFn, items) {
    const chips = document.querySelectorAll('#chips .chip');
    if (!chips.length) return;
    chips.forEach(ch => {
      ch.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('is-on'));
        ch.classList.add('is-on');
        const cat = ch.dataset.cat;
        const filtered = cat === 'all' ? items : items.filter(i => i.cat === cat);
        listEl.innerHTML = renderFn(filtered);
      });
    });
  }

  /* ---------- 通知 ---------- */
  if (page === 'notice') {
    const cats = uniq(YW.notices.map(n => n.cat));
    const row = (n) => `
      <article class="notice-row" data-id="${n.id}">
        <div class="notice-row__date">${n.date}</div>
        <div>
          <h3>${n.title}</h3>
          <p>${n.summary}</p>
          ${n.no ? `<span class="notice-row__no">${n.no}</span>` : ''}
        </div>
        <div class="notice-row__tags">
          <span class="badge">${n.cat}</span>
        </div>
      </article>`;
    const detail = (n) => `
      <div class="notice-detail">
        <div class="notice-detail__head">
          <button class="notice-detail__back" id="detailBack">← 返回</button>
          <div class="notice-detail__t">
            <h2>${n.title}</h2>
            <div class="notice-detail__meta">${n.no || n.cat} · ${n.date}</div>
          </div>
          ${n.pdf ? `<a class="btn btn--seal" href="${n.pdf}" target="_blank" rel="noopener">查看原始文件 PDF ↗</a>` : ''}
        </div>
        <div class="reader">
          <div>
            <div class="reader__col-h"><h3>官方原文</h3><span>${n.no || '教务处'}</span></div>
            <div class="doc-original">
              <div class="doc-no">${n.no || ''}</div>
              <div class="doc-body">${n.original.map(p => `<p>${p}</p>`).join('')}</div>
              <div class="seal-stamp">教务处<br>${n.date}</div>
            </div>
          </div>
          <div>
            <div class="reader__col-h"><h3>译问批注</h3><span>读完约 40 秒 · ${n.brief.length} 条要点</span></div>
            <div class="doc-human is-play">
              <div class="doc-human__head"><span class="who">要点版</span><span class="tm">${n.brief.length} 条要点</span></div>
              <ul class="brief">${n.brief.map(([k, v]) => `<li><span class="k">${k}</span><span class="v">${v}</span></li>`).join('')}</ul>
              <div class="hand-note">${n.note}</div>
            </div>
          </div>
        </div>
      </div>`;
    const renderList = (arr) => {
      app.innerHTML = toolbar(cats, YW.notices.length, '条通知') + `<div class="notice-list" id="list">${arr.map(row).join('')}</div>`;
      document.getElementById('list').addEventListener('click', (e) => {
        const r = e.target.closest('.notice-row');
        if (!r) return;
        const n = YW.notices.find(x => x.id === r.dataset.id);
        if (n) {
          app.innerHTML = detail(n);
          document.getElementById('detailBack').addEventListener('click', () => renderList(YW.notices));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    };
    renderList(YW.notices);
    bindFilter(document.getElementById('list'), (arr) => arr.map(row).join(''), YW.notices);
  }

  /* ---------- 竞赛：从"列表"升级为"参赛决策工具" ---------- */
  if (page === 'competition') {
    const LEVELS = ['国家级', '省级', '市级', '校级'];
    const all = YW.competitions;
    const order = { '国家级': 0, '省级': 1, '市级': 2, '校级': 3 };
    const sorted = [...all].sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9));

    const levelBadge = (lv) => {
      const cls = lv === '国家级' ? 'lv--native' : lv === '省级' ? 'lv--prov' : lv === '市级' ? 'lv--city' : 'lv--school';
      return `<span class="lv ${cls}">${lv}</span>`;
    };
    const links = (c) => [
      c.official ? `<a href="${c.official}" target="_blank" rel="noopener">官方原文 ↗</a>` : '',
      c.pdf ? `<a href="${c.pdf}" target="_blank" rel="noopener">校内通知 ↗</a>` : ''
    ].filter(Boolean).join('');

    const card = (c) => `
      <article class="comp" data-id="${c.name}">
        <div class="comp__top">
          ${levelBadge(c.level)}
          <span class="badge">${c.cat}</span>
          <span class="badge badge--mute">${c.status}</span>
        </div>
        <h3>${c.name}</h3>
        <p>${c.intro}</p>
        <div class="comp__facts">
          <div><small>参赛对象</small><span>${c.target}</span></div>
          <div><small>报名时间</small><span>${c.register}</span></div>
          <div><small>截止时间</small><span>${c.status === '决赛阶段' ? '初赛已结束 · 12 月决赛' : c.deadline.replace(/-/g, '.')}</span></div>
        </div>
        <div class="comp__foot">
          <div class="comp__cd">${c.status === '决赛阶段' ? '<b>12 月</b><small>线下决赛</small>' : `<b>${days(c.deadline)}</b><small>天后截止</small>`}</div>
          <div class="comp__meta">${c.org}${links(c) ? `<br>${links(c)}` : ''}</div>
        </div>
        <button class="comp__toggle" data-toggle="${c.name}" aria-expanded="false">展开比什么 / 要准备什么 <span>＋</span></button>
        <div class="comp__detail" id="detail-${encodeURIComponent(c.name)}">
          <div class="comp__detail-row"><small>需要准备</small><p>${c.prep}</p></div>
          <div class="comp__detail-row"><small>比什么内容</small><p>${c.content}</p></div>
          <div class="comp__detail-row"><small>主办 / 组织</small><p>${c.org}</p></div>
          <p class="comp__detail-note">报名与细则以当年组委会和学校通知为准。校内参赛须赛前完成《学科竞赛参赛申请表》审批。</p>
        </div>
      </article>`;

    const levelsPresent = LEVELS.filter(l => all.some(c => c.level === l));
    const levelBar = `
      <div class="comp-levelbar">
        <span class="comp-levelbar__label">按级别筛选</span>
        <div class="comp-levelbar__chips">
          <button class="lvl-chip is-on" data-level="all">全部 ${all.length}</button>
          ${levelsPresent.map(l => `<button class="lvl-chip" data-level="${l}">${l} ${all.filter(c => c.level === l).length}</button>`).join('')}
        </div>
      </div>`;
    const head = `
      <div class="comp-intro">
        <p>从校级到国家级，${all.length} 项赛事按级别分档。点开任意一项，看清楚<b>谁参加、要准备什么、比什么内容</b>，再决定报不报——不用再去群里问学长。</p>
        <p class="comp-intro__src">信息来源：各竞赛官方网站 + 校内通知 · 参赛细则以当年组委会发布为准</p>
      </div>`;

    app.innerHTML = head + levelBar + `<div class="comp-count" id="compCount">共 ${all.length} 项</div><div class="grid-2" id="list">${sorted.map(card).join('')}</div>`;

    const list = document.getElementById('list');
    const bindToggles = () => {
      list.querySelectorAll('.comp__toggle').forEach(btn => {
        btn.onclick = () => {
          const name = btn.dataset.toggle;
          const detail = document.getElementById('detail-' + encodeURIComponent(name));
          if (!detail) return;
          const on = detail.classList.toggle('is-open');
          btn.setAttribute('aria-expanded', String(on));
          btn.querySelector('span').textContent = on ? '－' : '＋';
          btn.firstChild.textContent = on ? '收起详情 ' : '展开比什么 / 要准备什么 ';
        };
      });
    };
    bindToggles();

    const chips = document.querySelectorAll('.lvl-chip');
    chips.forEach(ch => ch.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('is-on'));
      ch.classList.add('is-on');
      const lv = ch.dataset.level;
      const filtered = lv === 'all' ? sorted : sorted.filter(c => c.level === lv);
      list.innerHTML = filtered.map(card).join('');
      document.getElementById('compCount').textContent = `共 ${filtered.length} 项`;
      bindToggles();
    }));
  }

  /* ---------- 活动 ---------- */
  if (page === 'activity') {
    const cats = uniq(YW.activities.map(a => a.cat));
    const row = (a) => `
      <article class="notice-row">
        <div class="notice-row__date" style="font-family:var(--serif);font-size:13px;color:var(--ink-2)">${a.date}</div>
        <div>
          <h3>${a.name}</h3>
          <p>${a.intro}</p>
          <p style="color:var(--ink-3);font-size:12px;margin-top:6px">${a.place} · 主办：${a.org}</p>
        </div>
        <div class="notice-row__tags"><span class="badge">${a.cat}</span></div>
      </article>`;
    app.innerHTML = toolbar(cats, YW.activities.length, '场活动')
      + `<p style="font-size:12px;color:var(--ink-3);margin:-2px 0 18px;line-height:1.8">2026 年 11 月真实校园活动，整理自「西译青年」公众号 · <a href="http://mp.weixin.qq.com/s?__biz=MzA5MzQ2NjAyNA==&mid=2652497429&idx=1&sn=15de9b6c6348aea089693eeb3b832501" target="_blank" rel="noopener" style="color:var(--seal);border-bottom:1px solid rgba(181,50,50,.4)">查看推文原文 ↗</a></p>`
      + `<div class="notice-list" id="list">${YW.activities.map(row).join('')}</div>`;
    bindFilter(document.getElementById('list'), (arr) => arr.map(row).join(''), YW.activities);
  }

  /* ---------- 社团 ---------- */
  if (page === 'club') {
    const cats = uniq(YW.clubs.map(c => c.cat));
    const card = (c) => `
      <article class="club-card">
        <div class="club-card__media">
          <img src="assets/img/${c.img}" alt="${c.name} 活动照片" loading="lazy">
          <span class="badge">${c.cat}</span>
        </div>
        <div class="club-card__body">
          <h3>${c.name}</h3>
          <p>${c.line}</p>
          <p style="color:var(--ink-3);font-size:12px;margin-top:8px;line-height:1.8">${c.desc}</p>
        </div>
      </article>`;
    const roster = YW.clubRoster;
    const rosterHTML = roster ? `
      <div style="margin-top:46px;padding-top:26px;border-top:1px solid var(--line)">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:10px;margin-bottom:18px">
          <h3 class="panel__title" style="margin:0"><span class="num">全</span>团属 ${roster.total} 家学生社团完整名录</h3>
          <span style="font-size:11.5px;color:var(--ink-3)">来源：${roster.source}</span>
        </div>
        <p style="font-size:12.5px;color:var(--ink-2);line-height:1.9;margin-bottom:22px">
          上方 ${YW.clubs.length} 家为有校园实拍照片的代表社团，下方为官方 5 大类完整名单。名录按公开推文整理，具体以校团委当年公示为准。
        </p>
        ${roster.groups.map(g => `
          <div style="margin-bottom:20px">
            <div style="font-family:var(--serif);font-size:14px;font-weight:700;color:var(--seal);margin-bottom:10px">${g.cat}<span style="font-family:var(--hei);font-size:11px;font-weight:400;color:var(--ink-3);margin-left:8px">${g.items.length} 家</span></div>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${g.items.map(n => `<span style="font-size:12.5px;color:var(--ink-2);border:1px solid var(--line);background:var(--card);padding:6px 12px">${n}</span>`).join('')}
            </div>
          </div>`).join('')}
      </div>` : '';
    app.innerHTML = toolbar(cats, String(roster ? roster.total : 42), '个社团') + `<div class="club-grid" id="list">${YW.clubs.map(card).join('')}</div>` + rosterHTML;
    bindFilter(document.getElementById('list'), (arr) => arr.map(card).join(''), YW.clubs);
  }

  /* ---------- 学分 ---------- */
  if (page === 'credit') {
    const m = YW.credit;
    app.innerHTML = `
      <div class="credit-cards">
        <div class="credit-card">
          <small>TOTAL / 素质拓展</small>
          <b>${m.total}<em>学分（本科）</em></b>
          <p>修满方可毕业，四个模块均需达标</p>
        </div>
        <div class="credit-card">
          <small>DONE / 已完成</small>
          <b style="color:var(--seal)"><span id="creditDone">${m.done}</span><em>学分</em></b>
          <p>还剩 <span id="creditGap">${(m.total - m.done).toFixed(1)}</span> 学分，改数字会实时重算</p>
        </div>
        <div class="credit-card">
          <small>MAX / 单次转换上限</small>
          <b>30<em>学分</em></b>
          <p>竞赛、证书、论文等成果可折算课程学分</p>
        </div>
      </div>

      <div class="credit-grid">
        <div>
          <h3 class="panel__title" style="margin-bottom:8px"><span class="num">A</span>四个模块完成度</h3>
          <p style="font-size:12.5px;color:var(--ink-3);margin-bottom:16px">点数字直接改，进度条和缺口会跟着重算。</p>
          ${m.modules.map((x, i) => {
            const pct = Math.min(100, (x.done / x.need) * 100);
            return `<div style="margin-bottom:20px;padding-bottom:16px;border-bottom:1px dashed var(--line)">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
                <span style="font-family:var(--serif);font-size:15px;font-weight:700">${x.name}${x.pdf ? ` <a href="${x.pdf}" target="_blank" rel="noopener" style="font-size:11px;color:var(--seal);border:1px solid rgba(181,50,50,.3);padding:1px 6px;border-radius:2px;margin-left:4px;font-weight:400;font-family:var(--hei)">原文 PDF</a>` : ''}</span>
                <span style="display:flex;align-items:baseline;gap:4px;font-family:var(--serif);color:var(--seal);font-size:14px">
                  <input class="credit-in" data-i="${i}" type="number" min="0" max="${x.need}" step="0.1" value="${x.done}"
                    style="width:62px;padding:4px 6px;border:1px solid var(--line);background:var(--card);color:var(--seal);font-family:var(--serif);font-size:14px;text-align:right">
                  <span>/ ${x.need}</span>
                </span>
              </div>
              <div style="height:5px;background:rgba(29,36,34,.08);margin-top:10px">
                <div class="credit-bar" data-i="${i}" style="height:100%;width:${pct}%;background:var(--seal)"></div>
              </div>
            </div>`;
          }).join('')}
          <p style="font-size:12.5px;color:var(--ink-2);line-height:2">
            认定流程：教务系统提交申请 → 辅导员审核材料 → 学院行政副院长审批 → 学院统计。<br>
            每学期期末开放学分认定系统，所有学生均须在系统内提交并上传证明材料。
          </p>
          <p style="font-size:12.5px;color:var(--ink-2);line-height:2;margin-top:12px">
            信息工程学院学生另需完成课外学习活动 <b style="color:var(--seal)">2 学分</b>（至少参加 2 次学科竞赛）。
            <a href="assets/pdf/extra-study.pdf" target="_blank" rel="noopener" style="color:var(--seal);border-bottom:1px solid rgba(181,50,50,.4)">原文 PDF ↗</a>
          </p>
        </div>

        <div>
          <h3 class="panel__title" style="margin-bottom:16px"><span class="num">B</span>常见成果折算</h3>
          <table class="table">
            <thead><tr><th>成果</th><th>可认定学分</th></tr></thead>
            <tbody>
              <tr><td>CET-4 合格</td><td><b>2</b></td></tr>
              <tr><td>CET-6 合格</td><td><b>4</b></td></tr>
              <tr><td>计算机二级及以上</td><td><b>2</b></td></tr>
              <tr><td>一类国家级竞赛一等奖</td><td><b>10</b></td></tr>
              <tr><td>一类省级竞赛一等奖</td><td><b>4</b></td></tr>
              <tr><td>一类市级竞赛一等奖</td><td><b>2</b></td></tr>
              <tr><td>软件著作权</td><td><b>1</b></td></tr>
              <tr><td>实用新型专利</td><td><b>2</b></td></tr>
            </tbody>
          </table>
          <p style="font-size:12px;color:var(--ink-3);margin-top:12px;line-height:1.9">同一成果只认定一次，按就高原则执行；集体项目分值由指导教师与项目负责人商定分配。<br><a href="assets/pdf/credit-bank.pdf" target="_blank" rel="noopener" style="color:var(--seal);border-bottom:1px solid rgba(181,50,50,.4)">查看《学分银行管理办法》原文 PDF ↗</a></p>
        </div>
      </div>`;

    const calc = () => {
      let done = 0;
      m.modules.forEach((x, i) => {
        const el = document.querySelector(`.credit-in[data-i="${i}"]`);
        const v = el ? Math.max(0, Math.min(x.need, parseFloat(el.value) || 0)) : x.done;
        x.done = v;
        done += v;
        const bar = document.querySelector(`.credit-bar[data-i="${i}"]`);
        if (bar) bar.style.width = Math.min(100, (v / x.need) * 100) + '%';
      });
      m.done = done;
      document.getElementById('creditDone').textContent = done.toFixed(1);
      document.getElementById('creditGap').textContent = Math.max(0, m.total - done).toFixed(1);
      const hero = document.getElementById('creditDoneHero');
      if (hero) hero.textContent = done.toFixed(1);
    };
    document.querySelectorAll('.credit-in').forEach(el => el.addEventListener('input', calc));
  }

  /* ---------- 问答 ---------- */
  if (page === 'ask') {
    const qa = [
      ['因考试违纪被处理，还能补考吗？', '不能。该课程成绩无效，不得参加补考，须重修；一般违纪给予警告或严重警告，严重作弊可留校察看直至开除学籍。'],
      ['素质拓展学分差一点怎么办？', '先看四个模块各自的缺口。经典阅读和实践教学活动周不能互相替代，其余模块之间可以互相替换认证。'],
      ['奖学金评定主要看什么？', '学业成绩排名为基础，综合素质测评（含第二课堂、志愿服务、竞赛获奖）为加分项，具体分值以学院细则为准。'],
      ['学分银行可以换哪些成果？', '学科竞赛获奖、职业资格证书、专利与软件著作权、公开发表论文、大创项目结题等；每学期申请一次，单次不超过 30 学分。'],
      ['竞赛要提前办什么手续？', '赛前填写《学科竞赛参赛申请表》，经指导教师签字、学院审核、教务处批准后才算数，赛后补办通常不予认定。']
    ];
    app.innerHTML = `
      <div class="ask-grid">
        <div>
          <div class="ask-box">
            <textarea id="askInput" placeholder="描述你的问题，例如：这学期的学分认定截止到几号？"></textarea>
            <div class="ask-box__foot">
              <span class="ask-box__hint">回答问题只依据校内公开文件，不编造</span>
              <button class="btn btn--seal" id="askBtn" style="padding:10px 22px">提问</button>
            </div>
          </div>
          <div class="ask-samples">
            ${['西译哪年创办', '西译有几个语种', '西译有多少社团', '学分认定截止', '四六级口语时间', '考试作弊怎么处理'].map(t => `<button data-q="${t}">${t}</button>`).join('')}
          </div>

          <div class="faq" style="margin-top:36px">
            <h3 class="panel__title" style="margin-bottom:8px"><span class="num">Q</span>高频问题</h3>
            ${qa.map(([q, a], i) => `
              <details style="border-bottom:1px solid var(--line);padding:16px 0" ${i === 0 ? 'open' : ''}>
                <summary style="cursor:pointer;font-family:var(--serif);font-size:15px;font-weight:700;list-style:none">${q}</summary>
                <p style="font-size:13.5px;color:var(--ink-2);line-height:1.95;margin-top:10px">${a}</p>
              </details>`).join('')}
          </div>
        </div>

        <div id="about" style="border-left:1px solid var(--line);padding-left:24px">
          <div class="eyebrow" style="margin-bottom:14px">关于译问</div>
          <p style="font-family:var(--serif);font-size:16px;line-height:2;color:var(--ink)">
            译问把西安翻译学院的官方通知和校园知识，翻译成学生照着就能做的步骤。问答不做生成，只做检索：每个回答都能落回一份原文。
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 12px">
            <span style="font-size:11.5px;border:1px solid var(--line);padding:5px 10px;color:var(--ink-2)">${YW.notices.length} 份通知</span>
            <span style="font-size:11.5px;border:1px solid var(--line);padding:5px 10px;color:var(--ink-2)">${(YW.kb || []).length} 张西译知识卡</span>
            <span style="font-size:11.5px;border:1px solid var(--line);padding:5px 10px;color:var(--ink-2)">${YW.clubRoster ? YW.clubRoster.total : 42} 家社团</span>
          </div>
          <p style="font-size:12.5px;color:var(--ink-2);line-height:2">
            检索方式：中文双字切分 + TF-IDF 词频权重 + 同义词扩展，低于阈值直接拒答。<br>
            双源语料：校内通知 + 西译知识卡（校史 / 校情 / 地标 / 社团 / 荣誉），均标注来源。<br>
            技术栈：纯前端 HTML / CSS / JavaScript，无后端、无框架。<br>
            资料来源：学校官网、招生网、「西译青年」公众号；信息以学校官方发布为准。
          </p>
        </div>
      </div>`;

    const input = document.getElementById('askInput');
    const btn = document.getElementById('askBtn');

    /* 同义词：只在查询侧扩展，不改原文 */
    const SYN = [
      ['补考', '重修 考试 违纪'],
      ['挂科', '重修 考试 成绩'],
      ['学分', '学分认定 学分银行 转换 素质拓展'],
      ['奖学金', '励志奖学金 助学金 评定 综合素质测评'],
      ['助学金', '奖学金 评定'],
      ['四六级', '四级 六级 口语 考试'],
      ['竞赛', '学科竞赛 参赛 申请表 获奖'],
      ['作弊', '违纪 考试 处分'],
      ['毕业', '素质拓展 必修 学分'],
      ['入团', '两红两优 团员 申报'],
      ['推优', '两红两优 团员'],
      ['晨读', '晨读晨练 之星 评选'],
      ['开课', '开课计划 课程 学分'],
      ['决赛', '路演 答辩 晋级 决赛'],
      ['建校', '创办 成立 校史 1987 丁祖诒'],
      ['校史', '创办 1987 丁祖诒 发展'],
      ['社团', '学生社团 42 团属 纳新 类别'],
      ['钟塔', '地标 建筑 校史馆 太乙宫'],
      ['地标', '钟塔 校史馆 图书馆 金鱼广场'],
      ['外语', '英语 日语 德语 法语 俄语 朝鲜语 西班牙语 语种'],
      ['语种', '英语 日语 德语 法语 俄语 朝鲜语 西班牙语'],
      ['排名', '软科 民办 荣誉 最满意大学'],
      ['英语角', '口语 尖兵队 每周三'],
      ['辩论', '辩赛 鸣辩杯 辩题 新生'],
      ['非遗', '腰鼓 烙画 书画 文化']
    ];
    const STOP = new Set(['怎么', '什么', '如何', '可以', '需要', '请问', '一下', '这个', '那个', '我们', '学校', '学院', '西安', '翻译', '时候', '多少', '哪些', '哪个']);
    const norm = s => (s || '').replace(/[\s　，。、；：？！“”‘’（）《》【】,.!?;:"'()[\]<>—…·\-]/g, '');
    const tokens = s => {
      const out = new Set();
      const t = norm(s).toLowerCase();
      (t.match(/[一-龥]+/g) || []).forEach(run => {
        if (run.length === 1) out.add(run);
        for (let i = 0; i < run.length - 1; i++) out.add(run.slice(i, i + 2));
        if (run.length <= 3) out.add(run);
      });
      (t.match(/[a-z0-9]+/g) || []).forEach(w => out.add(w));
      return out;
    };
    /* 双源检索：13 份校内通知 + 8 张西译知识卡
       两类数据结构一致，统一走同一套词频检索；知识卡带 source 字段标明出处。 */
    const corpus = [
      ...YW.notices.map(n => ({ ...n, _kind: 'notice' })),
      ...(YW.kb || []).map(k => ({ ...k, _kind: 'kb' }))
    ];
    const docs = corpus.map(n => ({
      n,
      titleTok: tokens(n.title),
      tok: tokens([n.title, n.summary, n.note, ...(n.brief || []).map(b => b.join(' ')), ...(n.original || [])].join(' '))
    }));
    const df = {};
    docs.forEach(d => d.tok.forEach(t => { df[t] = (df[t] || 0) + 1; }));
    const idf = t => Math.log((docs.length + 1) / ((df[t] || 0) + 0.5));
    const expand = q => SYN.filter(([k]) => norm(q).includes(k)).map(([, v]) => v).join(' ');
    const timeWords = /(什么时候|时间|日期|几号|截止|几月|哪天)/;
    const hasDate = n => (n.brief || []).some(([k, v]) => /\d{1,2}\s*月|\d{1,2}\s*日/.test(v))
      || (n.original || []).some(t => /\d{1,2}\s*月/.test(t));
    const search = q => {
      const qt = [...tokens(q + ' ' + expand(q))].filter(t => !STOP.has(t));
      const askTime = timeWords.test(q);
      return docs.map(d => {
        let score = 0, hits = 0;
        const matched = [];   // 命中词与权重，用于溯源可视化
        qt.forEach(t => {
          if (d.tok.has(t)) {
            const w = idf(t);
            score += w; hits++;
            matched.push({ t, w: w + (d.titleTok.has(t) ? 0.6 : 0), title: d.titleTok.has(t) });
          } else if (d.titleTok.has(t)) { score += 0.6; }
        });
        if (askTime && hasDate(d.n)) score += 3;   // 问时间时，优先有明确日期的文件
        return { d, score, hits, matched };
      }).sort((a, b) => b.score - a.score);
    };

    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

    /* ---------- 溯源可视化：把检索黑箱拆开给评委看 ---------- */
    const traceHTML = (top, ranked, q) => {
      const maxScore = Math.max(top.score, 0.001);
      const others = ranked.slice(1, 4);
      const queryTokens = [...tokens(q + ' ' + expand(q))].filter(t => !STOP.has(t)).slice(0, 12);
      const confidence = top.hits >= 3 && top.score >= 5 ? '强' : top.hits >= 2 ? '中' : '弱';
      const confColor = confidence === '强' ? 'var(--seal)' : confidence === '中' ? '#a9772e' : 'var(--ink-3)';
      const pct = (s) => Math.max(4, Math.round((s / maxScore) * 100));
      const maxW = Math.max(...top.matched.map(m => m.w), 0.001);
      return `
        <div class="trace" data-trace>
          <button class="trace__head" data-trace-toggle aria-expanded="false">
            <span class="trace__dot"></span>
            <span class="trace__title">译问是怎么找到这个答案的</span>
            <span class="trace__badge">可解释检索</span>
            <span class="trace__arrow">展开检索过程 ＋</span>
          </button>
          <div class="trace__body">
            <div class="trace__step">
              <div class="trace__step-h"><b>01</b> 你的问题拆成这些词<span>中文双字切分 · 同义词扩展</span></div>
              <div class="trace__tokens">
                ${queryTokens.map((t, i) => {
                  const hit = top.matched.find(m => m.t === t);
                  return `<span class="trace__tok ${hit ? 'is-hit' : ''}" title="${hit ? '命中，权重 ' + hit.w.toFixed(2) : '未命中'}">${esc(t)}${hit ? `<i>${hit.title ? '标题' : ''}</i>` : ''}</span>`;
                }).join('')}
              </div>
            </div>
            <div class="trace__step">
              <div class="trace__step-h"><b>02</b> 命中依据与相关度<span>TF-IDF 词频权重 · 标题加权</span></div>
              <div class="trace__bars">
                <div class="trace__bar-row is-top">
                  <div class="trace__bar-label"><span class="trace__rank">1</span>${esc(top.d.n.title)}<em>${top.d.n._kind === 'kb' ? '知识卡' : '通知'}</em></div>
                  <div class="trace__bar-track"><div class="trace__bar-fill" style="width:${pct(top.score)}%"></div></div>
                  <div class="trace__bar-score">${top.score.toFixed(1)}</div>
                </div>
                ${others.map((o, i) => `
                  <div class="trace__bar-row">
                    <div class="trace__bar-label"><span class="trace__rank">${i + 2}</span>${esc(o.d.n.title)}<em>${o.d.n._kind === 'kb' ? '知识卡' : '通知'}</em></div>
                    <div class="trace__bar-track"><div class="trace__bar-fill is-dim" style="width:${pct(o.score)}%"></div></div>
                    <div class="trace__bar-score">${o.score.toFixed(1)}</div>
                  </div>`).join('')}
              </div>
            </div>
            <div class="trace__step">
              <div class="trace__step-h"><b>03</b> 命中词权重明细<span>越靠右权重越高</span></div>
              <div class="trace__weights">
                ${top.matched.slice(0, 8).map(m => `
                  <div class="trace__weight-row"><span>${esc(m.t)}</span><div class="trace__weight-track"><div style="width:${Math.max(6, (m.w / maxW) * 100)}%"></div></div><b>${m.w.toFixed(2)}</b></div>`).join('') || '<span style="font-size:12px;color:var(--ink-3)">无直接命中词</span>'}
              </div>
            </div>
            <div class="trace__verdict">
              <span>依据强度：<b style="color:${confColor}">${confidence}</b></span>
              <span>命中 <b>${top.hits}</b> 个词 · 相关度 <b>${top.score.toFixed(1)}</b></span>
              <span class="trace__verdict-note">低于阈值时译问会拒答，而不是编一个答案</span>
            </div>
          </div>
        </div>`;
    };

    const answerHTML = (n, q, top, ranked) => {
      const asksTime = timeWords.test(q);
      const timeInDoc = (n.brief || []).some(([k, v]) => /\d{1,4}\s*[年月日]/.test(v))
        || (n.original || []).some(t => /\d{1,2}\s*月\s*\d{0,2}\s*日?/.test(t));
      const asksMoney = /(多少钱|金额|多少元|费用|几块钱)/.test(q);
      const moneyInDoc = (n.brief || []).some(([k, v]) => /\d+\s*元/.test(v))
        || (n.original || []).some(t => /\d+\s*元/.test(t));
      let gap = '';
      if (asksTime && !timeInDoc) gap += `<p style="font-size:12.5px;color:var(--ink-3);margin-top:10px;line-height:1.9">注：这份文件没有写明具体时间，以学校后续通知为准。</p>`;
      if (asksMoney && !moneyInDoc) gap += `<p style="font-size:12.5px;color:var(--ink-3);margin-top:10px;line-height:1.9">注：这份文件没有写明具体金额，以当年评定通知为准。</p>`;
      return `
        <div class="ask-answer" style="margin-top:18px;border:1px solid var(--line);border-left:2px solid var(--seal);background:var(--card);padding:20px 22px">
          <div style="font-size:11px;letter-spacing:.2em;color:var(--ink-3);margin-bottom:10px">译问的回答 · ${n._kind === 'kb' ? '西译知识卡' : '校内通知'} · 检索自《${esc(n.title)}》</div>
          <div style="font-family:var(--serif);font-size:15.5px;line-height:1.9;color:var(--ink)">${n.summary}</div>
          ${(n.brief || []).length ? `<div style="margin-top:12px;border-top:1px dashed var(--line);padding-top:10px">
            ${(n.brief || []).map(([k, v]) => `<div style="display:flex;gap:12px;padding:6px 0;font-size:13.5px;line-height:1.85"><b style="flex:0 0 64px;color:var(--ink-3);font-weight:400">${k}</b><span style="color:var(--ink)">${v}</span></div>`).join('')}
          </div>` : ''}
          ${n.note ? `<p style="font-size:12.5px;color:var(--ink-2);line-height:1.95;margin-top:12px;padding-left:12px;border-left:2px solid rgba(181,50,50,.25)">${n.note}</p>` : ''}
          ${gap}
          <div style="font-size:11.5px;color:var(--ink-3);margin-top:12px">依据：${n._kind === 'kb' ? `西译知识卡 · 整理自${esc(n.source || '学校公开资料')}` : `西安翻译学院《${esc(n.title)}》`}${n.pdf ? ` · <a href="${n.pdf}" target="_blank" rel="noopener" style="color:var(--seal);border-bottom:1px solid rgba(181,50,50,.4)">${n._kind === 'kb' ? '查看来源 ↗' : '查看原文 PDF ↗'}</a>` : ''}</div>
          ${traceHTML(top, ranked, q)}
        </div>`;
    };

    const missHTML = (ranked, q) => {
      const sug = ranked.filter(x => x.hits >= 2).slice(0, 3);
      const near = ranked.slice(0, 3);
      const maxScore = Math.max(near[0]?.score || 0, 0.001);
      const rejectTrace = `
        <div class="trace" data-trace>
          <button class="trace__head" data-trace-toggle aria-expanded="false">
            <span class="trace__dot"></span>
            <span class="trace__title">为什么译问选择不回答</span>
            <span class="trace__badge">拒答也是设计</span>
            <span class="trace__arrow">展开检索过程 ＋</span>
          </button>
          <div class="trace__body">
            <div class="trace__step">
              <div class="trace__step-h"><b>01</b> 最接近的候选项<span>但没有一条达到作答阈值</span></div>
              <div class="trace__bars">
                ${near.map((o, i) => `
                  <div class="trace__bar-row ${i === 0 ? 'is-top' : ''}">
                    <div class="trace__bar-label"><span class="trace__rank">${i + 1}</span>${esc(o.d.n.title)}<em>${o.d.n._kind === 'kb' ? '知识卡' : '通知'}</em></div>
                    <div class="trace__bar-track"><div class="trace__bar-fill ${i === 0 ? '' : 'is-dim'}" style="width:${Math.max(4, Math.round(o.score / maxScore * 100))}%"></div></div>
                    <div class="trace__bar-score">${o.score.toFixed(1)}</div>
                  </div>`).join('')}
              </div>
            </div>
            <div class="trace__verdict">
              <span>最高命中 <b>${near[0]?.hits || 0}</b> 个词 · 相关度 <b>${(near[0]?.score || 0).toFixed(1)}</b></span>
              <span class="trace__verdict-note">未达阈值 → 不作答。宁可说不知道，也不编一个答案。</span>
            </div>
          </div>
        </div>`;
      return `
      <div class="ask-answer" style="margin-top:18px;border:1px solid var(--line);border-left:2px solid rgba(29,36,34,.25);background:var(--card);padding:20px 22px">
        <div style="font-size:11px;letter-spacing:.2em;color:var(--ink-3);margin-bottom:10px">译问的回答</div>
        <div style="font-family:var(--serif);font-size:15.5px;line-height:1.9">这个问题，我在收录的 ${YW.notices.length} 份通知和 ${(YW.kb || []).length} 张西译知识卡里没有找到依据。宁可说不知道，也不编一个答案。</div>
        ${sug.length ? `<p style="font-size:12.5px;color:var(--ink-2);margin-top:12px;line-height:1.9">可以换个问法，或者先看这些相关资料：</p>
        <div style="margin-top:6px">${sug.map(({ d }) => `<a href="${d.n._kind === 'kb' ? 'page-club.html' : 'page-notice.html'}" style="display:block;padding:8px 0;font-size:13.5px;color:var(--ink);border-bottom:1px dashed var(--line)">· ${d.n.title}</a>`).join('')}</div>`
        : `<p style="font-size:12.5px;color:var(--ink-2);margin-top:12px;line-height:1.9">建议直接看下面的入口，或咨询教务处、辅导员。</p>`}
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">
          <a href="page-notice.html" style="font-size:12px;color:var(--seal);border:1px solid rgba(181,50,50,.35);padding:6px 12px;text-decoration:none">翻全部通知 →</a>
          <a href="page-club.html" style="font-size:12px;color:var(--seal);border:1px solid rgba(181,50,50,.35);padding:6px 12px;text-decoration:none">看 42 家社团 →</a>
          <a href="page-credit.html" style="font-size:12px;color:var(--seal);border:1px solid rgba(181,50,50,.35);padding:6px 12px;text-decoration:none">算素质拓展学分 →</a>
        </div>
        <div style="font-size:11.5px;color:var(--ink-3);margin-top:12px">带上具体关键词再问会更容易命中，例如「学分认定截止」「四六级口语时间」。</div>
        ${rejectTrace}
      </div>`;
    };

    const bindTrace = () => {
      document.querySelectorAll('[data-trace-toggle]').forEach(btn => {
        if (btn.dataset.bound) return;
        btn.dataset.bound = '1';
        btn.addEventListener('click', () => {
          const trace = btn.closest('[data-trace]');
          const body = trace.querySelector('.trace__body');
          const on = body.classList.toggle('is-open');
          btn.setAttribute('aria-expanded', String(on));
          btn.querySelector('.trace__arrow').textContent = on ? '收起检索过程 －' : '展开检索过程 ＋';
          trace.classList.toggle('is-open', on);
        });
      });
    };

    const ask = () => {
      const q = (input.value || '').trim();
      if (!q) { input.focus(); return; }
      const ranked = search(q);
      const top = ranked[0];
      const box = document.querySelector('.ask-box');
      /* 知识卡是精确问答对：hits≥2 即可作答；通知信息更杂，仍需 hits≥3 */
      const strongEnough = top && top.score >= 3 && (top.hits >= 3 || (top.d.n._kind === 'kb' && top.hits >= 2));
      const html = strongEnough ? answerHTML(top.d.n, q, top, ranked) : missHTML(ranked, q);
      const old = document.querySelectorAll('.ask-answer');
      if (old.length >= 2) old[0].remove();
      box.insertAdjacentHTML('afterend', html);
      bindTrace();
      input.value = '';
      input.focus();
    };
    btn.addEventListener('click', ask);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ask(); }
    });
    document.querySelectorAll('.ask-samples button').forEach(b => {
      b.addEventListener('click', () => { input.value = b.dataset.q; input.focus(); });
    });
  }
})();
