(function(){
const $=id=>document.getElementById(id);
const EN=document.documentElement.lang==='en';
const L=(zh,en)=>EN?en:zh;

/* ---------- 程式碼區塊：上色 + 複製 ---------- */
const KW=/\b(module|endmodule|input|output|inout|wire|reg|assign|always|initial|begin|end|if|else|case|endcase|default|posedge|negedge|or|parameter|localparam|integer|signed)\b/;
const PRIM=/\b(and|xor|nand|nor|xnor|not|buf)(?=\s+\w+\s*\()/;
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function hl(src){
  const re=new RegExp('(//[^\\n]*)|(\\$\\w+)|(\\d*\'[bodhBODH][0-9a-fA-FxXzZ_]+)|(\\b\\d+\\b)|('+KW.source+')|('+PRIM.source+')','g');
  let out='',last=0,m;
  while((m=re.exec(src))){
    out+=esc(src.slice(last,m.index));
    const cls=m[1]?'c':m[2]?'s':(m[3]||m[4])?'n':m[5]?'k':'t';
    out+='<span class="'+cls+'">'+esc(m[0])+'</span>';
    last=re.lastIndex;
  }
  return out+esc(src.slice(last));
}
document.querySelectorAll('script[type="text/x-verilog"]').forEach(s=>{
  const code=s.textContent.replace(/^\n/,'').replace(/\s+$/,'');
  const d=document.createElement('div');d.className='listing';
  d.innerHTML='<div class="cap">'+esc(s.dataset.cap||'')+'</div><div class="box"><pre>'+hl(code)+'</pre><button class="copy">'+L('複製','Copy')+'</button></div>';
  d.querySelector('.copy').onclick=function(){
    navigator.clipboard.writeText(code).then(()=>{this.textContent=L('已複製','Copied');setTimeout(()=>this.textContent=L('複製','Copy'),1200)});
  };
  s.replaceWith(d);
});

/* ---------- 目錄、進度列 ---------- */
const links=[...document.querySelectorAll('#toc a')];
const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
function onScroll(){
  const h=document.documentElement;
  $('prog').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
  let cur=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<120)cur=i});
  links.forEach((a,i)=>a.classList.toggle('on',i===cur));
}
addEventListener('scroll',onScroll);onScroll();
$('menu').onclick=()=>$('toc').classList.toggle('open');
links.forEach(a=>a.onclick=()=>$('toc').classList.remove('open'));

/* ---------- 1-1 流程清單 ---------- */
const flowZH=['Create Project：選 RTL Project，並選擇目標 FPGA 元件（例如 Artix-7 系列）','Add Sources：加入或建立 Verilog 設計檔，並設定 top module','Add Constraints：加入 *.xdc，定義每個 I/O 埠的 PACKAGE_PIN 與 IOSTANDARD','RTL Analysis：Open Elaborated Design，檢查語法並檢視 RTL 電路圖','Simulation：用 testbench 執行 Run Behavioral Simulation 驗證功能（選用）','Run Synthesis 與 Run Implementation：檢查訊息、使用率與時序報告','Generate Bitstream：產生 *.bit 檔','Open Hardware Manager：連接目標板並 Program Device'];
const flowEN=['Create Project: select RTL Project and the target FPGA device (for example an Artix-7 part).','Add Sources: add or create the Verilog design files and set the top module.','Add Constraints: add the *.xdc file that defines PACKAGE_PIN and IOSTANDARD of every I/O port.','RTL Analysis: Open Elaborated Design to check the syntax and view the RTL schematic.','Simulation: Run Behavioral Simulation with a testbench to verify the function (optional).','Run Synthesis and Run Implementation: check the messages, utilization and timing reports.','Generate Bitstream: create the *.bit file.','Open Hardware Manager: connect to the target and Program Device.'];
const flow=EN?flowEN:flowZH;
$('flow').innerHTML=flow.map((t,i)=>'<label style="display:block;cursor:pointer"><input type="checkbox"> <b>'+(i+1)+'.</b> '+esc(t)+'</label>').join('');

/* ---------- 1-2 boolev1 ---------- */
function bool(){
  const a0=+$('ba0').checked,a1=+$('ba1').checked,b=+$('bb').checked;
  const s=a0&(a1^1);
  $('bs').textContent=s;$('bo1').textContent=s|b;$('bo2').textContent=s^b;
}
['ba0','ba1','bb'].forEach(i=>$(i).onchange=bool);bool();

/* ---------- 1-3 bus1/bus2/buse2 ---------- */
let latchQ='xx',ffQ='xx',prevC=0;
function hx(v){return ('0'+v.toString(16)).slice(-2).toUpperCase()}
function latchUpd(edge){
  let v=parseInt($('ld').value,16);if(isNaN(v))v=0;
  const c=+$('lc').checked;
  $('o1v').textContent=c?hx(v):'zz';
  if(c)latchQ=hx(v);
  $('o2v').textContent=latchQ;
  if(edge&&c&&!prevC)ffQ=hx(v);
  $('o3v').textContent=ffQ;prevC=c;
}
$('ld').oninput=()=>latchUpd(false);$('lc').onchange=()=>latchUpd(true);latchUpd(false);

/* ---------- 1-4 七段 ---------- */
const SEG=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011','1110111','0011111','1001110','0111101','1001111','1000111'];
const segGeom={a:'M25 12H75',b:'M80 17V67',c:'M80 83V133',d:'M25 138H75',e:'M20 83V133',f:'M20 17V67',g:'M25 75H75'};
const segNames='abcdefg';
$('seg').innerHTML=segNames.split('').map(n=>'<path id="sg'+n+'" d="'+segGeom[n]+'" stroke-width="9" stroke-linecap="round" fill="none"/>').join('');
function segUpd(){
  const x=+$('sx').value,s=SEG[x];
  $('sxv').textContent=x.toString(16).toUpperCase()+' ('+x+')';$('ssv').textContent=s;
  segNames.split('').forEach((n,i)=>$('sg'+n).setAttribute('stroke',s[i]==='1'?'#e5484d':'#8b949e44'));
}
$('sx').oninput=segUpd;segUpd();

/* ---------- 1-5 ALU ---------- */
function alu(){
  const a=parseInt($('aa').value,16),b=parseInt($('ab').value,16),s=+$('as').value;
  if(isNaN(a)||isNaN(b)){$('ad').textContent='—';$('adh').textContent='—';return}
  const r=[a&b,a^b,a|b,(~a)&0x1ff,a+b,a-b,a+1,a-1][s]&0x1ff;
  $('ad').textContent=r.toString(2).padStart(9,'0');$('adh').textContent=r.toString(16).toUpperCase().padStart(3,'0');
}
['aa','ab','as'].forEach(i=>$(i).oninput=alu);alu();

/* ---------- 1-6 count8 ---------- */
let cnt=0,timer=null;
function cShow(){$('co').textContent=hx(cnt);$('cbin').textContent=cnt.toString(2).padStart(8,'0')}
function cTick(){
  if($('cld').checked){const v=parseInt($('cd').value,16);cnt=isNaN(v)?0:v&255}
  else if($('cen').checked)cnt=(cnt+1)&255;
  cShow();
}
$('ctick').onclick=cTick;
$('cauto').onclick=()=>{if(timer){clearInterval(timer);timer=null}else timer=setInterval(cTick,400)};

/* ---------- 1-7 blocking / nonblocking ---------- */
let nb;
function nbReset(){nb={a1:0,b1:0,dout:0,pout:0,c:0,d:0,sout:0,n:0,log:[]};nbShow()}
function nbShow(){
  ['a1','b1','dout','pout'].forEach(k=>$(k).textContent=nb[k]);
  $('nc').textContent=nb.c;$('nd').textContent=nb.d;$('sout').textContent=nb.sout;
  $('nblog').textContent=L('時脈數：','Clock edges: ')+nb.n+(nb.log.length?L('　輸入歷史：','   Input history: ')+nb.log.slice(-12).join(''):'');
}
$('nbstep').onclick=()=>{
  const x=+$('nbin').checked;
  // block 1 (blocking, output->input)
  nb.dout=nb.b1;nb.b1=nb.a1;nb.a1=x;
  // block 2 (blocking, input->output): a2,b2 are temporaries
  nb.pout=x;
  // block 3 (nonblocking): all RHS sampled first
  const s=nb.d,d=nb.c,c=x;nb.sout=s;nb.d=d;nb.c=c;
  nb.n++;nb.log.push(x);nbShow();
};
$('nbreset').onclick=nbReset;nbReset();

/* ---------- 1-8 FSM ---------- */
const OUT={S0:[1,1,1],S1:[0,1,0],S2:[0,0,0],S3:[1,0,0],S4:[0,0,0]};
let fs='S0';
function nextOf(s,cs,rf){
  switch(s){
    case 'S0':return rf?'S3':cs?'S1':'S0';
    case 'S1':return 'S2';
    case 'S2':return cs?'S2':'S0';
    case 'S3':return 'S4';
    default:return 'S0';
  }
}
function fShow(){
  ['S0','S1','S2','S3','S4'].forEach(s=>$('g'+s).classList.toggle('cur',s===fs));
  $('fst').textContent=fs;const o=OUT[fs];
  $('fras').textContent=o[0];$('fcas').textContent=o[1];$('frdy').textContent=o[2];
  $('fnext').textContent=L('若現在送出時脈 → ','Next clock edge → ')+nextOf(fs,+$('fcs').checked,+$('frf').checked);
}
$('fstep').onclick=()=>{fs=nextOf(fs,+$('fcs').checked,+$('frf').checked);fShow()};
$('frst').onclick=()=>{fs='S0';fShow()};
$('fcs').onchange=$('frf').onchange=fShow;fShow();

/* ---------- 小測驗 ---------- */
const QUIZ_ZH={
s1:[['下列哪一種描述風格的敘述順序「不影響」電路意義？',['assign 連續指定與 gate instance','always 區塊內的敘述','task 內的敘述'],0,'結構式與資料流描述是並行的；always 區塊內才是依序計算。']],
s2:[['下列哪個訊號宣告適合被 assign 驅動？',['reg x;','wire x;','兩者皆可'],1,'由 assign 或 primitive 驅動必須是 wire；在 always 內被指定才用 reg。'],
    ['`default_nettype none 的作用是？',['讓所有訊號預設為 reg','強制所有訊號必須先宣告','關閉所有警告'],1,'可避免打字錯誤被隱含建立成 1 位元 wire。']],
s3:[['組合邏輯的 always 區塊，if 沒有寫 else，合成後會得到什麼？',['純組合邏輯','latch','D 正反器'],1,'未指定的分支需保持原值，因此隱含記憶，產生 latch（LDCE）。'],
    ['always @(posedge c or posedge rst) 中先判斷 if (rst)，代表哪一種重置？',['同步重置','非同步重置','沒有重置'],1,'rst 在敏感列表中，不需等待時脈，所以是非同步（FDCE）。']],
s4:[['case 敘述加上 default 的最重要好處之一是？',['讓電路變快','保證所有條件輸出都有指定，避免 latch','減少 LUT 數量'],1,'default 涵蓋未列出的值，包含模擬中的 x 與 z。']],
s5:[['valu8 中為何要寫 {1\'b0, a}？',['把 a 變成有號數','在前面補 0 擴展為 9 位元，讓進位出現在 d[8]','把 a 反相'],1,'明確擴展寬度，進位／借位才不會被截掉。'],
    ['運算式中有一個運算元是無號數，其他是有號數，結果如何計算？',['有號','無號','依第一個運算元'],1,'只要有任一運算元無號，整個運算式以無號計算。']],
s6:[['要把 countud 變成 16 位元計數器，instance 時該怎麼寫？',['countud #(.SIZE(16)) u1 (...);','countud u1 [16] (...);','countud (16) u1 (...);'],0,'用 #( ) 覆寫 parameter SIZE。']],
s7:[['在邊緣觸發（循序）的 always 區塊中，應該用哪種指定？',['blocking =','nonblocking <=','兩者混用最好'],1,'循序用 <=；組合 always @(*) 用 =。'],
    ['List 1-7-1 中 block 2（pout）合成後有幾個正反器？',['1','2','3'],0,'a2、b2 因為先被指定才被讀取，只是中間值，只有 pout 儲存值。']],
s8:[['雙 always 風格的 FSM 中，哪一個區塊會產生正反器？',['狀態暫存器（posedge clk 的區塊）','next_state/輸出的組合區塊','兩者都會'],0,'狀態暫存器是邊緣觸發；轉移與輸出是組合電路。']],
s9:[['countud #(8) count (d, c, ena, ld, ud, cnt); 使用的是哪種埠連接？',['依名稱','依位置','混合'],1,'沒有 .port() 形式，順序必須與模組宣告相同；依名稱連接較安全。']]
};
const QUIZ_EN={
s1:[['Which description style is NOT affected by the order of the statements?',['assign continuous assignments and gate instances','Statements inside an always block','Statements inside a task'],0,'Structural and data flow descriptions are concurrent; statements inside an always block are evaluated in order.']],
s2:[['Which declaration is suitable for a signal driven by assign?',['reg x;','wire x;','Either one'],1,'Signals driven by assign or a primitive must be wire; use reg only for signals assigned in an always block.'],
    ['What does `default_nettype none do?',['Makes every signal a reg by default','Forces every signal to be declared first','Turns off all warnings'],1,'It prevents typing errors from silently creating 1-bit implicit wires.']],
s3:[['A combinational always block has an if without else. What is synthesized?',['Pure combinational logic','A latch','A D flip-flop'],1,'The unassigned branch must keep its value, which is implied memory: a latch (LDCE).'],
    ['In always @(posedge c or posedge rst), if (rst) is tested first. Which reset is this?',['Synchronous reset','Asynchronous reset','No reset'],1,'rst is in the sensitivity list, so it acts without waiting for the clock: asynchronous (FDCE).']],
s4:[['One of the main benefits of a default item in a case statement is:',['It makes the circuit faster','It guarantees the output is assigned in every condition and prevents latches','It reduces the number of LUTs'],1,'default covers every value that is not listed, including x and z in simulation.']],
s5:[['Why does valu8 write {1\'b0, a}?',['To make a signed','To extend to 9 bits with a leading 0 so that the carry appears in d[8]','To invert a'],1,'Making the width explicit keeps the carry/borrow from being truncated.'],
    ['If one operand of an expression is unsigned and the others are signed, how is it evaluated?',['Signed','Unsigned','Like the first operand'],1,'If any operand is unsigned, the whole expression is evaluated as unsigned.']],
s6:[['How do you instantiate countud as a 16-bit counter?',['countud #(.SIZE(16)) u1 (...);','countud u1 [16] (...);','countud (16) u1 (...);'],0,'Override the parameter SIZE with #( ).']],
s7:[['Which assignment should an edge-triggered (sequential) always block use?',['blocking =','nonblocking <=','Mixing both is best'],1,'Use <= in sequential blocks and = in combinational always @(*) blocks.'],
    ['How many flip-flops does block 2 (pout) of List 1-7-1 have?',['1','2','3'],0,'a2 and b2 are assigned before they are read, so they are just temporary values; only pout stores a value.']],
s8:[['In the two-always FSM style, which block produces the flip-flops?',['The state register (posedge clk block)','The combinational next_state/output block','Both'],0,'The state register is edge-triggered; the transition and output block is combinational.']],
s9:[['Which port connection does countud #(8) count (d, c, ena, ld, ud, cnt); use?',['By name','By position','Mixed'],1,'There is no .port() form, so the order must match the module declaration; connecting by name is safer.']]
};
const QUIZ=EN?QUIZ_EN:QUIZ_ZH;
document.querySelectorAll('.quiz').forEach(box=>{
  const qs=QUIZ[box.dataset.sec]||[];
  box.innerHTML='<h4>'+L('自我檢測','Self check')+'</h4>';
  qs.forEach(([q,opts,ans,why])=>{
    const d=document.createElement('div');d.className='q';
    d.innerHTML='<div>'+esc(q)+'</div>';
    const w=document.createElement('div');w.className='why';w.textContent=why;
    opts.forEach((o,i)=>{
      const b=document.createElement('button');b.className='opt';b.textContent=o;
      b.onclick=()=>{
        d.querySelectorAll('.opt').forEach(x=>x.classList.remove('ok','no'));
        b.classList.add(i===ans?'ok':'no');
        w.style.display='block';w.textContent=(i===ans?L('✔ 正確。','✔ Correct. '):L('✘ 再想想。','✘ Try again. '))+why;
      };
      d.appendChild(b);
    });
    d.appendChild(w);box.appendChild(d);
  });
});
})();
