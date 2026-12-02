(() => {
  const LABELS = {H1:'見出し 1',H2:'見出し 2',H3:'見出し 3',P:'段落',UL:'リスト',OL:'番号付きリスト',BLOCKQUOTE:'引用',FIGURE:'画像',TABLE:'テーブル',HR:'区切り',PRE:'コード',DIV:'ブロック'};
  let root, panel, items, active, dragNode;
  const findEditor = () => [...document.querySelectorAll('[contenteditable="true"]')].find(el => el.offsetParent && el.getBoundingClientRect().height > 180);
  const blocks = () => root ? [...root.children].filter(el => !['SCRIPT','STYLE'].includes(el.tagName)) : [];
  const label = el => LABELS[el.tagName] || (el.matches('figure')?'画像':el.matches('table')?'テーブル':el.matches('aside')?'補足ブロック':el.tagName.toLowerCase());
  const text = el => (el.innerText || el.textContent || '').trim().replace(/\s+/g,' ').slice(0,55) || '（空のブロック）';
  function selectBlock(el){active=el;blocks().forEach(b=>b.classList.toggle('km-editor-selected',b===el));el.scrollIntoView({block:'nearest',behavior:'smooth'});el.focus({preventScroll:true});render();}
  function render(){
    if(!items||!root)return;items.replaceChildren();
    blocks().forEach((el,i)=>{const row=document.createElement('button');row.type='button';row.className='km-block-navigator__item'+(el===active?' is-active':'');row.draggable=true;row.dataset.index=i;
      const grip=document.createElement('span');grip.className='km-block-navigator__handle';grip.textContent='⠿';const name=document.createElement('strong');name.textContent=label(el);name.style.minWidth='68px';const excerpt=document.createElement('span');excerpt.textContent=text(el);excerpt.style.overflow='hidden';excerpt.style.textOverflow='ellipsis';excerpt.style.whiteSpace='nowrap';row.append(grip,name,excerpt);row.addEventListener('click',()=>selectBlock(el));
      row.addEventListener('dragstart',e=>{dragNode=el;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(i));});row.addEventListener('dragover',e=>{e.preventDefault();row.style.borderTop='2px solid #2271b1'});row.addEventListener('dragleave',()=>row.style.borderTop='');row.addEventListener('drop',e=>{e.preventDefault();row.style.borderTop='';if(!dragNode||dragNode===el)return;const rect=el.getBoundingClientRect();root.insertBefore(dragNode,e.clientY<rect.top+rect.height/2?el:el.nextSibling);active=dragNode;notify();render();});items.append(row);
    });
  }
  function notify(){root.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromDrop',data:null}));root.dispatchEvent(new Event('change',{bubbles:true}));}
  function setup(){
    root=findEditor();if(!root)return;
    if(!document.querySelector('.km-block-toolbar')){const bar=document.createElement('div');bar.className='km-block-toolbar';bar.innerHTML='<strong style="margin-right:auto">Kumarism エディター</strong><button type="button">☷ ブロック一覧</button><button type="button">＋ 段落を追加</button>';document.body.prepend(bar);
      bar.children[1].addEventListener('click',()=>{panel.hidden=!panel.hidden;render()});
      bar.children[2].addEventListener('click',()=>{const p=document.createElement('p');p.innerHTML='<br>';root.append(p);selectBlock(p);notify();});
    }
    if(!panel){panel=document.createElement('aside');panel.className='km-block-navigator';panel.hidden=true;panel.innerHTML='<div class="km-block-navigator__head"><span>ブロック一覧</span><span>ドラッグで順序変更</span></div><div class="km-block-navigator__items"></div>';document.body.append(panel);items=panel.querySelector('.km-block-navigator__items');}
    root.addEventListener('click',e=>{let block=e.target;while(block&&block.parentElement!==root)block=block.parentElement;if(block&&block.parentElement===root)selectBlock(block)},true);
    root.addEventListener('input',render);new MutationObserver(render).observe(root,{childList:true,subtree:true,characterData:true});render();
  }
  const observer=new MutationObserver(()=>{if(!root||!root.isConnected){root=null;panel=null;items=null;}if(!root&&findEditor())setup();});observer.observe(document.body,{childList:true,subtree:true});
  setup();
})();