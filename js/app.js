$(function(){
  var cat='all', q='', sortBy='def', picks={}, cart=JSON.parse(localStorage.getItem('soliha_cart')||'{}');
  var byId={}; PRODUCTS.forEach(function(p){byId[p.id]=p;});
  Object.keys(cart).forEach(function(id){if(!byId[id])delete cart[id];});
  localStorage.setItem('soliha_cart',JSON.stringify(cart));
  function money(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+" so'm";}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function imgTag(p,cls){return '<img '+(cls?'class="'+cls+'" ':'')+'src="'+p.srcs[0]+'" alt="'+esc(p.name)+'" loading="lazy" onerror="imgFail(this,\''+p.id+'\')">';}
  var favs=JSON.parse(localStorage.getItem('soliha_fav')||'[]');
  function catName(id){var c=CATS.filter(function(c){return c.id===id;})[0];return c?c.name:'';}
  // Hero rasmlari
  $('.hero-art img').each(function(){var c=$(this).data('c'),p=PRODUCTS.filter(function(x){return x.cat===c;})[0];if(!p)return;this.dataset.i=0;this.onerror=function(){imgFail(this,p.id);};this.src=p.srcs[0];this.dataset.i=0;});
  function toast(t){var $t=$('#toast').text(t).addClass('on');clearTimeout($t.data('h'));$t.data('h',setTimeout(function(){$t.removeClass('on');},2400));}
  function saveCart(){localStorage.setItem('soliha_cart',JSON.stringify(cart));}

  // Shop contact
  $('#phoneLink').text(SHOP.phone).attr('href','tel:'+SHOP.phone.replace(/\s/g,''));
  $('#addr').text(SHOP.address);
  $('#tgLink').text('@'+SHOP.telegram).attr('href','https://t.me/'+SHOP.telegram);
  // Do'kon rasmlari topilmasa
  $('img[data-ph]').each(function(){var d=this.dataset.ph.split('|'),el=this;
    el.onerror=function(){el.onerror=null;el.src=ph(d[0],d[2],'#a855f7');};
    if(el.complete&&!el.naturalWidth)el.onerror();});

  // Toifalar
  var ch='<button class="cat on" data-cat="all"><span>✨</span>Barchasi</button>';
  CATS.forEach(function(c){ch+='<button class="cat" data-cat="'+c.id+'"><span>'+c.emoji+'</span>'+c.name+'</button>';});
  $('#cats').html(ch);
  $('#cats').on('click','.cat',function(){cat=$(this).data('cat');$('.cat').removeClass('on');$(this).addClass('on');render();
    $('html,body').animate({scrollTop:$('#catalog').offset().top-90},500);});

  // Mahsulotlar
  function render(){
    var list=PRODUCTS.filter(function(p){
      var inCat=cat==='all'||p.cat===cat;
      var hay=(p.name+' '+CATS.filter(function(c){return c.id===p.cat;})[0].name).toLowerCase().replace(/[‘’`]/g,"'");
      return inCat&&(!q||hay.indexOf(q)>-1);});
    if(sortBy==='cheap')list.sort(function(a,b){return a.price-b.price;});
    if(sortBy==='exp')list.sort(function(a,b){return b.price-a.price;});
    if(sortBy==='disc')list.sort(function(a,b){return b.disc-a.disc;});
    var html='';
    list.forEach(function(p,i){
      var n=picks[p.id]||1;
      html+='<article class="card" data-id="'+p.id+'" style="animation-delay:'+Math.min(i,12)*50+'ms"><div class="pic">'+imgTag(p)+(p.disc?'<span class="badge">−'+p.disc+'%</span>':'')+'<button class="fav'+(favs.indexOf(p.id)>-1?' on':'')+'" aria-label="Sevimli">♥</button><button class="qbtn">Tez ko\'rish</button><button class="plus-fab" aria-label="Savatga">+</button></div>'
      +'<div class="info"><span class="cn">'+catName(p.cat)+'</span><h3 class="name">'+esc(p.name)+'</h3><div class="prices"><span class="now">'+money(p.price)+'</span>'+(p.disc?'<span class="old">'+money(p.old)+'</span>':'')+'</div>'
      +'<div class="buy"><div class="qty"><button class="minus" aria-label="Kamaytirish">−</button><span class="n">'+n+'</span><button class="plus" aria-label="Ko\'paytirish">+</button></div><div class="sub-price">'+money(p.price*n)+'</div></div>'
      +'<button class="add">Savatga qo\'shish</button></div></article>';});
    $('#grid').html(html);
    $('#empty').prop('hidden',list.length>0);
    $('#found').text(list.length+' ta mahsulot');
    $('#title').text(cat==='all'?'Barcha mahsulotlar':CATS.filter(function(c){return c.id===cat;})[0].name);
  }
  $('#grid').on('click','.plus,.minus',function(){
    var $c=$(this).closest('.card'),id=$c.data('id'),n=picks[id]||1;
    n=$(this).hasClass('plus')?Math.min(n+1,99):Math.max(n-1,1);picks[id]=n;
    $c.find('.n').text(n).removeClass('tick');$c.find('.sub-price').text(money(byId[id].price*n)).removeClass('tick');
    void $c[0].offsetWidth;$c.find('.n,.sub-price').addClass('tick');
  });
  $('#grid').on('click','.add,.plus-fab',function(){
    var $c=$(this).closest('.card'),id=$c.data('id'),n=picks[id]||1;
    cart[id]=Math.min((cart[id]||0)+n,99);saveCart();updateCart();
    var $im=$c.find('img'),o=$im.offset(),t=$('#openCart').offset(),$b=$c.find('.add');
    $('<img class="fly">').attr('src',$im.attr('src')).css({left:o.left-$(window).scrollLeft(),top:o.top-$(window).scrollTop(),width:$im.width()*.6,height:$im.height()*.6})
      .appendTo('body').animate({left:t.left-$(window).scrollLeft()+20,top:t.top-$(window).scrollTop(),width:30,height:30,opacity:.3},800,'swing',function(){$(this).remove();$('#openCart').removeClass('bump');void this.offsetWidth;$('#openCart').addClass('bump');});
    $b.addClass('done').text('✓ Qo\'shildi');setTimeout(function(){$b.removeClass('done').text('Savatga qo\'shish');},1200);
    toast(n+' ta savatga qo\'shildi');
  });

  // Sevimli va tez ko'rish
  $('#grid').on('click','.fav',function(){var id=$(this).closest('.card').data('id'),i=favs.indexOf(id);
    if(i>-1)favs.splice(i,1);else favs.push(id);localStorage.setItem('soliha_fav',JSON.stringify(favs));$(this).toggleClass('on',i<0);toast(i<0?'Sevimlilarga qo\'shildi ♥':'Sevimlilardan olib tashlandi');});
  $('#grid').on('click','.qbtn,.pic img',function(){var p=byId[$(this).closest('.card').data('id')],n=1;
    $('#qv .qv-img').html(imgTag(p));
    $('#qv .qv-info').html('<span class="cn">'+catName(p.cat)+'</span><h3>'+esc(p.name)+'</h3><div class="prices"><span class="now">'+money(p.price)+'</span>'+(p.disc?'<span class="old">'+money(p.old)+'</span><span class="badge st">−'+p.disc+'%</span>':'')+'</div>'
      +'<p class="desc">Yuqori sifatli mato, qulay kesim. Do\'konimizda mavjud, uygacha yetkazib beramiz. O\'lcham va rang bo\'yicha maslahat uchun biz bilan bog\'laning.</p>'
      +'<div class="buy"><div class="qty"><button class="qm">−</button><span class="n">1</span><button class="qp">+</button></div><div class="sub-price">'+money(p.price)+'</div></div><button class="add qa">Savatga qo\'shish</button>');
    $('#qv').data('id',p.id).addClass('on');});
  $('#qv').on('click','.qp,.qm',function(){var p=byId[$('#qv').data('id')],n=+$('#qv .n').text();n=$(this).hasClass('qp')?Math.min(n+1,99):Math.max(n-1,1);$('#qv .n').text(n);$('#qv .sub-price').text(money(p.price*n));});
  $('#qv').on('click','.qa',function(){var id=$('#qv').data('id'),n=+$('#qv .n').text();cart[id]=Math.min((cart[id]||0)+n,99);saveCart();updateCart();$('#qv').removeClass('on');toast(n+' ta savatga qo\'shildi');$('#openCart').removeClass('bump');void $('#openCart')[0].offsetWidth;$('#openCart').addClass('bump');});
  $('#qvClose').on('click',function(){$('#qv').removeClass('on');});
  $('#qv').on('click',function(e){if(e.target===this)$(this).removeClass('on');});

  // Qidiruv, saralash
  $('#search').on('input',function(){q=$.trim(this.value).toLowerCase().replace(/[‘’`]/g,"'");$('.search').toggleClass('has',!!q);render();
    if(q)$('html,body').stop().animate({scrollTop:$('#catalog').offset().top-100},300);});
  $('#clearSearch').on('click',function(){$('#search').val('').trigger('input').focus();});
  $('#sort').on('change',function(){sortBy=this.value;render();});
  $('#resetAll').on('click',function(){$('#search').val('');q='';cat='all';$('.search').removeClass('has');$('.cat').removeClass('on').first().addClass('on');render();});

  // Savat
  function totals(){var s=0,c=0;$.each(cart,function(id,n){s+=byId[id].price*n;c+=n;});var ship=s===0?0:(s>=SHOP.freeFrom?0:SHOP.shipFee);return{sub:s,cnt:c,ship:ship,total:s+ship};}
  function updateCart(){
    var t=totals(),h='';
    $('#cartCount').text(t.cnt);
    $.each(cart,function(id,n){var p=byId[id];
      h+='<div class="ci" data-id="'+id+'">'+imgTag(p)+'<div><div class="n">'+esc(p.name)+'</div><div class="prices"><span class="now">'+money(p.price)+'</span></div>'
      +'<div class="r"><div class="qty"><button class="cm">−</button><span>'+n+'</span><button class="cp">+</button></div><b>'+money(p.price*n)+'</b></div><button class="rm">O\'chirish</button></div></div>';});
    $('#cartBody').html(h||'<div class="cart-empty"><div>🛍️</div><p>Savatcha hozircha bo\'sh.<br>Mahsulot tanlab, "Savatga qo\'shish"ni bosing.</p></div>');
    $('#cartFoot').toggle(t.cnt>0);
    $('#sSub').text(money(t.sub));$('#sShip').text(t.ship?money(t.ship):'Bepul');$('#sTotal').text(money(t.total));
  }
  function openCart(on){$('#drawer').toggleClass('on',on).attr('aria-hidden',!on);$('#overlay').toggleClass('on',on);}
  $('#openCart').on('click',function(){openCart(true);});
  $('#closeCart,#overlay').on('click',function(){openCart(false);$('#modal').removeClass('on');});
  $('#cartBody').on('click','.cp,.cm,.rm',function(){
    var $i=$(this).closest('.ci'),id=$i.data('id');
    if($(this).hasClass('cp'))cart[id]=Math.min(cart[id]+1,99);
    else if($(this).hasClass('cm'))cart[id]--;
    else cart[id]=0;
    if(cart[id]<=0){delete cart[id];$i.addClass('out');saveCart();setTimeout(updateCart,330);return;}
    saveCart();updateCart();
  });

  // Buyurtma
  $('#checkout').on('click',function(){$('#modal').addClass('on');});
  $('#cancelOrder').on('click',function(){$('#modal').removeClass('on');});
  $('#orderForm').on('submit',function(e){
    e.preventDefault();var f=this,t=totals();
    var msg="🛍 Yangi buyurtma — Soliha\n\n";
    $.each(cart,function(id,n){msg+='• '+byId[id].name+' × '+n+' = '+money(byId[id].price*n)+'\n';});
    msg+="\nMahsulotlar: "+money(t.sub)+"\nYetkazish: "+(t.ship?money(t.ship):'Bepul')+"\nJami: "+money(t.total)
      +"\n\n👤 "+f.name.value+"\n📞 "+f.phone.value+"\n📍 "+f.address.value;
    window.open('https://t.me/'+SHOP.telegram+'?text='+encodeURIComponent(msg),'_blank');
    cart={};saveCart();updateCart();f.reset();$('#modal').removeClass('on');openCart(false);
    toast('Rahmat! Buyurtmangiz yuborildi. Tez orada bog\'lanamiz 💜');
  });

  // Animatsiyalar: ripple, sarlavha soyasi, raqamlar, tepaga tugma
  $(document).on('click','.btn,.add',function(e){var $b=$(this),o=$b.offset(),d=Math.max($b.outerWidth(),$b.outerHeight());
    $('<i class="ripple">').css({width:d,height:d,left:e.pageX-o.left-d/2,top:e.pageY-o.top-d/2}).appendTo($b);setTimeout(function(){$b.find('.ripple').remove();},600);});
  $(window).on('scroll',function(){var y=$(this).scrollTop();$('#header').toggleClass('sc',y>10);$('#up').toggleClass('on',y>600);});
  $('#up').on('click',function(){$('html,body').animate({scrollTop:0},500);});
  $('.stats b').each(function(){var $e=$(this),to=+$e.data('n');$({v:0}).animate({v:to},{duration:1800,step:function(v){$e.text(Math.round(v));},complete:function(){$e.text(to+(to>1000?'+':''));}});});
  $(document).on('keydown',function(e){if(e.key==='Escape'){openCart(false);$('#modal,#qv').removeClass('on');}});

  render();updateCart();
});
