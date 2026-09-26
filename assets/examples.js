(function(){
  var publicRoot='https://signal-ad.jinwoo8506.workers.dev/';
  var data=window.SIGNAL_EXAMPLES||[];
  var state={project:'전체',type:'전체',channel:'전체',owner:'전체'};
  var projects=['전체'].concat(Array.from(new Set(data.map(function(item){return item.project;}))));
  var owners=['전체'].concat(Array.from(new Set(data.map(function(item){return item.owner;}))));
  var types=['전체'].concat(Array.from(new Set(data.map(function(item){return item.type;}))));
  var channels=['전체'].concat(Array.from(new Set(data.map(function(item){return item.channel;}))));
  var projectBox=document.getElementById('projectFilters');
  var ownerBox=document.getElementById('ownerFilters');
  var typeBox=document.getElementById('typeFilters');
  var channelBox=document.getElementById('channelFilters');
  function makeFilters(box,items,key){box.innerHTML=items.map(function(label){return '<button type="button" data-key="'+key+'" data-value="'+label+'" class="'+(state[key]===label?'active':'')+'">'+label+'</button>';}).join('');}
  function publicUrl(path){return new URL(path,publicRoot).href;}
  function render(){
    makeFilters(projectBox,projects,'project');makeFilters(typeBox,types,'type');makeFilters(channelBox,channels,'channel');makeFilters(ownerBox,owners,'owner');
    var filtered=data.filter(function(item){return (state.project==='전체'||item.project===state.project)&&(state.type==='전체'||item.type===state.type)&&(state.channel==='전체'||item.channel===state.channel)&&(state.owner==='전체'||item.owner===state.owner);});
    document.getElementById('exampleCount').textContent='총 '+filtered.length+'개 예시';
    document.getElementById('exampleGrid').innerHTML=filtered.map(function(item){return '<article class="card"><div class="card-top"><span class="owner">'+item.owner+'</span><span class="type">'+item.project+' · '+item.type+'</span></div><h3>'+item.title+'</h3><p class="purpose">'+item.channel+' · '+item.purpose+'</p><p class="description">'+item.description+'</p><div class="details"><div><b>수집 방식</b>'+item.collects+'</div><div><b>페이지 구성</b>'+item.structure+'</div></div><div class="actions"><a href="'+item.path+'" target="_blank" rel="noopener">바로 보기</a><button type="button" data-copy="'+encodeURIComponent(publicUrl(item.path))+'">주소 복사</button><a class="download" href="'+item.path+'" download>HTML 다운로드</a></div></article>';}).join('');
  }
  document.addEventListener('click',async function(event){
    var filter=event.target.closest('[data-key]');if(filter){state[filter.dataset.key]=filter.dataset.value;render();return;}
    var copy=event.target.closest('[data-copy]');if(copy){try{await navigator.clipboard.writeText(decodeURIComponent(copy.dataset.copy));var before=copy.textContent;copy.textContent='복사됨';setTimeout(function(){copy.textContent=before;},1200);}catch(e){window.prompt('주소를 복사하세요',decodeURIComponent(copy.dataset.copy));}}
  });
  render();
})();
