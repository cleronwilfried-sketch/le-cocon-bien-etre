// Seuls les libellés changent. Les citations gardent leur langue et leur texte.
(() => {
  const copy = {
    en:['Your experience','Your feedback matters to us','Thank you for choosing Le Cocon. We’d love to hear about your visit on Google.','Leave a Google review','What our clients say','Explore 25 reviews and ratings from Google and Planity.','Rating without a comment','5 out of 5 stars','Visit','Selected reviews. Google dates show the month of the visit when the publication date is unknown. Read all reviews on ',' and '],
    es:['Tu experiencia','Tu opinión nos importa','Gracias por elegir Le Cocon. Nos encantará leer tu experiencia en Google.','Dejar una reseña en Google','Opiniones sobre Le Cocon','Descubre 25 reseñas y valoraciones de Google y Planity.','Valoración sin comentario','5 de 5 estrellas','Visita','Selección de reseñas. Si no consta la fecha de publicación en Google, se indica el mes de la visita. Lee todas las reseñas en ',' y '],
    de:['Ihr Besuch','Ihre Meinung ist uns wichtig','Danke für Ihren Besuch im Le Cocon. Wir freuen uns über Ihre Bewertung auf Google.','Auf Google bewerten','Gästestimmen','25 ausgewählte Rezensionen und Bewertungen auf Google und Planity.','Bewertung ohne Kommentar','5 von 5 Sternen','Besuch','Auszüge aus Bewertungen. Fehlt bei Google das genaue Datum, steht hier der Besuchsmonat. Alle Bewertungen auf ',' und '],
    it:['La tua esperienza','La tua opinione conta','Grazie per aver scelto Le Cocon. Ci farà piacere leggere la tua esperienza su Google.','Scrivi una recensione su Google','Cosa dicono di noi','Scopri 25 recensioni e valutazioni da Google e Planity.','Valutazione senza commento','5 stelle su 5','Visita','Estratti di recensioni. Se manca la data di pubblicazione su Google, indichiamo il mese della visita. Tutte le recensioni su ',' e '],
    nl:['Je ervaring','Je mening telt','Bedankt voor je bezoek aan Le Cocon. We lezen graag hoe je het hebt ervaren op Google.','Schrijf een Google-review','Wat onze gasten zeggen','Bekijk 25 recensies en beoordelingen op Google en Planity.','Beoordeling zonder tekst','5 van 5 sterren','Bezoek','Een selectie van beoordelingen. Als de publicatiedatum op Google ontbreekt, vermelden we de maand van het bezoek. Lees alle beoordelingen op ',' en '],
    ru:['Ваши впечатления','Нам важно ваше мнение','Спасибо, что выбрали Le Cocon. Будем рады прочитать ваш отзыв в Google.','Оставить отзыв в Google','Отзывы о Le Cocon','Читайте 25 отзывов и оценок из Google и Planity.','Оценка без комментария','5 звёзд из 5','Посещение','Выдержки из отзывов. Если дата публикации в Google неизвестна, указан месяц посещения. Все отзывы на ',' и '],
    zh:['您的体验','您的意见对我们很重要','感谢您选择 Le Cocon。欢迎在 Google 分享您的体验。','在 Google 上写评价','顾客评价','精选来自 Google 和 Planity 的 25 条评价和评分。','仅评分，无评论','满分 5 星，获得 5 星','到访时间','以下为顾客评价摘录。若无法确定 Google 评价的发布日期，则显示到访月份。查看全部评价：',' 和 '],
    ja:['ご利用の感想','ご感想をお聞かせください','Le Cocon をご利用いただきありがとうございます。ぜひ Google でご感想をお寄せください。','Google に口コミを投稿','お客様の声','Google と Planity から選んだ25件の口コミと評価をご紹介します。','コメントなしの評価','5つ星のうち5つ','ご来店','口コミの抜粋です。Google の投稿日が不明な場合はご来店月を表示しています。すべての口コミはこちら：',' と ']
  };
  const select=document.querySelector('#language');
  const nodes=['.avis-opening .eyebrow','.avis-opening h1','.avis-opening p','.review-feature-button span:last-child','.testimonials-heading h2','.testimonials-heading p'].map(q=>document.querySelector(q));
  const sources=[...document.querySelectorAll('.testimonial-source')];
  const notes=[...document.querySelectorAll('.testimonial-card p')].filter(p=>p.textContent==='Note sans commentaire publié');
  const footer=document.querySelector('.testimonials-inner > p');
  const meta=document.querySelector('meta[name="description"]');
  const old=[...nodes,...sources,...notes,footer.firstChild,footer.childNodes[2],footer.lastChild].map(n=>[n,n.textContent]);
  const title=document.title, description=meta.content;
  const months='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
  for(const q of document.querySelectorAll('.testimonial-card blockquote'))q.lang='fr';
  function paint(lang){
    const t=copy[lang];
    old.forEach(([n,value])=>n.textContent=value);
    document.documentElement.lang=t?lang:'fr';
    document.title=t?t[4]+' | Le Cocon · Pont-l’Évêque':title;
    meta.content=t?t[5]:description;
    document.querySelectorAll('.testimonial-stars').forEach(el=>el.setAttribute('aria-label',t?t[7]:'5 étoiles sur 5'));
    if(!t)return;
    nodes.forEach((n,i)=>n.textContent=i===0?'LE COCON · '+t[i].toLocaleUpperCase(lang):t[i]);
    notes.forEach(n=>n.textContent=t[6]);
    for(const n of sources){
      const parts=n.textContent.replace(/^Avis /,'').split(' · ');
      const m=parts[1]?.match(/^Visite : (.+) (\d{4})$/);
      if(m && months.includes(m[1]))parts[1]=t[8]+' · '+new Intl.DateTimeFormat(lang,{month:'long',year:'numeric'}).format(new Date(+m[2],months.indexOf(m[1]),15));
      n.textContent=parts.join(' · ');
    }
    footer.firstChild.textContent=t[9];
    footer.childNodes[2].textContent=t[10];
    footer.lastChild.textContent=['zh','ja'].includes(lang)?'。':'.';
  }
  select.addEventListener('change',()=>paint(select.value));
  try{paint(localStorage.getItem('lecocon-lang'))}catch{paint(select.value)}
})();
