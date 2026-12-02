(() => {
  const nav=[['▦','ダッシュボード','/admin/'],['▤','投稿','/admin/#/collections/posts'],['▧','メディア','/admin/#/media'],['▣','固定ページ','/admin/#/collections/pages'],['⚙','SANGO 設定','/admin/#/collections/settings'],['▥','コンテンツブロック','/admin/#/collections/blocks'],['◈','SANGO Land','/admin/#/collections/land'],['▢','コメント','/admin/#/collections/comments'],['divider','',''],['▧','外観','/admin/#/collections/appearance'],['▧','プラグイン','/admin/#/collections/plugins'],['♙','ユーザー','/admin/#/collections/users'],['⚒','ツール','/admin/#/collections/tools'],['↔','All-in-One WP Migration','/admin/#/collections/migration']];
  let built=false, observer;
  const $=(s,root=document)=>root.querySelector(s);
  const visible=el=>!!(el&&el.getClientRects().length);
  const editor=()=>[...document.querySelectorAll('[contenteditable="true"]')].find(el=>visible(el)&&el.getBoundingClientRect().height>100);
  const routeIsEditor=()=>/#\/collections\/posts\/(?:entries\/)?(?:new|[^/?]+)(?:\/[^/?]+)?(?:\?|$)/.test(location.hash)||/#\/collections\/posts\/new/.test(location.hash);
  const cmsButtons=()=>[...document.querySelectorAll('button,[role="button"]')].filter(visible);
  function clickCms(pattern){const b=cmsButtons().find(el=>pattern.test((el.innerText||el.getAttribute('aria-label')||el.title||'').trim()));if(b)b.click();return !!b}
  function make(tag,cls,html=''){const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el}
  function teardown(){['.km-editor-adminbar','.km-editor-sidebar','.km-editor-header','.km-editor-inspector','.km-editor-metadrawer'].forEach(s=>$(s)?.remove());document.body.classList.remove('km-editor-active');built=false}
  function init(){
    const ed=editor();if(!ed||!routeIsEditor()){if(built)teardown();return}
    if(built)return;built=true;document.body.classList.add('km-editor-active');
    const top=make('header','km-editor-adminbar',`<a href="/" title="サイト表示">◉</a><a href="/">Kumarism くまりずむ ↗</a><button type="button" data-km-action="search">⌕ 検索　Ctrl+K</button><a href="/admin/#/collections/posts">コメント <b>0</b></a><a href="/admin/#/collections/posts/new">＋ 新規</a><a href="/admin/#/collections/settings">SANGO</a><a href="/admin/#/collections/settings">Autoptimize</a><span class="km-spacer"></span><a href="/admin/#/collections/users">こんにちは、管理者 さん <span class="km-editor-avatar">K</span></a>`);
    const side=make('nav','km-editor-sidebar','');side.setAttribute('aria-label','管理メニュー');
    nav.forEach(([icon,label,href])=>{if(icon==='divider'){side.append(make('div','km-sidebar-divider'));return}const a=document.createElement('a');a.href=href;a.innerHTML='<span>'+icon+'</span><span>'+label+'</span>';if(label==='投稿')a.classList.add('current');side.append(a)});
    const title=()=>{const t=[...document.querySelectorAll('input,textarea')].find(el=>visible(el)&&/title|タイトル/i.test((el.name||'')+' '+(el.placeholder||'')+' '+(el.getAttribute('aria-label')||'')));return t?.value||'タイトルなし'};
    const head=make('div','km-editor-header',`<button type="button" title="一覧へ戻る" data-km-action="back">‹</button><button type="button" class="km-editor-add" title="ブロックを追加" data-km-action="add">＋</button><button type="button" title="元に戻す" data-km-action="undo">↶</button><button type="button" title="やり直し" data-km-action="redo">↷</button><button type="button" title="アウトライン" data-km-action="outline">☷</button><span class="km-editor-titlepill" data-km-title>タイトルなし・投稿</span><span style="flex:1"></span><button type="button" data-km-action="save">下書き保存</button><button type="button" title="プレビュー" data-km-action="preview">↗</button><button type="button" title="設定パネル" class="km-editor-toggle is-active" data-km-action="inspector">☷</button><button type="button" class="km-editor-publish" data-km-action="publish">公開</button><button type="button" title="その他" data-km-action="more">⋮</button>`);
    const inspector=make('aside','km-editor-inspector',`<div class="km-editor-inspector__tabs"><button class="active" data-tab="post">投稿</button><button data-tab="block">ブロック</button><button class="km-editor-inspector__close" data-km-action="close">×</button></div><div class="km-editor-inspector__body" data-inspector-body></div>`);
    const drawer=make('section','km-editor-metadrawer',`<div class="km-editor-metadrawer__head" role="button" tabindex="0" data-km-action="meta"><span class="km-editor-metadrawer__handle">⠿</span><strong>メタボックス</strong><span style="margin-left:auto">⌃</span></div><div class="km-editor-metadrawer__body" data-meta-body></div>`);
    const preview=make('section','km-editor-preview',`<div class="km-editor-previewbar"><strong>プレビュー</strong><span>編集画面と切り替えて表示します</span><button type="button" data-km-action="return-edit">編集に戻る</button></div><iframe title="記事プレビュー" loading="lazy"></iframe></section>`);
    const previewFrame=$('iframe',preview);
    document.body.append(top,side,head,inspector,drawer,preview);
    function refreshInspector(tab='post'){
      const body=$('[data-inspector-body]',inspector);body.replaceChildren();
      if(tab==='post'){
        const summary=make('div','km-editor-inspector__summary',`<strong>▤　${title()}</strong><button class="km-editor-featured" type="button" data-km-action="featured">アイキャッチ画像を設定</button><p><a href="#" data-km-action="excerpt">抜粋を追加...</a></p><small>投稿内容はCMSのフォームで編集・保存されます。</small>`);body.append(summary);
        const labels=['公開日','公開予約日時（日本時間）','URLスラッグ','カテゴリー','著者','下書き（公開しない）'];
        labels.forEach(label=>{const labelEl=[...document.querySelectorAll('label')].find(l=>l.textContent.trim().includes(label));if(!labelEl)return;const field=labelEl.control||labelEl.parentElement.querySelector('input,select,textarea');const val=field?(field.type==='checkbox'?(field.checked?'有効':'無効'):field.value):'設定';const row=make('div','km-editor-inspector__outline',`<span>${label}</span><a href="#" title="該当フィールドへ移動">${val||'未設定'}</a>`);row.querySelector('a').addEventListener('click',e=>{e.preventDefault();field?.scrollIntoView({behavior:'smooth',block:'center'});field?.focus()});body.append(row)});
      }else{const selected=document.querySelector('.km-editor-selected')||ed;body.append(make('div','km-editor-inspector__summary',`<strong>ブロック</strong><p>${(selected.innerText||selected.textContent||'').slice(0,240)||'選択中のブロック'}</p><small>選択した本文ブロックの編集はキャンバス内で行います。</small>`))}
    }
    function refreshMeta(){const body=$('[data-meta-body]',drawer);body.replaceChildren();const fields=[...document.querySelectorAll('label')].filter(visible);fields.forEach(l=>{const field=l.control||l.parentElement.querySelector('input,select,textarea');if(!field)return;const row=document.createElement('div');row.style.cssText='padding:6px 0;border-bottom:1px solid #eee';row.textContent=l.textContent.trim()+': '+(field.type==='checkbox'?(field.checked?'はい':'いいえ'):field.value||'—');body.append(row)})}
    refreshInspector();refreshMeta();
    head.addEventListener('click',e=>{const btn=e.target.closest('[data-km-action]');if(!btn)return;const action=btn.dataset.kmAction;
      if(action==='back')location.href='/admin/#/collections/posts';
      if(action==='add'){const add=$('.km-block-toolbar button:nth-child(2)');if(add)add.click();else ed.focus()}
      if(action==='undo')document.execCommand('undo');if(action==='redo')document.execCommand('redo');
      if(action==='outline'){$('.km-block-toolbar button:nth-child(1)')?.click()}
      if(action==='save'){if(!clickCms(/save|保存|draft/i))alert('CMS側の保存ボタンを確認できません。編集内容はまだ保存されていません。')}
      if(action==='preview'){
        const cmsPreview=cmsButtons().find(el=>/preview|プレビュー/i.test((el.innerText||el.getAttribute('aria-label')||el.title||'').trim()));
        const link=cmsPreview?.closest('a')||cmsPreview?.parentElement?.querySelector('a[href]');
        let url=link?.href||cmsPreview?.dataset?.href||cmsPreview?.getAttribute('data-url');
        if(!url||url.startsWith('javascript:'))url=location.origin+'/';
        previewFrame.src=url;
        preview.classList.add('is-open');document.body.classList.add('km-preview-mode');
        btn.textContent='編集に戻る';btn.dataset.kmAction='return-edit';
      }
      if(action==='return-edit'){preview.classList.remove('is-open');document.body.classList.remove('km-preview-mode');btn.textContent='↗';btn.title='プレビュー';btn.dataset.kmAction='preview';}
      if(action==='publish')clickCms(/publish|公開|submit/i);
      if(action==='inspector'){inspector.hidden=!inspector.hidden;btn.classList.toggle('is-active',!inspector.hidden)}
      if(action==='more')clickCms(/more|その他|options/i);
      if(action==='search'){const input=document.querySelector('input[type=search]');input?.focus()}
    });
    preview.addEventListener('click',e=>{if(e.target.closest('[data-km-action="return-edit"]')){preview.classList.remove('is-open');document.body.classList.remove('km-preview-mode');const p=head.querySelector('[data-km-action="return-edit"]');if(p){p.textContent='↗';p.title='プレビュー';p.dataset.kmAction='preview'}}});
    inspector.addEventListener('click',e=>{const btn=e.target.closest('button[data-tab],button[data-km-action]');if(!btn)return;if(btn.dataset.tab){inspector.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b===btn));refreshInspector(btn.dataset.tab)}if(btn.dataset.kmAction==='close'){inspector.hidden=true;head.querySelector('[data-km-action=inspector]').classList.remove('is-active')}if(btn.dataset.kmAction==='featured')clickCms(/featured|アイキャッチ|image/i);if(btn.dataset.kmAction==='excerpt')clickCms(/excerpt|抜粋/i)});
    drawer.addEventListener('click',e=>{if(e.target.closest('[data-km-action=meta]'))drawer.classList.toggle('open')});
    drawer.querySelector('[data-km-action=meta]').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();drawer.classList.toggle('open')}});
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.querySelector('input[type=search]')?.focus()}});
    const updateTitle=()=>{$('[data-km-title]',head).textContent=(title()||'タイトルなし')+'・投稿';refreshInspector()};
    document.addEventListener('input',updateTitle,{capture:true});
    const ro=new ResizeObserver(()=>{const h=drawer.classList.contains('open')?drawer.offsetHeight:54;document.body.style.paddingBottom=h+'px'});ro.observe(drawer);
  }
  observer=new MutationObserver(()=>{if(routeIsEditor()&&editor())init();else if(built)teardown()});
  observer.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('hashchange',()=>setTimeout(init,80));setTimeout(init,500);setTimeout(init,1500);
})();