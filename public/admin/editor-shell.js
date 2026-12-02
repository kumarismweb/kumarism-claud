(() => {
  const $=(s,r=document)=>r.querySelector(s), visible=e=>!!(e&&e.getClientRects().length);
  const isEditor=()=>{const route=decodeURIComponent(location.hash||'');return /#\/collections\/posts\/(?:entries\/)?(?:new|[^/?]+)(?:\/[^/?]+)?(?:\?|$)/.test(route)};
  let active=false,observer,relocateFields=()=>{};
  const cmsButtons=()=>[...document.querySelectorAll('button,[role="button"]')].filter(visible);
  const clickCms=re=>{const b=cmsButtons().find(e=>re.test((e.innerText||e.getAttribute('aria-label')||e.title||'').trim()));b?.click();return !!b};
  const titleField=()=>[...document.querySelectorAll('input')].find(e=>visible(e)&&/title|タイトル/i.test([e.name,e.placeholder,e.getAttribute('aria-label')].join(' ')));
  const title=()=>titleField()?.value||'タイトルなし';
  function remove(){['.km-editor-adminbar','.km-editor-header','.km-editor-inspector','.km-editor-metadrawer'].forEach(s=>$(s)?.remove());document.body.classList.remove('km-editor-active');active=false}
  function mount(){
    const editable=[...document.querySelectorAll('[contenteditable=true]')].find(e=>visible(e)&&e.getBoundingClientRect().height>100);
    if(!isEditor()){if(active)remove();return} if(active)return;active=true;document.body.classList.add('km-editor-active');
    const top=document.createElement('header');top.className='km-editor-adminbar';top.innerHTML='<a href="/" aria-label="サイト表示">◉ Kumarism</a><a href="/">くまりずむ ↗</a><button data-action="search">⌕ 検索 Ctrl+K</button><a href="/admin/#/collections/posts">コメント <b>0</b></a><a href="/admin/#/collections/posts/new">＋ 新規</a><a href="/admin/#/collections/settings">SANGO / プラグイン</a><span class="km-spacer"></span><span>こんにちは、管理者 さん　<b class="km-avatar">K</b></span>';
    const bar=document.createElement('nav');bar.className='km-editor-header';bar.innerHTML='<button title="投稿一覧へ" data-action="back">‹</button><button class="km-editor-add" title="ブロック追加" data-action="add">＋</button><button title="元に戻す" data-action="undo">↶</button><button title="やり直す" data-action="redo">↷</button><button title="アウトライン" data-action="outline">☷</button><span class="km-editor-titlepill" data-titlepill>タイトルなし・投稿</span><span style="flex:1"></span><button data-action="save">下書き保存</button><button data-action="open-site" title="公開サイトの記事を別タブで開く">記事を開く ↗</button><button class="km-editor-toggle is-active" title="設定パネル" data-action="inspector">☷</button><button class="km-editor-publish" data-action="publish">公開</button><button title="その他" data-action="more">⋮</button>';
    const panel=document.createElement('aside');panel.className='km-editor-inspector';panel.innerHTML='<div class="km-editor-inspector__tabs"><strong>投稿設定</strong><button class="km-editor-inspector__close" data-action="close">×</button></div><div class="km-editor-inspector__body"><div class="km-editor-inspector__native-fields"></div></div>';
    const drawer=document.createElement('section');drawer.className='km-editor-metadrawer';drawer.innerHTML='<div class="km-editor-metadrawer__head" data-action="meta"><span>⠿</span><strong>メタボックス</strong><span style="margin-left:auto">⌃</span></div><div class="km-editor-metadrawer__body"></div>';
    document.body.append(top,bar,panel,drawer);
    const nativeFields=panel.querySelector('.km-editor-inspector__native-fields');
    const moveNativeFields=()=>{
      const wanted=/スラッグ|slug|概要|description|公開日時|公開日|公開予約|カテゴリー|カテゴリ|アイキャッチ画像/i;
      const fieldControls='input,textarea,select,[role="combobox"],[role="listbox"],button,[contenteditable="true"]';
      [...document.querySelectorAll('#nc-root label, #nc-root [role="label"]')].filter(visible).forEach(label=>{
        if(!wanted.test((label.innerText||label.textContent||'').trim())||nativeFields.contains(label))return;
        let field=null,candidate=label;
        for(let depth=0;depth<9&&candidate.parentElement;depth++){
          const parent=candidate.parentElement;
          if(parent.matches('#nc-root,main,form')||nativeFields.contains(parent))break;
          const labels=parent.querySelectorAll('label,[role="label"]'),controls=parent.querySelectorAll(fieldControls);
          if(labels.length===1&&controls.length>0){field=parent;if(/field|widget|control|input/i.test(String(parent.className||''))||depth>=2)break;}
          candidate=parent;
        }
        if(!field||field===nativeFields||nativeFields.contains(field))return;
        field.classList.add('km-sidebar-native-field');nativeFields.appendChild(field);
      });
    };
    relocateFields=moveNativeFields;
    const refresh=()=>{bar.querySelector('[data-titlepill]').textContent=title()+'・投稿';moveNativeFields();};
    refresh();panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.action==='close'){panel.hidden=true;bar.querySelector('[data-action=inspector]').classList.remove('is-active')}if(b.dataset.action==='featured')clickCms(/featured|アイキャッチ|image/i);if(b.dataset.action==='excerpt')clickCms(/excerpt|抜粋/i)});
    bar.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;switch(b.dataset.action){case'back':location.hash='#/collections/posts';break;case'add':clickCms(/add block|ブロックを追加|追加/i);break;case'undo':document.execCommand('undo');break;case'redo':document.execCommand('redo');break;case'outline':clickCms(/list view|アウトライン|文書概要/i);break;case'save':clickCms(/save draft|下書き保存|保存/i);break;case'open-site':{const f=[...document.querySelectorAll('input')].find(e=>visible(e)&&/slug|スラッグ/i.test([e.name,e.id,e.placeholder,e.getAttribute('aria-label')].join(' ')));const slug=f?.value.trim();if(slug)window.open('https://kumarism.jp/articles/'+encodeURIComponent(slug)+'/', '_blank','noopener');else alert('先にURLスラッグを入力してください');break}case'inspector':panel.hidden=!panel.hidden;b.classList.toggle('is-active',!panel.hidden);break;case'publish':clickCms(/publish|公開|submit/i);break;case'more':clickCms(/more|その他|options/i);break;case'search':document.querySelector('input[type=search]')?.focus();break}});
    drawer.querySelector('[data-action=meta]').onclick=()=>drawer.classList.toggle('open');
    const db=drawer.querySelector('.km-editor-metadrawer__body');db.textContent='追加のメタ情報';
    document.addEventListener('input',refresh,true);
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.querySelector('input[type=search]')?.focus()}});
  }
  observer=new MutationObserver(()=>{if(isEditor()){mount();relocateFields()}else if(active)remove()});observer.observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',()=>setTimeout(mount,250));setTimeout(mount,800);setTimeout(mount,1800);
})();