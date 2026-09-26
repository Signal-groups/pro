const catalog = window.SIGNAL_FILE_CATALOG || [];
const catalogByPath = new Map(catalog.map(file => [file.path,file]));
const files = (window.SIGNAL_EXAMPLES || []).map(example => ({...example,...(catalogByPath.get(example.path)||{}),project:example.project,purpose:example.type,channel:example.channel,owner:example.owner,title:example.title,path:example.path}));
const grid = document.querySelector('#fileGrid');
const count = document.querySelector('#fileCount');
const search = document.querySelector('#fileSearch');
const project = document.querySelector('#fileProject');
const purpose = document.querySelector('#filePurpose');
const channel = document.querySelector('#fileChannel');
const owner = document.querySelector('#fileOwner');
const publicRoot = 'https://signal-ad.jinwoo8506.workers.dev/';

function escapeHtml(value) { return String(value || '').replace(/[&<>'"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character])); }
function fill(element,key) { [...new Set(files.map(file => file[key]))].sort((a,b) => a.localeCompare(b,'ko')).forEach(value => { const option=document.createElement('option'); option.value=value; option.textContent=value; element.append(option); }); }
function sizeLabel(bytes) { return bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes/1024).toFixed(1)} KB` : `${(bytes/1048576).toFixed(1)} MB`; }
function previewUrl(file) { return new URL(file.path, location.href).href; }
function publicUrl(file) { return new URL(file.path, publicRoot).href; }

function render() {
  const keyword = search.value.trim().toLowerCase();
  const filtered = files.filter(file => {
    const text = [file.title,file.path,file.project,file.purpose,file.channel,file.owner].join(' ').toLowerCase();
    return (!keyword || text.includes(keyword)) && (!project.value || file.project===project.value) && (!purpose.value || file.purpose===purpose.value) && (!channel.value || file.channel===channel.value) && (!owner.value || file.owner===owner.value);
  });
  count.textContent = `${filtered.length}개 표시 / 대표 ${files.length}개`;
  grid.innerHTML = filtered.length ? filtered.map(file => `<article class="file"><div><div class="tags"><span class="tag project">${escapeHtml(file.project)}</span><span class="tag">${escapeHtml(file.purpose)}</span><span class="tag">${escapeHtml(file.channel)}</span><span class="tag">${escapeHtml(file.owner)}</span></div><h2>${escapeHtml(file.title)}</h2><span class="path">${escapeHtml(file.path)}</span>${file.size?`<div class="size">${escapeHtml(sizeLabel(file.size))}</div>`:''}</div><div class="actions"><a href="${escapeHtml(previewUrl(file))}" target="_blank" rel="noopener">바로 보기</a><button type="button" data-copy="${escapeHtml(file.path)}">주소 복사</button><a class="download" href="${escapeHtml(previewUrl(file))}" download>다운로드</a></div></article>`).join('') : '<div class="empty">조건에 맞는 대표 페이지가 없습니다.</div>';
}

fill(project,'project'); fill(purpose,'purpose'); fill(channel,'channel'); fill(owner,'owner');
[search,project,purpose,channel,owner].forEach(element => element.addEventListener(element===search?'input':'change',render));
grid.addEventListener('click', async event => { const button=event.target.closest('[data-copy]'); if(!button)return; const file=files.find(item=>item.path===button.dataset.copy); if(!file)return; await navigator.clipboard.writeText(publicUrl(file)); const original=button.textContent; button.textContent='복사됨'; setTimeout(()=>button.textContent=original,1200); });
render();
