/* IMD318 script.js - clock, greeting, notification, typing, search, accessibility */
(function(){
"use strict";
var root=document.body.getAttribute("data-root")||"";
function $(id){return document.getElementById(id);}
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(function(){t.classList.remove("show");},4200);}
window.toast=toast;
/* 1. Live clock (Malaysia time) + time-based greeting */
function tick(){var c=$("clock"),g=$("greet");if(!c)return;
 var d=new Date();c.textContent=d.toLocaleTimeString("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour12:true});
 var h=+d.toLocaleString("en-GB",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",hour12:false})%24;
 if(g)g.textContent=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+" and welcome!";
 var dt=$("today");if(dt)dt.textContent=d.toLocaleDateString("en-MY",{timeZone:"Asia/Kuala_Lumpur",dateStyle:"full"});}
tick();setInterval(tick,1000);
/* 2. Welcome notification once per visit */
try{if(!sessionStorage.getItem("seen")){setTimeout(function(){toast("Welcome! Try the text-only button for an accessible view.");},1200);sessionStorage.setItem("seen","1");}}catch(e){}
/* 3. Typing effect */
var ty=$("typed");if(ty){var words=["Information Management student","aspiring web designer"],w=0,i=0,del=false;
 (function type(){var s=words[w];ty.textContent=s.slice(0,i);i+=del?-1:1;
  if(!del&&i>s.length+1){del=true;setTimeout(type,1200);return;}
  if(del&&i<0){del=false;w=(w+1)%words.length;i=0;}
  setTimeout(type,del?35:80);})();}
/* 4. Site search (datalist of pages) */
var pages={"Home":"index.html","Biodata":"pages/biodata.html","Experience":"pages/experience.html","Education":"pages/education.html","Family":"pages/family.html","Gallery":"pages/gallery.html","Links":"pages/links.html","Contact":"pages/contact.html","Site map":"pages/sitemap.html","Reflection":"pages/reflection.html","Skills":"index.html#skills","Video":"pages/gallery.html#media","Results CGPA":"pages/education.html#results","Internship":"pages/experience.html"};
var dl=$("pagelist"),q=$("search");
if(dl&&q){for(var k in pages){var o=document.createElement("option");o.value=k;dl.appendChild(o);}
 function go(){var v=q.value.trim().toLowerCase();for(var k in pages){if(k.toLowerCase().indexOf(v)===0&&v){location.href=root+pages[k];return;}}toast("No page found for \u201c"+q.value+"\u201d. Try the Site map.");}
 q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go();}});q.addEventListener("change",go);}
/* 5. Accessibility: text-only + font size (remembered) */
var s={};try{s=JSON.parse(localStorage.getItem("a11y")||"{}");}catch(e){}
function apply(){document.body.classList.toggle("textonly",!!s.t);document.documentElement.style.setProperty("--fs",s.f||1);try{localStorage.setItem("a11y",JSON.stringify(s));}catch(e){}}
apply();
if($("textonly"))$("textonly").onclick=function(){s.t=!s.t;apply();};
if($("fplus"))$("fplus").onclick=function(){s.f=Math.min(1.4,(s.f||1)+.1);apply();};
if($("fminus"))$("fminus").onclick=function(){s.f=Math.max(.8,(s.f||1)-.1);apply();};
/* 6. Back-to-top button */
var up=$("up");if(up){window.addEventListener("scroll",function(){up.style.display=scrollY>400?"inline-block":"none";});}
/* 7. Contact form: validate, then open the visitor's email app with the message */
var f=$("contactForm");if(f){f.addEventListener("submit",function(e){e.preventDefault();
 var n=$("cname").value.trim(),m=$("cmail").value.trim(),msg=$("cmsg").value.trim();
 if(n.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){toast("Please enter your name and a valid email.");return;}
 toast("Thank you, "+n+"! Opening your email app...");
 location.href="mailto:afiqzahein33@gmail.com?subject="+encodeURIComponent("Message from "+n+" (via your website)")+"&body="+encodeURIComponent(msg+"\n\nFrom: "+n+" ("+m+")");
 f.reset();});}
/* 8. Play chime */
var pc=$("playchime");if(pc)pc.onclick=function(){new Audio(root+"media/chime.wav").play();toast("Chime played.");};
/* 9. Skill bars: animate when scrolled into view + count-up percentage */
var bars=document.querySelectorAll(".bar i");
if(bars.length){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;
  var bar=e.target;bar.classList.add("go");
  var pct=bar.parentNode.previousElementSibling.querySelector(".pct");
  var to=+pct.getAttribute("data-to"),n=0;
  var t=setInterval(function(){n++;pct.textContent=n+"%";if(n>=to)clearInterval(t);},1600/to);
  io.unobserve(bar);});},{threshold:.6});
 bars.forEach(function(b){io.observe(b);});
}
/* 10. Interactive image map: scale coords, highlight shape, info box */
var mimg=$("mapimg");
if(mimg){
 var areas=document.querySelectorAll("#storymap area"),orig=[],hl=$("hl"),info=$("mapinfo"),dflt=info.textContent;
 areas.forEach(function(a){orig.push(a.getAttribute("coords").split(",").map(Number));});
 function k(){return mimg.clientWidth/600;}
 function scale(){areas.forEach(function(a,i){a.coords=orig[i].map(function(n){return Math.round(n*k());}).join(",");});}
 function show(i){var c=orig[i],s=areas[i].getAttribute("shape"),x,y,w,h;
  if(s==="circle"){x=c[0]-c[2];y=c[1]-c[2];w=h=c[2]*2;}else{x=c[0];y=c[1];w=c[2]-c[0];h=c[3]-c[1];}
  hl.style.left=x*k()+"px";hl.style.top=y*k()+"px";hl.style.width=w*k()+"px";hl.style.height=h*k()+"px";
  hl.style.borderRadius=s==="circle"?"50%":"12px";hl.className="hl on";
  info.textContent=areas[i].alt+": "+areas[i].getAttribute("data-info");}
 function hide(){hl.className="hl";info.textContent=dflt;}
 areas.forEach(function(a,i){
  ["mouseenter","focus"].forEach(function(e){a.addEventListener(e,function(){show(i);});});
  ["mouseleave","blur"].forEach(function(e){a.addEventListener(e,hide);});});
 mimg.addEventListener("load",scale);window.addEventListener("resize",scale);scale();
}
/* 11. Scroll reveal for school cards */
var rv=document.querySelectorAll(".reveal");
if(rv.length){
 if("IntersectionObserver" in window){
  document.documentElement.classList.add("js");
  var io2=new IntersectionObserver(function(es){es.forEach(function(e){
   if(e.isIntersecting){e.target.classList.add("in");io2.unobserve(e.target);}});},{threshold:.2});
  rv.forEach(function(r){io2.observe(r);});
 }
}
/* 12. Gallery: category filter + keyboard navigation in lightbox */
var fb=document.querySelectorAll(".filters button");
if(fb.length){
 var items=document.querySelectorAll(".gitem");
 fb.forEach(function(b){b.addEventListener("click",function(){
  fb.forEach(function(x){x.setAttribute("aria-pressed","false");});
  b.setAttribute("aria-pressed","true");
  var f=b.getAttribute("data-f"),n=0;
  items.forEach(function(it){var ok=f==="all"||it.getAttribute("data-c")===f;it.hidden=!ok;if(ok)n++;});
  toast(n+(n===1?" photo":" photos")+" shown.");
 });});
 document.addEventListener("keydown",function(e){
  var m=/^#img(\d)$/.exec(location.hash);if(!m)return;var t=+m[1];
  if(e.key==="ArrowRight")location.hash="img"+(t%6+1);
  if(e.key==="ArrowLeft")location.hash="img"+(t===1?6:t-1);
  if(e.key==="Escape")location.hash="gallery";
 });
}
/* 12. Gallery: category filter + keyboard navigation in lightbox */
var fb=document.querySelectorAll(".filters button");
if(fb.length){
 var items=document.querySelectorAll(".gitem");
 fb.forEach(function(b){b.addEventListener("click",function(){
  fb.forEach(function(x){x.setAttribute("aria-pressed","false");});
  b.setAttribute("aria-pressed","true");
  var f=b.getAttribute("data-f"),n=0;
  items.forEach(function(it){var ok=f==="all"||it.getAttribute("data-c")===f;it.hidden=!ok;if(ok)n++;});
  toast(n+(n===1?" photo":" photos")+" shown.");
 });});
 document.addEventListener("keydown",function(e){
  var m=/^#img(\d)$/.exec(location.hash);if(!m)return;var t=+m[1];
  if(e.key==="ArrowRight")location.hash="img"+(t%6+1);
  if(e.key==="ArrowLeft")location.hash="img"+(t===1?6:t-1);
  if(e.key==="Escape")location.hash="gallery";
 });
}
/* 13. Lightbox images reuse the thumbnail file names (no mismatch possible) */
document.querySelectorAll(".gallery .gitem").forEach(function(it,i){
 var lb=document.getElementById("img"+(i+1)),th=it.querySelector("img");
 if(lb&&th){var big=lb.querySelector("img");if(big)big.src=th.getAttribute("src");}
});
/* 14. 3D tilt on the hero photo (follows the mouse) */
var ph=document.querySelector(".hero img");
if(ph&&matchMedia("(hover:hover)").matches&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
 ph.addEventListener("mousemove",function(e){
  var r=ph.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  ph.style.transform="perspective(700px) rotateY("+(x*16)+"deg) rotateX("+(-y*16)+"deg) scale(1.03)";});
 ph.addEventListener("mouseleave",function(){ph.style.transform="";});
}
/* 15. Quick-fact counters count up when scrolled into view */
var cn=document.querySelectorAll(".count");
if(cn.length){
 var run=function(el){var to=+el.getAttribute("data-to"),dec=+(el.getAttribute("data-dec")||0),t0=null;
  function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1500,1);
   el.textContent=(to*(1-Math.pow(1-p,3))).toFixed(dec);if(p<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);};
 if("IntersectionObserver" in window){
  var io3=new IntersectionObserver(function(es){es.forEach(function(e){
   if(e.isIntersecting){run(e.target);io3.unobserve(e.target);}});},{threshold:.6});
  cn.forEach(function(c){io3.observe(c);});
 }else{cn.forEach(function(c){c.textContent=(+c.getAttribute("data-to")).toFixed(+(c.getAttribute("data-dec")||0));});}
}
/* 16. Reading progress bar at the top of the page */
var pb=document.createElement("div");pb.id="progress";document.body.appendChild(pb);
window.addEventListener("scroll",function(){var h=document.documentElement;
 pb.style.width=(h.scrollTop/((h.scrollHeight-h.clientHeight)||1)*100)+"%";});
})();