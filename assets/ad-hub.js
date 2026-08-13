const campaigns = window.SIGNAL_AD_CAMPAIGNS || [];
const grid = document.querySelector('#campaignGrid');
const count = document.querySelector('#campaignCount');
const search = document.querySelector('#search');
const owner = document.querySelector('#owner');
const channel = document.querySelector('#channel');
const type = document.querySelector('#type');

function absoluteUrl(item) {
  const shortPath = `${item.shortId}/`;
  return new URL(shortPath, location.href).href;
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
    const text = [item.title,item.owner,item.channel,item.type,item.sourceCode,item.id].join(' ').toLowerCase();
    return (!keyword || text.includes(keyword)) && (!owner.value || item.owner === owner.value) && (!channel.value || item.channel === channel.value) && (!type.value || item.type === type.value);
  });

  count.textContent = `${filtered.length}개 표시 / 전체 ${campaigns.length}개`;
  grid.innerHTML = filtered.length ? filtered.map(item => `
    <article class="card">
      <div>
        <div class="meta">
          <span class="tag owner">${escapeHtml(item.owner)}</span>
          <span class="tag">${escapeHtml(item.channel)}</span>
          <span class="tag">${escapeHtml(item.type)}</span>
          <span class="tag ${item.status === '담당확인' ? 'warn' : ''}">${escapeHtml(item.status)}</span>
        </div>
        <h2>${escapeHtml(item.title)}</h2>
        <div class="codes"><span>공개 주소: https://signal-groups.github.io/pro/${escapeHtml(item.shortId)}/</span><span>출처: ${escapeHtml(item.sourceCode || '확인 필요')}</span></div>
      </div>
      <div class="actions">
        <a href="${escapeHtml(item.path)}" target="_blank" rel="noopener">페이지 보기</a>
        <button type="button" data-copy="${escapeHtml(item.id)}">링크 복사</button>
      </div>
    </article>`).join('') : '<div class="empty">조건에 맞는 광고가 없습니다.</div>';
}

fillSelect(owner,'owner');
fillSelect(channel,'channel');
fillSelect(type,'type');
[search,owner,channel,type].forEach(element => element.addEventListener(element === search ? 'input' : 'change',render));
grid.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const item = campaigns.find(candidate => candidate.id === button.dataset.copy);
  if (!item) return;
  await navigator.clipboard.writeText(absoluteUrl(item));
  const original = button.textContent;
  button.textContent = '복사됨';
  setTimeout(() => button.textContent = original,1200);
});
render();
