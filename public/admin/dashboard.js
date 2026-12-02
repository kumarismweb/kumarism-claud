(() => {
  if (document.querySelector('.km-wp-dashboard')) return;
  const cms = (route='') => '/admin/#/collections/posts'+route;
  const menu = [
    ['▦','ダッシュボード','/admin/'],['⌂','ホーム','/admin/','sub'],['↻','更新','/admin/','sub'],
    ['▤','投稿',cms()],['▧','メディア','/admin/#/media'],['▣','固定ページ','/admin/#/collections/pages'],
    ['⚙','SANGO 設定','/admin/#/collections/settings'],['▥','コンテンツブロック','/admin/#/collections/blocks'],['◈','SANGO Land','/admin/#/collections/land'],['▢','コメント','/admin/#/collections/comments'],
    ['','外観','/admin/#/collections/appearance','group'],['▧','プラグイン','/admin/#/collections/plugins'],['♙','ユーザー','/admin/#/collections/users'],['⚒','ツール','/admin/#/collections/tools'],['↔','All-in-One WP Migration','/admin/#/collections/migration']
  ];
  const shell=document.createElement('div');shell.className='km-wp-dashboard';shell.innerHTML=`
    <header class="km-wp-adminbar">
      <a class="km-wp-brand" href="/" title="サイトを表示">◉ Kumarism</a><a href="/">くまりずむ ↗</a>
      <button data-route="/admin/#/collections/posts">⌕ 検索　Ctrl+K</button><a href="/admin/#/collections/posts/new">＋ 新規</a><a href="/admin/#/collections/posts">コメント <b>0</b></a><a href="/admin/#/collections/settings">SANGO</a><a href="/admin/#/collections/settings">Autoptimize</a>
      <span class="km-wp-spacer"></span><a href="/admin/#/collections/users">こんにちは、管理者 さん <span class="km-wp-avatar">K</span></a>
    </header>
    <nav class="km-wp-sidebar" aria-label="管理メニュー"></nav>
    <main class="km-wp-main">
      <div class="km-wp-pagehead"><h1>ダッシュボード</h1><div class="km-wp-pageactions"><button id="km-wp-options">表示オプション ▼</button><button id="km-wp-help">ヘルプ ▼</button></div></div>
      <section class="km-wp-grid">
        <div class="km-wp-column" data-column="left">
          <article class="km-wp-widget" draggable="true" data-widget="health"><header class="km-wp-widgethead"><h2>サイトヘルスステータス</h2><span class="km-wp-widgettools"><button aria-label="折りたたむ">▲</button></span></header><div class="km-wp-widgetbody"><div class="km-wp-health"><div class="km-wp-healthmark">✓</div><div><strong>状態を確認</strong><p>サイトヘルスの詳細は、WordPress連携・ホスティング環境で確認できます。</p><a class="km-wp-link" href="/admin/#/collections/settings">サイト設定を確認 →</a></div></div></div></article>
          <article class="km-wp-widget" draggable="true" data-widget="activity"><header class="km-wp-widgethead"><h2>アクティビティ</h2><span class="km-wp-widgettools"><button aria-label="折りたたむ">▲</button></span></header><div class="km-wp-widgetbody"><strong>最近のコンテンツ</strong><p>記事の編集・公開履歴は投稿一覧から確認できます。</p><a class="km-wp-link" href="/admin/#/collections/posts">投稿一覧を開く →</a></div></article>
          <article class="km-wp-widget" draggable="true" data-widget="overview"><header class="km-wp-widgethead"><h2>概要</h2><span class="km-wp-widgettools"><button aria-label="折りたたむ">▲</button></span></header><div class="km-wp-widgetbody"><div class="km-wp-stats">
            <div class="km-wp-stat"><span class="km-wp-staticon">▤</span><a href="/admin/#/collections/posts">投稿を管理</a></div><div class="km-wp-stat"><span class="km-wp-staticon">▣</span><a href="/admin/#/collections/pages">固定ページを管理</a></div>
            <div class="km-wp-stat"><span class="km-wp-staticon">▧</span><a href="/admin/#/media">メディアを管理</a></div><div class="km-wp-stat"><span class="km-wp-staticon">◌</span><a href="/admin/#/collections/comments">コメントを管理</a></div>
          </div><div class="km-wp-meta">Kumarism CMS ・ Astro / SANGO風テーマ</div><div class="km-wp-notice">公開数・閲覧数・スパム統計は接続済みの解析／CMS APIから取得する必要があります。ここでは未接続の数値を表示していません。</div></div></article>
        </div>
        <div class="km-wp-column" data-column="right">
          <article class="km-wp-widget" draggable="true" data-widget="draft"><header class="km-wp-widgethead"><h2>クイックドラフト</h2><span class="km-wp-widgettools"><button aria-label="折りたたむ">▲</button></span></header><div class="km-wp-widgetbody"><form class="km-wp-form" id="km-wp-quickdraft"><label for="km-wp-title">タイトル</label><input id="km-wp-title" placeholder="記事タイトル"><label for="km-wp-content">コンテンツ</label><textarea id="km-wp-content" placeholder="アイデアを書き留めてみましょう。"></textarea><button class="km-wp-primary" type="submit">下書き編集へ進む</button><p class="km-wp-meta">CMSの記事作成画面で保存できます。</p></form></div></article>
          <article class="km-wp-widget" draggable="true" data-widget="events"><header class="km-wp-widgethead"><h2>WordPress イベントとニュース</h2><span class="km-wp-widgettools"><button aria-label="折りたたむ">▲</button></span></header><div class="km-wp-widgetbody"><div class="km-wp-location"><span>近隣イベント</span><a class="km-wp-link" href="https://events.wordpress.org/" target="_blank" rel="noopener">場所を選択 ↗</a></div><div class="km-wp-event"><span class="km-wp-eventicon">◷</span><div><a class="km-wp-link" href="https://wordpress.org/news/" target="_blank" rel="noopener">WordPress イベント・ニュース</a><small>最新情報は公式サイトでご確認ください。</small></div></div><div class="km-wp-event"><span class="km-wp-eventicon">⌁</span><div><a class="km-wp-link" href="https://wordpress.org/" target="_blank" rel="noopener">WordPress コミュニティ</a><small>公式イベント情報</small></div></div></div></article>
        </div>
      </section>
    </main>`;
  const sidebar=shell.querySelector('.km-wp-sidebar');
  menu.forEach(([icon,title,href,type])=>{if(type==='group'){const sep=document.createElement('div');sep.className='km-wp-menu-group';sidebar.append(sep)}const a=document.createElement('a');a.className='km-wp-menu'+(type==='sub'?' sub':'')+(title==='ダッシュボード'?' active':'');a.href=href;a.innerHTML='<span class="dashicon">'+icon+'</span><span>'+title+'</span>';sidebar.append(a)});
  document.body.append(shell);
  // クリックでCMSコレクション画面へ移動。ダッシュボードは入口として残し、CMS本体を壊さない。
  shell.querySelectorAll('a[href^="/admin/#"],button[data-route]').forEach(a=>a.addEventListener('click',e=>{if(a.tagName==='BUTTON'){e.preventDefault();location.href=a.dataset.route}}));
  shell.querySelector('#km-wp-quickdraft').addEventListener('submit',e=>{e.preventDefault();const title=shell.querySelector('#km-wp-title').value.trim();location.href='/admin/#/collections/posts/new'+(title?'?title='+encodeURIComponent(title):'')});
  shell.querySelectorAll('.km-wp-widgethead button').forEach(btn=>btn.addEventListener('click',()=>{const card=btn.closest('.km-wp-widget');card.classList.toggle('collapsed');btn.textContent=card.classList.contains('collapsed')?'▼':'▲'}));
  shell.querySelector('#km-wp-options').addEventListener('click',()=>{shell.querySelectorAll('[data-widget]').forEach(card=>card.classList.toggle('km-wp-hidden'))});
  shell.querySelector('#km-wp-help').addEventListener('click',()=>window.open('https://github.com/kumarismweb/kumarism','_blank','noopener'));
  let dragged=null;shell.querySelectorAll('.km-wp-widget').forEach(card=>{card.addEventListener('dragstart',()=>{dragged=card});card.addEventListener('dragover',e=>{e.preventDefault();if(dragged&&dragged!==card)card.style.outline='2px dashed #2271b1'});card.addEventListener('dragleave',()=>card.style.outline='');card.addEventListener('drop',e=>{e.preventDefault();card.style.outline='';if(!dragged||dragged===card)return;const col=card.parentElement;col.insertBefore(dragged,card);dragged=null})});
  // CMS画面へ遷移した場合は独自ダッシュボードを閉じる。戻る操作で再表示。
  const sync=()=>{const hash=location.hash;const inCms=hash.startsWith('#/')&&hash!=='#/'&&hash!=='#/dashboard';shell.classList.toggle('km-wp-hidden',inCms)};window.addEventListener('hashchange',sync);sync();
  shell.querySelectorAll('a[href="/admin/"]').forEach(a=>a.addEventListener('click',()=>{shell.classList.remove('km-wp-hidden')}));
})();