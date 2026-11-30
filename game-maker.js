(function(){
'use strict';
const root=document.getElementById('gameMakerApp');
const games=window.CHONGWON_GAMES;
function start(){
 root.innerHTML=`<div class="gm-header"><div><p class="gm-eyebrow">청원학교 · AI 창작 활동</p><h2>게임 만들기</h2><p>마음에 드는 게임의 문장을 복사해 AI에게 부탁해요.</p></div><a class="gm-canvas" href="https://gemini.google.com/canvas" target="_blank" rel="noopener noreferrer">제미나이 Canvas로 이동</a></div><div class="gm-guide"><strong>게임 고르기</strong><span>프롬프트 복사하기</span><span>제미나이 Canvas에 붙여넣기</span></div><p class="gm-small">Canvas가 보이지 않으면 제미나이의 도구 메뉴에서 Canvas를 선택하세요. 아래 이미지는 예상 화면이며 실제 AI 결과는 달라질 수 있습니다.</p><p id="gmStatus" class="gm-status" role="status" aria-live="polite">게임 그림을 보고 원하는 게임을 고르세요.</p><div class="gm-grid"></div><dialog id="gmPreview" aria-labelledby="gmPreviewTitle"><h3 id="gmPreviewTitle"></h3><div class="gm-preview-crop" id="gmPreviewCrop"><img id="gmPreviewImage" alt=""></div><p>예상 화면 · 실제 생성 결과와 다를 수 있습니다.</p><button type="button" id="gmClose">닫기</button></dialog>`;
 const grid=root.querySelector('.gm-grid');
 games.forEach((g)=>{
  const card=document.createElement('article');card.className='gm-card';
  card.innerHTML=`<button type="button" class="gm-preview-button" aria-label="${g.title} 예상 화면 크게 보기"><div class="gm-preview-crop" style="--preview-col:${g.previewColumn};--preview-row:${g.previewRow}"><img src="${g.image}" alt="${g.title} 게임의 예상 화면" width="1536" height="1024"></div><span>예상 화면 크게 보기</span></button><div class="gm-card-body"><h3>${g.title}</h3><p>${g.description}</p><p class="gm-control">조작: ${g.control}</p><button type="button" class="gm-copy" aria-label="${g.title} 프롬프트 복사하기">프롬프트 복사하기</button><p class="gm-card-status" role="status" aria-live="polite"></p><details><summary>복사할 문장 보기</summary><textarea readonly rows="7" aria-label="${g.title} 만들기 프롬프트"></textarea><p>자동 복사가 안 되면 문장을 선택해 복사하세요.</p></details></div>`;
  const area=card.querySelector('textarea');area.value=g.prompt;
  card.querySelector('.gm-copy').onclick=async()=>{
   const button=card.querySelector('.gm-copy');button.disabled=true;let ok=false;
   try{await navigator.clipboard.writeText(g.prompt);ok=true;}catch(_){
    const details=card.querySelector('details');const before=details.open;details.open=true;area.focus();area.select();try{ok=document.execCommand('copy');}catch(_){}if(ok){details.open=before;button.focus({preventScroll:true});}
   }
   button.disabled=false;
   card.querySelector('.gm-card-status').textContent=ok?'복사했습니다. Canvas에 붙여넣으세요.':'문장을 직접 선택해 복사해 주세요.';
   document.getElementById('gmStatus').textContent=ok?`${g.title} 프롬프트를 복사했습니다. ‘제미나이 Canvas로 이동’을 누르고 붙여넣으세요.`:'자동 복사가 어려워 복사할 문장을 열었습니다.';
  };
  card.querySelector('.gm-preview-button').onclick=()=>{document.getElementById('gmPreviewTitle').textContent=g.title;const image=document.getElementById('gmPreviewImage');image.src=g.image;const crop=document.getElementById('gmPreviewCrop');crop.style.setProperty('--preview-col',g.previewColumn);crop.style.setProperty('--preview-row',g.previewRow);image.alt=g.title+' 예상 화면';document.getElementById('gmPreview').showModal();};
  grid.appendChild(card);
 });
 document.getElementById('gmClose').onclick=()=>document.getElementById('gmPreview').close();
}
window.gameMaker={start};
})();
