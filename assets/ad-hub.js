const campaigns = window.SIGNAL_AD_CAMPAIGNS || [];
const grid = document.querySelector('#campaignGrid');
const count = document.querySelector('#campaignCount');
const search = document.querySelector('#search');
const owner = document.querySelector('#owner');
const channel = document.querySelector('#channel');
const type = document.querySelector('#type');
const project = document.querySelector('#project');
const purpose = document.querySelector('#purpose');
const representativeUrl = document.querySelector('#representativeUrl');
const copyRepresentative = document.querySelector('#copyRepresentative');

function publicUrl(item) {
  if (/^https?:\/\//i.test(item.path || '')) return item.path;
  const shortPath = item.publicPath || `${item.shortId}/`;
  return new URL(shortPath, location.href).href;
}

function repositoryUrl(item) {
  if (item.repoUrl) return item.repoUrl;
  if (/^https?:\/\//i.test(item.path || '')) return item.path;
  const path = String(item.path || '').replace(/\\/g,'/');
  const folder = path.includes('/') ? path.slice(0,path.lastIndexOf('/')) : '';
  return `https://github.com/Signal-groups/pro${folder ? `/tree/main/${encodeURI(folder)}` : ''}`;
}

async function downloadHtml(item,button) {
  const url = item.downloadUrl || item.path;
  const original = button.textContent;
  button.disabled = true;
  button.textContent = '준비 중…';
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    const blobUrl = URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = `${item.id || 'landing-page'}.html`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(blobUrl);
    button.textContent = '다운로드됨';
  } catch (error) {
    button.textContent = '원본 열기';
    window.open(url,'_blank','noopener');
  } finally {
    window.setTimeout(() => { button.disabled = false; button.textContent = original; },1400);
  }
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>'"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]));
}

function fillSelect(element, key) {
  [...new Set(campaigns.map(item => item[key]))].sort().forEach(value => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    element.append(option);
  });
}

function render() {
  const keyword = search.value.trim().toLowerCase();
  const filtered = campaigns.filter(item => {
    const text = [item.title,item.project,item.purpose,item.owner,item.channel,item.type,item.sourceCode,item.id].join(' ').toLowerCase();
    return (!keyword || text.includes(keyword)) && (!project.value || item.project === project.value) && (!purpose.value || item.purpose === purpose.value) && (!owner.value || item.owner === owner.value) && (!channel.value || item.channel === channel.value) && (!type.value || item.type === type.value);
  });

  count.textContent = `${filtered.length}개 표시 / 전체 ${campaigns.length}개`;
  const groups = new Map();
  filtered.forEach(item => { const key = [item.project || '미분류',item.purpose || item.type || '미분류',item.channel || '미분류'].join(' · '); if (!groups.has(key)) groups.set(key,[]); groups.get(key).push(item); });
  grid.innerHTML = filtered.length ? [...groups.entries()].map(([key,items]) => `
    <section class="group"><header class="group-head"><div><p class="group-path">${escapeHtml(key)}</p><h2>${escapeHtml(items[0].project || '미분류')}</h2></div><span>${items.length}개</span></header><div class="group-grid">${items.map(item => `
    <article class="card">
      <div>
        <div class="meta">
          <span class="tag project">${escapeHtml(item.project || '미분류')}</span>
          <span class="tag purpose">${escapeHtml(item.purpose || item.type || '미분류')}</span>
          <span class="tag owner">${escapeHtml(item.owner)}</span>
          <span class="tag">${escapeHtml(item.channel)}</span>
          <span class="tag">${escapeHtml(item.type)}</span>
          <span class="tag ${item.status === '담당확인' ? 'warn' : ''}">${escapeHtml(item.status)}</span>
        </div>
        <h2>${escapeHtml(item.title)}</h2>
        <div class="codes"><label for="url-${escapeHtml(item.id)}">공개 주소</label><input id="url-${escapeHtml(item.id)}" readonly value="${escapeHtml(publicUrl(item))}" aria-label="${escapeHtml(item.title)} 공개 주소"><span>출처: ${escapeHtml(item.sourceCode || '확인 필요')}</span></div>
      </div>
      <div class="actions">
        <a href="${escapeHtml(item.path)}" target="_blank" rel="noopener">페이지 보기</a>
        <button type="button" data-copy="${escapeHtml(item.id)}">주소 복사</button>
        <button class="download" type="button" data-download="${escapeHtml(item.id)}">HTML 받기</button>
        <a href="${escapeHtml(repositoryUrl(item))}" target="_blank" rel="noopener">원본 폴더</a>
      </div>
    </article>`).join('')}</div></section>`).join('') : '<div class="empty">조건에 맞는 페이지가 없습니다.</div>';
}

fillSelect(project,'project');
fillSelect(purpose,'purpose');
fillSelect(owner,'owner');
fillSelect(channel,'channel');
fillSelect(type,'type');
[search,project,purpose,owner,channel,type].forEach(element => element.addEventListener(element === search ? 'input' : 'change',render));
grid.addEventListener('click', async event => {
  const downloadButton = event.target.closest('[data-download]');
  if (downloadButton) {
    const item = campaigns.find(candidate => candidate.id === downloadButton.dataset.download);
    if (item) await downloadHtml(item,downloadButton);
    return;
  }
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const item = campaigns.find(candidate => candidate.id === button.dataset.copy);
  if (!item) return;
  await navigator.clipboard.writeText(publicUrl(item));
  const original = button.textContent;
  button.textContent = '복사됨';
  setTimeout(() => button.textContent = original,1200);
});
copyRepresentative.addEventListener('click', async () => {
  await navigator.clipboard.writeText(representativeUrl.textContent.trim());
  const original = copyRepresentative.textContent;
  copyRepresentative.textContent = '복사됨';
  setTimeout(() => copyRepresentative.textContent = original,1200);
});
render();
