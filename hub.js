import {groups, tables, settings, models, usage, usageColumns} from './demo-data.js';

const main = document.querySelector('#content');
const nav = document.querySelector('#navigation');
const menu = document.querySelector('#menu');
const layout = document.querySelector('.layout');
const routes = new Map(groups.flatMap(([group, items]) => items.map(([path, title]) => [path, {title, group}])));
const demoAsset = (name) => new URL(`./assets/${name}`, import.meta.url);
const href = (path) => `#${path}`;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));

nav.innerHTML = groups.map(([group, items]) => `
  <div class="nav-group"><div class="nav-label">${group}</div>${items.map(([path, title, icon]) => `
    <a href="${href(path)}"><span class="nav-icon" aria-hidden="true">${icon}</span>${title}</a>`).join('')}</div>`).join('');

function setMenu(open) {
  layout.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭侧边栏' : '打开侧边栏');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

function heading(title, description) {
  return `<div class="heading"><h1>${title}</h1><p>${description}</p></div>`;
}

function metrics(items) {
  return `<div class="metrics">${items.map(([label, value, context]) => `<article class="surface metric"><div>${label}</div><strong>${value}</strong><small>${context}</small></article>`).join('')}</div>`;
}

function trends() {
  const days = [['周一', 1220], ['周二', 1460], ['周三', 1690], ['周四', 1580], ['周五', 1980], ['周六', 2110], ['周日', 2800]];
  return `<section class="surface panel"><div class="panel-heading"><h2>近 7 日调用趋势</h2><span class="muted">按日统计</span></div>
    <div class="bars">${days.map(([day, value]) => `<div><span class="bar" style="--height:${value / 28}%" tabindex="0" aria-label="${day} ${value} 次"><span>${value.toLocaleString('zh-CN')}</span></span><small>${day}</small></div>`).join('')}</div></section>`;
}

const overviewMetrics = [['调用次数', '12,840', '近 7 日'], ['调用成功率', '99.4%', '所有模型'], ['用量费用', '¥350.05', '近 7 日'], ['钱包余额', '¥186.40', '演示账户']];
const tableMarkup = (columns, rows, interactive = true) => `
  <div class="table-scroll" tabindex="0" role="region" aria-label="数据表格"><table><thead><tr>${columns.map((cell) => `<th scope="col">${escapeHtml(cell)}</th>`).join('')}${interactive ? '<th scope="col">操作</th>' : ''}</tr></thead>
  <tbody>${rows.map((row, index) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}${interactive ? `<td><button type="button" class="text-button" data-row="${index}">详情<span class="sr-only"> ${escapeHtml(row[0])}</span></button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;

function dashboard(path) {
  const isHome = path === '/';
  main.innerHTML = `${isHome ? `<section class="hero"><div><h1>AI Hub 工作台</h1><p>浏览模型和调用数据，体验对话与图像创作。</p><div class="actions"><a class="button primary" href="${href('/pricing')}">浏览模型</a><a class="button light" href="${href('/usage-logs/common')}">查看使用日志</a></div></div><div class="hero-orbit" aria-hidden="true"><span></span><span></span><span></span><b>✦</b></div></section>` : heading('数据概览', '查看工作空间的用量、费用和调用趋势。')}
    ${metrics(overviewMetrics)}<div class="dashboard-columns">${trends()}<section class="surface panel"><div class="panel-heading"><h2>常用入口</h2></div><div class="quick-links">
    ${[['/playground','⌘','对比模型参数'], ['/image-studio','✦','体验模拟生图'], ['/keys','⚿','查看密钥与配额'], ['/channels','⇄','查看服务状态']].map(([link, icon, desc]) => `<a href="${href(link)}"><span class="tile-icon" aria-hidden="true">${icon}</span><span><strong>${routes.get(link).title}</strong><small>${desc}</small></span><span aria-hidden="true">›</span></a>`).join('')}</div></section></div>
    <section class="surface panel"><div class="panel-heading"><h2>最近调用</h2><a class="text-button" href="${href('/usage-logs/common')}">全部记录</a></div>${tableMarkup(usageColumns, usage.slice(0, 4), false)}</section>`;
}

function dataPage(title, [description, columns, rows]) {
  const filters = columns.includes('状态') ? [...new Set(rows.map((row) => row[columns.indexOf('状态')]))] : [];
  main.innerHTML = `${heading(title, description)}<section class="surface panel"><div class="toolbar">
    <label>搜索 <input type="search" placeholder="输入关键词" id="search"></label>
    ${filters.length ? `<label>状态 <select id="filter"><option value="">全部状态</option>${filters.map((option) => `<option>${escapeHtml(option)}</option>`).join('')}</select></label>` : ''}
    <span id="count" class="muted" role="status"></span></div><div id="data-table"></div></section>
    <dialog><div class="panel-heading"><h2>记录详情</h2><form method="dialog"><button class="button" aria-label="关闭详情">关闭</button></form></div><dl id="details"></dl></dialog>`;
  const search = main.querySelector('#search');
  const filter = main.querySelector('#filter');
  const table = main.querySelector('#data-table');
  const dialog = main.querySelector('dialog');
  let visibleRows = rows;
  const update = () => {
    const keyword = search.value.trim().toLowerCase();
    visibleRows = rows.filter((row) => row.some((value) => value.toLowerCase().includes(keyword)) && (!filter?.value || row[columns.indexOf('状态')] === filter.value));
    table.innerHTML = visibleRows.length ? tableMarkup(columns, visibleRows) : '<p class="empty">没有匹配的记录，请调整筛选条件。</p>';
    main.querySelector('#count').textContent = `${visibleRows.length} 条记录`;
  };
  search.addEventListener('input', update);
  filter?.addEventListener('change', update);
  table.addEventListener('click', (event) => {
    const button = event.target.closest('[data-row]');
    if (!button) return;
    const row = visibleRows[Number(button.dataset.row)];
    dialog.querySelector('#details').innerHTML = columns.map((column, index) => `<div><dt>${escapeHtml(column)}</dt><dd>${escapeHtml(row[index])}</dd></div>`).join('');
    dialog.showModal();
  });
  update();
}

function chat(title, debug) {
  main.innerHTML = `${heading(title, '选择示例模型并发送消息，查看本地模拟回复。')}
    <section class="surface panel narrow"><form id="chat-form"><div class="toolbar"><label>模型 <select name="model">${models.slice(0, 2).map(([name]) => `<option>${name}</option>`).join('')}</select></label>${debug ? '<label>温度 <input name="temperature" type="number" min="0" max="2" step="0.1" value="0.7"></label>' : ''}</div>
    <div id="conversation" class="conversation" role="log" aria-label="对话记录"><p>试着输入「帮我拟一份产品发布计划」。</p></div>
    <label for="message">消息</label><textarea id="message" name="message" rows="3" maxlength="400" required placeholder="输入你的消息"></textarea><button class="button primary" type="submit">发送</button></form></section>`;
  const form = main.querySelector('form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const message = data.get('message').trim();
    if (!message) return;
    const log = main.querySelector('#conversation');
    const reply = /发布|计划/.test(message) ? '建议分三步进行：先确认目标受众和发布时间，再准备发布说明和演示内容，最后跟踪首周反馈。' : '可以先明确目标和约束，再列出三个可执行步骤，并为每个步骤设定验收条件。';
    log.insertAdjacentHTML('beforeend', `<div><strong>你</strong><p>${escapeHtml(message)}</p></div><div><strong>${escapeHtml(data.get('model'))} · 模拟回复</strong><p>${reply}</p></div>`);
    form.elements.message.value = '';
  });
}

function imagePage(path, title) {
  const batch = path === '/image-batch';
  const canvasMode = path === '/image-canvas';
  main.innerHTML = `${heading(title, batch ? '分行输入提示词，预览本地生成的批量任务。' : canvasMode ? '选择示例图像，在预览中切换滤镜。' : '输入提示词并选择画幅，预览和下载本地示例图片。')}
    <div class="studio-grid"><form class="surface panel studio-form" id="composer"><label for="prompt">${batch ? '每行一条提示词（最多 5 条）' : '提示词'}</label>
    <textarea id="prompt" required maxlength="400" rows="5" placeholder="描述你想看到的画面"></textarea><div class="actions"><button type="button" class="button" data-example="海边日落">海边日落</button><button type="button" class="button" data-example="沙丘晨光">沙丘晨光</button></div>
    ${canvasMode ? '<label for="effect">滤镜</label><select id="effect"><option value="none">原图</option><option value="grayscale(1)">黑白</option><option value="sepia(.7)">暖色</option></select>' : ''}
    <label for="ratio">画幅</label><select id="ratio"><option value="4:3">横图 4:3</option><option value="1:1">方图 1:1</option><option value="3:4">竖图 3:4</option></select>
    <button class="button primary" type="submit">${batch ? '模拟提交批量任务' : '模拟生成'}</button><p class="muted" id="status" role="status"></p></form>
    <section class="surface panel"><div class="panel-heading"><h2>结果预览</h2></div><div class="picture-results" id="pictures"><p class="empty">提交后将在这里显示预置图片。</p></div></section></div>`;
  const form = main.querySelector('form');
  const prompt = form.querySelector('#prompt');
  const status = form.querySelector('#status');
  const pictures = main.querySelector('#pictures');
  const submit = form.querySelector('[type=submit]');
  form.querySelectorAll('[data-example]').forEach((button) => button.addEventListener('click', () => {
    prompt.value = batch && prompt.value.trim() ? `${prompt.value.trim()}\n${button.dataset.example}` : button.dataset.example;
    prompt.focus();
  }));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const lines = (batch ? prompt.value.split('\n') : [prompt.value]).map((line) => line.trim()).filter(Boolean);
    if (!lines.length || lines.length > 5) {
      status.textContent = '请输入有效的提示词，批量模式最多 5 条。';
      prompt.focus();
      return;
    }
    const sizes = {'4:3':[1024,768], '1:1':[768,768], '3:4':[576,768]};
    const [width, height] = sizes[form.querySelector('#ratio').value];
    const effect = form.querySelector('#effect')?.value || 'none';
    submit.disabled = true;
    status.textContent = '正在加载预置图片…';
    try {
      const results = await Promise.all(lines.map(async (line) => {
        const isDune = /沙丘|沙漠|dune|desert/i.test(line);
        const name = isDune ? '沙丘晨光' : '海边日落';
        const image = new Image();
        image.src = demoAsset(isDune ? 'dunes.webp' : 'sea.webp').href;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', name);
        const context = canvas.getContext('2d');
        context.filter = effect;
        context.drawImage(image, (image.naturalWidth - width) / 2, 0, width, height, 0, 0, width, height);
        const figure = document.createElement('figure');
        const caption = document.createElement('figcaption');
        const download = document.createElement('a');
        download.className = 'text-button';
        download.textContent = '下载 PNG';
        download.href = canvas.toDataURL('image/png');
        download.download = `ai-hub-${isDune ? 'dunes' : 'sea'}-${width}x${height}.png`;
        caption.append(`${name} · ${width} × ${height}`, download);
        figure.append(canvas, caption);
        return figure;
      }));
      pictures.replaceChildren(...results);
      status.textContent = `已生成 ${results.length} 张预置图片。`;
    } catch {
      status.textContent = '示例图片加载失败，请重试。';
    } finally {
      submit.disabled = false;
    }
  });
}

function recharge() {
  main.innerHTML = `${heading('充值中心', '体验金额选择与余额变化。操作仅在当前页面生效。')}<form class="surface panel narrow studio-form"><h2>演示余额 <span id="balance">¥186.40</span></h2><label for="amount">模拟充值金额</label><select id="amount"><option value="10">¥10</option><option value="50">¥50</option><option value="100">¥100</option></select><button type="submit" class="button primary">模拟充值</button><p role="status"></p></form>`;
  let balance = 18640;
  main.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Number(main.querySelector('#amount').value);
    balance += amount * 100;
    main.querySelector('#balance').textContent = `¥${(balance / 100).toFixed(2)}`;
    main.querySelector('[role=status]').textContent = `已模拟充值 ¥${amount}。`;
  });
}

function settingsPage(path) {
  const selected = Object.hasOwn(settings, path.split('/').at(-1)) ? path.split('/').at(-1) : 'site';
  dataPage('系统设置', ['浏览站点、账号和请求策略的演示配置。', ['设置项', '值'], settings[selected][1]]);
  const tabs = Object.entries(settings).map(([key, [label]]) => `<a class="button" ${key === selected ? 'aria-current="page"' : ''} href="#/system-settings/${key}">${label}</a>`).join('');
  main.querySelector('.heading').insertAdjacentHTML('afterend', `<nav class="settings-tabs actions" aria-label="系统设置分区">${tabs}</nav>`);
}

const information = {
  '/about': 'AI Hub 展示模型目录、调用日志、创作工具与管理控制台。所有示例均可直接在浏览器查看。',
  '/downloads': '图像文件可在生图工作室生成后下载。',
  '/user-agreement': '此公开预览供体验界面和模拟流程使用。请使用示例内容体验各项功能。',
  '/privacy-policy': '输入内容在当前页面内处理。请勿在演示中填写个人信息或真实密钥。',
};

function render() {
  const path = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
  const route = routes.get(path) || (path.startsWith('/system-settings/') ? routes.get('/system-settings/site') : null);
  const title = route?.title || '页面未找到';
  document.title = `${title} · AI Hub`;
  document.querySelector('#breadcrumb').innerHTML = `<span>AI Hub</span><span aria-hidden="true"> / </span><strong>${title}</strong>`;
  nav.querySelectorAll('a').forEach((link) => {
    const current = link.hash === href(path) || (route?.title === '系统设置' && link.hash === '#/system-settings/site');
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (path === '/' || path === '/dashboard/overview') dashboard(path);
  else if (Object.hasOwn(tables, path)) dataPage(title, tables[path]);
  else if (path === '/playground' || path === '/chat/demo') chat(title, path === '/playground');
  else if (['/image-studio', '/image-batch', '/image-canvas'].includes(path)) imagePage(path, title);
  else if (path === '/recharge-center') recharge();
  else if (path.startsWith('/system-settings/')) settingsPage(path);
  else {
    const description = Object.hasOwn(information, path) ? information[path] : '请从侧边栏选择一个页面。';
    main.innerHTML = heading(title, description);
    if (path === '/downloads') main.insertAdjacentHTML('beforeend', '<a class="button primary" href="#/image-studio">打开生图工作室</a>');
  }
}
window.addEventListener('hashchange', () => {
  render();
  setMenu(false);
  window.scrollTo(0, 0);
  main.focus({preventScroll:true});
});
render();
