/* ===== ToolHub working-tools engine: every tool runs live in the browser, server tools are clearly marked ===== */
var SERVER_TOOLS=["Background Remover","AI Image Generator","Watermark Remover","GIF Maker","PDF to Word","Protect PDF","Unlock PDF","Plagiarism Checker","Video Downloader","Link Shortener","Keyword Research","Backlink Checker","Domain Checker","Website Speed Test","IP Lookup","Broken Link Checker","Temporary Email","IP Address Finder","Translator","AI Chat Assistant","AI Image Enhancer","Video Compressor","Video to GIF"];
var serverSet={}; SERVER_TOOLS.forEach(function(n){serverSet[n]=1;});
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function $(id){return document.getElementById(id);}
function dl(href,name){var a=document.createElement("a");a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove();}
function dlBlob(blob,name){dl(URL.createObjectURL(blob),name);}
function fmt(n){return (Math.round(n*100)/100).toLocaleString();}
function money(n){return "Rs "+fmt(n);}
/* compact options layout: many options, still inside the first screen */
(function(){var s=document.createElement("style");s.textContent=
".tool-panel .controls{grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;margin-top:12px}"+
".tool-panel label{margin:10px 0 5px;font-size:13.5px}"+
".tool-panel textarea{min-height:76px;padding:12px 14px}"+
".tool-panel input,.tool-panel select{padding:10px 12px;min-height:44px;font-size:15px}"+
".tool-panel input[type=color]{padding:4px}"+
".tool-panel .result-box p{line-height:1.55}"+
".tool-panel .btn-row{margin-top:12px;display:flex;flex-wrap:wrap;gap:10px}"+
".tool-panel .result-box{margin-top:14px;padding:16px}"+
".opt-checks{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:8px}"+
".opt-checks label{display:inline-flex;align-items:center;gap:7px;margin:0;font-weight:600;cursor:pointer}"+
".opt-checks input{width:auto}"+
".tool-panel table{width:100%;border-collapse:collapse;font-size:13px}"+
".tool-panel th,.tool-panel td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:right}"+
".tool-panel th:first-child,.tool-panel td:first-child{text-align:left}"+
".tbl-scroll{max-height:190px;overflow:auto;margin-top:10px}"+
".qr-flex{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start}"+
".qr-box{background:#fff;border-radius:14px;padding:14px;display:inline-block}";
document.head.appendChild(s);})();
/* generic builders */
function panel(p,html){p.innerHTML=html;return p;}
function resultHtml(id){return '<div class="result-box" id="'+id+'" aria-live="polite"></div>';}
function showRes(id,html){var r=$(id);r.innerHTML=html;r.classList.add("show");}
function copyBtn(id){return '<button class="btn ghost" id="'+id+'">Copy result</button>';}
function wireCopy(btnId,get){var b=$(btnId);if(b)b.onclick=function(){copyText(get(),"Copied");};}
function checksHtml(items){return '<div class="opt-checks">'+items.map(function(c){return '<label><input type="checkbox" id="'+c[0]+'"'+(c[2]?" checked":"")+"> "+esc(c[1])+"</label>";}).join("")+"</div>";}
function chk(id){var e=$(id);return !!(e&&e.checked);}
function txtTool(p,opt){panel(p,'<div class="tool-split"><div class="split-main"><label>'+esc(opt.label||"Your text")+'</label><textarea id="ttIn" placeholder="'+esc(opt.ph||"Type or paste here…")+'">'+esc(opt.sample||"")+'</textarea>'+(opt.extra||"")+'<div class="btn-row"><button class="btn" id="ttGo">'+esc(opt.btn||"Run")+'</button>'+copyBtn("ttCopy")+'<button class="btn ghost" id="ttDl">Download .txt</button><button class="btn ghost" id="ttClear">Clear result</button></div></div><div class="split-side"><label>Result</label><textarea id="ttOut" readonly placeholder="Your result will appear here"></textarea>'+(opt.note?'<p class="tool-note">'+esc(opt.note)+"</p>":"")+'</div></div>');
 $("ttGo").onclick=function(){try{var r=opt.fn($("ttIn").value);if(r&&r.then){r.then(function(v){$("ttOut").value=v;});}else $("ttOut").value=r;}catch(err){showToast(err.message||"Error");}};
 wireCopy("ttCopy",function(){return $("ttOut").value;});
 $("ttDl").onclick=function(){dlBlob(new Blob([$("ttOut").value],{type:"text/plain"}),(opt.file||"toolhub-result")+".txt");};
 $("ttClear").onclick=function(){$("ttOut").value="";};
 if(opt.auto)$("ttGo").click();}
function calcTool(p,fields,btn,fn,note){var h='<div class="tool-split"><div class="split-main"><div class="controls">';fields.forEach(function(f){
 if(f[2]==="check"){h+='<div><label style="display:inline-flex;align-items:center;gap:8px;margin-top:26px;cursor:pointer"><input type="checkbox" id="cf_'+f[0]+'" style="width:auto"'+(f[3]?" checked":"")+"> "+esc(f[1])+"</label></div>";return;}
 h+='<div><label for="cf_'+f[0]+'">'+esc(f[1])+'</label>';
 if(f[2]==="select"){h+='<select id="cf_'+f[0]+'">'+f[4].map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(f[3])?" selected":"")+">"+esc(o[1])+"</option>";}).join("")+"</select>";}
 else h+='<input type="'+f[2]+'" id="cf_'+f[0]+'" value="'+esc(f[3])+'"'+(f[4]?" "+f[4]:"")+">";
 h+="</div>";});h+='</div></div><div class="split-side"><div class="btn-row" style="margin-top:0"><button class="btn" id="cfGo">'+esc(btn)+"</button>"+copyBtn("cfCopy")+"</div>"+resultHtml("cfRes")+(note?'<p class="tool-note">'+esc(note)+"</p>":"")+"</div></div>";
 panel(p,h);
 function run(){var v={};fields.forEach(function(f){var el=$("cf_"+f[0]);v[f[0]]=f[2]==="number"?parseFloat(el.value):f[2]==="check"?el.checked:el.value;});try{showRes("cfRes",fn(v));}catch(err){showToast(err.message);}}
 $("cfGo").onclick=run;
 wireCopy("cfCopy",function(){return $("cfRes").innerText;});
 run();}
function fileTool(p,opt){panel(p,'<label>'+esc(opt.label)+'</label><input type="file" id="ftFile" accept="'+esc(opt.accept||"*")+'"'+(opt.multiple?" multiple":"")+'>'+(opt.extra||"")+'<div class="btn-row"><button class="btn" id="ftGo">'+esc(opt.btn)+'</button></div><div id="ftOut"></div>'+(opt.note?'<p class="tool-note">'+esc(opt.note)+"</p>":""));
 $("ftGo").onclick=function(){var files=$("ftFile").files;if(!files.length){showToast("Please choose a file first");return;}opt.fn(Array.prototype.slice.call(files),$("ftOut")).catch(function(err){showToast(err.message||"Error");$("ftOut").innerHTML='<p class="tool-note">'+esc(err.message||err)+"</p>";});};}
function loadImg(file){return new Promise(function(res,rej){var img=new Image();img.onload=function(){res(img);};img.onerror=rej;img.src=URL.createObjectURL(file);});}
function canvasDownload(cv,name,type,q){cv.toBlob(function(b){dlBlob(b,name);showToast("Download started");},type||"image/png",q);}
function drawImg(img,w,h,filter){var cv=document.createElement("canvas");cv.width=w||img.naturalWidth;cv.height=h||img.naturalHeight;var ctx=cv.getContext("2d");if(filter)ctx.filter=filter;ctx.drawImage(img,0,0,cv.width,cv.height);return cv;}
/* every image tool gets output format, quality, max width and file name options */
function imgTool(p,opt){var defFmt=opt.type==="image/jpeg"?"jpg":opt.type==="image/webp"?"webp":"png";
 var extra=(opt.extra||"")+'<div class="controls"><div><label>Output format</label><select id="outFmt"><option value="png"'+(defFmt==="png"?" selected":"")+'>PNG</option><option value="jpg"'+(defFmt==="jpg"?" selected":"")+'>JPG</option><option value="webp"'+(defFmt==="webp"?" selected":"")+'>WebP</option></select></div><div><label>Quality % (JPG/WebP)</label><input type="number" id="outQ" value="'+Math.round((opt.q||.9)*100)+'" min="10" max="100"></div><div><label>Max width px (0 = original)</label><input type="number" id="outW" value="0" min="0"></div><div><label>File name</label><input type="text" id="outName" value="'+esc((opt.out||"toolhub-image.png").replace(/\.[^.]+$/,""))+'"></div></div>';
 fileTool(p,{label:opt.label||"Choose an image (JPG / PNG / WebP)",accept:"image/*",btn:opt.btn||"Process & Download",extra:extra,note:opt.note,fn:function(files,out){return loadImg(files[0]).then(function(img){var r=opt.fn(img);
  var maxW=+$("outW").value||0;if(maxW&&r.width>maxW){var sc=maxW/r.width;r=drawImg(r,maxW,Math.round(r.height*sc));}
  var fmtSel=$("outFmt").value,type=fmtSel==="jpg"?"image/jpeg":fmtSel==="webp"?"image/webp":"image/png";
  if(type==="image/jpeg"){var bg=document.createElement("canvas");bg.width=r.width;bg.height=r.height;var c=bg.getContext("2d");c.fillStyle="#ffffff";c.fillRect(0,0,bg.width,bg.height);c.drawImage(r,0,0);r=bg;}
  out.innerHTML='<p class="tool-note">Preview ('+r.width+"×"+r.height+' px):</p>';r.style.maxWidth="100%";r.style.maxHeight="280px";out.appendChild(r);
  canvasDownload(r,($("outName").value.trim()||"toolhub-image")+"."+fmtSel,type,Math.min(100,Math.max(10,+$("outQ").value||90))/100);});}});}
var HANDLERS={};
function H(name,fn){HANDLERS[name]=fn;}
/* ===== IMAGE ===== */
H("Image Compressor",function(p){imgTool(p,{btn:"Compress & Download",type:"image/jpeg",q:.72,out:"compressed.jpg",extra:'<div class="controls"><div><label>Resize to width %</label><input type="number" id="icScale" value="100" min="10" max="100"></div></div>',fn:function(img){var s=Math.min(100,Math.max(10,+$("icScale").value||100))/100;return drawImg(img,Math.round(img.naturalWidth*s),Math.round(img.naturalHeight*s));}});});
H("Image Resizer",function(p){imgTool(p,{btn:"Resize & Download",out:"resized.png",extra:'<div class="controls"><div><label>Width (px)</label><input type="number" id="iw" value="800"></div><div><label>Height (px, 0 = auto)</label><input type="number" id="ih" value="0"></div><div><label>Or scale %</label><input type="number" id="iScale" value="0" min="0" max="400"></div></div>'+checksHtml([["iKeep","Keep aspect ratio",1]]),fn:function(img){var sc=+$("iScale").value;if(sc>0)return drawImg(img,Math.round(img.naturalWidth*sc/100),Math.round(img.naturalHeight*sc/100));var w=+$("iw").value||img.naturalWidth,h=+$("ih").value;if(!h||chk("iKeep"))h=Math.round(img.naturalHeight*w/img.naturalWidth);return drawImg(img,w,h);}});});
H("JPG to PNG",function(p){imgTool(p,{label:"Choose a JPG image",btn:"Convert to PNG",out:"converted.png",fn:function(img){return drawImg(img);}});});
H("PNG to JPG",function(p){imgTool(p,{label:"Choose a PNG image",btn:"Convert to JPG",type:"image/jpeg",q:.9,out:"converted.jpg",extra:'<div class="controls"><div><label>Background color (for transparency)</label><input type="color" id="pjBg" value="#ffffff" style="height:44px;width:100%"></div></div>',fn:function(img){var cv=document.createElement("canvas");cv.width=img.naturalWidth;cv.height=img.naturalHeight;var c=cv.getContext("2d");c.fillStyle=$("pjBg").value;c.fillRect(0,0,cv.width,cv.height);c.drawImage(img,0,0);return cv;}});});
H("Image Cropper",function(p){imgTool(p,{btn:"Crop & Download",out:"cropped.png",extra:'<div class="controls"><div><label>Crop width %</label><input type="number" id="cw" value="70" min="10" max="100"></div><div><label>Crop height %</label><input type="number" id="ch" value="70" min="10" max="100"></div><div><label>Position</label><select id="cPos"><option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option><option value="left">Left</option><option value="right">Right</option></select></div><div><label>Aspect ratio</label><select id="cRatio"><option value="">Free</option><option value="1">1:1 Square</option><option value="1.777">16:9</option><option value="0.5625">9:16</option><option value="1.333">4:3</option></select></div></div>',fn:function(img){var w=Math.round(img.naturalWidth*(+$("cw").value||70)/100),h=Math.round(img.naturalHeight*(+$("ch").value||70)/100),ratio=parseFloat($("cRatio").value);
 if(ratio){if(w/h>ratio)w=Math.round(h*ratio);else h=Math.round(w/ratio);}
 var pos=$("cPos").value,x=(img.naturalWidth-w)/2,y=(img.naturalHeight-h)/2;
 if(pos==="top")y=0;if(pos==="bottom")y=img.naturalHeight-h;if(pos==="left")x=0;if(pos==="right")x=img.naturalWidth-w;
 var cv=document.createElement("canvas");cv.width=w;cv.height=h;cv.getContext("2d").drawImage(img,x,y,w,h,0,0,w,h);return cv;}});});
H("Image Upscaler",function(p){imgTool(p,{btn:"Upscale & Download",out:"upscaled.png",note:"Basic browser upscale with canvas smoothing. AI upscaling will run on the server.",extra:'<div class="controls"><div><label>Scale</label><select id="upScale"><option value="1.5">1.5x</option><option value="2" selected>2x</option><option value="3">3x</option><option value="4">4x</option></select></div></div>',fn:function(img){var s=parseFloat($("upScale").value);return drawImg(img,Math.round(img.naturalWidth*s),Math.round(img.naturalHeight*s));}});});
H("Watermark Image",function(p){imgTool(p,{btn:"Add watermark & Download",out:"watermarked.png",extra:'<div class="controls"><div><label>Watermark text</label><input type="text" id="wm" value="Your text"></div><div><label>Position</label><select id="wmPos"><option value="br">Bottom right</option><option value="bl">Bottom left</option><option value="tr">Top right</option><option value="tl">Top left</option><option value="center">Center</option><option value="tile">Tiled across image</option></select></div><div><label>Text size % of width</label><input type="number" id="wmSize" value="5" min="2" max="20"></div><div><label>Opacity %</label><input type="number" id="wmOp" value="85" min="10" max="100"></div><div><label>Text color</label><input type="color" id="wmColor" value="#ffffff" style="height:44px;width:100%"></div></div>',fn:function(img){var cv=drawImg(img),c=cv.getContext("2d"),t=$("wm").value||"ToolHub",size=Math.max(14,cv.width*(+$("wmSize").value||5)/100);
 c.font="bold "+size+"px sans-serif";c.globalAlpha=Math.min(100,Math.max(10,+$("wmOp").value||85))/100;c.fillStyle=$("wmColor").value;c.strokeStyle="rgba(0,0,0,.5)";c.lineWidth=Math.max(1,size/14);
 var tw=c.measureText(t).width,pos=$("wmPos").value,pad=size*.6;
 function stamp(x,y){c.strokeText(t,x,y);c.fillText(t,x,y);}
 if(pos==="tile"){for(var y=size;y<cv.height;y+=size*3.2)for(var x=pad;x<cv.width;x+=tw+size*2)stamp(x,y);}
 else{var x=pos==="bl"||pos==="tl"?pad:pos==="center"?(cv.width-tw)/2:cv.width-tw-pad;
 var y=pos==="tl"||pos==="tr"?size+pad:pos==="center"?cv.height/2:cv.height-pad;stamp(x,y);}
 return cv;}});});
H("Photo Enhancer",function(p){imgTool(p,{btn:"Enhance & Download",out:"enhanced.png",note:"Filters run in your browser. Leave a slider at 100 for no change.",extra:'<div class="controls"><div><label>Brightness %</label><input type="range" id="peB" min="50" max="160" value="108"></div><div><label>Contrast %</label><input type="range" id="peC" min="50" max="180" value="115"></div><div><label>Saturation %</label><input type="range" id="peS" min="0" max="220" value="120"></div><div><label>Warmth (sepia) %</label><input type="range" id="peW" min="0" max="100" value="0"></div><div><label>Preset</label><select id="pePreset"><option value="">Custom sliders</option><option value="vivid">Vivid</option><option value="bw">Black & white</option><option value="vintage">Vintage</option><option value="cool">Cool</option></select></div></div>',fn:function(img){var preset=$("pePreset").value,f;
 if(preset==="vivid")f="brightness(1.06) contrast(1.22) saturate(1.55)";
 else if(preset==="bw")f="grayscale(1) contrast(1.12)";
 else if(preset==="vintage")f="sepia(.55) contrast(1.05) brightness(1.03)";
 else if(preset==="cool")f="brightness(1.04) contrast(1.1) saturate(1.1) hue-rotate(-12deg)";
 else f="brightness("+($("peB").value/100)+") contrast("+($("peC").value/100)+") saturate("+($("peS").value/100)+") sepia("+($("peW").value/100)+")";
 return drawImg(img,0,0,f);}});});
H("Image Rotator",function(p){imgTool(p,{btn:"Rotate & Download",out:"rotated.png",extra:'<div class="controls"><div><label>Angle</label><select id="ra"><option value="90">90° right</option><option value="180">180°</option><option value="270">90° left</option><option value="45">45°</option><option value="-45">-45°</option><option value="flipH">Flip horizontal</option><option value="flipV">Flip vertical</option></select></div><div><label>Custom angle (degrees, overrides)</label><input type="number" id="raCustom" value="0"></div><div><label>Background color</label><input type="color" id="raBg" value="#ffffff" style="height:44px;width:100%"></div></div>',fn:function(img){var a=$("ra").value,custom=+$("raCustom").value,cv=document.createElement("canvas"),c;
 if(!custom&&(a==="flipH"||a==="flipV")){cv.width=img.naturalWidth;cv.height=img.naturalHeight;c=cv.getContext("2d");c.translate(a==="flipH"?cv.width:0,a==="flipV"?cv.height:0);c.scale(a==="flipH"?-1:1,a==="flipV"?-1:1);c.drawImage(img,0,0);return cv;}
 var deg=custom||+a,rad=deg*Math.PI/180,cos=Math.abs(Math.cos(rad)),sin=Math.abs(Math.sin(rad));
 cv.width=Math.round(img.naturalWidth*cos+img.naturalHeight*sin);cv.height=Math.round(img.naturalWidth*sin+img.naturalHeight*cos);
 c=cv.getContext("2d");c.fillStyle=$("raBg").value;c.fillRect(0,0,cv.width,cv.height);c.translate(cv.width/2,cv.height/2);c.rotate(rad);c.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);return cv;}});});
H("Meme Generator",function(p){imgTool(p,{btn:"Make meme & Download",out:"meme.png",extra:'<div class="controls"><div><label>Top text</label><input type="text" id="mt" value="WHEN THE TOOL WORKS"></div><div><label>Bottom text</label><input type="text" id="mb" value="FIRST TRY"></div><div><label>Middle text (optional)</label><input type="text" id="mm" value=""></div><div><label>Text size %</label><input type="number" id="mSize" value="9" min="4" max="18"></div><div><label>Text color</label><input type="color" id="mColor" value="#ffffff" style="height:44px;width:100%"></div></div>'+checksHtml([["mUpper","UPPERCASE text",1]]),fn:function(img){var cv=drawImg(img),c=cv.getContext("2d");c.textAlign="center";c.font="900 "+Math.max(20,cv.width*(+$("mSize").value||9)/100)+"px Impact, sans-serif";c.lineWidth=Math.max(3,cv.width/160);c.strokeStyle="#000";c.fillStyle=$("mColor").value;
 [[$("mt").value,cv.height*.13],[$("mm").value,cv.height*.54],[$("mb").value,cv.height*.94]].forEach(function(x){if(!x[0])return;var t=chk("mUpper")?x[0].toUpperCase():x[0];c.strokeText(t,cv.width/2,x[1]);c.fillText(t,cv.width/2,x[1]);});return cv;}});});
H("Collage Maker",function(p){fileTool(p,{label:"Choose 2 to 9 images",accept:"image/*",multiple:true,btn:"Make collage & Download",extra:'<div class="controls"><div><label>Columns (0 = auto)</label><input type="number" id="colCols" value="0" min="0" max="5"></div><div><label>Gap between images (px)</label><input type="number" id="colGap" value="8" min="0" max="60"></div><div><label>Background color</label><input type="color" id="colBg" value="#ffffff" style="height:44px;width:100%"></div><div><label>Cell shape</label><select id="colShape"><option value="43">4:3</option><option value="11">Square</option><option value="169">16:9</option><option value="916">9:16</option></select></div></div>',fn:function(files,out){return Promise.all(files.slice(0,9).map(loadImg)).then(function(imgs){var cols=+$("colCols").value||(imgs.length<=2?imgs.length:3),rows=Math.ceil(imgs.length/cols),gap=+$("colGap").value||0,shape=$("colShape").value,cw=420,ch=shape==="11"?420:shape==="169"?236:shape==="916"?560:315;
 var cv=document.createElement("canvas");cv.width=cols*cw+(cols+1)*gap;cv.height=rows*ch+(rows+1)*gap;var c=cv.getContext("2d");c.fillStyle=$("colBg").value;c.fillRect(0,0,cv.width,cv.height);
 imgs.forEach(function(img,i){var x=gap+(i%cols)*(cw+gap),y=gap+Math.floor(i/cols)*(ch+gap),sc=Math.max(cw/img.naturalWidth,ch/img.naturalHeight),dw=img.naturalWidth*sc,dh=img.naturalHeight*sc;c.save();c.beginPath();c.rect(x,y,cw,ch);c.clip();c.drawImage(img,x+(cw-dw)/2,y+(ch-dh)/2,dw,dh);c.restore();});
 cv.style.maxWidth="100%";out.innerHTML="";out.appendChild(cv);canvasDownload(cv,"collage.png");});}});});
H("Social Image Resizer",function(p){imgTool(p,{btn:"Resize & Download",out:"social.png",extra:'<div class="controls"><div><label>Size</label><select id="ss"><option value="1080x1080">Instagram Post 1080×1080</option><option value="1080x1350">Instagram Portrait 1080×1350</option><option value="1080x1920">Story / Reel 1080×1920</option><option value="1200x630">Facebook / Link 1200×630</option><option value="1280x720">YouTube Thumbnail 1280×720</option><option value="2560x1440">YouTube Banner 2560×1440</option><option value="1500x500">X / Twitter Header 1500×500</option><option value="1000x1500">Pinterest Pin 1000×1500</option><option value="800x800">WhatsApp DP 800×800</option></select></div><div><label>Fit</label><select id="ssFit"><option value="cover">Fill frame (crop edges)</option><option value="contain">Fit whole image (bars)</option></select></div><div><label>Bar / background color</label><input type="color" id="ssBg" value="#ffffff" style="height:44px;width:100%"></div></div>',fn:function(img){var s=$("ss").value.split("x"),w=+s[0],h=+s[1],cv=document.createElement("canvas");cv.width=w;cv.height=h;var c=cv.getContext("2d");c.fillStyle=$("ssBg").value;c.fillRect(0,0,w,h);
 var sc=$("ssFit").value==="cover"?Math.max(w/img.naturalWidth,h/img.naturalHeight):Math.min(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*sc,dh=img.naturalHeight*sc;c.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);return cv;}});});
/* ===== PDF ===== */
function pdfBytes(file){return file.arrayBuffer();}
function savePdf(doc,name){return doc.save().then(function(b){dlBlob(new Blob([b],{type:"application/pdf"}),name);showToast("PDF download started");});}
function pageSpec(spec,total){var idx=[];if(!spec||!spec.trim())return null;spec.split(",").forEach(function(part){var m=part.trim().match(/^(\d+)\s*-\s*(\d+)$/);if(m){for(var i=+m[1];i<=+m[2];i++)idx.push(i-1);}else if(part.trim())idx.push(+part.trim()-1);});return idx.filter(function(i){return i>=0&&i<total;});}
H("PDF Joiner / Merger",function(p){fileTool(p,{label:"Choose 2 or more PDFs",accept:"application/pdf",multiple:true,btn:"Join PDFs & Download",extra:'<div class="controls"><div><label>Output file name</label><input type="text" id="pjName" value="joined"></div><div><label>Order</label><select id="pjOrder"><option value="as">As selected</option><option value="name">By file name A-Z</option><option value="reverse">Reverse</option></select></div></div>',fn:function(files,out){var order=$("pjOrder").value;if(order==="name")files=files.slice().sort(function(a,b){return a.name.localeCompare(b.name);});if(order==="reverse")files=files.slice().reverse();
 var outDoc,pages=0;return PDFLib.PDFDocument.create().then(function(doc){outDoc=doc;var chain=Promise.resolve();files.forEach(function(f){chain=chain.then(function(){return pdfBytes(f);}).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(src){pages+=src.getPageCount();return outDoc.copyPages(src,src.getPageIndices());}).then(function(pgs){pgs.forEach(function(pg){outDoc.addPage(pg);});});});return chain;}).then(function(){out.innerHTML='<div class="result-box show"><div class="big">'+files.length+" files joined · "+pages+" pages</div></div>";return savePdf(outDoc,($("pjName").value.trim()||"joined")+".pdf");});}});});
H("Split PDF",function(p){fileTool(p,{label:"Choose a PDF",accept:"application/pdf",btn:"Split & Download",extra:'<div class="controls"><div><label>Pages to extract (e.g. 1-3 or 2,4,5)</label><input type="text" id="sp" placeholder="1-3"></div><div><label>Or split mode</label><select id="spMode"><option value="range">Extract pages above</option><option value="each">Every page as separate PDF</option><option value="half">Split in half (2 files)</option><option value="odd">Odd pages only</option><option value="even">Even pages only</option></select></div><div><label>Output file name</label><input type="text" id="spName" value="split"></div></div>',fn:function(files,out){return pdfBytes(files[0]).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(src){var total=src.getPageCount(),mode=$("spMode").value,base=$("spName").value.trim()||"split";
 function make(idx,name){return PDFLib.PDFDocument.create().then(function(doc){return doc.copyPages(src,idx).then(function(pgs){pgs.forEach(function(pg){doc.addPage(pg);});return savePdf(doc,name);});});}
 if(mode==="each"){var chain=Promise.resolve();for(var i=0;i<Math.min(total,30);i++)(function(n){chain=chain.then(function(){return make([n],base+"-page-"+(n+1)+".pdf");});})(i);out.innerHTML='<div class="result-box show"><p>'+Math.min(total,30)+" separate PDFs downloading (total pages: "+total+")</p></div>";return chain;}
 var idx;if(mode==="half")idx=null;else if(mode==="odd")idx=src.getPageIndices().filter(function(i){return i%2===0;});
 else if(mode==="even")idx=src.getPageIndices().filter(function(i){return i%2===1;});
 else idx=pageSpec($("sp").value,total)||[0];
 if(mode==="half"){var mid=Math.ceil(total/2);return make(src.getPageIndices().slice(0,mid),base+"-part-1.pdf").then(function(){return make(src.getPageIndices().slice(mid),base+"-part-2.pdf");});}
 if(!idx.length)throw new Error("Enter valid page numbers. Total pages: "+total);
 return make(idx,base+".pdf");});}});});
H("Compress PDF",function(p){fileTool(p,{label:"Choose a PDF",accept:"application/pdf",btn:"Compress & Download",note:"The PDF is re-saved in your browser with object streams. Stronger compression will run on the server.",extra:'<div class="controls"><div><label>Output file name</label><input type="text" id="cpName" value="compressed"></div></div>'+checksHtml([["cpMeta","Remove document metadata (title/author)",0]]),fn:function(files,out){var orig=files[0].size;return pdfBytes(files[0]).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(doc){if(chk("cpMeta")){doc.setTitle("");doc.setAuthor("");doc.setSubject("");doc.setKeywords([]);}return doc.save({useObjectStreams:true});}).then(function(b){dlBlob(new Blob([b],{type:"application/pdf"}),($("cpName").value.trim()||"compressed")+".pdf");var pct=orig?Math.round((1-b.length/orig)*100):0;out.innerHTML='<div class="result-box show"><div class="big">'+fmt(orig/1024)+" KB → "+fmt(b.length/1024)+" KB</div><p>"+(pct>0?pct+"% smaller":"Already optimized — size is about the same")+"</p></div>";});}});});
H("Rotate PDF",function(p){fileTool(p,{label:"Choose a PDF",accept:"application/pdf",btn:"Rotate & Download",extra:'<div class="controls"><div><label>Angle</label><select id="pa"><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">90° counter-clockwise</option></select></div><div><label>Pages (blank = all, e.g. 1,3-5)</label><input type="text" id="paPages" placeholder="All pages"></div><div><label>Output file name</label><input type="text" id="paName" value="rotated"></div></div>',fn:function(files){return pdfBytes(files[0]).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(doc){var idx=pageSpec($("paPages").value,doc.getPageCount())||doc.getPageIndices();idx.forEach(function(i){var pg=doc.getPages()[i];pg.setRotation(PDFLib.degrees((pg.getRotation().angle+ +$("pa").value)%360));});return savePdf(doc,($("paName").value.trim()||"rotated")+".pdf");});}});});
H("PDF Page Remover",function(p){fileTool(p,{label:"Choose a PDF",accept:"application/pdf",btn:"Remove pages & Download",extra:'<div class="controls"><div><label>Pages to remove (e.g. 2,5 or 3-6)</label><input type="text" id="pr" value="1"></div><div><label>Output file name</label><input type="text" id="prName" value="pages-removed"></div></div>',fn:function(files,out){return pdfBytes(files[0]).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(doc){var total=doc.getPageCount(),kill=(pageSpec($("pr").value,total)||[]).sort(function(a,b){return b-a;});if(kill.length>=total)throw new Error("You cannot remove every page. Total pages: "+total);kill.forEach(function(i){doc.removePage(i);});out.innerHTML='<div class="result-box show"><p>Removed '+kill.length+" page(s). Remaining: "+doc.getPageCount()+"</p></div>";return savePdf(doc,($("prName").value.trim()||"pages-removed")+".pdf");});}});});
H("PDF Editor",function(p){fileTool(p,{label:"Choose a PDF — text will be added on top",accept:"application/pdf",btn:"Add text & Download",extra:'<div class="controls"><div><label>Text</label><input type="text" id="peT" value="Your text here"></div><div><label>Page number</label><input type="number" id="pePage" value="1" min="1"></div><div><label>Position</label><select id="pePos"><option value="bl">Bottom left</option><option value="br">Bottom right</option><option value="tl">Top left</option><option value="tr">Top right</option><option value="center">Center</option><option value="custom">Custom X / Y</option></select></div><div><label>X position</label><input type="number" id="peX" value="50"></div><div><label>Y position (from bottom)</label><input type="number" id="peY" value="50"></div><div><label>Font size</label><input type="number" id="peSize" value="18" min="8" max="72"></div><div><label>Text color</label><input type="color" id="peColor" value="#0b7a6e" style="height:44px;width:100%"></div><div><label>Output file name</label><input type="text" id="peName" value="edited"></div></div>'+checksHtml([["peAll","Add on every page",0],["peBold","Bold text",1]]),note:"Basic editor: new text is added on top of the page. Full text editing will run on the server.",fn:function(files){return pdfBytes(files[0]).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(doc){return doc.embedFont(chk("peBold")?PDFLib.StandardFonts.HelveticaBold:PDFLib.StandardFonts.Helvetica).then(function(font){var rgb=hexToRgb($("peColor").value),size=+$("peSize").value||18,text=$("peT").value||"ToolHub",tw=font.widthOfTextAtSize(text,size);
 var pages=chk("peAll")?doc.getPages():[doc.getPages()[Math.min(doc.getPageCount(),Math.max(1,+$("pePage").value||1))-1]];
 pages.forEach(function(pg){var w=pg.getWidth(),h=pg.getHeight(),pos=$("pePos").value,x=50,y=50;
 if(pos==="br"){x=w-tw-50;y=50;}else if(pos==="tl"){x=50;y=h-size-40;}else if(pos==="tr"){x=w-tw-50;y=h-size-40;}
 else if(pos==="center"){x=(w-tw)/2;y=h/2;}else if(pos==="custom"){x=+$("peX").value||50;y=+$("peY").value||50;}
 pg.drawText(text,{x:x,y:y,size:size,font:font,color:PDFLib.rgb(rgb[0]/255,rgb[1]/255,rgb[2]/255)});});
 return savePdf(doc,($("peName").value.trim()||"edited")+".pdf");});});}});});
H("Sign PDF",function(p){panel(p,'<label>Choose a PDF</label><input type="file" id="sgFile" accept="application/pdf"><label>Draw your signature</label><canvas id="sgPad" width="520" height="160" style="border:1.5px solid var(--line);border-radius:12px;background:#fff;max-width:100%;touch-action:none"></canvas><div class="controls"><div><label>Page number</label><input type="number" id="sgPage" value="1" min="1"></div><div><label>Position</label><select id="sgPos"><option value="bl">Bottom left</option><option value="br">Bottom right</option><option value="tl">Top left</option><option value="tr">Top right</option></select></div><div><label>Signature width (pt)</label><input type="number" id="sgW" value="180" min="60" max="400"></div><div><label>Pen color</label><input type="color" id="sgColor" value="#12211f" style="height:44px;width:100%"></div><div><label>Output file name</label><input type="text" id="sgName" value="signed"></div></div><div class="btn-row"><button class="btn ghost" id="sgClear">Clear signature</button><button class="btn" id="sgGo">Sign & Download</button></div>');
 var cv=$("sgPad"),c=cv.getContext("2d");c.lineWidth=2.5;c.lineCap="round";var draw=false;
 function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];}
 cv.onpointerdown=function(e){draw=true;c.strokeStyle=$("sgColor").value;var q=pos(e);c.beginPath();c.moveTo(q[0],q[1]);};
 cv.onpointermove=function(e){if(!draw)return;var q=pos(e);c.lineTo(q[0],q[1]);c.stroke();};
 cv.onpointerup=function(){draw=false;};$("sgClear").onclick=function(){c.clearRect(0,0,cv.width,cv.height);};
 $("sgGo").onclick=function(){var f=$("sgFile").files[0];if(!f){showToast("Please choose a PDF first");return;}cv.toBlob(function(blob){blob.arrayBuffer().then(function(png){return pdfBytes(f).then(function(b){return PDFLib.PDFDocument.load(b);}).then(function(doc){return doc.embedPng(png).then(function(img){var pg=doc.getPages()[Math.min(doc.getPageCount(),Math.max(1,+$("sgPage").value||1))-1],w=+$("sgW").value||180,h=w*160/520,pos=$("sgPos").value;
 var x=pos==="br"||pos==="tr"?pg.getWidth()-w-50:50,y=pos==="tl"||pos==="tr"?pg.getHeight()-h-40:40;
 pg.drawImage(img,{x:x,y:y,width:w,height:h});return savePdf(doc,($("sgName").value.trim()||"signed")+".pdf");});});});});};});
function imagesToPdf(files,name,opt){opt=opt||{};var doc=new jspdf.jsPDF({orientation:opt.orientation||"portrait",format:opt.format||"a4"});var chain=Promise.resolve(),first=true;
 files.forEach(function(f){chain=chain.then(function(){return loadImg(f);}).then(function(img){var cv=img;if(opt.filter)cv=drawImg(img,0,0,opt.filter);
 var data=cv.toDataURL?cv.toDataURL("image/jpeg",opt.quality||.9):null,pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),margin=opt.margin||0;
 var iw=cv.width||img.naturalWidth,ih=cv.height||img.naturalHeight,s=Math.min((pw-margin*2)/iw,(ph-margin*2)/ih);
 if(!first)doc.addPage();first=false;doc.addImage(data,"JPEG",(pw-iw*s)/2,(ph-ih*s)/2,iw*s,ih*s);});});
 return chain.then(function(){doc.save(name);showToast("PDF download started");});}
var pdfPageOpts='<div class="controls"><div><label>Page size</label><select id="ppSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="a5">A5</option></select></div><div><label>Orientation</label><select id="ppOrient"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div><div><label>Margin (mm)</label><input type="number" id="ppMargin" value="10" min="0" max="40"></div><div><label>Image quality %</label><input type="number" id="ppQ" value="90" min="30" max="100"></div><div><label>Output file name</label><input type="text" id="ppName" value="images"></div></div>';
function pdfPageOptVals(){return{format:$("ppSize").value,orientation:$("ppOrient").value,margin:+$("ppMargin").value||0,quality:Math.min(100,Math.max(30,+$("ppQ").value||90))/100,name:($("ppName").value.trim()||"images")+".pdf"};}
H("JPG to PDF",function(p){fileTool(p,{label:"Choose images (one or more)",accept:"image/*",multiple:true,btn:"Make PDF & Download",extra:pdfPageOpts,fn:function(files){var o=pdfPageOptVals();return imagesToPdf(files,o.name,o);}});});
H("Cam Scanner",function(p){panel(p,'<label>Choose a document photo or take one with the camera</label><input type="file" id="csFile" accept="image/*" capture="environment" multiple><div class="controls"><div><label>Enhancement</label><select id="csFx"><option value="contrast(1.25) brightness(1.08) saturate(.4)">Document (clean)</option><option value="grayscale(1) contrast(1.35) brightness(1.1)">Black & white scan</option><option value="contrast(1.15) saturate(1.2)">Color scan</option><option value="">Original photo</option></select></div><div><label>Page size</label><select id="csSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="a5">A5</option></select></div><div><label>Output file name</label><input type="text" id="csName" value="scan"></div></div><div class="btn-row"><button class="btn" id="csGo">Scan to PDF & Download</button></div><p class="tool-note">The photo is cleaned up and saved as a PDF.</p>');
 $("csGo").onclick=function(){var files=Array.prototype.slice.call($("csFile").files);if(!files.length){showToast("Please choose a photo first");return;}imagesToPdf(files,($("csName").value.trim()||"scan")+".pdf",{format:$("csSize").value,margin:8,quality:.92,filter:$("csFx").value||null});};});
H("Word to PDF",function(p){fileTool(p,{label:"Choose a Word file (.docx) or text file",accept:".docx,.txt",btn:"Convert to PDF",note:"Basic conversion: text is extracted into a PDF. Complex formatting will run on the server.",extra:'<div class="controls"><div><label>Font size</label><input type="number" id="wpSize" value="12" min="8" max="24"></div><div><label>Page size</label><select id="wpPage"><option value="a4">A4</option><option value="letter">Letter</option></select></div><div><label>Output file name</label><input type="text" id="wpName" value="document"></div></div>',fn:function(files){var f=files[0];var getText=/\.docx$/i.test(f.name)?f.arrayBuffer().then(function(b){return mammoth.extractRawText({arrayBuffer:b});}).then(function(r){return r.value;}):f.text();
 return getText.then(function(text){var doc=new jspdf.jsPDF({format:$("wpPage").value}),size=+$("wpSize").value||12;doc.setFontSize(size);var pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),lines=doc.splitTextToSize(text||"(empty)",pw-30),y=15,lh=size*.55;
 lines.forEach(function(line){if(y>ph-12){doc.addPage();y=15;}doc.text(line,15,y);y+=lh;});doc.save(($("wpName").value.trim()||"document")+".pdf");});}});});
H("PDF to JPG",function(p){fileTool(p,{label:"Choose a PDF",accept:"application/pdf",btn:"Convert pages to images",extra:'<div class="controls"><div><label>Pages (blank = first 10, e.g. 1-3)</label><input type="text" id="pjPages" placeholder="All (max 10)"></div><div><label>Quality / scale</label><select id="pjScale"><option value="1">Normal (1x)</option><option value="1.6" selected>High (1.6x)</option><option value="2.5">Very high (2.5x)</option></select></div><div><label>Format</label><select id="pjFmt"><option value="jpg">JPG</option><option value="png">PNG</option></select></div></div>',fn:function(files,out){return pdfBytes(files[0]).then(function(b){return pdfjsLib.getDocument({data:b}).promise;}).then(function(pdf){var idx=pageSpec($("pjPages").value,pdf.numPages);var list=idx?idx.map(function(i){return i+1;}):Array.from({length:Math.min(pdf.numPages,10)},function(_,i){return i+1;});
 out.innerHTML="";var chain=Promise.resolve();list.slice(0,20).forEach(function(n){chain=chain.then(function(){return pdf.getPage(n);}).then(function(page){var vp=page.getViewport({scale:parseFloat($("pjScale").value)}),cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;return page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise.then(function(){cv.style.maxWidth="100%";cv.style.maxHeight="240px";out.appendChild(cv);var f=$("pjFmt").value;canvasDownload(cv,"page-"+n+"."+f,f==="jpg"?"image/jpeg":"image/png",.92);});});});return chain;});}});});
H("PDF Reader",function(p){fileTool(p,{label:"Choose a PDF",accept:"application/pdf",btn:"Open PDF",extra:'<div class="controls"><div><label>Viewer height</label><select id="prH"><option value="50vh">Half screen</option><option value="70vh" selected>70% of screen</option><option value="90vh">Full screen</option></select></div><div><label>Start at page</label><input type="number" id="prPage" value="1" min="1"></div></div>',fn:function(files,out){out.innerHTML='<iframe title="PDF reader" style="width:100%;height:'+$("prH").value+';border:1.5px solid var(--line);border-radius:12px" src="'+URL.createObjectURL(files[0])+"#page="+Math.max(1,+$("prPage").value||1)+'"></iframe>';return Promise.resolve();}});});
/* ===== TEXT ===== */
function wordStats(t){var words=t.trim()?t.trim().split(/\s+/).length:0;return{words:words,chars:t.length,noSpace:t.replace(/\s/g,"").length,sentences:(t.match(/[.!?]+/g)||[]).length,lines:t?t.split("\n").length:0,paras:t.trim()?t.trim().split(/\n\s*\n/).length:0};}
H("Word Counter",function(p){txtTool(p,{btn:"Count",sample:"Type or paste your text here and count the words.",extra:'<div class="controls"><div><label>Reading speed (words/min)</label><input type="number" id="wcWpm" value="200" min="50" max="600"></div><div><label>Speaking speed (words/min)</label><input type="number" id="wcSpm" value="130" min="50" max="400"></div></div>'+checksHtml([["wcTop","Show most used words",1],["wcLive","Count live while typing",1]]),fn:function(t){var s=wordStats(t),out="Words: "+s.words+"\nCharacters: "+s.chars+"\nCharacters (no spaces): "+s.noSpace+"\nSentences: "+s.sentences+"\nParagraphs: "+s.paras+"\nLines: "+s.lines+"\nReading time: "+Math.max(1,Math.round(s.words/(+$("wcWpm").value||200)*60))+" seconds\nSpeaking time: "+Math.max(1,Math.round(s.words/(+$("wcSpm").value||130)*60))+" seconds";
 if(chk("wcTop")){var count={};(t.toLowerCase().match(/[a-z0-9']+/g)||[]).forEach(function(w){count[w]=(count[w]||0)+1;});var top=Object.keys(count).sort(function(a,b){return count[b]-count[a];}).slice(0,8);if(top.length)out+="\n\nMost used words: "+top.map(function(w){return w+" ("+count[w]+")";}).join(", ");}
 return out;}});
 $("ttIn").addEventListener("input",function(){if(chk("wcLive"))$("ttGo").click();});});
H("Character Counter",function(p){txtTool(p,{btn:"Count characters",sample:"Hello world! 123",extra:'<div class="controls"><div><label>Character limit (0 = none)</label><input type="number" id="ccLimit" value="280" min="0"></div></div>',fn:function(t){var limit=+$("ccLimit").value||0;return "Characters: "+t.length+"\nNo spaces: "+t.replace(/\s/g,"").length+"\nLetters: "+(t.match(/[a-zA-Z]/g)||[]).length+"\nUppercase: "+(t.match(/[A-Z]/g)||[]).length+"\nLowercase: "+(t.match(/[a-z]/g)||[]).length+"\nDigits: "+(t.match(/\d/g)||[]).length+"\nSpaces: "+(t.match(/ /g)||[]).length+"\nSpecial characters: "+(t.match(/[^a-zA-Z0-9\s]/g)||[]).length+(limit?"\n\nLimit: "+limit+" — "+(t.length<=limit?(limit-t.length)+" characters left ✅":(t.length-limit)+" characters over ❌"):"");}});});
H("Case Converter",function(p){txtTool(p,{btn:"Convert",extra:'<label>Case</label><select id="cc"><option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="title">Title Case</option><option value="sentence">Sentence case</option><option value="camel">camelCase</option><option value="pascal">PascalCase</option><option value="snake">snake_case</option><option value="kebab">kebab-case</option><option value="constant">CONSTANT_CASE</option><option value="alt">aLtErNaTiNg CaSe</option><option value="inverse">iNVERSE cASE</option></select>',sample:"hello world from toolhub",fn:function(t){var k=$("cc").value;
 if(k==="upper")return t.toUpperCase();if(k==="lower")return t.toLowerCase();
 if(k==="title")return t.toLowerCase().replace(/\b\w/g,function(c){return c.toUpperCase();});
 if(k==="sentence")return t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,function(c){return c.toUpperCase();});
 if(k==="camel")return t.toLowerCase().replace(/[^a-z0-9]+(.)/g,function(m,c){return c.toUpperCase();}).replace(/^./,function(c){return c.toLowerCase();});
 if(k==="pascal")return t.toLowerCase().replace(/(^|[^a-z0-9]+)(.)/g,function(m,s,c){return c.toUpperCase();});
 if(k==="snake")return t.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"");
 if(k==="kebab")return t.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
 if(k==="constant")return t.trim().toUpperCase().replace(/[^A-Z0-9]+/g,"_").replace(/^_+|_+$/g,"");
 if(k==="alt"){var i=0;return t.split("").map(function(c){return /[a-z]/i.test(c)?(i++%2?c.toUpperCase():c.toLowerCase()):c;}).join("");}
 return t.split("").map(function(c){return c===c.toUpperCase()?c.toLowerCase():c.toUpperCase();}).join("");}});});
H("Lorem Ipsum Generator",function(p){txtTool(p,{label:"How many?",btn:"Generate",sample:"3",extra:'<div class="controls"><div><label>Unit</label><select id="liUnit"><option value="para">Paragraphs</option><option value="sentence">Sentences</option><option value="word">Words</option></select></div></div>'+checksHtml([["liStart","Start with “Lorem ipsum…”",1],["liHtml","Wrap in <p> tags",0]]),fn:function(t){var n=Math.min(100,Math.max(1,parseInt(t)||3)),unit=$("liUnit").value;
 var sentences=["Lorem ipsum dolor sit amet, consectetur adipiscing elit.","Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.","Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.","Duis aute irure dolor in reprehenderit in voluptate velit esse cillum.","Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.","Curabitur pretium tincidunt lacus, nulla gravida orci a odio.","Nullam varius, turpis molestie dictum semper, erat magna placerat urna."];
 function sent(i){return sentences[(chk("liStart")?i:i+1)%sentences.length];}
 if(unit==="word"){var words=sentences.join(" ").replace(/[.,]/g,"").split(" "),out=[];for(var i=0;i<n;i++)out.push(words[i%words.length].toLowerCase());out[0]=out[0][0].toUpperCase()+out[0].slice(1);return out.join(" ")+".";}
 if(unit==="sentence"){var arr=[];for(var j=0;j<n;j++)arr.push(sent(j));return arr.join(" ");}
 var paras=[];for(var k=0;k<n;k++){var ps=[];for(var m=0;m<4;m++)ps.push(sent(k*4+m));paras.push(ps.join(" "));}
 return chk("liHtml")?paras.map(function(x){return "<p>"+x+"</p>";}).join("\n"):paras.join("\n\n");}});});
H("Text Repeater",function(p){txtTool(p,{btn:"Repeat",extra:'<div class="controls"><div><label>How many times</label><input type="number" id="rp" value="5" min="1" max="1000"></div><div><label>Separator</label><select id="rpSep"><option value="">None</option><option value=" ">Space</option><option value="nl">New line</option><option value=", ">Comma</option><option value="num">Numbered lines</option></select></div></div>',sample:"ToolHub ",fn:function(t){var n=Math.min(1000,Math.max(1,+$("rp").value||5)),sep=$("rpSep").value,arr=Array(n).fill(t);
 if(sep==="num")return arr.map(function(x,i){return (i+1)+". "+x;}).join("\n");
 return arr.join(sep==="nl"?"\n":sep);}});});
H("Remove Duplicate Lines",function(p){txtTool(p,{btn:"Clean lines",sample:"apple\nbanana\napple\nmango\nbanana",extra:'<div class="controls"><div><label>Sort result</label><select id="rdSort"><option value="">Keep original order</option><option value="az">A to Z</option><option value="za">Z to A</option><option value="len">Shortest first</option></select></div></div>'+checksHtml([["rdCase","Ignore case (Apple = apple)",0],["rdTrim","Trim spaces",1],["rdEmpty","Remove empty lines",1]]),fn:function(t){var seen={},out=[],removed=0;
 t.split("\n").forEach(function(l){var line=chk("rdTrim")?l.trim():l;if(chk("rdEmpty")&&!line){removed++;return;}var key=chk("rdCase")?line.toLowerCase():line;if(seen[key]){removed++;return;}seen[key]=1;out.push(line);});
 var sort=$("rdSort").value;if(sort==="az")out.sort();if(sort==="za")out.sort().reverse();if(sort==="len")out.sort(function(a,b){return a.length-b.length;});
 return out.join("\n")+"\n\n["+removed+" duplicate/empty lines removed, "+out.length+" lines left]";}});});
H("Slug Generator",function(p){txtTool(p,{label:"Title (one per line for many slugs)",btn:"Make slug",sample:"Best Free Online Tools 2026!",extra:'<div class="controls"><div><label>Separator</label><select id="slSep"><option value="-">Hyphen -</option><option value="_">Underscore _</option></select></div><div><label>Max length (0 = no limit)</label><input type="number" id="slMax" value="0" min="0"></div></div>'+checksHtml([["slStop","Remove stop words (the, and, of…)",0]]),fn:function(t){var sep=$("slSep").value,stop={the:1,and:1,of:1,to:1,a:1,an:1,in:1,on:1,for:1,with:1,is:1};
 return t.split("\n").filter(function(l){return l.trim();}).map(function(line){var words=line.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g,"").trim().split(/\s+/);
 if(chk("slStop"))words=words.filter(function(w){return !stop[w];});
 var slug=words.join(sep),max=+$("slMax").value||0;if(max&&slug.length>max)slug=slug.slice(0,max).replace(new RegExp(sep+"+$"),"");return slug;}).join("\n");}});});
H("Text Diff Checker",function(p){panel(p,'<div class="two-col"><div><label>Text A</label><textarea id="da">the quick brown fox</textarea></div><div><label>Text B</label><textarea id="db">the quick red fox jumps</textarea></div></div>'+checksHtml([["dfCase","Ignore case",0],["dfSpace","Ignore extra spaces",1]])+'<div class="btn-row"><button class="btn" id="dGo">Compare</button></div>'+resultHtml("dRes"));
 $("dGo").onclick=function(){function words(s){if(chk("dfCase"))s=s.toLowerCase();return s.split(chk("dfSpace")?/\s+/:/ /).filter(Boolean);}
 var a=words($("da").value),b=words($("db").value),onlyA=a.filter(function(w){return b.indexOf(w)<0;}),onlyB=b.filter(function(w){return a.indexOf(w)<0;});
 var same=a.length-onlyA.length,sim=a.length||b.length?Math.round(same/Math.max(a.length,b.length)*100):100;
 showRes("dRes",'<div class="big">'+sim+'% similar · '+(onlyA.length+onlyB.length)+' differences</div><p>Words in A: '+a.length+" · Words in B: "+b.length+'<br>Only in A: '+esc(onlyA.join(", ")||"—")+'<br>Only in B: '+esc(onlyB.join(", ")||"—")+"</p>");};$("dGo").click();});
var SYN={good:"great",bad:"poor",big:"large",small:"tiny",fast:"quick",happy:"glad",important:"vital",use:"utilize",make:"create",get:"obtain",show:"display",help:"assist",start:"begin",end:"finish",many:"numerous",very:"extremely",really:"truly",thing:"item",people:"individuals",think:"believe",need:"require",want:"desire",buy:"purchase",free:"complimentary",easy:"simple",hard:"difficult",new:"fresh",best:"finest",great:"excellent",amazing:"incredible",quick:"rapid",strong:"powerful",smart:"clever",beautiful:"lovely",rich:"wealthy",poor:"needy",old:"ancient",young:"youthful",love:"adore",like:"enjoy",work:"labor",home:"house",car:"vehicle",money:"cash",food:"meal",way:"method",idea:"concept",problem:"issue",answer:"solution"};
H("Paraphrasing Tool",function(p){txtTool(p,{btn:"Paraphrase",sample:"This is a very good and easy tool. Many people use it to make things fast.",note:"Basic synonym replacement. Real AI paraphrasing will run on the server.",extra:'<div class="controls"><div><label>Strength</label><select id="ppStr"><option value="1">Light (some words)</option><option value="2" selected>Medium</option><option value="3">Strong (every match)</option></select></div></div>',fn:function(t){var str=+$("ppStr").value,i=0;
 return t.replace(/[A-Za-z]+/g,function(w){var s=SYN[w.toLowerCase()];if(!s)return w;i++;if(str===1&&i%2)return w;return w[0]===w[0].toUpperCase()?s[0].toUpperCase()+s.slice(1):s;});}});});
H("Grammar Checker",function(p){txtTool(p,{btn:"Check & fix basics",sample:"i dont no  where is teh tool . it is very usefull",note:"Basic check: double spaces, common typos, capital I, sentence capitals. Full grammar AI will run on the server.",extra:checksHtml([["grCap","Capitalize sentences",1],["grPunct","Fix punctuation spacing",1]]),fn:function(t){var fixes=0,typos={teh:"the",dont:"don't",cant:"can't",wont:"won't",usefull:"useful",recieve:"receive",adress:"address",seperate:"separate",occured:"occurred",enviroment:"environment",goverment:"government",knowlege:"knowledge",writen:"written",langage:"language",freind:"friend",becuase:"because",thier:"their",wich:"which",withing:"within",tommorow:"tomorrow"};
 var out=t.replace(/\s{2,}/g,function(){fixes++;return " ";});
 Object.keys(typos).forEach(function(k){out=out.replace(new RegExp("\\b"+k+"\\b","gi"),function(m){fixes++;return m[0]===m[0].toUpperCase()?typos[k][0].toUpperCase()+typos[k].slice(1):typos[k];});});
 out=out.replace(/\bi\b/g,function(){fixes++;return "I";});
 if(chk("grPunct"))out=out.replace(/\s+([.!?,;:])/g,function(m,c){fixes++;return c;}).replace(/([.!?,;:])([A-Za-z])/g,function(m,c,d){fixes++;return c+" "+d;});
 if(chk("grCap"))out=out.replace(/(^\s*\w|[.!?]\s*\w)/g,function(c){return c.toUpperCase();});
 return out+"\n\n["+fixes+" basic fixes applied]";}});});
H("Essay Writer",function(p){txtTool(p,{label:"Topic",btn:"Write essay draft",sample:"Importance of Online Tools",note:"Template-based draft. Real AI essays will run on the server.",extra:'<div class="controls"><div><label>Length</label><select id="esLen"><option value="short">Short</option><option value="medium" selected>Medium</option><option value="long">Long</option></select></div><div><label>Tone</label><select id="esTone"><option value="formal">Formal</option><option value="simple">Simple / school</option></select></div></div>',fn:function(t){var topic=t.trim()||"This Topic",low=topic.toLowerCase(),len=$("esLen").value,simple=$("esTone").value==="simple";
 var parts=[topic,"","Introduction: "+topic+(simple?" is very important in our daily life. Everyone should know about it.":" is a subject that affects our daily lives in many ways. In the modern world, understanding it has become more important than ever before.")];
 parts.push("","Body: First of all, "+low+(simple?" saves our time and makes work easy. Students and teachers both get benefit from it.":" saves time and effort for students, professionals and businesses alike. Secondly, it opens new opportunities for learning and growth."));
 if(len!=="short")parts.push("","Moreover, with the right approach, anyone can benefit from "+low+", regardless of age or background. The key is to start small, stay consistent, and keep improving step by step.");
 if(len==="long")parts.push("","Critics sometimes point out the challenges, but these can be handled with planning and patience. History shows that every big change begins with small, steady effort, and "+low+" is no different.");
 parts.push("","Conclusion: In conclusion, "+low+(simple?" is very useful for all of us. We should use it in a good way.":" plays a vital role in our lives. We should use it wisely and keep learning, because the future belongs to those who adapt."));
 var out=parts.join("\n");return out+"\n\n[Words: "+wordStats(out).words+"]";}});});
H("Story Generator",function(p){txtTool(p,{label:"Story idea / hero name",btn:"Generate story",sample:"Ali and the lost puppy",note:"Template-based story. Real AI stories will run on the server.",extra:'<div class="controls"><div><label>Genre</label><select id="stGenre"><option value="heart">Heart-warming</option><option value="adventure">Adventure</option><option value="funny">Funny</option><option value="moral">Moral story</option></select></div><div><label>Length</label><select id="stLen"><option value="short">Short</option><option value="long" selected>Long</option></select></div></div>',fn:function(t){var idea=t.trim()||"A Brave Heart",g=$("stGenre").value;
 var open={heart:"In a small town, a quiet morning changed everything.",adventure:"The map was old, the road was long, and the adventure had just begun.",funny:"It started like a normal day — which is exactly how the funniest days start.",moral:"Long ago, in a village by the river, there lived a kind-hearted soul."}[g];
 var mid={heart:"There were hard moments, but kindness kept winning, one small act at a time.",adventure:"There were rivers to cross and hills to climb, but courage never ran out.",funny:"Everything that could go wrong did — twice — and everyone laughed harder each time.",moral:"Greed whispered one way, honesty pointed the other, and the choice was not easy."}[g];
 var end={heart:"By sunset, every face was smiling, and the day became a memory to keep forever.",adventure:"At last the treasure was found — and it was worth every step of the journey.",funny:"In the end, nobody could stop laughing, and the story is still told at every dinner.",moral:"And so everyone learned: honesty and hard work never go to waste."}[g];
 var parts=[idea,"",open+" "+idea+" — that is where our story begins."];
 if($("stLen").value==="long")parts.push("",mid+" Every step taught a new lesson, and every friend met on the way made the road lighter.");
 parts.push("",end,"","The End.");
 return parts.join("\n");}});});
H("Fancy Text Generator",function(p){txtTool(p,{btn:"Make fancy",sample:"Your text",extra:checksHtml([["ftAll","Show all styles",1]]),fn:function(t){function map(base){return t.split("").map(function(c){var code=c.charCodeAt(0);if(code>=65&&code<=90)return String.fromCodePoint(base+code-65);if(code>=97&&code<=122)return String.fromCodePoint(base+26+code-97);if(code>=48&&code<=57&&base===0x1D400)return String.fromCodePoint(0x1D7CE+code-48);return c;}).join("");}
 var styles=["Bold: "+map(0x1D400),"Italic: "+map(0x1D434),"Bold Italic: "+map(0x1D468),"Script: "+map(0x1D49C),"Fraktur: "+map(0x1D504),"Double-struck: "+map(0x1D538),"Monospace: "+map(0x1D670),
 "Circled: "+t.split("").map(function(c){var code=c.toLowerCase().charCodeAt(0);return code>=97&&code<=122?String.fromCodePoint(0x24D0+code-97):c;}).join(""),
 "Squared: "+t.split("").map(function(c){var code=c.toUpperCase().charCodeAt(0);return code>=65&&code<=90?String.fromCodePoint(0x1F130+code-65):c;}).join(""),
 "Spaced: "+t.split("").join(" "),"Strikethrough: "+t.split("").join("\u0336")+"\u0336","Underline: "+t.split("").join("\u0332")+"\u0332"];
 return chk("ftAll")?styles.join("\n"):styles.slice(0,4).join("\n");}});});
H("ASCII Art Generator",function(p){txtTool(p,{label:"Short word (max 12 letters)",btn:"Make ASCII art",sample:"TOOL",extra:'<div class="controls"><div><label>Character</label><select id="aaChar"><option value="#"># Hash</option><option value="*">* Star</option><option value="@">@ At</option><option value="█">█ Block</option></select></div></div>',fn:function(t){var FONT={A:[" ### ","#   #","#####","#   #","#   #"],B:["#### ","#   #","#### ","#   #","#### "],C:[" ####","#    ","#    ","#    "," ####"],D:["#### ","#   #","#   #","#   #","#### "],E:["#####","#    ","#### ","#    ","#####"],F:["#####","#    ","#### ","#    ","#    "],G:[" ####","#    ","#  ##","#   #"," ####"],H:["#   #","#   #","#####","#   #","#   #"],I:["#####","  #  ","  #  ","  #  ","#####"],J:["#####","    #","    #","#   #"," ### "],K:["#   #","#  # ","###  ","#  # ","#   #"],L:["#    ","#    ","#    ","#    ","#####"],M:["#   #","## ##","# # #","#   #","#   #"],N:["#   #","##  #","# # #","#  ##","#   #"],O:[" ### ","#   #","#   #","#   #"," ### "],P:["#### ","#   #","#### ","#    ","#    "],Q:[" ### ","#   #","# # #","#  # "," ## #"],R:["#### ","#   #","#### ","#  # ","#   #"],S:[" ####","#    "," ### ","    #","#### "],T:["#####","  #  ","  #  ","  #  ","  #  "],U:["#   #","#   #","#   #","#   #"," ### "],V:["#   #","#   #","#   #"," # # ","  #  "],W:["#   #","#   #","# # #","## ##","#   #"],X:["#   #"," # # ","  #  "," # # ","#   #"],Y:["#   #"," # # ","  #  ","  #  ","  #  "],Z:["#####","   # ","  #  "," #   ","#####"]," ":["     ","     ","     ","     ","     "]};
 var word=t.toUpperCase().replace(/[^A-Z ]/g,"").slice(0,12)||"TOOL",rows=["","","","",""];
 word.split("").forEach(function(c){for(var i=0;i<5;i++)rows[i]+=(FONT[c]||FONT[" "])[i]+"  ";});
 return rows.join("\n").split("#").join($("aaChar").value);}});});
/* ===== DEVELOPER ===== */
H("JSON Formatter",function(p){txtTool(p,{label:"Paste JSON",btn:"Format JSON",sample:'{"name":"Ali","age":25,"city":"Lahore"}',extra:'<div class="controls"><div><label>Indent</label><select id="jfIndent"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option><option value="0">Minify (one line)</option></select></div></div>'+checksHtml([["jfSort","Sort keys A-Z",0]]),fn:function(t){var obj=JSON.parse(t);
 if(chk("jfSort")){var sort=function(o){if(Array.isArray(o))return o.map(sort);if(o&&typeof o==="object"){var r={};Object.keys(o).sort().forEach(function(k){r[k]=sort(o[k]);});return r;}return o;};obj=sort(obj);}
 var ind=$("jfIndent").value;return JSON.stringify(obj,null,ind==="tab"?"\t":+ind)+"\n\n[Valid JSON ✅]";}});});
H("Base64 Encoder / Decoder",function(p){txtTool(p,{btn:"Convert",extra:'<div class="controls"><div><label>Mode</label><select id="b6m"><option value="enc">Encode text → Base64</option><option value="dec">Decode Base64 → text</option></select></div></div>'+checksHtml([["b6Url","URL-safe Base64",0]]),sample:"Hello ToolHub",fn:function(t){if($("b6m").value==="enc"){var out=btoa(unescape(encodeURIComponent(t)));return chk("b6Url")?out.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""):out;}
 var s=t.trim().replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return decodeURIComponent(escape(atob(s)));}});});
H("URL Encoder",function(p){txtTool(p,{btn:"Convert",extra:'<div class="controls"><div><label>Mode</label><select id="uem"><option value="enc">Encode</option><option value="dec">Decode</option></select></div><div><label>Scope</label><select id="ueScope"><option value="component">Whole text / parameter</option><option value="full">Full URL (keep : / ? & =)</option></select></div></div>',sample:"https://example.com/search?q=free tools & more",fn:function(t){var full=$("ueScope").value==="full";
 if($("uem").value==="enc")return full?encodeURI(t):encodeURIComponent(t);
 return full?decodeURI(t.trim()):decodeURIComponent(t.trim());}});});
H("HTML Editor",function(p){panel(p,'<div class="tool-split"><div class="split-main"><label>Write HTML — live preview beside it</label><textarea id="heIn"><h1 style="color:#0b7a6e">Hello world!</h1><p>This is a live preview.</p><button>Click me</button></textarea><div class="controls"><div><label>Preview height</label><select id="heH"><option value="200px">Small</option><option value="300px" selected>Medium</option><option value="480px">Large</option></select></div><div><label>Preview width</label><select id="heW"><option value="100%">Full width</option><option value="390px">Mobile (390px)</option><option value="768px">Tablet (768px)</option></select></div></div><div class="btn-row"><button class="btn ghost" id="heDl">Download .html</button><button class="btn ghost" id="heCopy">Copy HTML</button></div></div><div class="split-side"><label>Preview</label><iframe id="hePrev" title="HTML preview" style="width:100%;height:300px;border:1.5px solid var(--line);border-radius:12px;background:#fff"></iframe></div></div>');
 function upd(){$("hePrev").srcdoc=$("heIn").value;$("hePrev").style.height=$("heH").value;$("hePrev").style.width=$("heW").value;}
 $("heIn").addEventListener("input",upd);$("heH").onchange=upd;$("heW").onchange=upd;upd();
 $("heDl").onclick=function(){dlBlob(new Blob([$("heIn").value],{type:"text/html"}),"page.html");};
 wireCopy("heCopy",function(){return $("heIn").value;});});
function minify(kind){return function(p){txtTool(p,{label:"Paste "+kind+" code",btn:"Minify",sample:kind==="CSS"?"body {\n  margin: 0;\n  color: #333;\n}":kind==="JS"?"function add(a, b) {\n  // sum\n  return a + b;\n}":"<div>\n  <h1> Hello </h1>\n</div>",extra:checksHtml([["mnComments","Remove comments",1]]),fn:function(t){var out=t;
 if(chk("mnComments")){out=out.replace(/\/\*[\s\S]*?\*\//g,"");if(kind==="JS")out=out.replace(/\/\/.*$/gm,"");if(kind==="HTML")out=out.replace(/<!--[\s\S]*?-->/g,"");}
 out=out.replace(/\s+/g," ").replace(/\s*([{}();:,=<>])\s*/g,"$1").trim();
 var saved=t.length?Math.round((1-out.length/t.length)*100):0;
 return out+"\n\n["+t.length+" → "+out.length+" characters, "+saved+"% smaller]";}});};}
H("HTML Minifier",minify("HTML"));H("CSS Minifier",minify("CSS"));H("JS Minifier",minify("JS"));
H("Regex Tester",function(p){panel(p,'<div class="controls"><div><label>Regex pattern</label><input type="text" id="rxP" value="\\b\\w+@\\w+\\.\\w+\\b"></div><div><label>Flags</label><input type="text" id="rxF" value="g"></div><div><label>Replace with (optional)</label><input type="text" id="rxRep" placeholder="Leave blank to only test"></div></div><label>Test text</label><textarea id="rxT">Contact: ali@example.com or sara@test.pk for details</textarea><div class="btn-row"><button class="btn" id="rxGo">Test regex</button></div>'+resultHtml("rxRes"));
 $("rxGo").onclick=function(){try{var flags=$("rxF").value;if(flags.indexOf("g")<0)flags+="g";var re=new RegExp($("rxP").value,flags),m=$("rxT").value.match(re);
 var html='<div class="big">'+(m?m.length:0)+' matches</div><p>'+esc(m?m.join(", "):"No match found")+"</p>";
 if($("rxRep").value)html+="<p>After replace: "+esc($("rxT").value.replace(re,$("rxRep").value))+"</p>";
 showRes("rxRes",html);}catch(e){showRes("rxRes","<p>Invalid regex: "+esc(e.message)+"</p>");}};$("rxGo").click();});
H("UUID Generator",function(p){txtTool(p,{label:"How many UUIDs (1-100)",btn:"Generate UUIDs",sample:"5",extra:'<div class="controls"><div><label>Format</label><select id="uuFmt"><option value="std">Standard with hyphens</option><option value="nohyphen">No hyphens</option><option value="upper">UPPERCASE</option><option value="braces">With {braces}</option></select></div></div>',fn:function(t){var n=Math.min(100,Math.max(1,parseInt(t)||5)),out=[],f=$("uuFmt").value;
 for(var i=0;i<n;i++){var u=crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16);});
 if(f==="nohyphen")u=u.replace(/-/g,"");if(f==="upper")u=u.toUpperCase();if(f==="braces")u="{"+u+"}";out.push(u);}
 return out.join("\n");}});});
H("Hash Generator",function(p){txtTool(p,{btn:"Generate hashes",sample:"Your text",note:"Hashes are generated with your browser's crypto. Nothing is sent anywhere.",extra:checksHtml([["hgUpper","UPPERCASE hex",0]]),fn:function(t){var enc=new TextEncoder().encode(t);function hex(buf){var s=Array.prototype.map.call(new Uint8Array(buf),function(b){return b.toString(16).padStart(2,"0");}).join("");return chk("hgUpper")?s.toUpperCase():s;}
 return Promise.all(["SHA-1","SHA-256","SHA-384","SHA-512"].map(function(a){return crypto.subtle.digest(a,enc).then(function(b){return a+": "+hex(b);});})).then(function(r){return r.join("\n");});}});});
H("Cron Generator",function(p){calcTool(p,[["preset","Preset","select","custom",[["custom","Custom below"],["everyMin","Every minute"],["hourly","Every hour"],["daily","Daily at midnight"],["weekday9","Weekdays 9 AM"],["weekly","Weekly (Sunday)"],["monthly","Monthly (1st)"]]],["min","Minute","text","0"],["hour","Hour","text","9"],["dom","Day of month","text","*"],["mon","Month","text","*"],["dow","Day of week (0=Sun)","text","1-5"]],"Build cron",function(v){var presets={everyMin:"* * * * *",hourly:"0 * * * *",daily:"0 0 * * *",weekday9:"0 9 * * 1-5",weekly:"0 0 * * 0",monthly:"0 0 1 * *"};
 var expr=v.preset!=="custom"?presets[v.preset]:[v.min,v.hour,v.dom,v.mon,v.dow].join(" ");
 return '<div class="big mono">'+esc(expr)+'</div><p>Fields: minute · hour · day of month · month · day of week</p>';});});
H("Chmod Calculator",function(p){panel(p,'<div class="three-col">'+["Owner","Group","Others"].map(function(who,i){return '<div><label>'+who+'</label>'+["Read (4)","Write (2)","Execute (1)"].map(function(l,j){return '<label style="font-weight:500;display:flex;gap:7px;align-items:center;margin:6px 0"><input type="checkbox" class="chm" data-g="'+i+'" value="'+[4,2,1][j]+'" style="width:auto"'+(j===0||(i===0&&j===1)?" checked":"")+"> "+l+"</label>";}).join("")+"</div>";}).join("")+'</div><div class="controls"><div><label>Or type a number (e.g. 755)</label><input type="text" id="chNum" placeholder="755" maxlength="3"></div><div><label>File / folder name</label><input type="text" id="chFile" value="file"></div></div>'+resultHtml("chRes"));
 function upd(){var sums=[0,0,0];document.querySelectorAll(".chm:checked").forEach(function(c){sums[+c.dataset.g]+=+c.value;});
 var sym=sums.map(function(s){return((s&4)?"r":"-")+((s&2)?"w":"-")+((s&1)?"x":"-");}).join("");
 showRes("chRes",'<div class="big mono">chmod '+sums.join("")+" "+esc($("chFile").value||"file")+'</div><p>Permissions: '+sym+" &nbsp;·&nbsp; Owner "+sums[0]+", Group "+sums[1]+", Others "+sums[2]+"</p>");}
 document.querySelectorAll(".chm").forEach(function(c){c.onchange=upd;});
 $("chNum").addEventListener("input",function(){var v=this.value.replace(/[^0-7]/g,"");if(v.length!==3)return;
 document.querySelectorAll(".chm").forEach(function(c){c.checked=(+v[+c.dataset.g]&+c.value)>0;});upd();});
 $("chFile").addEventListener("input",upd);upd();});
H("Subnet Calculator",function(p){calcTool(p,[["ip","IP address","text","192.168.1.10"],["cidr","CIDR prefix","number",24]],"Calculate subnet",function(v){var parts=String(v.ip).split(".").map(Number);if(parts.length!==4||parts.some(function(x){return isNaN(x)||x<0||x>255;}))throw new Error("Enter a valid IP address");
 var cidr=Math.min(32,Math.max(0,v.cidr|0)),ipNum=parts.reduce(function(a,x){return a*256+x;},0),mask=cidr===0?0:(0xFFFFFFFF<<(32-cidr))>>>0,net=(ipNum&mask)>>>0,bcast=(net|(~mask>>>0))>>>0;
 function toIp(n){return[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join(".");}
 var total=Math.pow(2,32-cidr);
 return '<div class="big">'+toIp(net)+"/"+cidr+'</div><p>Netmask: '+toIp(mask)+"<br>Wildcard mask: "+toIp(~mask>>>0)+"<br>Broadcast: "+toIp(bcast)+"<br>First usable: "+(total>2?toIp(net+1):"—")+"<br>Last usable: "+(total>2?toIp(bcast-1):"—")+"<br>Total addresses: "+total.toLocaleString()+"<br>Usable hosts: "+Math.max(0,total-2).toLocaleString()+"</p>";});});
function hexToRgb(h){h=String(h).replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c;}).join("");var n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255];}
function rgbToHsl(rgb){var r=rgb[0]/255,g=rgb[1]/255,b=rgb[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0;if(mx!==mn){var d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);if(mx===r)h=((g-b)/d+(g<b?6:0));else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;}return "hsl("+Math.round(h)+", "+Math.round(s*100)+"%, "+Math.round(l*100)+"%)";}
function hslToHex(h,s,l){s/=100;l/=100;var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
 if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
 return "#"+[r,g,b].map(function(v){return Math.round((v+m)*255).toString(16).padStart(2,"0");}).join("").toUpperCase();}
H("Color Picker",function(p){panel(p,'<div class="tool-split cp-split"><div class="split-main"><label>Drag inside the color box to pick a color</label><div id="cpBox" role="slider" aria-label="Color palette, drag to pick saturation and brightness" tabindex="0"><div id="cpCursor"></div></div><label>Hue</label><input type="range" id="cpHue" min="0" max="360" value="174" aria-label="Hue"></div><div class="split-side"><div class="controls"><div><label>Pick a color</label><input type="color" id="cpC" value="#0b7a6e" style="height:52px;width:100%"></div><div><label>Or type HEX</label><input type="text" id="cpHex" value="#0B7A6E"></div></div>'+resultHtml("cpRes")+'</div></div>');
 var H=174,S=0.89,V=0.48;
 function hsvHex(h,sv,v){var c=v*sv,x=c*(1-Math.abs((h/60)%2-1)),m=v-c,r=0,g=0,b=0;
  if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
  return "#"+[r,g,b].map(function(n){return Math.round((n+m)*255).toString(16).padStart(2,"0");}).join("").toUpperCase();}
 function setFromHex(hex){var rgb=hexToRgb(hex),r=rgb[0]/255,g=rgb[1]/255,b=rgb[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  V=mx;S=mx?d/mx:0;
  if(d){if(mx===r)H=((g-b)/d+(g<b?6:0))*60;else if(mx===g)H=((b-r)/d+2)*60;else H=((r-g)/d+4)*60;}
  paint();}
 function paint(){var hex=hsvHex(H,S,V),box=$("cpBox"),cur=$("cpCursor");
  box.style.background="linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl("+H+",100%,50%))";
  cur.style.left=(S*100)+"%";cur.style.top=((1-V)*100)+"%";cur.style.background=hex;
  $("cpHue").value=Math.round(H);$("cpC").value=hex;$("cpHex").value=hex;upd(hex);}
 function upd(hex){var rgb=hexToRgb(hex),hsl=rgbToHsl(rgb),hue=+hsl.match(/\d+/)[0];
  var shades=[20,35,50,65,80].map(function(l){return hslToHex(hue,70,l);});
  showRes("cpRes",'<div class="big mono">'+esc(hex.toUpperCase())+'</div><p>RGB: rgb('+rgb.join(", ")+")<br>HSL: "+hsl+'<br>CSS variable: --color: '+esc(hex.toUpperCase())+';</p><div style="display:flex;gap:8px;margin-top:10px">'+shades.map(function(sh){return '<button title="'+sh+'" data-shade="'+sh+'" style="flex:1;height:40px;border:none;border-radius:10px;background:'+sh+';cursor:pointer"></button>';}).join("")+"</div><p>Shades — click one to copy its HEX.</p>");
  $("cpRes").querySelectorAll("[data-shade]").forEach(function(b){b.onclick=function(){copyText(b.dataset.shade,"Copied "+b.dataset.shade);};});}
 function pick(e){var r=$("cpBox").getBoundingClientRect();
  S=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
  V=1-Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));paint();}
 var drag=false,box=$("cpBox");
 box.addEventListener("pointerdown",function(e){drag=true;box.setPointerCapture(e.pointerId);pick(e);});
 box.addEventListener("pointermove",function(e){if(drag)pick(e);});
 box.addEventListener("pointerup",function(){drag=false;});
 box.addEventListener("pointercancel",function(){drag=false;});
 box.addEventListener("keydown",function(e){var st=e.shiftKey?0.1:0.02;
  if(e.key==="ArrowLeft")S=Math.max(0,S-st);else if(e.key==="ArrowRight")S=Math.min(1,S+st);
  else if(e.key==="ArrowUp")V=Math.min(1,V+st);else if(e.key==="ArrowDown")V=Math.max(0,V-st);else return;
  e.preventDefault();paint();});
 $("cpHue").addEventListener("input",function(){H=+this.value;paint();});
 $("cpC").addEventListener("input",function(){setFromHex(this.value);});
 $("cpHex").addEventListener("input",function(){if(/^#[0-9a-fA-F]{6}$/.test(this.value))setFromHex(this.value);});
 setFromHex("#0b7a6e");});
H("Favicon Generator",function(p){panel(p,'<div class="controls"><div><label>Letter / emoji</label><input type="text" id="fvT" value="T" maxlength="2"></div><div><label>Background color</label><input type="color" id="fvC" value="#0b7a6e" style="height:48px;width:100%"></div><div><label>Text color</label><input type="color" id="fvTc" value="#ffffff" style="height:48px;width:100%"></div><div><label>Shape</label><select id="fvShape"><option value="round">Rounded square</option><option value="square">Square</option><option value="circle">Circle</option></select></div></div>'+checksHtml([["fv16","16×16",1],["fv32","32×32",1],["fv64","64×64",1],["fv180","180×180 (Apple)",1],["fv512","512×512",0]])+'<div class="btn-row"><button class="btn" id="fvGo">Generate & Download PNG</button></div><div id="fvOut"></div>');
 $("fvGo").onclick=function(){var sizes=[];[[16,"fv16"],[32,"fv32"],[64,"fv64"],[180,"fv180"],[512,"fv512"]].forEach(function(x){if(chk(x[1]))sizes.push(x[0]);});if(!sizes.length)sizes=[32];
 sizes.forEach(function(size){var cv=document.createElement("canvas");cv.width=cv.height=size;var c=cv.getContext("2d");c.fillStyle=$("fvC").value;c.beginPath();
 var shape=$("fvShape").value;if(shape==="circle")c.arc(size/2,size/2,size/2,0,7);else if(shape==="square")c.rect(0,0,size,size);else c.roundRect(0,0,size,size,size*.22);
 c.fill();c.fillStyle=$("fvTc").value;c.font="800 "+size*.58+"px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText($("fvT").value||"T",size/2,size/2+1);
 if(size===64||sizes.length===1){cv.style.width="64px";$("fvOut").innerHTML="";$("fvOut").appendChild(cv);}
 canvasDownload(cv,"favicon-"+size+"x"+size+".png");});};});
/* ===== CALCULATORS ===== */
H("Age Calculator",function(p){calcTool(p,[["dob","Date of birth","date","2000-01-15"],["on","Age on date","date",new Date().toISOString().slice(0,10)]],"Calculate age",function(v){var d=new Date(v.dob),o=new Date(v.on);if(isNaN(d)||isNaN(o))throw new Error("Enter valid dates");
 var y=o.getFullYear()-d.getFullYear(),m=o.getMonth()-d.getMonth(),day=o.getDate()-d.getDate();
 if(day<0){m--;day+=new Date(o.getFullYear(),o.getMonth(),0).getDate();}if(m<0){y--;m+=12;}
 var days=Math.floor((o-d)/864e5),next=new Date(o.getFullYear(),d.getMonth(),d.getDate());if(next<o)next=new Date(o.getFullYear()+1,d.getMonth(),d.getDate());
 var dayNames=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
 return '<div class="big">'+y+" years, "+m+" months, "+day+' days</div><p>Born on: '+dayNames[d.getDay()]+"<br>Total months: "+(y*12+m).toLocaleString()+"<br>Total weeks: "+Math.floor(days/7).toLocaleString()+"<br>Total days: "+days.toLocaleString()+"<br>Total hours: "+(days*24).toLocaleString()+"<br>Next birthday in: "+Math.ceil((next-o)/864e5)+" days</p>";});});
H("BMI Calculator",function(p){calcTool(p,[["unit","Units","select","metric",[["metric","Metric (cm / kg)"],["imperial","Imperial (inch / lb)"]]],["h","Height (cm or inches)","number",170],["w","Weight (kg or lb)","number",70],["age","Age (optional)","number",30],["gender","Gender","select","male",[["male","Male"],["female","Female"]]]],"Calculate BMI",function(v){var hM=v.unit==="metric"?v.h/100:v.h*.0254,wKg=v.unit==="metric"?v.w:v.w*.453592;
 var bmi=wKg/(hM*hM),cat=bmi<18.5?"Underweight":bmi<25?"Normal / Healthy":bmi<30?"Overweight":"Obese";
 var lo=18.5*hM*hM,hi=24.9*hM*hM;
 return '<div class="big">BMI '+fmt(bmi)+'</div><p>Category: '+cat+"<br>Healthy weight range for your height: "+fmt(lo)+" – "+fmt(hi)+" kg<br>"+
 (wKg>hi?"You are "+fmt(wKg-hi)+" kg above the healthy range.":wKg<lo?"You are "+fmt(lo-wKg)+" kg below the healthy range.":"You are inside the healthy range. ✅")+"</p>";});});
H("Percentage Calculator",function(p){calcTool(p,[["mode","What to calculate","select","of",[["of","What is A% of B?"],["what","A is what % of B?"],["change","% change from A to B"],["addsub","Add / subtract A% from B"]]],["a","Value A","number",15],["b","Value B","number",2000]],"Calculate",function(v){
 if(v.mode==="of")return '<div class="big">'+fmt(v.a/100*v.b)+'</div><p>'+v.a+"% of "+fmt(v.b)+" = "+fmt(v.a/100*v.b)+"</p>";
 if(v.mode==="what"){if(!v.b)throw new Error("Value B cannot be zero");return '<div class="big">'+fmt(v.a/v.b*100)+'%</div><p>'+fmt(v.a)+" is "+fmt(v.a/v.b*100)+"% of "+fmt(v.b)+"</p>";}
 if(v.mode==="change"){if(!v.a)throw new Error("Value A cannot be zero");var ch=(v.b-v.a)/Math.abs(v.a)*100;return '<div class="big">'+(ch>=0?"+":"")+fmt(ch)+'%</div><p>From '+fmt(v.a)+" to "+fmt(v.b)+" is a "+(ch>=0?"increase":"decrease")+" of "+fmt(Math.abs(v.b-v.a))+"</p>";}
 return '<div class="big">'+fmt(v.b)+" → "+fmt(v.b+v.a/100*v.b)+'</div><p>'+fmt(v.b)+" + "+v.a+"% = "+fmt(v.b+v.a/100*v.b)+"<br>"+fmt(v.b)+" − "+v.a+"% = "+fmt(v.b-v.a/100*v.b)+"</p>";});});
function loanCalc(p,title){calcTool(p,[
 ["amt","Loan amount (Rs)","number",500000],
 ["down","Down payment (Rs)","number",0],
 ["rate","Yearly interest rate (%)","number",12],
 ["years","Term (years)","number",3],
 ["months","Extra months","number",0],
 ["freq","Payment frequency","select","12",[["12","Monthly"],["4","Quarterly"],["2","Every 6 months"],["1","Yearly"],["26","Every 2 weeks"],["52","Weekly"]]],
 ["extra","Extra payment each time (Rs)","number",0],
 ["fees","One-time fees (Rs)","number",0],
 ["start","Start date","date",new Date().toISOString().slice(0,10)],
 ["table","Show payment schedule","check",true]
 ],title,function(v){
 var principal=Math.max(0,(v.amt||0)-(v.down||0)),freq=+v.freq,periods=Math.max(1,Math.round(((v.years||0)*12+(v.months||0))/12*freq));
 var r=(v.rate||0)/100/freq,extra=v.extra||0;
 var pay=r?principal*r*Math.pow(1+r,periods)/(Math.pow(1+r,periods)-1):principal/periods;
 var bal=principal,totalInterest=0,totalPaid=0,rows=[],n=0,start=new Date(v.start),stepDays=365/freq;
 while(bal>0.01&&n<periods*3){n++;var interest=bal*r,principalPart=Math.min(bal,pay+extra-interest);if(principalPart<=0)principalPart=Math.min(bal,pay);
  bal-=principalPart;totalInterest+=interest;totalPaid+=principalPart+interest;
  if(n<=12||bal<=0.01){var d=new Date(start.getTime()+stepDays*n*864e5);
   rows.push("<tr><td>"+n+" · "+d.toISOString().slice(0,10)+"</td><td>"+fmt(principalPart+interest)+"</td><td>"+fmt(interest)+"</td><td>"+fmt(principalPart)+"</td><td>"+fmt(Math.max(0,bal))+"</td></tr>");}}
 var payoff=new Date(start.getTime()+stepDays*n*864e5);
 var freqName={"12":"month","4":"quarter","2":"6 months","1":"year","26":"2 weeks","52":"week"}[v.freq];
 var html='<div class="big">'+money(pay+extra)+' / '+freqName+'</div><p>'+
  "Loan amount: "+money(v.amt)+"<br>Down payment: "+money(v.down||0)+"<br>Amount borrowed: "+money(principal)+
  "<br>Regular payment: "+money(pay)+(extra?" + extra "+money(extra):"")+
  "<br>Number of payments: "+n+" (planned "+periods+")"+
  "<br>Total interest: "+money(totalInterest)+
  "<br>One-time fees: "+money(v.fees||0)+
  "<br>Total cost of loan: "+money(totalPaid+(v.fees||0)+(v.down||0))+
  "<br>Payoff date: "+payoff.toISOString().slice(0,10)+"</p>";
 if(v.table&&rows.length)html+='<div class="tbl-scroll"><table><tr><th>Payment</th><th>Amount</th><th>Interest</th><th>Principal</th><th>Balance</th></tr>'+rows.join("")+"</table></div><p>First 12 payments and the final payment are shown.</p>";
 return html;});}
H("EMI Calculator",function(p){loanCalc(p,"Calculate EMI");});
H("Loan Calculator",function(p){loanCalc(p,"Calculate loan");});
H("GST / VAT Calculator",function(p){calcTool(p,[
 ["amt","Amount (Rs)","number",10000],
 ["rate","Tax rate (%)","number",18],
 ["mode","Calculation type","select","add",[["add","Add Tax — amount does not include tax"],["remove","Remove Tax — amount already includes tax"]]],
 ["qty","Quantity","number",1],
 ["discount","Discount before tax (%)","number",0]
 ],"Calculate tax",function(v){
 var qty=Math.max(1,v.qty||1),entered=(v.amt||0)*qty,rate=v.rate||0;
 var without,tax,withTax;
 if(v.mode==="add"){without=entered*(1-(v.discount||0)/100);tax=without*rate/100;withTax=without+tax;}
 else{withTax=entered*(1-(v.discount||0)/100);without=withTax/(1+rate/100);tax=withTax-without;}
 return '<div class="big">'+money(withTax)+'</div><p>'+
  "Amount without tax: "+money(without)+"<br>"+
  "Tax amount ("+rate+"%): "+money(tax)+"<br>"+
  "Amount with tax: "+money(withTax)+
  (qty>1?"<br><br>Per item — without tax: "+money(without/qty)+", tax: "+money(tax/qty)+", with tax: "+money(withTax/qty):"")+
  "</p>";});});
H("Discount Calculator",function(p){calcTool(p,[["price","Original price (Rs)","number",2999],["off","Discount (%)","number",40],["off2","Extra discount on top (%)","number",0],["qty","Quantity","number",1],["tax","Tax after discount (%)","number",0]],"Calculate discount",function(v){var qty=Math.max(1,v.qty||1);
 var after1=v.price*(1-v.off/100),after2=after1*(1-(v.off2||0)/100),withTax=after2*(1+(v.tax||0)/100);
 return '<div class="big">'+money(withTax*qty)+'</div><p>Original price: '+money(v.price)+" each<br>After "+v.off+"% off: "+money(after1)+
 ((v.off2||0)?"<br>After extra "+v.off2+"% off: "+money(after2):"")+
 ((v.tax||0)?"<br>With "+v.tax+"% tax: "+money(withTax):"")+
 "<br>You save: "+money((v.price-after2)*qty)+" ("+fmt((1-after2/v.price)*100)+"% total off)"+
 (qty>1?"<br>Quantity: "+qty+" · Total: "+money(withTax*qty):"")+"</p>";});});
H("Date Calculator",function(p){calcTool(p,[["d1","First date","date","2026-01-01"],["d2","Second date","date","2026-12-31"],["add","Add / subtract days to first date","number",30],["addMonths","Add / subtract months","number",0]],"Calculate",function(v){var a=new Date(v.d1),b=new Date(v.d2);if(isNaN(a)||isNaN(b))throw new Error("Enter valid dates");
 var diff=Math.round((b-a)/864e5),plus=new Date(a.getTime()+(v.add||0)*864e5),plusM=new Date(a);plusM.setMonth(plusM.getMonth()+(v.addMonths||0));
 var dayNames=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
 var weeks=Math.floor(Math.abs(diff)/7),rem=Math.abs(diff)%7;
 return '<div class="big">'+Math.abs(diff).toLocaleString()+' days apart</div><p>'+v.d1+" ("+dayNames[a.getDay()]+") to "+v.d2+" ("+dayNames[b.getDay()]+")<br>That is "+weeks+" weeks and "+rem+" days · about "+fmt(Math.abs(diff)/30.44)+" months<br>"+
 v.d1+" "+((v.add||0)>=0?"+":"−")+" "+Math.abs(v.add||0)+" days = "+plus.toISOString().slice(0,10)+" ("+dayNames[plus.getDay()]+")"+
 ((v.addMonths||0)?"<br>"+v.d1+" "+(v.addMonths>=0?"+":"−")+" "+Math.abs(v.addMonths)+" months = "+plusM.toISOString().slice(0,10):"")+"</p>";});});
H("Gold Rate Calculator",function(p){calcTool(p,[["rate","Gold rate per tola (Rs)","number",450000],["weight","Weight","number",10],["unit","Weight unit","select","gram",[["gram","Gram"],["tola","Tola"],["masha","Masha"],["ounce","Troy ounce"]]],["karat","Karat","select","24",[["24","24K"],["22","22K"],["21","21K"],["18","18K"],["14","14K"]]],["making","Making charges (Rs)","number",0],["tax","Tax (%)","number",0]],"Calculate gold price",function(v){var grams=v.weight*({gram:1,tola:11.664,masha:0.972,ounce:31.1035}[v.unit]);
 var perGram=v.rate/11.664*(+v.karat/24),gold=perGram*grams,total=(gold+(v.making||0))*(1+(v.tax||0)/100);
 return '<div class="big">'+money(total)+'</div><p>Gold value: '+money(gold)+"<br>Weight: "+fmt(grams)+" gram ("+fmt(grams/11.664)+" tola)<br>Per gram ("+v.karat+"K): "+money(perGram)+"<br>Per tola ("+v.karat+"K): "+money(perGram*11.664)+
 ((v.making||0)?"<br>Making charges: "+money(v.making):"")+((v.tax||0)?"<br>Tax "+v.tax+"% added":"")+"</p>";},"Enter today's rate yourself — live gold rates will come from an API on the server.");});
H("Currency Converter",function(p){var RATES={PKR:1,USD:280,EUR:305,GBP:355,AED:76,SAR:75,INR:3.3,CNY:39,CAD:200,AUD:185,JPY:1.85,KWD:910,QAR:77,TRY:8.2};
 calcTool(p,[["amt","Amount","number",100],["from","From","select","USD",Object.keys(RATES).map(function(k){return[k,k];})],["to","To","select","PKR",Object.keys(RATES).map(function(k){return[k,k];})],["fee","Exchange fee (%)","number",0]],"Convert",function(v){var raw=v.amt*RATES[v.from]/RATES[v.to],ans=raw*(1-(v.fee||0)/100);
 return '<div class="big">'+fmt(ans)+" "+v.to+'</div><p>'+fmt(v.amt)+" "+v.from+" = "+fmt(raw)+" "+v.to+
 ((v.fee||0)?"<br>After "+v.fee+"% fee: "+fmt(ans)+" "+v.to:"")+
 "<br>Rate: 1 "+v.from+" = "+fmt(RATES[v.from]/RATES[v.to])+" "+v.to+"<br>Reverse: 1 "+v.to+" = "+fmt(RATES[v.to]/RATES[v.from])+" "+v.from+"</p>";},"Fixed sample rates. Live rates will come from an API on the server.");});
H("Time Zone Converter",function(p){panel(p,'<div class="controls"><div><label>Date & time (your local time)</label><input type="datetime-local" id="tzIn"></div><div><label>Convert to time zone</label><select id="tzZone">'+["Asia/Karachi","Asia/Dubai","Asia/Riyadh","Asia/Kolkata","Asia/Dhaka","Europe/London","Europe/Berlin","America/New_York","America/Chicago","America/Los_Angeles","Asia/Tokyo","Australia/Sydney","UTC"].map(function(z){return '<option>'+z+"</option>";}).join("")+'</select></div></div><div class="btn-row"><button class="btn" id="tzGo">Convert</button><button class="btn ghost" id="tzNow">Use current time</button></div>'+resultHtml("tzRes"));
 function setNow(){var d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());$("tzIn").value=d.toISOString().slice(0,16);}
 setNow();$("tzNow").onclick=setNow;
 $("tzGo").onclick=function(){var d=new Date($("tzIn").value);if(isNaN(d)){showToast("Enter a valid date and time");return;}
 var zones=["Asia/Karachi","Asia/Dubai","Europe/London","America/New_York","UTC"];
 var rows=zones.map(function(z){return "<tr><td>"+z+"</td><td>"+esc(new Intl.DateTimeFormat("en-GB",{timeZone:z,dateStyle:"medium",timeStyle:"short"}).format(d))+"</td></tr>";}).join("");
 showRes("tzRes",'<div class="big">'+esc(new Intl.DateTimeFormat("en-GB",{timeZone:$("tzZone").value,dateStyle:"full",timeStyle:"medium"}).format(d))+'</div><p>Time zone: '+esc($("tzZone").value)+'</p><div class="tbl-scroll"><table>'+rows+"</table></div>");};
 $("tzGo").click();});
H("Love Calculator",function(p){calcTool(p,[["a","First name","text","Ali"],["b","Second name","text","Sara"]],"Calculate love %",function(v){var s=(v.a+v.b).toLowerCase().replace(/\s/g,""),h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%100;var pct=40+(h%61);
 var hearts="❤️".repeat(Math.max(1,Math.round(pct/20)));
 return '<div class="big">'+hearts+" "+pct+'%</div><p>'+esc(v.a)+" + "+esc(v.b)+" — "+(pct>85?"Amazing match!":pct>65?"Great compatibility":pct>50?"Good potential":"Start with friendship")+"<br>(Just for fun — not science!)</p>";});});
H("Scientific Calculator",function(p){panel(p,'<label>Expression (e.g. sqrt(144) + 2^10, sin(30), log(1000), pi*5, 15% of 200)</label><input type="text" id="scIn" value="sqrt(144) + 2^10"><div class="controls"><div><label>Angle unit</label><select id="scAngle"><option value="deg">Degrees</option><option value="rad">Radians</option></select></div><div><label>Round to decimals</label><input type="number" id="scRound" value="6" min="0" max="12"></div></div><div class="opt-checks">'+["sin(","cos(","tan(","sqrt(","log(","ln(","pi","e","^","%"].map(function(k){return '<button class="btn ghost" data-key="'+k+'" style="padding:6px 12px">'+k+"</button>";}).join("")+'</div><div class="btn-row"><button class="btn" id="scGo">= Calculate</button></div>'+resultHtml("scRes"));
 p.querySelectorAll("[data-key]").forEach(function(b){b.onclick=function(){$("scIn").value+=b.dataset.key;$("scIn").focus();};});
 $("scGo").onclick=function(){try{var deg=$("scAngle").value==="deg";
  var expr=$("scIn").value.replace(/(\d+(?:\.\d+)?)%\s*of\s*(\d+(?:\.\d+)?)/gi,"($1/100*$2)").replace(/\^/g,"**")
   .replace(/\bpi\b/gi,"Math.PI").replace(/\be\b/g,"Math.E")
   .replace(/\b(sqrt|abs|round|floor|ceil)\b/g,"Math.$1")
   .replace(/\bln\b/g,"Math.log").replace(/\blog\b/g,"Math.log10")
   .replace(/\b(sin|cos|tan)\b/g,deg?"TRIG.$1":"Math.$1");
  if(/[^0-9+\-*/().,%\sA-Za-z]/.test(expr))throw new Error("bad");
  var TRIG={sin:function(x){return Math.sin(x*Math.PI/180);},cos:function(x){return Math.cos(x*Math.PI/180);},tan:function(x){return Math.tan(x*Math.PI/180);}};
  var ans=Function("TRIG",'"use strict";return('+expr+")")(TRIG);
  var dec=Math.min(12,Math.max(0,+$("scRound").value||6));
  showRes("scRes",'<div class="big">'+fmt(Math.round(ans*Math.pow(10,dec))/Math.pow(10,dec))+"</div><p>"+esc($("scIn").value)+" = "+ans+"</p>");
 }catch(e){showRes("scRes","<p>Could not understand that expression. Example: sqrt(144) + 2^10</p>");}};
 $("scGo").click();});
/* ===== SOCIAL ===== */
H("QR Code Generator",function(p){panel(p,'<div class="qr-flex"><div style="flex:1;min-width:260px"><label>Link or text</label><input type="text" id="qrT" placeholder="Enter your link or text"><div class="controls"><div><label>Type</label><select id="qrType"><option value="text">Link / Text — scan to open or read</option><option value="wifi">Wi-Fi — scan to join the network</option><option value="wa">WhatsApp chat — scan to start chatting</option><option value="tel">Phone call — scan to call the number</option><option value="sms">SMS — scan to send a message</option><option value="email">Email — scan to write an email</option></select></div><div><label>Size (px)</label><select id="qrSize"><option value="180">180</option><option value="220" selected>220</option><option value="300">300</option><option value="420">420 (print)</option></select></div><div><label>QR color</label><input type="color" id="qrDark" value="#000000" style="height:44px;width:100%"></div><div><label>Background color</label><input type="color" id="qrLight" value="#ffffff" style="height:44px;width:100%"></div><div><label>Error correction</label><select id="qrLevel"><option value="L">Low — smallest code, best for screen</option><option value="M" selected>Medium — good for everyday use</option><option value="Q">Quartile — safer if the code gets dirty</option><option value="H">High — best for print and logos</option></select></div><div><label>File name</label><input type="text" id="qrName" value="qr-code"></div></div><p class="tool-note" id="qrHint">For Wi-Fi write: NetworkName,Password — for WhatsApp / phone / SMS write the number with country code.</p><div class="btn-row"><button class="btn" id="qrGo">Generate QR</button><button class="btn ghost" id="qrDl">Download PNG</button></div></div><div class="qr-box" id="qrOut">QR will appear here</div></div>');
 function payload(){var t=$("qrT").value.trim(),type=$("qrType").value;
  if(type==="wifi"){var parts=t.split(",");return "WIFI:T:WPA;S:"+(parts[0]||"").trim()+";P:"+((parts[1]||"").trim())+";;";}
  if(type==="wa")return "https://wa.me/"+t.replace(/\D/g,"");
  if(type==="tel")return "tel:"+t.replace(/[^\d+]/g,"");
  if(type==="sms")return "sms:"+t.replace(/[^\d+]/g,"");
  if(type==="email")return "mailto:"+t;
  return t||"Enter your link or text";}
 $("qrGo").onclick=function(){$("qrOut").innerHTML="";var size=+$("qrSize").value;
  new QRCode($("qrOut"),{text:payload(),width:size,height:size,colorDark:$("qrDark").value,colorLight:$("qrLight").value,correctLevel:QRCode.CorrectLevel[$("qrLevel").value]});};
 $("qrGo").click();
 $("qrDl").onclick=function(){var img=$("qrOut").querySelector("img"),cv=$("qrOut").querySelector("canvas"),name=($("qrName").value.trim()||"qr-code")+".png";
  if(cv)canvasDownload(cv,name);else if(img&&img.src)dl(img.src,name);};});
H("QR Scanner",function(p){fileTool(p,{label:"Choose an image with a QR code",accept:"image/*",btn:"Scan QR",fn:function(files,out){return loadImg(files[0]).then(function(img){var cv=drawImg(img),ctx=cv.getContext("2d"),data=ctx.getImageData(0,0,cv.width,cv.height),code=window.jsQR?jsQR(data.data,cv.width,cv.height):null;
 out.innerHTML='<div class="result-box show"><div class="big" style="word-break:break-all">'+esc(code?code.data:"No QR code found")+"</div>"+
 (code?(/^https?:\/\//.test(code.data)?'<p><a class="btn" href="'+esc(code.data)+'" target="_blank" rel="noopener">Open link</a></p>':"<p>Copy the text above.</p>"):"<p>Try a clearer, larger image.</p>")+"</div>";
 if(code)wireCopy;});}});});
H("Hashtag Generator",function(p){txtTool(p,{label:"Topic / keywords",btn:"Generate hashtags",sample:"funny dog puppy comedy",extra:'<div class="controls"><div><label>Platform</label><select id="htPlat"><option value="insta">Instagram (30)</option><option value="tiktok">TikTok (12)</option><option value="yt">YouTube (15)</option><option value="x">X / Twitter (5)</option></select></div><div><label>Style</label><select id="htStyle"><option value="mix">Mix: topic + viral</option><option value="topic">Topic only</option><option value="viral">Viral only</option></select></div></div>',fn:function(t){var words=t.toLowerCase().replace(/[^a-z0-9\s]/g,"").split(/\s+/).filter(Boolean);
 var limits={insta:30,tiktok:12,yt:15,x:5},style=$("htStyle").value,tags=[];
 if(style!=="viral"){if(words.length>1)tags.push("#"+words.join(""));words.forEach(function(w){tags.push("#"+w);});
  for(var i=0;i<words.length-1;i++)tags.push("#"+words[i]+words[i+1]);}
 if(style!=="topic")["viral","trending","fyp","explore","reels","instagood","love","follow","viralreels","trendingnow","explorepage","reelsinstagram","instadaily","photooftheday","likeforlikes"].forEach(function(x){tags.push("#"+x);});
 tags=tags.filter(function(x,i){return tags.indexOf(x)===i;});
 return tags.slice(0,limits[$("htPlat").value]).join(" ")+"\n\n["+Math.min(tags.length,limits[$("htPlat").value])+" hashtags]";}});});
H("Caption Generator",function(p){txtTool(p,{label:"Post topic",btn:"Generate captions",sample:"cute puppy playing",note:"Template captions. AI captions will run on the server.",extra:'<div class="controls"><div><label>Tone</label><select id="capTone"><option value="fun">Funny</option><option value="sweet">Sweet</option><option value="pro">Professional</option><option value="motiv">Motivational</option></select></div><div><label>How many</label><input type="number" id="capN" value="5" min="1" max="10"></div></div>'+checksHtml([["capHash","Add hashtags",1],["capEmoji","Add emojis",1]]),fn:function(t){var topic=t.trim()||"this moment",tone=$("capTone").value,n=Math.min(10,Math.max(1,+$("capN").value||5));
 var bank={fun:["POV: "+topic+" just made your day better","Nobody: … Me: "+topic+" again","Tag someone who needs to see "+topic,"Wait for the end… "+topic,"Day made. "+topic+" hits different","Tell me you love "+topic+" without telling me","Rating "+topic+": 10/10, would watch again","This is your sign to enjoy "+topic,"Plot twist: "+topic,"Saving this one forever: "+topic],
 sweet:["Some moments stay in the heart forever — "+topic,"Grateful for little joys like "+topic,"Pure happiness looks like "+topic,"Sending love to everyone who smiled at "+topic,"A small moment, a big feeling: "+topic,"Cherish the simple things, like "+topic,"Warm hearts and "+topic,"This made my heart full: "+topic,"Blessed beyond words — "+topic,"Hold your loved ones close, and enjoy "+topic],
 pro:["Showcasing "+topic+" — quality you can trust.","Behind the scenes: "+topic,"Delivering excellence, every single day. "+topic,"Proud to present "+topic,"Your feedback matters — tell us about "+topic,"Consistency builds brands. "+topic,"New work alert: "+topic,"Crafted with care: "+topic,"Thank you for supporting "+topic,"DM us to learn more about "+topic],
 motiv:["Never give up. "+topic+" is proof.","Small steps every day — "+topic,"Your only limit is you. "+topic,"Dream big, work hard: "+topic,"Progress, not perfection. "+topic,"Stay patient, stay hungry — "+topic,"One day or day one? "+topic,"Believe in yourself: "+topic,"Hard work beats talent — "+topic,"Keep going, your time is coming. "+topic]}[tone];
 var emojis=[" ✨"," 😍"," 👇"," ❤️"," 🔥"," 🙌"," 💯"," 🌟"," 🥰"," 🚀"];
 var tags=chk("capHash")?"\n"+topic.toLowerCase().replace(/[^a-z0-9\s]/g,"").split(/\s+/).filter(Boolean).map(function(w){return "#"+w;}).join(" ")+" #viral #trending":"";
 return bank.slice(0,n).map(function(c,i){return c+(chk("capEmoji")?emojis[i%emojis.length]:"")+tags;}).join("\n\n");}});});
H("YouTube Thumbnail Downloader",function(p){panel(p,'<label>YouTube video link or ID</label><input type="text" id="ytIn" placeholder="https://www.youtube.com/watch?v=..."><div class="controls"><div><label>Quality</label><select id="ytQ"><option value="all">All sizes</option><option value="maxresdefault">HD 1280×720</option><option value="hqdefault">High 480×360</option><option value="mqdefault">Medium 320×180</option><option value="sddefault">SD 640×480</option></select></div></div><div class="btn-row"><button class="btn" id="ytGo">Get thumbnail</button></div><div id="ytOut"></div>');
 $("ytGo").onclick=function(){var m=$("ytIn").value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||$("ytIn").value.trim().match(/^([\w-]{11})$/);
 if(!m){showToast("Enter a valid YouTube link");return;}var id=m[1],q=$("ytQ").value;
 var list=q==="all"?["maxresdefault","sddefault","hqdefault","mqdefault"]:[q];
 $("ytOut").innerHTML=list.map(function(x){var url="https://img.youtube.com/vi/"+id+"/"+x+".jpg";
 return '<p><img src="'+url+'" style="max-width:100%;border-radius:12px" alt="thumbnail"><br><a class="btn ghost" href="'+url+'" target="_blank" rel="noopener" download>Open / download '+x+"</a></p>";}).join("");};});
H("Username Generator",function(p){txtTool(p,{label:"Your name / keyword",btn:"Generate usernames",sample:"ali",extra:'<div class="controls"><div><label>Style</label><select id="unStyle"><option value="mix">Mix</option><option value="pro">Professional</option><option value="cool">Cool / gaming</option><option value="cute">Cute</option></select></div><div><label>How many</label><input type="number" id="unN" value="20" min="5" max="50"></div></div>',fn:function(t){var base=t.toLowerCase().replace(/[^a-z0-9]/g,"")||"user",style=$("unStyle").value,n=Math.min(50,Math.max(5,+$("unN").value||20)),out=[];
 var suffix={pro:["official",".pk","_official","pro","hub","studio","works","media","digital",".official"],cool:["x","yt","gaming","plays","07","786","op","boss","king","_ff"],cute:[".cute","_lovely",".xo","_sweet",".doll","_princess",".baby","_heart"],mix:["official",".pk","x","pro","hub","daily","world","07","786","_yt",".official","gaming"]}[style];
 suffix.forEach(function(s){out.push(base+s);out.push("its"+base+s.replace(".","_"));out.push(base+"_"+s.replace(/[^a-z0-9]/g,""));out.push("the"+base+s.replace(".","_"));});
 return out.filter(function(x,i){return out.indexOf(x)===i;}).slice(0,n).join("\n");}});});
H("Bio Generator",function(p){txtTool(p,{label:"Name and work (e.g. Ali, video editor)",btn:"Generate bios",sample:"Ali, video editor from Faisalabad",note:"Template bios.",extra:'<div class="controls"><div><label>Platform</label><select id="bioPlat"><option value="insta">Instagram</option><option value="tiktok">TikTok</option><option value="x">X / Twitter</option><option value="linkedin">LinkedIn</option></select></div><div><label>Tone</label><select id="bioTone"><option value="pro">Professional</option><option value="fun">Fun</option><option value="motiv">Motivational</option></select></div></div>',fn:function(t){var x=t.trim()||"Creator",tone=$("bioTone").value;
 var bank={pro:["✨ "+x+"\n📍 Pakistan\n💌 DM for work","🚀 "+x+" | Creating every day\n❤️ Follow for more","👋 "+x+"\n🎯 Goals • Growth • Good vibes","💼 "+x+"\n📩 Open for projects & collabs"],
 fun:["😎 "+x+"\n🍕 Powered by chai & snacks\n👇 New posts daily","🤪 "+x+" | Professional overthinker\n❤️ Like, follow, repeat","🎬 "+x+"\n😂 Making the internet smile","🔥 "+x+" | Vibes only\n📍 Somewhere in Pakistan"],
 motiv:["🌱 "+x+"\n💪 Building my dreams, one day at a time","✨ "+x+" | Never give up\n🚀 Watch me grow","🙏 "+x+"\n❤️ Grateful. Focused. Hungry.","🏆 "+x+" | Discipline over motivation"]}[tone];
 return bank.join("\n\n---\n\n");}});});
H("Emoji Picker",function(p){var cats={"Smileys":"😀 😂 🤣 😍 🥰 😎 🤔 😴 😭 😡 🥺 😇 🤩 😜 🙃","Gestures":"👍 👎 👏 🙏 💪 🙌 🤝 ✌️ 🤞 👌 👋 🫶","Hearts":"❤️ 💔 💖 💕 💗 🧡 💛 💚 💙 💜 🖤 🤍","Fun":"🔥 ✨ ⭐ 🎉 🎂 🎁 🏆 👑 💯 🎵 🎬 📷","Animals":"🐶 🐱 🐰 🦁 🐼 🐸 🦋 🐢 🐠 🦜","Food":"🍕 ☕ 🍎 🥭 🍔 🍟 🧁 🍩 🍓 🥤","Travel":"🚗 ✈️ 🚀 🌙 ☀️ 🌧️ 🌈 🏖️ ⛰️ 🌍","Objects":"💰 📱 💻 📚 ✏️ ✅ ❌ ⚠️ 💡 🔑 🔒 📌 📍 🕐 📅"};
 panel(p,'<div class="controls"><div><label>Category</label><select id="emCat"><option value="all">All categories</option>'+Object.keys(cats).map(function(c){return '<option>'+c+"</option>";}).join("")+'</select></div><div><label>Emoji size</label><select id="emSize"><option value="22">Small</option><option value="28" selected>Medium</option><option value="38">Large</option></select></div></div><p class="tool-note">Click an emoji to add and copy it.</p><div id="emGrid" class="emoji-grid"></div><label style="margin-top:16px">Selected emojis</label><input type="text" id="emOut" readonly><div class="btn-row">'+copyBtn("emCopy")+'<button class="btn ghost" id="emClear">Clear result</button></div>');
 function render(){var cat=$("emCat").value,list=cat==="all"?Object.keys(cats).map(function(c){return cats[c];}).join(" "):cats[cat];
 $("emGrid").innerHTML=list.split(" ").map(function(e){return '<button class="btn ghost" style="font-size:'+$("emSize").value+'px;padding:8px 12px" data-emoji="'+e+'">'+e+"</button>";}).join("");
 $("emGrid").querySelectorAll("[data-emoji]").forEach(function(b){b.onclick=function(){$("emOut").value+=b.dataset.emoji;copyText(b.dataset.emoji,"Emoji copied "+b.dataset.emoji);};});}
 $("emCat").onchange=render;$("emSize").onchange=render;render();
 wireCopy("emCopy",function(){return $("emOut").value;});
 $("emClear").onclick=function(){$("emOut").value="";};});
H("Link in Bio Maker",function(p){panel(p,'<div class="tool-split"><div class="split-main"><div class="controls"><div><label>Name</label><input type="text" id="lbName" value="Ali"></div><div><label>Bio line</label><input type="text" id="lbBio" value="Video editor | Faisalabad"></div><div><label>Theme color</label><input type="color" id="lbColor" value="#0d2421" style="height:48px;width:100%"></div><div><label>Button style</label><select id="lbBtn"><option value="14px">Rounded</option><option value="999px">Pill</option><option value="4px">Square</option></select></div></div><label>Links (one per line: Name | URL)</label><textarea id="lbLinks">YouTube | https://youtube.com\nInstagram | https://instagram.com\nWhatsApp | https://wa.me/923001234567</textarea><div class="btn-row"><button class="btn" id="lbGo">Preview & Download HTML</button></div></div><div class="split-side"><label>Preview</label><div id="lbOut"></div></div></div>');
 $("lbGo").onclick=function(){var links=$("lbLinks").value.split("\n").filter(Boolean).map(function(l){var parts=l.split("|");return{name:(parts[0]||"Link").trim(),url:(parts[1]||"#").trim()};});
  var html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc($("lbName").value)+'</title><style>body{font-family:sans-serif;background:'+$("lbColor").value+';color:#fff;text-align:center;padding:40px 20px}a{display:block;max-width:420px;margin:14px auto;padding:16px;background:#fff;color:#12211f;border-radius:'+$("lbBtn").value+';text-decoration:none;font-weight:700}</style></head><body><h1>'+esc($("lbName").value)+"</h1><p>"+esc($("lbBio").value)+"</p>"+links.map(function(l){return '<a href="'+esc(l.url)+'">'+esc(l.name)+"</a>";}).join("")+"</body></html>";
  $("lbOut").innerHTML='<iframe title="Link in bio preview" style="width:100%;height:300px;border:1.5px solid var(--line);border-radius:12px" srcdoc="'+esc(html)+'"></iframe>';
  dlBlob(new Blob([html],{type:"text/html"}),"link-in-bio.html");};});
/* ===== SEO ===== */
function codeResult(code,copyId,dlName){return '<textarea readonly style="min-height:170px">'+esc(code)+'</textarea><div class="btn-row">'+copyBtn(copyId)+(dlName?'<button class="btn ghost" id="'+copyId+'Dl">Download</button>':"")+"</div>";}
function wireCode(copyId,dlName){setTimeout(function(){wireCopy(copyId,function(){var t=document.querySelector("#cfRes textarea");return t?t.value:"";});
 var b=$(copyId+"Dl");if(b)b.onclick=function(){dlBlob(new Blob([document.querySelector("#cfRes textarea").value],{type:"text/plain"}),dlName);};},60);}
H("Meta Tag Generator",function(p){calcTool(p,[["title","Page title","text","My Website — Free Online Tools"],["desc","Description","text","150 free online tools that work in your browser."],["url","Page URL","text","https://example.com/"],["img","Image URL","text","https://example.com/og.jpg"],["author","Author (optional)","text",""],["keywords","Keywords (comma, optional)","text","free tools, online tools"],["robots","Robots","select","index, follow",[["index, follow","index, follow"],["noindex, nofollow","noindex, nofollow"],["index, nofollow","index, nofollow"]]]],"Generate meta tags",function(v){
 var lines=["<title>"+esc(v.title)+"</title>",'<meta name="description" content="'+esc(v.desc)+'">'];
 if(v.keywords)lines.push('<meta name="keywords" content="'+esc(v.keywords)+'">');
 if(v.author)lines.push('<meta name="author" content="'+esc(v.author)+'">');
 lines.push('<meta name="robots" content="'+v.robots+'">','<link rel="canonical" href="'+esc(v.url)+'">',
 '<meta property="og:type" content="website">','<meta property="og:title" content="'+esc(v.title)+'">',
 '<meta property="og:description" content="'+esc(v.desc)+'">','<meta property="og:url" content="'+esc(v.url)+'">',
 '<meta property="og:image" content="'+esc(v.img)+'">','<meta name="twitter:card" content="summary_large_image">',
 '<meta name="twitter:title" content="'+esc(v.title)+'">','<meta name="twitter:description" content="'+esc(v.desc)+'">',
 '<meta name="twitter:image" content="'+esc(v.img)+'">');
 return codeResult(lines.join("\n"),"mtCopy")+"<p>Title: "+v.title.length+" characters (ideal 50–60) · Description: "+v.desc.length+" characters (ideal 150–160)</p>";});
 wireCode("mtCopy");});
H("Schema Generator",function(p){calcTool(p,[["type","Type","select","WebSite",[["WebSite","WebSite"],["Organization","Organization"],["Product","Product"],["Article","Article"],["FAQPage","FAQ Page"],["LocalBusiness","Local Business"],["BreadcrumbList","Breadcrumb List"]]],["name","Name","text","ToolHub"],["url","URL","text","https://example.com/"],["desc","Description","text","Free online tools"],["img","Image URL (optional)","text",""],["price","Price (Product only)","text",""],["phone","Phone (Business only)","text",""]],"Generate schema",function(v){
 var obj={"@context":"https://schema.org","@type":v.type,name:v.name,url:v.url,description:v.desc};
 if(v.img)obj.image=v.img;
 if(v.type==="Product"&&v.price)obj.offers={"@type":"Offer",price:v.price,priceCurrency:"PKR",availability:"https://schema.org/InStock"};
 if(v.type==="LocalBusiness"&&v.phone)obj.telephone=v.phone;
 if(v.type==="FAQPage")obj.mainEntity=[{"@type":"Question",name:"Your question here?",acceptedAnswer:{"@type":"Answer",text:"Your answer here."}}];
 if(v.type==="BreadcrumbList")obj.itemListElement=[{"@type":"ListItem",position:1,name:"Home",item:v.url},{"@type":"ListItem",position:2,name:v.name,item:v.url}];
 var code='<script type="application/ld+json">\n'+JSON.stringify(obj,null,2)+"\n<\/script>";
 return codeResult(code,"scCopy2");});
 wireCode("scCopy2");});
H("Robots.txt Generator",function(p){calcTool(p,[["agent","User-agent","text","*"],["allow","Allow paths (comma)","text","/"],["disallow","Disallow paths (comma)","text","/admin/, /private/"],["sitemap","Sitemap URL","text","https://example.com/sitemap.xml"],["delay","Crawl delay seconds (0 = none)","number",0]],"Generate robots.txt",function(v){var lines=["User-agent: "+(v.agent||"*")];
 v.allow.split(",").forEach(function(x){if(x.trim())lines.push("Allow: "+x.trim());});
 v.disallow.split(",").forEach(function(x){if(x.trim())lines.push("Disallow: "+x.trim());});
 if(v.delay)lines.push("Crawl-delay: "+v.delay);
 if(v.sitemap)lines.push("","Sitemap: "+v.sitemap);
 return codeResult(lines.join("\n"),"rbCopy","robots.txt");});
 wireCode("rbCopy","robots.txt");});
H("Sitemap Generator",function(p){txtTool(p,{label:"One URL per line",btn:"Generate sitemap.xml",sample:"https://example.com/\nhttps://example.com/about\nhttps://example.com/tools",extra:'<div class="controls"><div><label>Change frequency</label><select id="smFreq"><option value="">None</option><option>daily</option><option>weekly</option><option>monthly</option></select></div><div><label>Priority</label><select id="smPri"><option value="">None</option><option>1.0</option><option>0.8</option><option>0.5</option></select></div></div>'+checksHtml([["smDate","Add today's date as lastmod",1]]),fn:function(t){var urls=t.split("\n").map(function(x){return x.trim();}).filter(Boolean),today=new Date().toISOString().slice(0,10);
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(function(u){var s="  <url><loc>"+u+"</loc>";
 if(chk("smDate"))s+="<lastmod>"+today+"</lastmod>";
 if($("smFreq").value)s+="<changefreq>"+$("smFreq").value+"</changefreq>";
 if($("smPri").value)s+="<priority>"+$("smPri").value+"</priority>";
 return s+"</url>";}).join("\n")+"\n</urlset>\n\n["+urls.length+" URLs]";}});});
H("Keyword Density Checker",function(p){panel(p,'<div class="tool-split"><div class="split-main"><label>Paste your text</label><textarea id="kdT">free online tools are great. These free tools work in browser. Online tools save time.</textarea><div class="controls"><div><label>Show top</label><select id="kdTop"><option value="10">10 keywords</option><option value="20">20 keywords</option><option value="30">30 keywords</option></select></div><div><label>Check a keyword (optional)</label><input type="text" id="kdWord" placeholder="e.g. online tools"></div></div>'+checksHtml([["kdStop","Ignore stop words (the, and, is…)",1],["kdPhrases","Also show 2-word phrases",1]])+'<div class="btn-row"><button class="btn" id="kdGo">Check density</button></div></div><div class="split-side"><label>Result</label>'+resultHtml("kdRes")+'</div></div>');
 $("kdGo").onclick=function(){var stop={the:1,and:1,is:1,are:1,in:1,on:1,of:1,to:1,a:1,an:1,for:1,with:1,it:1,this:1,that:1,you:1,your:1,we:1,our:1};
 var words=$("kdT").value.toLowerCase().match(/[a-z0-9]+/g)||[],count={};
 words.forEach(function(w){if(chk("kdStop")&&stop[w])return;count[w]=(count[w]||0)+1;});
 var top=Object.keys(count).sort(function(a,b){return count[b]-count[a];}).slice(0,+$("kdTop").value);
 var html='<div class="big">'+words.length+' words</div><p>'+top.map(function(w){return esc(w)+": "+count[w]+" ("+fmt(count[w]/words.length*100)+"%)";}).join("<br>")+"</p>";
 if(chk("kdPhrases")){var ph={};for(var i=0;i<words.length-1;i++){var k=words[i]+" "+words[i+1];ph[k]=(ph[k]||0)+1;}
 var ptop=Object.keys(ph).filter(function(k){return ph[k]>1;}).sort(function(a,b){return ph[b]-ph[a];}).slice(0,8);
 if(ptop.length)html+="<p><b>2-word phrases:</b><br>"+ptop.map(function(k){return esc(k)+": "+ph[k];}).join("<br>")+"</p>";}
 var kw=$("kdWord").value.trim().toLowerCase();
 if(kw){var hits=($("kdT").value.toLowerCase().match(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"g"))||[]).length;
 html+="<p><b>“"+esc(kw)+"”</b> appears "+hits+" time(s) — density "+fmt(hits/Math.max(1,words.length)*100)+"%</p>";}
 showRes("kdRes",html);};$("kdGo").click();});
H("SERP Preview",function(p){calcTool(p,[["title","Title","text","My Website — Free Online Tools"],["url","URL","text","https://example.com/tools"],["desc","Description","text","Edit PDFs, compress images, generate QR codes and more — free, no sign-up."],["device","Device","select","desktop",[["desktop","Desktop"],["mobile","Mobile"]]]],"Preview",function(v){var tMax=v.device==="mobile"?55:60,dMax=v.device==="mobile"?120:160;
 return '<div style="background:#fff;color:#202124;border-radius:12px;padding:18px;text-align:left;max-width:'+(v.device==="mobile"?"380px":"600px")+'"><div style="font-size:13px;color:#4d5156">'+esc(v.url)+'</div><div style="font-size:20px;color:#1a0dab;margin:4px 0">'+esc(v.title.slice(0,tMax))+(v.title.length>tMax?"…":"")+'</div><div style="font-size:14px;color:#4d5156">'+esc(v.desc.slice(0,dMax))+(v.desc.length>dMax?"…":"")+"</div></div><p>Title: "+v.title.length+" characters "+(v.title.length>tMax?"(too long, will be cut ❌)":"✅")+" · Description: "+v.desc.length+" characters "+(v.desc.length>dMax?"(too long, will be cut ❌)":"✅")+"</p>";});});
/* ===== CONVERTERS ===== */
function unitConv(p,units,label){calcTool(p,[["val","Value","number",100],["from","From","select",Object.keys(units)[0],Object.keys(units).map(function(k){return[k,k];})],["to","To","select",Object.keys(units)[1],Object.keys(units).map(function(k){return[k,k];})],["dec","Decimal places","number",4]],"Convert "+label,function(v){var ans=v.val*units[v.from]/units[v.to],dec=Math.min(10,Math.max(0,v.dec|0));
 var all=Object.keys(units).map(function(k){return "<tr><td>"+k+"</td><td>"+fmt(Math.round(v.val*units[v.from]/units[k]*Math.pow(10,dec))/Math.pow(10,dec))+"</td></tr>";}).join("");
 return '<div class="big">'+fmt(Math.round(ans*Math.pow(10,dec))/Math.pow(10,dec))+" "+v.to+'</div><p>'+fmt(v.val)+" "+v.from+" = "+fmt(ans)+" "+v.to+'</p><div class="tbl-scroll"><table>'+all+"</table></div>";});}
H("Unit Converter",function(p){panel(p,'<div class="controls"><div><label>Category</label><select id="ucCat"><option value="length">Length</option><option value="weight">Weight</option><option value="speed">Speed</option><option value="data">Data size</option><option value="time">Time</option><option value="area">Area</option><option value="volume">Volume</option></select></div></div><div id="ucBody"></div>');
 var cats={length:{Metre:1,Kilometre:1000,Centimetre:.01,Millimetre:.001,Mile:1609.34,Yard:.9144,Foot:.3048,Inch:.0254},
 weight:{Kilogram:1,Gram:.001,Tonne:1000,Pound:.453592,Ounce:.0283495,Tola:.011664},
 speed:{"Km/h":1,"Mph":1.60934,"Metre/second":3.6,"Knot":1.852},
 data:{Byte:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},
 time:{Second:1,Minute:60,Hour:3600,Day:86400,Week:604800,Month:2592000,Year:31536000},
 area:{"Square metre":1,"Square km":1e6,"Square foot":.092903,Acre:4046.86,Hectare:10000,Kanal:505.857,Marla:25.293},
 volume:{Litre:1,Millilitre:.001,"Cubic metre":1000,Gallon:3.78541,"Fluid ounce":.0295735,Cup:.236588}};
 function render(){unitConv($("ucBody"),cats[$("ucCat").value],$("ucCat").value);}
 $("ucCat").onchange=render;render();});
H("Length Converter",function(p){unitConv(p,{Metre:1,Kilometre:1000,Centimetre:.01,Millimetre:.001,Mile:1609.34,Yard:.9144,Foot:.3048,Inch:.0254},"length");});
H("Weight Converter",function(p){unitConv(p,{Kilogram:1,Gram:.001,Milligram:.000001,Tonne:1000,Pound:.453592,Ounce:.0283495,Tola:.011664,Masha:.000972},"weight");});
H("Speed Converter",function(p){unitConv(p,{"Km/h":1,"Mph":1.60934,"Metre/second":3.6,"Foot/second":1.09728,"Knot":1.852},"speed");});
H("Data Size Converter",function(p){unitConv(p,{Bit:.125,Byte:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776,PB:1125899906842624},"data");});
H("Time Converter",function(p){unitConv(p,{Millisecond:.001,Second:1,Minute:60,Hour:3600,Day:86400,Week:604800,Month:2592000,Year:31536000},"time");});
H("Temperature Converter",function(p){calcTool(p,[["val","Temperature","number",37],["from","From","select","C",[["C","Celsius"],["F","Fahrenheit"],["K","Kelvin"]]]],"Convert",function(v){var c=v.from==="C"?v.val:v.from==="F"?(v.val-32)*5/9:v.val-273.15;
 return '<div class="big">'+fmt(c)+' °C</div><p>Celsius: '+fmt(c)+" °C<br>Fahrenheit: "+fmt(c*9/5+32)+" °F<br>Kelvin: "+fmt(c+273.15)+" K<br>"+
 (c>=40?"Very hot 🔥":c>=30?"Hot ☀️":c>=20?"Pleasant 🌤️":c>=10?"Cool 🍃":c>=0?"Cold 🧥":"Freezing ❄️")+"</p>";});});
H("Binary Converter",function(p){txtTool(p,{btn:"Convert",extra:'<div class="controls"><div><label>Mode</label><select id="bnm"><option value="enc">Text → Binary</option><option value="dec">Binary → Text</option><option value="num">Number → Binary / Octal / Hex</option></select></div></div>',sample:"Hi",fn:function(t){var mode=$("bnm").value;
 if(mode==="enc")return t.split("").map(function(c){return c.charCodeAt(0).toString(2).padStart(8,"0");}).join(" ");
 if(mode==="num"){var n=parseInt(t.replace(/[^0-9-]/g,""))||0;return "Decimal: "+n+"\nBinary: "+n.toString(2)+"\nOctal: "+n.toString(8)+"\nHex: "+n.toString(16).toUpperCase();}
 return t.trim().split(/\s+/).map(function(b){return String.fromCharCode(parseInt(b,2));}).join("");}});});
H("Hex Converter",function(p){txtTool(p,{btn:"Convert",extra:'<div class="controls"><div><label>Mode</label><select id="hxm"><option value="enc">Text → Hex</option><option value="dec">Hex → Text</option></select></div></div>'+checksHtml([["hxSpace","Spaces between bytes",1],["hxUpper","UPPERCASE",0]]),sample:"ToolHub",fn:function(t){if($("hxm").value==="enc"){var parts=Array.prototype.map.call(new TextEncoder().encode(t),function(b){var s=b.toString(16).padStart(2,"0");return chk("hxUpper")?s.toUpperCase():s;});return parts.join(chk("hxSpace")?" ":"");}
 var bytes=t.replace(/[^0-9a-fA-F]/g,"").match(/.{1,2}/g)||[];return new TextDecoder().decode(new Uint8Array(bytes.map(function(h){return parseInt(h,16);})));}});});
H("Roman Numeral Converter",function(p){txtTool(p,{label:"Number (1-3999) or Roman numerals — one per line",btn:"Convert",sample:"2026",fn:function(t){var table=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
 return t.split("\n").filter(function(l){return l.trim();}).map(function(line){line=line.trim().toUpperCase();
 if(/^\d+$/.test(line)){var n=+line;if(n<1||n>3999)return line+" → out of range (1-3999)";var out="",x=n;table.forEach(function(p){while(x>=p[0]){out+=p[1];x-=p[0];}});return n+" → "+out;}
 var vals={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},total=0;for(var i=0;i<line.length;i++){var cur=vals[line[i]],next=vals[line[i+1]]||0;total+=cur<next?-cur:cur;}
 return line+" → "+total;}).join("\n");}});});
H("Number to Words",function(p){txtTool(p,{label:"Number (0 - 999,999,999,999)",btn:"Convert to words",sample:"125000",extra:'<div class="controls"><div><label>Style</label><select id="nwStyle"><option value="intl">International (Million)</option><option value="pk">Pakistani (Lakh / Crore)</option><option value="money">Money (Rupees only)</option></select></div></div>',fn:function(t){var n=parseInt(t.replace(/[^0-9]/g,""))||0;
 var ones=["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"],tens=["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
 function below1000(x){var s="";if(x>=100){s+=ones[Math.floor(x/100)]+" Hundred";x%=100;if(x)s+=" ";}if(x>=20){s+=tens[Math.floor(x/10)];if(x%10)s+="-"+ones[x%10];}else if(x)s+=ones[x];return s;}
 if(n===0)return "Zero";
 var style=$("nwStyle").value,parts=[],x=n;
 var scales=style==="pk"?[[1e7,"Crore"],[1e5,"Lakh"],[1e3,"Thousand"],[1,""]]:[[1e9,"Billion"],[1e6,"Million"],[1e3,"Thousand"],[1,""]];
 scales.forEach(function(sc){var q=Math.floor(x/sc[0]);if(q){parts.push((q<1000?below1000(q):q)+" "+sc[1]);x%=sc[0];}});
 var words=parts.join(" ").trim();
 return style==="money"?"Rupees "+words+" only":words;}});});
H("Color Converter",function(p){panel(p,'<label>Pick a color or type HEX</label><div class="two-col"><input type="color" id="ccC" value="#0b7a6e" style="height:52px;width:100%"><input type="text" id="ccHex" value="#0B7A6E"></div>'+resultHtml("ccRes"));
 function upd(hex){var rgb=hexToRgb(hex),cmyk=rgb.map(function(v){return 1-v/255;}),k=Math.min.apply(null,cmyk);
 cmyk=cmyk.map(function(v){return k===1?0:Math.round((v-k)/(1-k)*100);});
 var hsl=rgbToHsl(rgb),hue=+hsl.match(/\d+/)[0];
 var comp=hslToHex((hue+180)%360,70,50);
 showRes("ccRes",'<div class="big mono">'+esc(hex.toUpperCase())+'</div><p>RGB: rgb('+rgb.join(", ")+")<br>RGBA: rgba("+rgb.join(", ")+", 1)<br>HSL: "+hsl+"<br>CMYK: "+cmyk.join("%, ")+"%, "+Math.round(k*100)+"%<br>Complementary color: "+comp+'</p><div style="display:flex;gap:8px;margin-top:10px"><div style="flex:1;height:44px;border-radius:10px;background:'+esc(hex)+'"></div><div style="flex:1;height:44px;border-radius:10px;background:'+comp+'"></div></div>');}
 $("ccC").addEventListener("input",function(){$("ccHex").value=this.value.toUpperCase();upd(this.value);});
 $("ccHex").addEventListener("input",function(){if(/^#[0-9a-fA-F]{6}$/.test(this.value)){$("ccC").value=this.value;upd(this.value);}});
 upd("#0b7a6e");});
/* ===== SECURITY ===== */
H("Password Generator",function(p){calcTool(p,[
 ["len","Length","number",16],
 ["count","How many passwords","number",1],
 ["upper","Uppercase A-Z","check",true],
 ["lower","Lowercase a-z","check",true],
 ["digits","Numbers 0-9","check",true],
 ["sym","Symbols !@#$","check",true],
 ["noSimilar","Avoid similar (0 O 1 l I)","check",false],
 ["memorable","Memorable (word + number)","check",false]
 ],"Generate password",function(v){var len=Math.min(64,Math.max(4,v.len|0||16)),count=Math.min(20,Math.max(1,v.count|0||1)),out=[];
 var words=["River","Tiger","Mango","Falcon","Ocean","Mountain","Star","Moon","Eagle","Lotus","Cedar","Pearl"];
 for(var c=0;c<count;c++){
  if(v.memorable){var arr=new Uint32Array(3);crypto.getRandomValues(arr);
   out.push(words[arr[0]%words.length]+"-"+words[arr[1]%words.length]+"-"+(100+arr[2]%900)+(v.sym?"!":""));continue;}
  var pool="";
  if(v.upper)pool+="ABCDEFGHJKLMNPQRSTUVWXYZ";if(v.lower)pool+="abcdefghijkmnpqrstuvwxyz";
  if(v.digits)pool+="23456789";if(v.sym)pool+="!@#$%^&*()-_=+";
  if(!v.noSimilar)pool+=(v.upper?"IO":"")+(v.lower?"lo":"")+(v.digits?"01":"");
  if(!pool)throw new Error("Select at least one character type");
  var pw="",rnd=new Uint32Array(len);crypto.getRandomValues(rnd);
  rnd.forEach(function(x){pw+=pool[x%pool.length];});out.push(pw);}
 var strength=len>=16?"Very strong 💪":len>=12?"Strong ✅":len>=8?"Medium":"Weak ⚠️";
 return '<div class="big mono" style="word-break:break-all;font-size:20px">'+out.map(esc).join("<br>")+'</div><p>Length: '+len+" · Strength: "+strength+'</p><div class="btn-row">'+copyBtn("pwCopy2")+"</div>";});
 setTimeout(function(){wireCopy("pwCopy2",function(){return document.querySelector("#cfRes .big").innerText;});},60);});
H("Password Strength Checker",function(p){txtTool(p,{label:"Password (never sent anywhere)",btn:"Check strength",extra:checksHtml([["psTips","Show improvement tips",1]]),fn:function(t){var score=0,checks=[];
 function add(ok,label){checks.push((ok?"✅ ":"❌ ")+label);if(ok)score++;}
 add(t.length>=8,"At least 8 characters");add(t.length>=12,"At least 12 characters");
 add(/[a-z]/.test(t)&&/[A-Z]/.test(t),"Upper + lowercase letters");
 add(/\d/.test(t),"Contains a number");add(/[^A-Za-z0-9]/.test(t),"Contains a symbol");
 var common=/password|123456|qwerty|admin|letmein|pakistan|iloveyou/i.test(t);
 if(common)score=Math.max(0,score-2);
 var label=["Very weak","Weak","Okay","Good","Strong","Very strong"][score];
 var crack=["instantly","seconds","minutes","hours","days to years","centuries"][score];
 return "Strength: "+label+" ("+score+"/5)\nLength: "+t.length+" characters\nEstimated crack time: "+crack+
 (common?"\n⚠️ This contains a very common word/pattern.":"")+
 (chk("psTips")?"\n\n"+checks.join("\n"):"");}});});
H("Encryption / Decryption",function(p){panel(p,'<label>Text</label><textarea id="enT">Secret message</textarea><div class="controls"><div><label>Password / key</label><input type="text" id="enK" value="mykey"></div><div><label>Mode</label><select id="enM"><option value="enc">Encrypt</option><option value="dec">Decrypt</option></select></div></div><div class="btn-row"><button class="btn" id="enGo">Run</button>'+copyBtn("enCopy")+'</div><label>Result</label><textarea id="enOut" readonly></textarea><p class="tool-note">AES-GCM encryption runs in your browser. Without the password, the text cannot be decrypted.</p>');
 function b64(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf)));}
 function unb64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0);});}
 function key(){return crypto.subtle.digest("SHA-256",new TextEncoder().encode($("enK").value)).then(function(h){return crypto.subtle.importKey("raw",h,"AES-GCM",false,["encrypt","decrypt"]);});}
 $("enGo").onclick=function(){key().then(function(k){if($("enM").value==="enc"){var iv=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,new TextEncoder().encode($("enT").value)).then(function(ct){$("enOut").value=b64(iv)+"."+b64(ct);});}
 var parts=$("enT").value.trim().split(".");return crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(parts[0])},k,unb64(parts[1])).then(function(pt){$("enOut").value=new TextDecoder().decode(pt);});}).catch(function(){showToast("Could not decrypt — check the password and text");});};
 wireCopy("enCopy",function(){return $("enOut").value;});});
H("Fake Address Generator",function(p){txtTool(p,{label:"How many addresses (1-20)",btn:"Generate",sample:"3",note:"Sample data for testing only.",extra:'<div class="controls"><div><label>Country style</label><select id="faCountry"><option value="pk">Pakistan</option><option value="us">USA</option><option value="uk">UK</option></select></div></div>'+checksHtml([["faEmail","Include email",1],["faPhone","Include phone",1]]),fn:function(t){var n=Math.min(20,Math.max(1,parseInt(t)||3)),country=$("faCountry").value,out=[];
 var first=["Ali","Sara","Ahmed","Fatima","Bilal","Ayesha","Usman","Hira","James","Emma","Oliver","Sophia"],last=["Khan","Ahmed","Malik","Raza","Shah","Iqbal","Smith","Brown","Wilson","Taylor"];
 var cities={pk:["Faisalabad","Lahore","Karachi","Islamabad","Multan","Rawalpindi"],us:["New York","Austin","Chicago","Seattle","Denver"],uk:["London","Manchester","Birmingham","Leeds","Glasgow"]}[country];
 var streets={pk:["Main Bazaar Road","Station Road","Canal Road","Jaranwala Road","University Road"],us:["Main Street","Oak Avenue","Maple Drive","Cedar Lane"],uk:["High Street","Church Road","Victoria Street","Mill Lane"]}[country];
 function pick(a){return a[Math.floor(Math.random()*a.length)];}
 for(var i=0;i<n;i++){var fn=pick(first),ln=pick(last),lines=[fn+" "+ln,
  (country==="pk"?"House "+(1+Math.floor(Math.random()*200))+", Street "+(1+Math.floor(Math.random()*30))+", ":"")+(1+Math.floor(Math.random()*900))+" "+pick(streets),
  pick(cities)+(country==="pk"?", Pakistan":country==="us"?", USA":", UK")];
  if(chk("faEmail"))lines.push("Email: "+fn.toLowerCase()+"."+ln.toLowerCase()+Math.floor(Math.random()*99)+"@example.com");
  if(chk("faPhone"))lines.push("Phone: "+(country==="pk"?"03"+Math.floor(100000000+Math.random()*899999999):country==="us"?"+1 555 "+Math.floor(1000000+Math.random()*8999999):"+44 7700 "+Math.floor(100000+Math.random()*899999)));
  out.push(lines.join("\n"));}
 return out.join("\n\n");}});});
H("Credit Card Validator",function(p){txtTool(p,{label:"Card number (format check only, never sent anywhere)",btn:"Validate format",sample:"4111 1111 1111 1111",fn:function(t){var digits=t.replace(/\D/g,""),sum=0,alt=false;
 for(var i=digits.length-1;i>=0;i--){var d=+digits[i];if(alt){d*=2;if(d>9)d-=9;}sum+=d;alt=!alt;}
 var brand=/^4/.test(digits)?"Visa":/^5[1-5]|^2[2-7]/.test(digits)?"Mastercard":/^3[47]/.test(digits)?"Amex":/^6/.test(digits)?"Discover":"Unknown";
 var valid=digits.length>=13&&digits.length<=19&&sum%10===0;
 return (valid?"✅ Format is valid (Luhn check passed)":"❌ Format is invalid")+"\nBrand: "+brand+"\nDigits: "+digits.length+"\nGrouped: "+digits.replace(/(.{4})/g,"$1 ").trim();}});});
H("IBAN Validator",function(p){txtTool(p,{label:"IBAN",btn:"Validate IBAN",sample:"PK36SCBL0000001123456702",fn:function(t){var iban=t.replace(/\s/g,"").toUpperCase();
 if(!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban))return "❌ Invalid format";
 var rearranged=iban.slice(4)+iban.slice(0,4),num="";
 rearranged.split("").forEach(function(c){num+=/[A-Z]/.test(c)?String(c.charCodeAt(0)-55):c;});
 var rem=0;for(var i=0;i<num.length;i++)rem=(rem*10+ +num[i])%97;
 var countries={PK:"Pakistan",GB:"United Kingdom",DE:"Germany",AE:"UAE",SA:"Saudi Arabia",FR:"France",CH:"Switzerland"};
 return (rem===1?"✅ IBAN is valid":"❌ IBAN is invalid (checksum failed)")+"\nCountry: "+iban.slice(0,2)+(countries[iban.slice(0,2)]?" ("+countries[iban.slice(0,2)]+")":"")+"\nLength: "+iban.length+"\nFormatted: "+iban.replace(/(.{4})/g,"$1 ").trim();}});});
H("PIN Generator",function(p){calcTool(p,[["len","PIN length","select","4",[["4","4 digits"],["5","5 digits"],["6","6 digits"],["8","8 digits"]]],["count","How many PINs","number",5],["unique","All unique","check",true]],"Generate PINs",function(v){var out=[],seen={};
 while(out.length<Math.min(50,v.count|0||5)){var pin="";for(var j=0;j<+v.len;j++)pin+=crypto.getRandomValues(new Uint32Array(1))[0]%10;
 if(v.unique&&seen[pin])continue;seen[pin]=1;out.push(pin);}
 return '<div class="big mono">'+out.join("<br>")+"</div>";});});
H("Secret Message Maker",function(p){txtTool(p,{btn:"Make / Read secret",extra:'<div class="controls"><div><label>Mode</label><select id="smM"><option value="enc">Make a secret</option><option value="dec">Read a secret</option></select></div></div>',sample:"Meet me at 5",fn:function(t){if($("smM").value==="enc")return "🔐 "+btoa(unescape(encodeURIComponent(t))).split("").reverse().join("");
 return decodeURIComponent(escape(atob(t.replace("🔐","").trim().split("").reverse().join(""))));}});});
/* ===== FUN & UTILITY ===== */
H("Spin Wheel",function(p){panel(p,'<label>Choices (one per line)</label><textarea id="swIn">Ali\nSara\nAhmed\nFatima\nBilal</textarea><div class="controls"><div><label>Spin time</label><select id="swTime"><option value="900">Quick</option><option value="1600" selected>Normal</option><option value="3000">Slow & dramatic</option></select></div></div>'+checksHtml([["swRemove","Remove winner after spin",0]])+'<div class="btn-row"><button class="btn" id="swGo">🎡 Spin</button></div>'+resultHtml("swRes"));
 $("swGo").onclick=function(){var items=$("swIn").value.split("\n").map(function(x){return x.trim();}).filter(Boolean);if(!items.length)return;
 var i=0,spin=setInterval(function(){showRes("swRes",'<div class="big">'+esc(items[i++%items.length])+"</div>");},90);
 setTimeout(function(){clearInterval(spin);var winner=items[Math.floor(Math.random()*items.length)];
 showRes("swRes",'<div class="big">🏆 '+esc(winner)+"</div><p>Winner!</p>");
 if(chk("swRemove"))$("swIn").value=items.filter(function(x){return x!==winner;}).join("\n");},+$("swTime").value);};});
H("Dice Roller",function(p){calcTool(p,[["count","How many dice","number",2],["sides","Sides","select","6",[["4","4"],["6","6"],["8","8"],["10","10"],["12","12"],["20","20"],["100","100"]]],["modifier","Add modifier (+/-)","number",0]],"🎲 Roll dice",function(v){var rolls=[];
 for(var i=0;i<Math.min(20,v.count|0||1);i++)rolls.push(1+Math.floor(Math.random()*+v.sides));
 var total=rolls.reduce(function(a,b){return a+b;},0)+(v.modifier||0);
 return '<div class="big">'+rolls.join(" · ")+'</div><p>Total: '+total+((v.modifier||0)?" (dice "+rolls.reduce(function(a,b){return a+b;},0)+" "+(v.modifier>0?"+":"−")+" "+Math.abs(v.modifier)+")":"")+"<br>Highest: "+Math.max.apply(null,rolls)+" · Lowest: "+Math.min.apply(null,rolls)+"</p>";});});
H("Coin Flip",function(p){panel(p,'<div class="controls"><div><label>How many flips</label><input type="number" id="coinN" value="1" min="1" max="100"></div></div><div class="btn-row"><button class="btn" id="cfFlip">🪙 Flip coin</button></div>'+resultHtml("coinRes"));
 $("cfFlip").onclick=function(){var n=Math.min(100,Math.max(1,+$("coinN").value||1)),heads=0,seq=[];
 for(var i=0;i<n;i++){var h=Math.random()<.5;if(h)heads++;seq.push(h?"👑":"🌙");}
 showRes("coinRes",'<div class="big">'+(n===1?(heads?"👑 Heads":"🌙 Tails"):heads+" Heads · "+(n-heads)+" Tails")+"</div>"+
 (n>1?"<p>"+seq.join(" ")+"<br>Heads: "+Math.round(heads/n*100)+"%</p>":""));};
 $("cfFlip").click();});
H("Stopwatch",function(p){panel(p,'<div class="big mono" id="swTime" style="font-size:44px;text-align:center">00:00.0</div><div class="btn-row" style="justify-content:center"><button class="btn" id="swStart">Start</button><button class="btn ghost" id="swLap">Lap</button><button class="btn ghost" id="swReset">Reset</button></div><div id="swLaps"></div>');
 var start=0,elapsed=0,timer=null,laps=0,lastLap=0;
 function show(ms){var s=ms/1000;$("swTime").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0")+"."+Math.floor(s%1*10);}
 function now(){return elapsed+(timer?Date.now()-start:0);}
 $("swStart").onclick=function(){if(timer){clearInterval(timer);timer=null;elapsed+=Date.now()-start;this.textContent="Start";}else{start=Date.now();timer=setInterval(function(){show(now());},100);this.textContent="Pause";}};
 $("swLap").onclick=function(){var t=now();$("swLaps").innerHTML="<p>Lap "+(++laps)+": "+$("swTime").textContent+" (split "+((t-lastLap)/1000).toFixed(1)+"s)</p>"+$("swLaps").innerHTML;lastLap=t;};
 $("swReset").onclick=function(){clearInterval(timer);timer=null;elapsed=0;laps=0;lastLap=0;$("swLaps").innerHTML="";show(0);$("swStart").textContent="Start";};});
H("Timer",function(p){panel(p,'<div class="controls"><div><label>Minutes</label><input type="number" id="tmM" value="5" min="0"></div><div><label>Seconds</label><input type="number" id="tmS" value="0" min="0" max="59"></div><div><label>Preset</label><select id="tmPreset"><option value="">Custom</option><option value="60">1 minute</option><option value="300">5 minutes</option><option value="600">10 minutes</option><option value="1500">25 min (Pomodoro)</option><option value="3600">1 hour</option></select></div></div><div class="big mono" id="tmTime" style="font-size:44px;text-align:center">05:00</div><div class="btn-row" style="justify-content:center"><button class="btn" id="tmStart">Start timer</button><button class="btn ghost" id="tmPause">Pause</button><button class="btn ghost" id="tmStop">Reset</button></div>');
 var timer=null,left=300,paused=false;
 function show(){$("tmTime").textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");}
 $("tmPreset").onchange=function(){if(this.value){left=+this.value;$("tmM").value=Math.floor(left/60);$("tmS").value=left%60;show();}};
 $("tmStart").onclick=function(){if(!paused)left=(+$("tmM").value||0)*60+(+$("tmS").value||0);paused=false;show();clearInterval(timer);
 timer=setInterval(function(){left--;show();if(left<=0){clearInterval(timer);$("tmTime").textContent="⏰ Time up!";
 try{var ctx=new AudioContext(),o=ctx.createOscillator();o.connect(ctx.destination);o.frequency.value=880;o.start();o.stop(ctx.currentTime+1);}catch(e){}}},1000);};
 $("tmPause").onclick=function(){paused=true;clearInterval(timer);};
 $("tmStop").onclick=function(){clearInterval(timer);paused=false;left=(+$("tmM").value||0)*60+(+$("tmS").value||0);show();};});
H("Random Name Generator",function(p){txtTool(p,{label:"How many names (1-50)",btn:"Generate names",sample:"10",extra:'<div class="controls"><div><label>Style</label><select id="rnStyle"><option value="pk">Pakistani names</option><option value="intl">International names</option><option value="baby">Baby names</option></select></div><div><label>Gender</label><select id="rnGender"><option value="mix">Mix</option><option value="boy">Boy</option><option value="girl">Girl</option></select></div></div>',fn:function(t){var n=Math.min(50,Math.max(1,parseInt(t)||10)),style=$("rnStyle").value,gender=$("rnGender").value,out=[];
 var boys={pk:["Ali","Ahmed","Bilal","Usman","Hamza","Omar","Hassan","Ibrahim","Zain","Talha"],intl:["James","Oliver","Liam","Noah","Lucas","Ethan","Mason","Logan"],baby:["Ayan","Rayyan","Zayan","Arham","Ehan","Shayan"]};
 var girls={pk:["Sara","Fatima","Ayesha","Hira","Zainab","Maryam","Noor","Amna","Iqra","Mahnoor"],intl:["Emma","Sophia","Olivia","Ava","Mia","Ella","Grace","Chloe"],baby:["Aiza","Inaya","Zoya","Hoorain","Anaya","Eshal"]};
 var last=["Khan","Ahmed","Malik","Raza","Shah","Iqbal","Chaudhry","Butt","Smith","Brown"];
 function pick(a){return a[Math.floor(Math.random()*a.length)];}
 for(var i=0;i<n;i++){var first=gender==="boy"?pick(boys[style]):gender==="girl"?pick(girls[style]):pick(Math.random()<.5?boys[style]:girls[style]);
 out.push(style==="baby"?first:first+" "+pick(last));}
 return out.join("\n");}});});
H("Random Number Generator",function(p){calcTool(p,[["min","Minimum","number",1],["max","Maximum","number",100],["count","How many numbers","number",5],["decimals","Decimal places","number",0],["unique","All unique","check",false],["sort","Sort smallest first","check",false]],"Generate",function(v){var out=[],seen={},dec=Math.min(6,Math.max(0,v.decimals|0)),count=Math.min(200,v.count|0||1),guard=0;
 while(out.length<count&&guard++<5000){var x=v.min+Math.random()*(v.max-v.min);x=dec?Math.round(x*Math.pow(10,dec))/Math.pow(10,dec):Math.floor(x)+(v.max>=v.min&&x===v.max?0:0);
 if(!dec)x=Math.min(v.max,Math.max(v.min,Math.floor(v.min+Math.random()*(v.max-v.min+1))));
 if(v.unique&&seen[x])continue;seen[x]=1;out.push(x);}
 if(v.sort)out.sort(function(a,b){return a-b;});
 return '<div class="big" style="font-size:22px">'+out.join(", ")+'</div><p>Sum: '+fmt(out.reduce(function(a,b){return a+b;},0))+" · Average: "+fmt(out.reduce(function(a,b){return a+b;},0)/out.length)+"</p>";});});
H("Decision Maker",function(p){txtTool(p,{label:"Your question — or list choices, one per line",btn:"Decide for me",sample:"Should I order food tonight?",extra:'<div class="controls"><div><label>Mode</label><select id="dmMode"><option value="yesno">Yes / No answer</option><option value="pick">Pick one from my list</option></select></div></div>',fn:function(t){if($("dmMode").value==="pick"){var items=t.split("\n").map(function(x){return x.trim();}).filter(Boolean);
 if(items.length<2)return "Write at least 2 choices, one per line.";
 return "🏆 The decision is: "+items[Math.floor(Math.random()*items.length)];}
 var ans=["✅ Yes, absolutely!","❌ No, let it go.","🤔 Think a little, then decide.","🌟 Yes — but tomorrow.","💪 Yes, be brave!","🙂 Yes, why not?","🚫 Not this time.","⭐ Definitely yes!"];
 return t+"\n\n"+ans[Math.floor(Math.random()*ans.length)];}});});
H("Typing Speed Test",function(p){var sentences={easy:"the quick brown fox jumps over the lazy dog and runs through the green fields",
 medium:"Practice makes perfect, and typing every day will slowly build your speed and accuracy over time.",
 hard:"The five boxing wizards jump quickly; pack my box with five dozen liquor jugs, 1234567890!"};
 panel(p,'<div class="controls"><div><label>Difficulty</label><select id="tsLevel"><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div></div><p class="tool-note">Type the sentence below — the timer starts on your first letter:</p><p class="mono" id="tsSentence" style="background:var(--surface2);padding:14px;border-radius:12px"></p><textarea id="tsIn" placeholder="Start typing here…"></textarea><div class="btn-row"><button class="btn ghost" id="tsReset">Restart test</button></div>'+resultHtml("tsRes"));
 var start=null,sentence="";
 function reset(){sentence=sentences[$("tsLevel").value];$("tsSentence").textContent=sentence;$("tsIn").value="";start=null;$("tsRes").classList.remove("show");}
 $("tsLevel").onchange=reset;$("tsReset").onclick=reset;reset();
 $("tsIn").addEventListener("input",function(){if(!start&&this.value.length===1)start=Date.now();var typed=this.value;
 var correct=0;for(var i=0;i<Math.min(typed.length,sentence.length);i++)if(typed[i]===sentence[i])correct++;
 if(typed.length>=sentence.length&&start){var mins=(Date.now()-start)/60000,wpm=Math.round((sentence.split(" ").length)/mins);
 showRes("tsRes",'<div class="big">'+wpm+' WPM</div><p>Accuracy: '+Math.round(correct/sentence.length*100)+"%<br>Time: "+Math.round((Date.now()-start)/1000)+" seconds<br>"+
 (wpm>=60?"Excellent speed! 🏆":wpm>=40?"Great typing! ✅":wpm>=25?"Good — keep practicing 💪":"Keep practicing, speed will come 🌱")+"</p>");start=null;}
 else if(start&&typed.length>5){var liveMins=(Date.now()-start)/60000;
 showRes("tsRes","<p>Live: "+Math.round((typed.length/5)/liveMins)+" WPM · Accuracy "+Math.round(correct/Math.max(1,typed.length)*100)+"%</p>");}});});
function recorderTool(p,video,label){panel(p,'<p class="tool-note">'+label+'</p><div class="btn-row"><button class="btn" id="rcStart">● Start recording</button><button class="btn ghost" id="rcStop" disabled>■ Stop</button></div><div id="rcOut"></div>');
 var rec=null,chunks=[];
 $("rcStart").onclick=function(){var get=video?navigator.mediaDevices.getDisplayMedia({video:true,audio:true}):navigator.mediaDevices.getUserMedia({audio:true});
 get.then(function(stream){chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=function(e){chunks.push(e.data);};
 rec.onstop=function(){stream.getTracks().forEach(function(t){t.stop();});var blob=new Blob(chunks,{type:rec.mimeType}),url=URL.createObjectURL(blob);
 $("rcOut").innerHTML=(video?'<video controls style="max-width:100%" src="'+url+'"></video>':'<audio controls src="'+url+'"></audio>')+'<div class="btn-row"><a class="btn" href="'+url+'" download="recording.webm">Download recording</a></div><p class="tool-note">Size: '+fmt(blob.size/1024)+" KB</p>";};
 rec.start();$("rcStart").disabled=true;$("rcStop").disabled=false;}).catch(function(e){showToast("Permission denied: "+e.message);});};
 $("rcStop").onclick=function(){if(rec)rec.stop();$("rcStart").disabled=false;$("rcStop").disabled=true;};}
H("Screen Recorder",function(p){recorderTool(p,true,"Your browser will ask for permission. Record your screen and download the video.");});
H("Voice Recorder",function(p){recorderTool(p,false,"Your browser will ask for microphone permission. Record your voice and download it.");});
/* ===== AI / BUSINESS ===== */
H("AI Writer",function(p){txtTool(p,{label:"Topic",btn:"Write draft",sample:"Benefits of drinking water",note:"Template-based draft. Real AI writing will run on the server.",extra:'<div class="controls"><div><label>Content type</label><select id="awType"><option value="blog">Blog post</option><option value="product">Product description</option><option value="social">Social media post</option><option value="email">Email</option></select></div><div><label>Tone</label><select id="awTone"><option value="friendly">Friendly</option><option value="pro">Professional</option><option value="sales">Sales / persuasive</option></select></div></div>',fn:function(t){var topic=t.trim()||"Your Topic",type=$("awType").value;
 if(type==="product")return topic+"\n\nLooking for the best "+topic.toLowerCase()+"? You are in the right place. Premium quality, honest price, and fast delivery across Pakistan with Cash on Delivery.\n\n✅ Premium quality\n✅ Cash on delivery\n✅ 7-day easy return\n\nOrder now — stock is limited!";
 if(type==="social")return "✨ "+topic+" ✨\n\nThis is your sign to check it out today! Tag a friend who needs this 👇\n\n#"+topic.toLowerCase().replace(/[^a-z0-9\s]/g,"").split(/\s+/).join(" #")+" #viral #trending";
 if(type==="email")return "Subject: "+topic+"\n\nAssalam o alaikum,\n\nI hope you are doing well. I am writing about "+topic.toLowerCase()+". Please let me know a good time to discuss the details.\n\nThank you for your time.\n\nBest regards";
 return topic+"\n\n"+topic+" is something everyone should know about. In this short article, we look at why it matters and how you can get started today.\n\nThe first thing to understand is that small steps create big results. Start simple, stay consistent, and measure your progress every week.\n\nIn short, "+topic.toLowerCase()+" can change your routine for the better. Try it today and see the difference yourself.";}});});
function logoTool(p,note){panel(p,'<div class="tool-split"><div class="split-main"><div class="controls"><div><label>Brand name</label><input type="text" id="lgName" value="Your Brand"></div><div><label>Tagline</label><input type="text" id="lgTag" value="Free Online Tools"></div><div><label>Color</label><input type="color" id="lgC" value="#0b7a6e" style="height:48px;width:100%"></div><div><label>Icon style</label><select id="lgStyle"><option value="letter">First letter</option><option value="initials">Initials</option><option value="star">Star</option><option value="bolt">Bolt</option></select></div><div><label>Background</label><select id="lgBg"><option value="#ffffff">White</option><option value="transparent">Transparent</option><option value="#0d2421">Dark</option></select></div><div><label>Layout</label><select id="lgLayout"><option value="stack">Icon on top</option><option value="side">Icon on side</option></select></div></div><div class="btn-row"><button class="btn" id="lgGo">Generate logo & Download</button></div></div><div class="split-side"><label>Preview</label><div id="lgOut"></div></div></div>'+(note?'<p class="tool-note">'+esc(note)+"</p>":""));
 $("lgGo").onclick=function(){var side=$("lgLayout").value==="side",cv=document.createElement("canvas");
 cv.width=side?1100:900;cv.height=side?420:560;var c=cv.getContext("2d");
 if($("lgBg").value!=="transparent"){c.fillStyle=$("lgBg").value;c.fillRect(0,0,cv.width,cv.height);}
 var ix=side?60:330,iy=side?90:50,is=240;
 c.fillStyle=$("lgC").value;c.beginPath();c.roundRect(ix,iy,is,is,52);c.fill();
 c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";
 var name=$("lgName").value||"Brand",style=$("lgStyle").value;
 if(style==="star"){c.font="150px sans-serif";c.fillText("★",ix+is/2,iy+is/2+8);}
 else if(style==="bolt"){c.font="150px sans-serif";c.fillText("⚡",ix+is/2,iy+is/2+8);}
 else{var txt=style==="initials"?name.split(/\s+/).map(function(w){return w[0];}).join("").slice(0,2).toUpperCase():name[0].toUpperCase();
 c.font="900 "+(txt.length>1?110:150)+"px sans-serif";c.fillText(txt,ix+is/2,iy+is/2+6);}
 var dark=$("lgBg").value==="#0d2421";
 c.fillStyle=dark?"#ffffff":"#12211f";c.font="800 72px sans-serif";
 c.textAlign=side?"left":"center";c.fillText(name,side?350:450,side?185:400);
 c.fillStyle=dark?"#b9cdc9":"#5b6f6c";c.font="500 34px sans-serif";
 c.fillText($("lgTag").value||"",side?352:450,side?250:462);
 cv.style.maxWidth="100%";$("lgOut").innerHTML="";$("lgOut").appendChild(cv);canvasDownload(cv,"logo.png");};}
H("Logo Maker",function(p){logoTool(p);});
H("AI Logo Maker",function(p){logoTool(p,"Template logo. Real AI logo designs will run on the server.");});
H("Resume Builder",function(p){panel(p,'<div class="tool-split"><div class="split-main"><div class="controls"><div><label>Full name</label><input type="text" id="rsName" value="Abdul Rehman"></div><div><label>Job title</label><input type="text" id="rsJob" value="Web Developer"></div><div><label>Email</label><input type="text" id="rsEmail" value="you@example.com"></div><div><label>Phone</label><input type="text" id="rsPhone" value="0300 1234567"></div><div><label>City</label><input type="text" id="rsCity" value="Faisalabad"></div><div><label>Accent color</label><input type="color" id="rsColor" value="#0b7a6e" style="height:48px;width:100%"></div></div><div class="controls"><div><label>Skills (comma separated)</label><input type="text" id="rsSkills" value="HTML, CSS, JavaScript, WordPress"></div><div><label>Education</label><input type="text" id="rsEdu" value="BS Computer Science, GCUF (2018-2022)"></div></div><label>Experience / summary</label><textarea id="rsExp">2 years of experience building websites. Fast, clean and mobile-friendly work.</textarea><div class="btn-row"><button class="btn" id="rsGo">Preview & Print / Save PDF</button></div></div><div class="split-side"><label>Preview</label><div id="rsOut"></div></div></div>');
 $("rsGo").onclick=function(){var color=$("rsColor").value;
 var html='<div style="background:#fff;color:#12211f;border-radius:14px;padding:30px;text-align:left;border-top:8px solid '+color+'"><h2 style="margin:0">'+esc($("rsName").value)+'</h2><p style="color:'+color+';font-weight:700;margin:4px 0">'+esc($("rsJob").value)+'</p><p>'+esc($("rsEmail").value)+" · "+esc($("rsPhone").value)+" · "+esc($("rsCity").value)+'</p><h3 style="color:'+color+'">Skills</h3><p>'+esc($("rsSkills").value)+'</p><h3 style="color:'+color+'">Education</h3><p>'+esc($("rsEdu").value)+'</p><h3 style="color:'+color+'">Experience</h3><p>'+esc($("rsExp").value)+"</p></div>";
 $("rsOut").innerHTML=html;var w=window.open("","_blank");if(w){w.document.write("<html><head><title>Resume</title></head><body style='font-family:sans-serif;padding:40px'>"+html+"</body></html>");w.document.close();w.print();}};});
H("Invoice Generator",function(p){panel(p,'<div class="tool-split"><div class="split-main"><div class="controls"><div><label>Business name</label><input type="text" id="ivBiz" value="Your Business"></div><div><label>Customer name</label><input type="text" id="ivCus" value="Ali Khan"></div><div><label>Invoice number</label><input type="text" id="ivNo" value="INV-001"></div><div><label>Date</label><input type="date" id="ivDate" value="'+new Date().toISOString().slice(0,10)+'"></div><div><label>Tax (%)</label><input type="number" id="ivTax" value="0" min="0"></div><div><label>Discount (Rs)</label><input type="number" id="ivDisc" value="0" min="0"></div><div><label>Delivery charges (Rs)</label><input type="number" id="ivShip" value="0" min="0"></div></div><label>Items (one per line: Name | Qty | Price)</label><textarea id="ivItems">Website design | 1 | 25000\nHosting (1 year) | 1 | 6000\nLogo | 2 | 1500</textarea><div class="btn-row"><button class="btn" id="ivGo">Generate invoice & Print</button></div></div><div class="split-side"><label>Preview</label><div id="ivOut"></div></div></div>');
 $("ivGo").onclick=function(){var subtotal=0,rows=$("ivItems").value.split("\n").filter(Boolean).map(function(l){var parts=l.split("|").map(function(x){return x.trim();}),qty=+parts[1]||1,price=+parts[2]||0;subtotal+=qty*price;
 return "<tr><td>"+esc(parts[0])+"</td><td>"+qty+"</td><td>Rs "+fmt(price)+"</td><td>Rs "+fmt(qty*price)+"</td></tr>";}).join("");
 var tax=(subtotal-(+$("ivDisc").value||0))*(+$("ivTax").value||0)/100;
 var total=subtotal-(+$("ivDisc").value||0)+tax+(+$("ivShip").value||0);
 var html='<div style="background:#fff;color:#12211f;border-radius:14px;padding:30px;text-align:left"><h2 style="margin:0">'+esc($("ivBiz").value)+'</h2><p>Invoice '+esc($("ivNo").value)+" · "+esc($("ivDate").value)+'<br>Bill to: '+esc($("ivCus").value)+'</p><table style="width:100%;border-collapse:collapse" border="1" cellpadding="8"><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>'+rows+"</table>"+
 '<p style="text-align:right">Subtotal: Rs '+fmt(subtotal)+
 ((+$("ivDisc").value)?"<br>Discount: − Rs "+fmt(+$("ivDisc").value):"")+
 ((+$("ivTax").value)?"<br>Tax "+$("ivTax").value+"%: Rs "+fmt(tax):"")+
 ((+$("ivShip").value)?"<br>Delivery: Rs "+fmt(+$("ivShip").value):"")+
 '</p><h3 style="text-align:right">Grand Total: Rs '+fmt(total)+"</h3></div>";
 $("ivOut").innerHTML=html;var w=window.open("","_blank");if(w){w.document.write("<html><head><title>Invoice</title></head><body style='font-family:sans-serif;padding:40px'>"+html+"</body></html>");w.document.close();w.print();}};});
H("Signature Maker",function(p){panel(p,'<label>Draw your signature</label><canvas id="sigPad" width="640" height="220" style="border:1.5px solid var(--line);border-radius:12px;background:#fff;max-width:100%;touch-action:none"></canvas><div class="controls"><div><label>Or type your name</label><input type="text" id="sigName" value="Abdul Rehman"></div><div><label>Color</label><input type="color" id="sigC" value="#12211f" style="height:48px;width:100%"></div><div><label>Pen thickness</label><input type="range" id="sigThick" min="1" max="8" value="3"></div><div><label>Font style (typed)</label><select id="sigFont"><option value="cursive">Handwriting</option><option value="serif">Serif italic</option><option value="sans">Sans bold</option></select></div></div>'+checksHtml([["sigTrans","Transparent background",0]])+'<div class="btn-row"><button class="btn ghost" id="sigType">Make typed signature</button><button class="btn ghost" id="sigClear">Clear</button><button class="btn" id="sigDl">Download PNG</button></div>');
 var cv=$("sigPad"),c=cv.getContext("2d");c.lineCap="round";var draw=false;
 function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];}
 cv.onpointerdown=function(e){draw=true;c.strokeStyle=$("sigC").value;c.lineWidth=+$("sigThick").value;var q=pos(e);c.beginPath();c.moveTo(q[0],q[1]);};
 cv.onpointermove=function(e){if(!draw)return;var q=pos(e);c.lineTo(q[0],q[1]);c.stroke();};
 cv.onpointerup=function(){draw=false;};
 $("sigClear").onclick=function(){c.clearRect(0,0,cv.width,cv.height);};
 $("sigType").onclick=function(){c.clearRect(0,0,cv.width,cv.height);c.fillStyle=$("sigC").value;
 var f=$("sigFont").value;c.font=f==="serif"?"italic 700 58px Georgia, serif":f==="sans"?"800 52px sans-serif":"italic 700 64px 'Brush Script MT', cursive";
 c.textAlign="center";c.fillText($("sigName").value||"Signature",cv.width/2,130);};
 $("sigDl").onclick=function(){if(chk("sigTrans")){canvasDownload(cv,"signature.png");return;}
 var out=document.createElement("canvas");out.width=cv.width;out.height=cv.height;var oc=out.getContext("2d");
 oc.fillStyle="#fff";oc.fillRect(0,0,out.width,out.height);oc.drawImage(cv,0,0);canvasDownload(out,"signature.png");};});
H("Text to Speech",function(p){panel(p,'<label>Text to speak</label><textarea id="ttsT">Hello! Type your text here and it will be spoken aloud.</textarea><div class="controls"><div><label>Speed</label><input type="range" id="ttsRate" min="0.5" max="1.8" step="0.1" value="1"></div><div><label>Pitch</label><input type="range" id="ttsPitch" min="0.5" max="1.8" step="0.1" value="1"></div><div><label>Volume</label><input type="range" id="ttsVol" min="0" max="1" step="0.1" value="1"></div><div><label>Voice</label><select id="ttsVoice"></select></div></div><div class="btn-row"><button class="btn" id="ttsGo">▶ Speak</button><button class="btn ghost" id="ttsPause">⏸ Pause / Resume</button><button class="btn ghost" id="ttsStop">■ Stop</button></div>');
 function loadVoices(){var vs=speechSynthesis.getVoices();$("ttsVoice").innerHTML=vs.map(function(v,i){return '<option value="'+i+'">'+esc(v.name+" ("+v.lang+")")+"</option>";}).join("");}
 loadVoices();speechSynthesis.onvoiceschanged=loadVoices;
 $("ttsGo").onclick=function(){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance($("ttsT").value);
 u.rate=+$("ttsRate").value;u.pitch=+$("ttsPitch").value;u.volume=+$("ttsVol").value;
 var vs=speechSynthesis.getVoices();if(vs[+$("ttsVoice").value])u.voice=vs[+$("ttsVoice").value];speechSynthesis.speak(u);};
 $("ttsPause").onclick=function(){if(speechSynthesis.paused)speechSynthesis.resume();else speechSynthesis.pause();};
 $("ttsStop").onclick=function(){speechSynthesis.cancel();};});
H("Speech to Text",function(p){panel(p,'<p class="tool-note">Microphone permission is required. Works best in Chrome.</p><div class="controls"><div><label>Language</label><select id="sttLang"><option value="ur-PK">Urdu (Pakistan)</option><option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="hi-IN">Hindi</option><option value="ar-SA">Arabic</option></select></div></div><div class="btn-row"><button class="btn" id="sttGo">🎤 Start speaking</button><button class="btn ghost" id="sttStop">■ Stop</button>'+copyBtn("sttCopy")+'</div><label>Text</label><textarea id="sttOut" placeholder="What you say will be written here…"></textarea>');
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null;
 $("sttGo").onclick=function(){if(!SR){showToast("Speech recognition is not available in this browser — try Chrome");return;}
 rec=new SR();rec.lang=$("sttLang").value;rec.interimResults=true;rec.continuous=true;
 rec.onresult=function(e){var txt="";for(var i=0;i<e.results.length;i++)txt+=e.results[i][0].transcript;$("sttOut").value=txt;};
 rec.onerror=function(e){showToast("Mic error: "+e.error);};rec.start();showToast("Listening… start speaking");};
 $("sttStop").onclick=function(){if(rec)rec.stop();};
 wireCopy("sttCopy",function(){return $("sttOut").value;});});
/* ===== VIDEO & AUDIO ===== */
function decodeAudio(file){return file.arrayBuffer().then(function(b){var ctx=new (window.AudioContext||window.webkitAudioContext)();return ctx.decodeAudioData(b);});}
function bufferToWav(buffer,startSec,endSec,volume){var rate=buffer.sampleRate,start=Math.floor((startSec||0)*rate),end=endSec?Math.min(buffer.length,Math.floor(endSec*rate)):buffer.length,len=end-start,channels=Math.min(2,buffer.numberOfChannels),vol=volume==null?1:volume;
 var out=new ArrayBuffer(44+len*channels*2),view=new DataView(out);
 function wstr(off,s){for(var i=0;i<s.length;i++)view.setUint8(off+i,s.charCodeAt(i));}
 wstr(0,"RIFF");view.setUint32(4,36+len*channels*2,true);wstr(8,"WAVEfmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,rate,true);view.setUint32(28,rate*channels*2,true);view.setUint16(32,channels*2,true);view.setUint16(34,16,true);wstr(36,"data");view.setUint32(40,len*channels*2,true);
 var offset=44;for(var i=0;i<len;i++){for(var ch=0;ch<channels;ch++){var sample=Math.max(-1,Math.min(1,buffer.getChannelData(ch)[start+i]*vol));view.setInt16(offset,sample<0?sample*0x8000:sample*0x7FFF,true);offset+=2;}}
 return new Blob([out],{type:"audio/wav"});}
var audioOpts='<div class="controls"><div><label>Start (seconds)</label><input type="number" id="auS" value="0" min="0"></div><div><label>End (seconds, 0 = full)</label><input type="number" id="auE" value="0" min="0"></div><div><label>Volume %</label><input type="number" id="auVol" value="100" min="10" max="200"></div><div><label>Output file name</label><input type="text" id="auName" value="audio"></div></div>';
H("MP4 to MP3",function(p){fileTool(p,{label:"Choose a video file (MP4/WebM)",accept:"video/*",btn:"Extract audio & Download",note:"Audio is extracted in your browser as WAV. MP3 encoding will run on the server.",extra:audioOpts,fn:function(files,out){return decodeAudio(files[0]).then(function(buf){var end=+$("auE").value||0;
 dlBlob(bufferToWav(buf,+$("auS").value||0,end||null,(+$("auVol").value||100)/100),($("auName").value.trim()||"audio")+".wav");
 out.innerHTML='<div class="result-box show"><p>Audio extracted · Duration: '+fmt(buf.duration)+" seconds</p></div>";});}});});
H("MP3 Converter",function(p){fileTool(p,{label:"Choose an audio file",accept:"audio/*",btn:"Convert & Download WAV",note:"The browser outputs WAV format. Real MP3 encoding will run on the server.",extra:audioOpts,fn:function(files,out){return decodeAudio(files[0]).then(function(buf){var end=+$("auE").value||0;
 dlBlob(bufferToWav(buf,+$("auS").value||0,end||null,(+$("auVol").value||100)/100),($("auName").value.trim()||"converted")+".wav");
 out.innerHTML='<div class="result-box show"><p>Converted · Duration: '+fmt(buf.duration)+" seconds · Channels: "+buf.numberOfChannels+"</p></div>";});}});});
function audioTrim(p,label,outName,defEnd){fileTool(p,{label:label,accept:"audio/*,video/*",btn:"Cut & Download",extra:'<div class="controls"><div><label>Start (seconds)</label><input type="number" id="atS" value="0" min="0"></div><div><label>End (seconds)</label><input type="number" id="atE" value="'+defEnd+'" min="1"></div><div><label>Volume %</label><input type="number" id="atVol" value="100" min="10" max="200"></div><div><label>Output file name</label><input type="text" id="atName" value="'+outName.replace(".wav","")+'"></div></div>',note:"Downloads in WAV format.",fn:function(files,out){return decodeAudio(files[0]).then(function(buf){var s=+$("atS").value||0,e=+$("atE").value||defEnd;
 dlBlob(bufferToWav(buf,s,e,(+$("atVol").value||100)/100),($("atName").value.trim()||"audio")+".wav");
 out.innerHTML='<div class="result-box show"><p>Cut from '+s+"s to "+e+"s · New length: "+fmt(Math.max(0,Math.min(e,buf.duration)-s))+" seconds</p></div>";});}});}
H("Audio Cutter",function(p){audioTrim(p,"Choose an audio file","cut-audio.wav",15);});
H("Ringtone Maker",function(p){audioTrim(p,"Choose a song / audio — cut the best part","ringtone.wav",30);});
H("Voice Changer",function(p){panel(p,'<label>Choose an audio file (or record one with Voice Recorder first)</label><input type="file" id="vcFile" accept="audio/*"><div class="controls"><div><label>Effect</label><select id="vcFx"><option value="1.6">Chipmunk (high voice)</option><option value="0.65">Monster (deep voice)</option><option value="1.25">Child</option><option value="0.85">Old man</option><option value="2">Very high</option><option value="0.5">Very deep</option></select></div><div><label>Custom speed (overrides, 0 = off)</label><input type="number" id="vcSpeed" value="0" min="0" max="3" step="0.05"></div></div><div class="btn-row"><button class="btn" id="vcGo">▶ Play with effect</button></div><div id="vcOut"></div>');
 $("vcGo").onclick=function(){var f=$("vcFile").files[0];if(!f){showToast("Please choose an audio file first");return;}
 var url=URL.createObjectURL(f);$("vcOut").innerHTML='<audio id="vcAudio" controls src="'+url+'" style="width:100%"></audio>';
 var a=$("vcAudio");a.playbackRate=+$("vcSpeed").value||+$("vcFx").value;if("preservesPitch" in a)a.preservesPitch=false;a.play();};});
H("Barcode Generator",function(p){panel(p,'<div class="tool-split"><div class="split-main"><div class="controls"><div><label>Code / number</label><input type="text" id="bcT" value="123456789012"></div><div><label>Format</label><select id="bcF"><option>CODE128</option><option>EAN13</option><option>CODE39</option><option>UPC</option><option>EAN8</option></select></div><div><label>Bar width</label><input type="number" id="bcW" value="2.4" min="1" max="5" step="0.2"></div><div><label>Bar height</label><input type="number" id="bcH" value="90" min="40" max="200"></div><div><label>Bar color</label><input type="color" id="bcColor" value="#000000" style="height:44px;width:100%"></div><div><label>File name</label><input type="text" id="bcName" value="barcode"></div></div>'+checksHtml([["bcText","Show number below barcode",1]])+'<div class="btn-row"><button class="btn" id="bcGo">Generate barcode</button><button class="btn ghost" id="bcDl">Download PNG</button></div></div><div class="split-side"><label>Barcode</label><div style="background:#fff;border-radius:14px;padding:16px;text-align:center"><svg id="bcSvg"></svg></div></div></div>');
 function gen(){try{JsBarcode("#bcSvg",$("bcT").value||"123456789012",{format:$("bcF").value,width:+$("bcW").value||2.4,height:+$("bcH").value||90,displayValue:chk("bcText"),lineColor:$("bcColor").value});}catch(e){showToast("Enter a valid code for this format");}}
 $("bcGo").onclick=gen;gen();
 $("bcDl").onclick=function(){var svg=$("bcSvg"),xml=new XMLSerializer().serializeToString(svg),img=new Image();
 img.onload=function(){var cv=document.createElement("canvas");cv.width=img.width*2;cv.height=img.height*2;var c=cv.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,cv.width,cv.height);c.drawImage(img,0,0,cv.width,cv.height);canvasDownload(cv,($("bcName").value.trim()||"barcode")+".png");};
 img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml);};});
H("Color Palette Generator",function(p){panel(p,'<div class="controls"><div><label>Palette style</label><select id="palStyle"><option value="harmony">Harmony</option><option value="pastel">Pastel</option><option value="dark">Dark</option><option value="mono">Monochrome</option><option value="warm">Warm</option><option value="cool">Cool</option></select></div><div><label>How many colors</label><select id="palN"><option value="5">5</option><option value="6">6</option><option value="8">8</option></select></div></div><div class="btn-row"><button class="btn" id="palGo">🎨 Generate palette</button>'+copyBtn("palCopy")+'</div><div id="palOut" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px"></div><p class="tool-note">Click a color to copy its HEX code.</p>');
 var current=[];
 function gen(){var style=$("palStyle").value,n=+$("palN").value,base=Math.floor(Math.random()*360);
 if(style==="warm")base=10+Math.floor(Math.random()*50);
 if(style==="cool")base=180+Math.floor(Math.random()*80);
 current=[];for(var i=0;i<n;i++){var h,s,l;
  if(style==="mono"){h=base;s=65;l=25+i*(55/Math.max(1,n-1));}
  else if(style==="pastel"){h=(base+i*45)%360;s=65;l=78;}
  else if(style==="dark"){h=(base+i*40)%360;s=55;l=22+i*6;}
  else{h=(base+i*(360/n))%360;s=70;l=[45,60,35,55,70,50,40,65][i%8];}
  current.push(hslToHex(Math.round(h),s,Math.round(l)));}
 $("palOut").innerHTML=current.map(function(c){return '<button style="border:none;border-radius:14px;height:130px;background:'+c+';color:#fff;font-weight:700;cursor:pointer;text-shadow:0 1px 4px rgba(0,0,0,.5)" data-c="'+c+'">'+c+"</button>";}).join("");
 $("palOut").querySelectorAll("button").forEach(function(b){b.onclick=function(){copyText(b.dataset.c,"Copied "+b.dataset.c);};});}
 $("palGo").onclick=gen;gen();wireCopy("palCopy",function(){return current.join(", ");});});

/* mushkil/technical options ke aage asaan English tagline */
var LABEL_HINTS={
 "Error correction":"how well it scans if damaged",
 "Output format":"file type of the download",
 "Quality % (JPG/WebP)":"higher = clearer, bigger file",
 "Quality / scale":"higher = clearer, bigger file",
 "Quality":"higher = clearer, bigger file",
 "Max width px (0 = original)":"shrink wide images to this size",
 "Resize to width %":"100 = same size",
 "Or scale %":"100 = same size",
 "Scale":"100 = same size",
 "Opacity %":"100 = fully solid, low = see-through",
 "Saturation %":"color strength, 100 = normal",
 "Warmth (sepia) %":"adds a warm vintage tint",
 "Brightness %":"100 = normal light",
 "Contrast %":"100 = normal, higher = bolder",
 "Preset":"ready-made settings in one click",
 "Palette style":"the mood of the colors",
 "Regex pattern":"a search pattern for text",
 "Separator":"what goes between each part",
 "Indent":"spaces before each line of code",
 "Mode":"choose what to convert",
 "Format":"choose the type you need",
 "Page size":"paper size for printing",
 "Orientation":"portrait = tall, landscape = wide",
 "Robots":"tells Google to index or skip",
 "CIDR prefix":"network size, e.g. 24 = home network",
 "IP address":"the number address of a device",
 "Sitemap URL":"page that lists all your pages",
 "Crawl delay seconds (0 = none)":"wait time for search engines",
 "Allow paths (comma)":"pages search engines may visit",
 "Disallow paths (comma)":"pages search engines must skip",
 "Karat":"gold purity, 24K is pure gold",
 "Making charges (Rs)":"jeweller fee for making it",
 "Payment frequency":"how often you pay",
 "Down payment (Rs)":"paid upfront, rest is the loan",
 "One-time fees (Rs)":"extra charges paid once",
 "Extra payment each time (Rs)":"pay more to finish early",
 "Show payment schedule":"month-by-month payment list",
 "Term (years)":"how long to repay",
 "Yearly interest rate (%)":"extra cost per year",
 "Tax rate (%)":"government tax on the amount",
 "Exchange fee (%)":"fee charged for converting",
 "Decimal places":"digits after the decimal point",
 "Round to decimals":"digits after the decimal point",
 "Reading speed (words/min)":"average adult reads about 200",
 "Speaking speed (words/min)":"average speech is about 150",
 "Character limit (0 = none)":"warns when text gets too long",
 "Avoid similar (0 O 1 l I)":"skips look-alike characters",
 "Memorable (word + number)":"easier to remember",
 "Pitch":"voice high or low",
 "Hue":"the base color family",
 "Pick a color":"opens the system color box",
 "Or type HEX":"color code like #FF0000",
 "Pen thickness":"how thick the line is",
 "Signature width (pt)":"how wide it prints",
 "X position":"left to right placement",
 "Y position (from bottom)":"height from the bottom",
 "Viewer height":"height of the preview box",
 "Preview width":"width of the preview box",
 "Preview height":"height of the preview box",
 "Bar width":"thickness of barcode lines",
 "Bar height":"tallness of the barcode",
 "Spin time":"how long the wheel spins",
 "Scope":"where it applies",
 "Priority":"higher number wins first",
 "Strength":"how strong the effect is",
 "Angle unit":"degrees for everyday maths",
 "Show top":"how many results to list",
 "Check a keyword (optional)":"count one word or phrase",
 "Ignore stop words (the, and, is…)":"skips small common words",
 "Also show 2-word phrases":"pairs like “free tools”",
 "UPPERCASE hex":"capital letters in the code",
 "Show number below barcode":"prints the digits under it",
 "Show all styles":"every fancy style at once",
 "UPPERCASE text":"ALL CAPITAL LETTERS",
 "Add modifier (+/-)":"bonus or penalty number",
 "Sides":"faces on each die",
 "Sort smallest first":"results in rising order",
 "All unique":"no repeats in the result",
 "Lowercase a-z":"small letters",
 "Numbers 0-9":"digits in the password",
 "Symbols !@#$":"special characters, stronger",
 "PIN length":"digits in each PIN",
 "How many PINs":"number of PINs to make",
 "Length":"how many characters long",
 "Tone":"the mood of the writing",
 "Style":"how it should look or sound",
 "Platform":"where you will post it",
 "Category":"pick the group first",
 "Unit":"measurement type",
 "Type":"choose the kind you need",
 "Size (px)":"bigger = sharper, larger file",
 "File name":"name of the downloaded file",
 "Output file name":"name of the downloaded file"
};
var OPTION_HINTS={
 "CODE128":"best for general use","EAN13":"shop products, 13 digits",
 "CODE39":"letters and numbers","UPC":"US shop products","EAN8":"small products, 8 digits",
 "PNG":"best quality, bigger file","JPG":"smaller file, good for photos",
 "WebP":"smallest file, modern browsers",
 "index, follow":"show in Google","noindex, nofollow":"hide from Google",
 "index, nofollow":"show page, ignore its links",
 "Harmony":"colors that match well","Pastel":"soft light colors",
 "Monochrome":"shades of one color","Warm":"reds, oranges, yellows",
 "Cool":"blues and greens","Dark":"deep rich colors",
 "A4":"standard paper","Letter":"US paper size","Legal":"long US paper",
 "Portrait":"tall page","Landscape":"wide page",
 "Rounded square":"soft corners","Pill":"fully round ends","Square":"sharp corners",
 "Circle":"round shape","First letter":"one big letter","Initials":"first letters of words",
 "Transparent":"no background","White":"white background","Dark":"dark background",
 "Vivid":"bright punchy colors","Black & white":"no color at all",
 "Vintage":"old-photo look","Cool":"bluish tint",
 "Custom sliders":"set it yourself below",
 "Small":"compact size","Medium":"balanced size","Large":"big and clear",
 "Full width":"stretches across the page",
 "Mobile (390px)":"phone-sized preview","Tablet (768px)":"tablet-sized preview",
 "Degrees":"everyday angle measure","Radians":"advanced maths measure",
 "Monthly":"pay every month","Quarterly":"pay every 3 months",
 "Every 6 months":"pay twice a year","Yearly":"pay once a year",
 "Every 2 weeks":"pay fortnightly","Weekly":"pay every week",
 "WebSite":"a whole website","Organization":"a company or group",
 "Product":"an item for sale","Article":"a blog post or news",
 "FAQ Page":"questions and answers","Local Business":"a shop or office",
 "BreadcrumbList":"page path in Google",
 "Celsius":"used in Pakistan","Fahrenheit":"used in the USA","Kelvin":"science scale"
};
function decorateHints(p){
 p.querySelectorAll("label").forEach(function(l){
  if(l.querySelector(".opt-hint"))return;
  var t=l.textContent.trim();
  for(var k in LABEL_HINTS){if(t===k||t.indexOf(k)===0){
   var sm=document.createElement("small");sm.className="opt-hint";
   sm.textContent=" — "+LABEL_HINTS[k];l.appendChild(sm);break;}}});
 p.querySelectorAll("option").forEach(function(o){
  var t=o.textContent.trim();
  if(OPTION_HINTS[t])o.textContent=t+" — "+OPTION_HINTS[t];});
}
/* page init: every tool page opens its own panel */
function initTool(name){var p=document.getElementById('toolPanel');if(!p)return;
 if(serverSet[name])return; /* server note is already written in the page */
 if(HANDLERS[name]){HANDLERS[name](p);decorateHints(p);setupResultPopup(p,name);setupClearButtons(p);}
 else{p.innerHTML='<div class="server-note"><h3>This tool runs on the server</h3><p>It will go live on the server soon.</p></div>';}}

/* ===== Mobile result popup (2026-12-26) =====
   Mobile par result panel ke neeche screen se bahar khul jata tha.
   Ab main button dabane par result screen ke upar popup mein aata hai,
   Copy button aur Cross button ke saath. Cross dabao, peeche wapas.
   Live walay tools (rang drag, stopwatch, recording, drawing, preview)
   is se bahar hain, un ka result wahin live dikhta hai. */
var POPUP_SKIP={"Color Picker":1,"Color Converter":1,"Scientific Calculator":1,"HTML Editor":1,
 "Regex Tester":1,"Emoji Picker":1,"Stopwatch":1,"Timer":1,"Typing Speed Test":1,
 "Screen Recorder":1,"Voice Recorder":1,"Text to Speech":1,"Speech to Text":1,
 "Voice Changer":1,"Signature Maker":1,"Sign PDF":1,"Cam Scanner":1,"PDF Reader":1,
 "Link in Bio Maker":1,"Resume Builder":1,"Invoice Generator":1,"Chmod Calculator":1};
function setupResultPopup(p,name){
 if(POPUP_SKIP[name])return;
 var overlay=document.createElement("div");overlay.className="result-popup";
 overlay.innerHTML='<div class="result-popup-card" role="dialog" aria-label="Result">'
  +'<div class="result-popup-head"><b>Result</b>'
  +'<button type="button" class="result-popup-copy">Copy</button>'
  +'<button type="button" class="result-popup-clear">Clear</button>'
  +'<button type="button" class="result-popup-close" aria-label="Close">&times;</button></div>'
  +'<div class="result-popup-body"></div></div>';
 document.body.appendChild(overlay);
 var body=overlay.querySelector(".result-popup-body");
 var copyText="",copyCanvas=null;
 function close(){overlay.classList.remove("show");}
 overlay.querySelector(".result-popup-close").onclick=close;
 overlay.querySelector(".result-popup-clear").onclick=function(){clearToolResult(p);body.innerHTML="";copyText="";copyCanvas=null;close();};
 overlay.addEventListener("click",function(e){if(e.target===overlay)close();});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
 overlay.querySelector(".result-popup-copy").onclick=function(){
  var btn=this;
  function done(){btn.textContent="Copied";setTimeout(function(){btn.textContent="Copy";},1400);}
  if(copyCanvas&&navigator.clipboard&&window.ClipboardItem){
   copyCanvas.toBlob(function(b){
    navigator.clipboard.write([new ClipboardItem({"image/png":b})]).then(done,function(){showToast("Copy failed, download the image instead");});
   },"image/png");return;}
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(copyText).then(done,function(){showToast("Copy failed");});}
  else showToast("Copy is not available here");};
 function findResult(){
  var tt=$("ttOut");if(tt&&tt.value.trim())return{kind:"text",text:tt.value};
  var en=$("enOut");if(en&&en.value.trim())return{kind:"text",text:en.value};
  var boxes=p.querySelectorAll(".result-box.show");
  for(var i=boxes.length-1;i>=0;i--){if(boxes[i].textContent.trim()||boxes[i].querySelector("canvas,img,svg"))
   return{kind:"html",el:boxes[i]};}
  var ids=["ftOut","palOut","ytOut","fvOut","lgOut","qrOut"];
  for(var j=0;j<ids.length;j++){var el=$(ids[j]);
   if(el&&(el.textContent.trim()||el.querySelector("canvas,img,svg")))return{kind:"html",el:el};}
  var qr=p.querySelector(".qr-box img,.qr-box canvas");
  if(qr)return{kind:"html",el:qr.parentNode};
  var bc=p.querySelector(".split-side canvas,.split-side svg");
  if(bc)return{kind:"html",el:bc.parentNode};
  return null;}
 function show(r){
  body.innerHTML="";copyText="";copyCanvas=null;
  if(r.kind==="text"){
   var ta=document.createElement("textarea");ta.readOnly=true;ta.value=r.text;
   body.appendChild(ta);copyText=r.text;
   ta.style.height="auto";ta.style.height=Math.min(ta.scrollHeight+4,window.innerHeight*0.68)+"px";}
  else{
   var clone=r.el.cloneNode(true);
   clone.classList&&clone.classList.remove("result-box","show");
   clone.style.maxHeight="none";clone.style.overflow="visible";
   /* canvas clone khaali aata hai, asal drawing copy karo */
   var src=r.el.querySelectorAll?r.el.querySelectorAll("canvas"):[];
   var dst=clone.querySelectorAll?clone.querySelectorAll("canvas"):[];
   for(var i=0;i<src.length&&i<dst.length;i++){
    dst[i].width=src[i].width;dst[i].height=src[i].height;
    try{dst[i].getContext("2d").drawImage(src[i],0,0);}catch(e){}
    if(!copyCanvas)copyCanvas=src[i];}
   if(r.el.tagName==="CANVAS")copyCanvas=r.el;
   body.appendChild(clone);
   copyText=(r.el.innerText||"").trim();
   if(copyCanvas&&copyText.length<3)copyText="";}
  overlay.classList.add("show");}
 p.addEventListener("click",function(e){
  if(window.innerWidth>700)return; /* sirf mobile */
  var btn=e.target.closest?e.target.closest("button.btn"):null;
  if(!btn||btn.classList.contains("ghost"))return;
  var label=(btn.textContent||"").trim().toLowerCase();
  if(/copy|clear|reset|remove|delete|stop|pause|lap/.test(label))return;
  var tries=0,lastSig=null;
  function poll(){
   var r=findResult();
   var sig=r?(r.kind==="text"?r.text:(r.el.innerText||"")+"|"+(r.el.querySelectorAll?r.el.querySelectorAll("canvas,img").length:0)):null;
   /* result ruk jaye tab popup khule, aadha result na dikhe */
   if(r&&sig===lastSig){show(r);return;}
   lastSig=sig;
   if(++tries<14)setTimeout(poll,450);
   else if(r)show(r);
  }
  setTimeout(poll,350);
 },true);
}

/* ===== Clear Result button jahan Copy Result hai (2026-12-26) ===== */
function clearToolResult(p){
 ["ttOut","enOut","sttOut","emOut"].forEach(function(id){var e=$(id);if(e)e.value="";});
 p.querySelectorAll(".result-box").forEach(function(b){b.classList.remove("show");b.innerHTML="";});
 ["ftOut","palOut","ytOut","fvOut"].forEach(function(id){var e=$(id);if(e)e.innerHTML="";});
 var qr=$("qrOut");if(qr)qr.textContent="QR will appear here";
}
function setupClearButtons(p){
 p.querySelectorAll("button").forEach(function(btn){
  if((btn.textContent||"").trim()!=="Copy result")return;
  var row=btn.parentNode;
  var hasClear=[].some.call(row.querySelectorAll("button"),function(b){
   return /clear/i.test(b.textContent||"");});
  if(hasClear)return;
  var clear=document.createElement("button");
  clear.type="button";clear.className="btn ghost clear-result-btn";
  clear.textContent="Clear result";
  clear.onclick=function(){clearToolResult(p);};
  /* tartib: Generate, Copy / Download, Clear — Clear hamesha aakhir mein */
  var dl=[].filter.call(row.querySelectorAll("button"),function(b){
   return /download/i.test(b.textContent||"");})[0];
  if(dl)row.appendChild(clear);
  else btn.parentNode.insertBefore(clear,btn.nextSibling);
 });
 /* Enter dabane par main button chale, result popup mein khule */
 p.addEventListener("keydown",function(e){
  if(e.key!=="Enter")return;
  var t=e.target;
  if(!t||t.tagName==="TEXTAREA"||t.tagName==="BUTTON"||t.type==="file")return;
  var main=p.querySelector("button.btn:not(.ghost)");
  if(main){e.preventDefault();main.click();}
 });
}
