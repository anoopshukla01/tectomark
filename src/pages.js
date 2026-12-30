/* Every page after the homepage: its words, its colours and its small demo. */
{
window.TM=window.TM||{};
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const K='#222B38',P='#FFFDF1';

/* colours: c = the page colour, t = text on it, d = pale ground, e = the bright extra */
TM.S=[
{id:'snooker',n:'Snooker and gaming',k:'Gaming',biz:'gaming parlour',word:'SNOOKER',side:'r',c:'#0A6B48',t:P,d:'#DDF0E6',e:'#FFD23F',alt:'Open head with snooker balls stacked inside and a cue leaning out',
 h:'Take a shot. The bill is already counting.',p:'Timers, rates, food and bookings for every table, console and PC, on one screen at your counter.',
 dh:'Play a frame',dp:'Pull back from the white ball and let go. The clock for table 2 is running while you play.',
 gh:'What you get',f:[['Live timers','Start, pause or shift a table without losing the time already played.'],['Peak and off-peak rates','The right price is picked by hour, day, table or console.'],['Play and food together','Cold coffee and fries land on the same bill as the frame.'],['Prepaid hours','Members buy hours in advance and use them as they play.'],['Bookings on WhatsApp','Players ask for a slot, get the free ones and book it there.'],['Tournaments','Collect entries and fees, then share fixtures with players.']],
 sh:'The whole floor on one screen',sp:'Every table, console and PC shows who is on it, for how long and what they owe. Start, pause or move a game with one tap.'},
{id:'cafe',n:'Cafe and restaurant',k:'Cafe',biz:'cafe or restaurant',word:'CAFES',side:'l',c:'#6F3A1F',t:P,d:'#FFE3EA',e:'#FFB8CB',alt:'Head shaped like a coffee cup, with a handle, a spoon and steam',
 h:"Everyone's hungry. Nobody's shouting.",p:'Orders go from the table to the kitchen to the bill without anyone running across the floor.',
 dh:"Today's menu",dp:'Tap a few dishes and watch them land on the bill for table 4.',
 gh:"What's on the menu for you",f:[['QR ordering','Guests scan, order and pay from the table. The same menu works for takeaway.'],['Kitchen queue','Orders arrive in sequence with notes such as less spicy or no onion.'],['Split and merge bills','Six friends, six payments. Or two tables on one bill.'],['Stock by recipe','Each dosa sold takes its batter out of stock, so you know when to reorder.'],['Regulars and points','Know who comes every Sunday and give them a reason to keep coming.'],['Zero-chaos closing','Cash, UPI and card totals are ready when the shutter comes down.']],
 sh:'Front of house, back of house',sp:'Waiters, QR orders and the kitchen share one queue. A dish moves from new to cooking to ready, and the floor sees it straight away.'},
{id:'turf',n:'Turf and sports',k:'Turf',biz:'turf or sports club',word:'TURFS',side:'r',c:'#F2601F',t:'#1C0D05',d:'#FFE9DD',e:'#FFD23F',alt:'Open head with a football resting in it',
 h:'Full squad, full payment.',p:'Every player gets a payment link, so the captain stops chasing.',
 dh:'Score, and one more pays up',dp:'Pick a side and take the penalty. Every goal gets one more teammate to pay.',
 gh:'The starting six',f:[['Hourly slots','Cricket, football or box nets, each with its own hours and price.'],['Advance to confirm','No advance, no slot. It goes back on sale by itself.'],['Split payments','One link per player, and you see who still owes.'],['Weekly regulars','Hold every Thursday at 8 pm for the same team.'],['Rain plan','Shift a washed-out game and message both teams at once.'],['Academy batches','Student attendance, monthly fees and coach timings.']],
 sh:'The ground, sold hour by hour',sp:'Bookings from calls, WhatsApp and your website share one calendar. When an advance is late, the slot opens up again on its own.'},
{id:'hotel',n:'Hotel',k:'Hotel',biz:'hotel',word:'HOTELS',side:'l',c:'#0E6672',t:P,d:'#DFF3F3',e:'#FF9A7F',alt:'Head with a reception bell in place of its top',
 h:'Check in, lights on.',p:'Rooms, guests, housekeeping and bills, all seen from the front desk.',
 dh:'Run the front desk',dp:'Tap a window. The first tap checks a guest in, the next checks them out, and the last one marks the room clean.',
 gh:'Hung on every door',f:[['Room board',"See each floor at a glance, with today's arrivals and departures."],['Quick check-in','Guest details and ID are saved, so a second visit takes a minute.'],['One bill per stay','Room, food, laundry and extras add up in one place.'],['Housekeeping list','Staff mark rooms clean from their phone and the desk knows.'],['Direct bookings','Take bookings on your own website and WhatsApp.'],['Season pricing','Set weekend, wedding and festival rates ahead of time.']],
 sh:'A front desk that remembers',sp:'Occupied, free and waiting to be cleaned, floor by floor. Tap a room for the guest, the dates and the running bill.'},
{id:'gym',n:'Gym',k:'Gym',biz:'gym',word:'FITNESS',side:'r',c:'#D21808',t:P,d:'#ECEDEE',e:'#FFC400',alt:'Open head with a loaded barbell resting across it',
 h:'Never skip renewal day.',p:'Plans, attendance, trainers and dues in one place, with reminders that go out before a plan ends.',
 dh:'Sell a plan, load the bar',dp:'Longer plans weigh more.',
 gh:'Heavy lifting, done',f:[['Renewals','Members get a reminder before the plan ends, not a week after.'],['Attendance','QR or phone number at the door. No register, no queue.'],['Trainers','Personal training sessions, batches and commission in one schedule.'],['Dues','See who has paid part of the fee and send the balance link.'],['Freeze','Pause a plan for travel or injury, and the end date moves by itself.'],['Progress',"Weight, measurements and workout plans on the member's profile."]],
 sh:'Know who showed up',sp:'Attendance by hour shows when to add a trainer and when to run an offer. Plans about to end are listed before they lapse.'},
{id:'salon',n:'Salon and spa',k:'Salon',biz:'salon or spa',word:'SALONS',side:'l',c:'#5B2BBF',t:P,d:'#EFE8FF',e:'#FF8DBB',alt:'Head with a big round crown of curls and a pair of scissors stuck in it',
 h:'Remember every head of hair.',p:'Client history, chairs, commission and packages, ready before the client sits down.',
 dh:"Riya's next look",dp:'Pick a colour and a cut. Her client card keeps the details for next time.',
 gh:'Glow-up for the whole salon',f:[['Client history','Colour mix, preferences and products from every visit.'],['Chair calendar','Clients pick a stylist and a free time from WhatsApp.'],['Come-back reminders','A nudge when roots, nails or a facial are due.'],['Stylist commission','Worked out from the bills as they close.'],['Packages','Six facials bought, four left. Everybody can see it.'],['Retail shelf','Shampoo and serum stock, sold on the same bill.']],
 sh:'Every chair, back to back',sp:'Each service blocks the time it really takes, so a hair colour never runs into the next haircut.'},
{id:'banquet',n:'Banquet hall',k:'Banquet hall',biz:'banquet hall',word:'BANQUETS',side:'r',c:'#C20E5B',t:P,d:'#FFE9F1',e:'#FFB03A',alt:'Open head with a small striped wedding mandap standing on it',
 h:'Big fat wedding, one neat quote.',p:'Dates, quotes, payments and vendors for every function, so no family is forgotten and no date is promised twice.',
 dh:'Fill the hall',dp:'Slide the guest list, pick a menu and watch the quote add up.',
 gh:'You are cordially invited to relax',f:[['Date holds','Keep a date for a family until the advance arrives, then lock it.'],['Quotes in minutes','Hall, plates, décor and extras, sent as a clean PDF.'],['Payment schedule','Advance, second payment and balance, each with a reminder.'],['Function sheet','Haldi at 10, baraat at 7. Staff get timings, menu and headcount.'],['Vendors','Caterer, florist, DJ and tent, with what you owe each one.'],['Enquiries','Every call and visit is saved, so no family is forgotten.']],
 sh:'One date, one family',sp:'Booked, on hold or open, for the whole season. A hold runs out by itself if the advance does not arrive.'},
{id:'library',n:'Library',k:'Library',biz:'library',word:'LIBRARY',side:'l',c:'#1D2146',t:P,d:'#E8EAF8',e:'#FFCF5C',alt:'Head with a stack of books on it and an open book on top',
 h:'Quiet hall, full seats.',p:'Seats, shifts, fees and lockers for your study library, without a register.',
 dh:'Fill the evening',dp:'Tap a desk to give someone the seat. Their lamp comes on.',
 gh:'Filed under "sorted"',f:[['Seat map','Morning, evening and full-day seats on one plan.'],['Monthly fees','Dues by student, with a WhatsApp reminder before the date.'],['Attendance','Students check in by QR. Parents can be told if you wish.'],['Lockers','Who has which key, and until when.'],['Books','Issued, returned and overdue, searchable by title.'],['Waiting list','When a seat opens, the next student hears about it first.']],
 sh:'Fifty seats, three shifts',sp:'Each seat can be sold for the morning, evening or full day. See the gaps in every shift and fill them.'}
];

/* one small drawing per business, used as an icon tile */
const st=(c,w=6)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const pic={
 snooker:s=>`<circle cx="35" cy="64" r="15" fill="${s.e}"/><circle cx="66" cy="64" r="15" fill="${P}"/><circle cx="50.500" cy="37" r="15" fill="#E5383B"/><g fill="${P}"><circle cx="30" cy="58" r="3.500"/><circle cx="46" cy="31" r="3.500"/></g>`,
 cafe:s=>`<path d="M24 45h45v14a19 19 0 0 1-19 19h-7a19 19 0 0 1-19-19Z" fill="${P}"/><path d="M69 50h4a8 8 0 0 1 0 17h-6" ${st(P)}/><path d="M37 36q-5-6 0-13M52 36q-5-6 0-13" ${st(s.e,5)}/>`,
 turf:s=>`<circle cx="50" cy="50" r="29" fill="${P}"/><path d="M50 37l12 9-5 14H43l-5-14Z" fill="${K}"/><path d="M50 37V22M62 46l14-5M57 60l9 12M43 60l-9 12M38 46l-14-5" stroke="${K}" stroke-width="4"/>`,
 hotel:s=>`<path d="M22 65a28 28 0 0 1 56 0Z" fill="${s.e}"/><rect x="17" y="66" width="66" height="9" rx="3" fill="${P}"/><rect x="45.500" y="24" width="9" height="12" rx="3" fill="${P}"/>`,
 gym:s=>`<path d="M14 50h72" ${st(P)}/><rect x="26" y="26" width="12" height="48" rx="3" fill="${s.e}"/><rect x="62" y="26" width="12" height="48" rx="3" fill="${s.e}"/>`,
 salon:s=>`<path d="M31 21l27 41M69 21L42 62" ${st(P,7)}/><circle cx="36" cy="70" r="9" ${st(s.e)}/><circle cx="64" cy="70" r="9" ${st(s.e)}/>`,
 banquet:s=>`<path d="M50 17c-4 10-25 14-25 29h50c0-15-21-19-25-29Z" fill="${s.e}"/><path d="M20 49h60v7H20ZM26 56h6v20h-6ZM47 56h6v20h-6ZM68 56h6v20h-6ZM18 76h64v6H18Z" fill="${P}"/>`,
 library:s=>`<path d="M50 34c-9-7-19-8-30-7v43c11-1 21 0 30 7 9-7 19-8 30-7V27c-11-1-21 0-30 7Z" fill="${P}"/><path d="M50 36v38" stroke="${s.c}" stroke-width="4"/><path d="M29 41q7 0 13 4M29 53q7 0 13 4M58 45q6-4 13-4M58 57q6-4 13-4" ${st(s.c,3.500)}/>`};
TM.tile=s=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="-4" y="-4" width="108" height="108" rx="27" fill="${P}"/><rect width="100" height="100" rx="23" fill="${s.c}"/>${pic[s.id](s)}</svg>`;

/* ---------- the eight demos. Each returns a function that stops it ---------- */
const stat=(id,l)=>`<div><b id="${id}"></b>${l}</div>`;
const D=TM.demo={
snooker:{html:`<div class="tablewrap"><canvas id="tb" width="1240" height="620" role="img" aria-label="Snooker table you can play. Drag back from the white ball, or use the Random shot button."></canvas></div>
 <div class="stats">${stat('s1','played on table 2')}${stat('s2','at ₹200 an hour')}${stat('s3','your break')}<button class="btn alt" type="button" id="rs">Random shot</button></div><p class="fine">Demo clock: one second here is one minute at the table.</p>`,
 init(q,env){
  const cv=q('#tb'),g=cv.getContext('2d'),W=1240,H=620,E=54,r=19,pk=[[E,E],[W/2,E-8],[W-E,E],[E,H-E],[W/2,H-E+8],[W-E,H-E]];
  let bs,min=47,brk=0,aim=null,id=0,alive=true;
  const rack=()=>{bs=[[330,310,P,0],[830,310,'#E5383B',1],[866,289,'#E5383B',1],[866,331,'#E5383B',1],[902,268,'#E5383B',1],[902,310,'#E5383B',1],[902,352,'#E5383B',1],[620,310,'#2451F0',5],[790,310,'#FF8FB4',6],[1070,310,'#15181d',7],[330,200,'#FFD23F',2]].map(b=>({x:b[0],y:b[1],c:b[2],p:b[3],vx:0,vy:0}))};
  const draw=()=>{g.fillStyle='#4a2814';g.fillRect(0,0,W,H);g.fillStyle='#17966a';g.fillRect(E-16,E-16,W-2*E+32,H-2*E+32);g.strokeStyle='#0d7f57';g.lineWidth=8;g.strokeRect(E-12,E-12,W-2*E+24,H-2*E+24);
   g.strokeStyle='rgba(255,253,241,.55)';g.lineWidth=3;g.beginPath();g.moveTo(330,E-8);g.lineTo(330,H-E+8);g.stroke();g.beginPath();g.arc(330,310,90,Math.PI/2,Math.PI*1.5);g.stroke();
   g.fillStyle='#0b0d10';for(const p of pk){g.beginPath();g.arc(p[0],p[1],29,0,7);g.fill()}
   if(aim){const b=bs[0],dx=b.x-aim.x,dy=b.y-aim.y,d=Math.hypot(dx,dy)||1,f=Math.min(d,230);g.setLineDash([4,14]);g.lineCap='round';g.strokeStyle=P;g.lineWidth=5;g.beginPath();g.moveTo(b.x+dx/d*30,b.y+dy/d*30);g.lineTo(b.x+dx/d*(60+f*1.7),b.y+dy/d*(60+f*1.7));g.stroke();g.setLineDash([]);g.strokeStyle='#efc893';g.lineWidth=12;g.beginPath();g.moveTo(b.x-dx/d*(26+f*.5),b.y-dy/d*(26+f*.5));g.lineTo(b.x-dx/d*(430+f*.5),b.y-dy/d*(430+f*.5));g.stroke()}
   for(const b of bs){if(b.off)continue;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(b.x+5,b.y+7,r,0,7);g.fill();g.fillStyle=b.c;g.beginPath();g.arc(b.x,b.y,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(b.x-6,b.y-7,4,0,7);g.fill()}};
  const step=()=>{let mv=0;for(let k=0;k<5;k++){for(const b of bs){if(b.off)continue;b.x+=b.vx/5;b.y+=b.vy/5;b.vx*=.9972;b.vy*=.9972;
     if(pk.some(p=>Math.hypot(b.x-p[0],b.y-p[1])<30)){if(b.p){b.off=1;brk+=b.p}else{b.x=330;b.y=310;b.vx=b.vy=0;brk=0}nums();continue}
     if(b.x<E+r-14){b.x=E+r-14;b.vx=Math.abs(b.vx)*.86}if(b.x>W-E-r+14){b.x=W-E-r+14;b.vx=-Math.abs(b.vx)*.86}if(b.y<E+r-14){b.y=E+r-14;b.vy=Math.abs(b.vy)*.86}if(b.y>H-E-r+14){b.y=H-E-r+14;b.vy=-Math.abs(b.vy)*.86}}
    for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j];if(a.off||b.off)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=2*r-d;if(m<=0)continue;const nx=dx/d,ny=dy/d,v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;a.x-=nx*m/2;a.y-=ny*m/2;b.x+=nx*m/2;b.y+=ny*m/2;if(v<0){const z=-v*.97;a.vx-=z*nx;a.vy-=z*ny;b.vx+=z*nx;b.vy+=z*ny}}}
   for(const b of bs){const s=Math.hypot(b.vx,b.vy);if(s<.12)b.vx=b.vy=0;else if(!b.off)mv=1}return mv};
  const loop=()=>{id=0;if(!alive)return;const mv=step();if(!mv&&bs.slice(1).every(b=>b.off))rack();draw();if(mv||aim)id=requestAnimationFrame(loop)};
  const go=()=>{if(!id)id=requestAnimationFrame(loop)};
  const nums=()=>{q('#s1').textContent=(min/60|0)+':'+String(min%60).padStart(2,'0');q('#s2').textContent=inr(min/60*200);q('#s3').textContent=brk};
  const at=e=>{const c=cv.getBoundingClientRect();return{x:(e.clientX-c.left)/c.width*W,y:(e.clientY-c.top)/c.height*H}},busy=()=>bs.some(b=>!b.off&&(b.vx||b.vy));
  const hit=(dx,dy,f)=>{const d=Math.hypot(dx,dy)||1;bs[0].vx=dx/d*f;bs[0].vy=dy/d*f;go()};
  cv.onpointerdown=e=>{if(busy())return;const p=at(e);if(Math.hypot(p.x-bs[0].x,p.y-bs[0].y)>120)return;cv.setPointerCapture(e.pointerId);aim=p;go()};
  cv.onpointermove=e=>{if(aim)aim=at(e)};
  cv.onpointerup=()=>{if(!aim)return;const b=bs[0],dx=b.x-aim.x,dy=b.y-aim.y,d=Math.hypot(dx,dy);aim=null;d>14?hit(dx,dy,Math.min(d,230)*.17):go()};cv.onpointercancel=()=>{aim=null};
  q('#rs').onclick=()=>{if(busy())return;const t=bs.slice(1).filter(b=>!b.off),o=t[Math.random()*t.length|0];hit(o.x-bs[0].x,o.y-bs[0].y+(Math.random()-.5)*30,26+Math.random()*10)};
  rack();draw();nums();const iv=setInterval(()=>{if(env.still()||document.hidden)return;min++;nums()},1000);return()=>{alive=false;clearInterval(iv)}}},

cafe:{html:`<div class="two"><div class="dishes" id="mi"></div><div class="slip" id="sl"><h3>Table 4</h3><ul id="ol"></ul><p class="tot"><span>Total</span><b id="ot"></b></p><button class="btn" type="button" id="py">Pay by UPI</button><span class="stamp" id="stp" hidden>Paid</span></div></div>`,
 init(q){const M=[['Masala dosa',120],['Veg thali',180],['Masala fries',110],['Cold coffee',90],['Mango lassi',70],['Brownie',130]];let o=[0,3],paid=false,t=0;
  q('#mi').innerHTML=M.map((m,i)=>`<button type="button" data-i="${i}"><span>${m[0]}</span><b>${inr(m[1])}</b></button>`).join('');
  const draw=last=>{const n={};o.forEach(i=>n[i]=(n[i]||0)+1);q('#ol').innerHTML=Object.keys(n).map(i=>`<li${+i===last?' class="new"':''}><span>${n[i]} × ${M[i][0]}</span><b>${inr(n[i]*M[i][1])}</b></li>`).join('')||'<li>Nothing ordered yet</li>';q('#ot').textContent=inr(o.reduce((a,i)=>a+M[i][1],0));q('#stp').hidden=!paid;q('#py').textContent=paid?'Start a new bill':'Pay by UPI'};
  q('#mi').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(paid){o=[];paid=false}o.push(+b.dataset.i);draw(+b.dataset.i)};
  q('#py').onclick=()=>{if(paid){o=[];paid=false}else if(o.length)paid=true;draw()};draw();return()=>clearTimeout(t)}},

turf:{html:`<svg id="goal" viewBox="0 0 900 420" role="img" aria-label="Penalty shoot-out"><rect x="-900" y="330" width="2700" height="90" fill="#1f8a4d"/><path d="M-900 332h2700M120 420l70-88M780 420l-70-88" stroke="${P}" stroke-width="5" fill="none"/>
  <g stroke="${P}" stroke-opacity=".38" stroke-width="2.500">${R(17,i=>`<path d="M${210+i*30} 70V330"/>`)}${R(9,i=>`<path d="M210 ${70+i*31}H690"/>`)}</g><path d="M205 332V66H695V332" stroke="${P}" stroke-width="12" fill="none" stroke-linejoin="round"/>
  <g id="kp"><g fill="${K}"><rect x="-24" y="-118" width="48" height="66" rx="16"/><rect x="-21" y="-60" width="17" height="60" rx="7"/><rect x="4" y="-60" width="17" height="60" rx="7"/><circle cy="-140" r="19"/></g><path d="M-20-106L-62-140M20-106L62-140" stroke="${K}" stroke-width="15" stroke-linecap="round"/><circle cx="-65" cy="-143" r="11" fill="#FFD23F"/><circle cx="65" cy="-143" r="11" fill="#FFD23F"/></g>
  <g id="bl"><circle r="27" fill="${P}" stroke="${K}" stroke-width="4"/><path d="M0-11L11-3 7 10H-7L-11-3Z" fill="${K}"/><path d="M0-11V-26M11-3l14-5M7 10l9 12M-7 10l-9 12M-11-3l-14-5" stroke="${K}" stroke-width="4"/></g></svg>
  <div class="squad" id="sq" aria-hidden="true"></div><div class="stats">${stat('t1','goals scored')}${stat('t2','players paid')}${stat('t3','of ₹1,200 collected')}<div class="keys" role="group" aria-label="Pick a side"><button class="btn alt" type="button" data-d="0">Left</button><button class="btn alt" type="button" data-d="1">Middle</button><button class="btn alt" type="button" data-d="2">Right</button></div></div><p class="fine" id="tm" aria-live="polite">Pick a side to shoot.</p>`,
 init(q,env){let paid=4,goals=0,shots=0,busy=false,id=0,ts=[];const X=[285,450,615],B=q('#bl'),G=q('#kp');
  const put=(x,y,s,r)=>B.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${s})`),keep=(x,y,r)=>G.setAttribute('transform',`translate(${x} ${y}) rotate(${r})`);
  const nums=()=>{q('#t1').textContent=`${goals} of ${shots}`;q('#t2').textContent=`${paid} of 10`;q('#t3').textContent=inr(paid*120);q('#sq').innerHTML=R(10,i=>`<i class="${i<paid?'on':''}"></i>`)};
  const rest=()=>{put(450,384,1.150,0);keep(450,330,0);busy=false};
  const shoot=d=>{if(busy)return;busy=true;if(paid>=10){paid=4;goals=0;shots=0}let k=Math.random()*3|0;if(k===d&&Math.random()<.45)k=(d+1)%3;const save=k===d,hy=save?230:120+Math.random()*60,T0=performance.now();shots++;
   const f=now=>{const u=env.still()?1:Math.min(1,(now-T0)/520),e=1-(1-u)**2;put(450+(X[d]-450)*e,384+(hy-384)*e-Math.sin(u*Math.PI)*30,1.150-.5*e,(d-1)*400*e+u*200);const v=Math.min(1,u*1.2);keep(450+(X[k]-450)*.82*v,330-(k===1?14:46)*Math.sin(v*Math.PI/1.6),(k-1)*66*v);if(u<1){id=requestAnimationFrame(f);return}
    if(!save){goals++;paid=Math.min(10,paid+1)}q('#tm').textContent=save?'Saved. Try the other side.':paid>=10?'Goal! The whole squad has paid. Shoot again to start a new match.':'Goal! One more player has paid.';nums();ts.push(setTimeout(rest,env.still()?400:850))};id=requestAnimationFrame(f)};
  q('.keys').onclick=e=>{const b=e.target.closest('button');if(b)shoot(+b.dataset.d)};q('#goal').onclick=e=>{const c=q('#goal').getBoundingClientRect(),x=(e.clientX-c.left)/c.width;shoot(x<.42?0:x>.58?2:1)};
  rest();nums();return()=>{cancelAnimationFrame(id);ts.forEach(clearTimeout)}}},

hotel:{html:`<div class="two wide"><div class="bld" id="bd"><div class="sign">HOTEL</div><div class="rooms" id="rm"></div><div class="door"></div></div><div><div class="keys" role="group" aria-label="Time of day"><button class="btn alt" type="button" id="dy" aria-pressed="false">Day</button><button class="btn alt" type="button" id="nt" aria-pressed="true">Night</button></div><div class="stats col">${stat('h1','occupied')}${stat('h2','free now')}${stat('h3','to clean')}</div></div></div>`,
 init(q){const s=[...'ofoocofofoocoffoofoc'],N={o:'f',f:'o',c:'f'},L={o:'occupied',f:'free',c:'to clean'};const next=c=>c==='f'?'o':c==='o'?'c':'f';const no=i=>(4-(i/5|0))*100+i%5+1;
  q('#rm').innerHTML=s.map((_,i)=>`<button type="button" data-i="${i}"><span>${no(i)}</span></button>`).join('');const b=[...q('#rm').children];
  const draw=()=>{b.forEach((e,i)=>{e.className=s[i];e.setAttribute('aria-label',`Room ${no(i)}, ${L[s[i]]}`)});[['#h1','o'],['#h2','f'],['#h3','c']].forEach(([a,c])=>{q(a).textContent=s.filter(x=>x===c).length})};
  q('#rm').onclick=e=>{const t=e.target.closest('button');if(t){s[t.dataset.i]=next(s[t.dataset.i]);draw()}};
  const tm=n=>{q('.try').classList.toggle('day',!n);q('#dy').setAttribute('aria-pressed',!n);q('#nt').setAttribute('aria-pressed',n)};q('#dy').onclick=()=>tm(false);q('#nt').onclick=()=>tm(true);draw();return()=>{}}},

gym:{html:`<svg id="bar" viewBox="0 0 1200 330" role="img" aria-label="Barbell loaded with the plans sold"><path d="M20 165H1180" stroke="${P}" stroke-width="16" stroke-linecap="round"/><path d="M400 165H800" stroke="${K}" stroke-opacity=".35" stroke-width="16"/><rect x="352" y="138" width="22" height="54" rx="4" fill="${P}"/><rect x="826" y="138" width="22" height="54" rx="4" fill="${P}"/><g id="pl"></g></svg>
  <div class="stats">${stat('g1','on the bar')}${stat('g2','plans sold')}${stat('g3','collected')}<div class="keys" id="ps"><button class="btn alt" type="button" data-p="0">Monthly, ₹1,500</button><button class="btn alt" type="button" data-p="1">Quarterly, ₹4,000</button><button class="btn alt" type="button" data-p="2">Yearly, ₹14,000</button></div></div>`,
 init(q){const T=[[15,1500,190,30,'#FFC400',K],[20,4000,240,38,'#2451F0',P],[25,14000,290,46,K,P]];let on=[],n=2,c=18000;
  const draw=fresh=>{let x=0;q('#pl').innerHTML=on.map((p,i)=>{const t=T[p],w=t[3],a=x;x+=w+5;return[1,-1].map(s=>{const cx=600+s*(252+a+w/2);return`<g class="${fresh&&i===on.length-1?'slide'+(s>0?' rt':''):''}"><rect x="${cx-w/2}" y="${165-t[2]/2}" width="${w}" height="${t[2]}" rx="9" fill="${t[4]}"/><text x="${cx}" y="172" text-anchor="middle" transform="rotate(-90 ${cx} 165)" fill="${t[5]}">${t[0]}</text></g>`}).join('')}).join('');
   q('#g1').textContent=20+2*on.reduce((a,p)=>a+T[p][0],0)+' kg';q('#g2').textContent=n;q('#g3').textContent=inr(c)};
  q('#ps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=+b.dataset.p;if(on.length>=6)on=[];on.push(p);n++;c+=T[p][1];draw(true)};on=[2,1];draw();return()=>{}}},

salon:{html:`<div class="two"><div class="wig"><img src="assets/salon-base.webp" alt="" width="1147" height="1275"><div class="hr" id="hr"><img src="assets/salon-obj.webp" alt="" width="1147" height="1275"><i id="dye"></i></div></div><div><p class="lbl">Pick a colour</p><div class="sw" id="sw"></div><p class="lbl">Pick a cut</p><div class="keys" id="cuts"></div><dl class="card"><div><dt>Colour</dt><dd id="c1"></dd></div><div><dt>Cut</dt><dd id="c2"></dd></div><div><dt>Bill</dt><dd id="c3"></dd></div><div><dt>Reminder</dt><dd id="c4"></dd></div></dl></div></div>`,
 init(q){const C=[['Cherry red','#e0223f',3200],['Jet black','#5a5f6b',1800],['Copper','#f07a35',3000],['Bubblegum','#ff6fae',3800],['Ocean blue','#3f86ff',3800],['Honey blonde','#f6bf4a',3500]],T=[['Long layers',900,8,1.120,1.060],['Bob',700,6,.96,.9],['Short crop',500,4,.80,.70]];let c=3,k=0;
  q('#sw').innerHTML=C.map((x,i)=>`<button type="button" data-i="${i}" style="--h:${x[1]}" aria-label="${x[0]}"></button>`).join('');q('#cuts').innerHTML=T.map((x,i)=>`<button class="btn alt" type="button" data-i="${i}">${x[0]}</button>`).join('');
  const draw=()=>{[...q('#sw').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===c));[...q('#cuts').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k));q('#dye').style.background=C[c][1];q('#hr').style.transform=`scale(${T[k][3]},${T[k][4]})`;const d=new Date;d.setDate(d.getDate()+T[k][2]*7);q('#c1').textContent=C[c][0];q('#c2').textContent=T[k][0];q('#c3').textContent=inr(C[c][2]+T[k][1]);q('#c4').textContent=d.toLocaleDateString('en-IN',{day:'numeric',month:'long'})+', on WhatsApp'};
  q('#sw').onclick=e=>{const b=e.target.closest('button');if(b){c=+b.dataset.i;draw()}};q('#cuts').onclick=e=>{const b=e.target.closest('button');if(b){k=+b.dataset.i;draw()}};draw();return()=>{}}},

banquet:{html:`<div class="two wide"><div><svg id="hall" viewBox="0 0 760 520" role="img" aria-label="Seating plan of the hall"></svg><p class="fine">Each dot is five guests.</p></div><div><label class="sl" for="gr"><span>Guests</span><output id="go" for="gr"></output></label><input type="range" id="gr" min="100" max="1000" step="50" value="400"><div class="keys" id="mn" role="group" aria-label="Menu"></div><dl class="card"><div><dt>Hall and lawn</dt><dd>₹80,000</dd></div><div><dt id="q0"></dt><dd id="q1"></dd></div><div><dt>Flowers and lights</dt><dd>₹60,000</dd></div><div class="big"><dt>Total</dt><dd id="q2"></dd></div><div><dt>25% advance to book</dt><dd id="q3"></dd></div></dl></div></div>`,
 init(q){const M=[['Classic veg',650],['Royal veg',850],['Veg and non-veg',1050]];let m=1;const S=[];for(let r=0;r<5;r++)for(let c=0;c<5;c++){const x=92+c*144,y=150+r*78;for(let j=0;j<8;j++)S.push([x+37*Math.cos(j*.785),y+27*Math.sin(j*.785),x,y,j])}
  q('#hall').innerHTML=`<rect x="4" y="4" width="752" height="512" rx="10" fill="none" stroke="${P}" stroke-width="4"/><rect x="250" y="24" width="260" height="62" rx="6" fill="#FFB03A"/><text x="380" y="63" text-anchor="middle" fill="${K}">Stage</text>`+S.filter(s=>!s[4]).map(s=>`<ellipse cx="${s[2]}" cy="${s[3]}" rx="21" ry="14" fill="${P}" fill-opacity=".25"/>`).join('')+S.map((s,i)=>`<circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="9" style="--w:${(i%40)*6}ms"/>`).join('');
  const dots=[...q('#hall').querySelectorAll('circle')],ord=dots.map((_,i)=>i);q('#mn').innerHTML=M.map((x,i)=>`<button class="btn alt" type="button" data-i="${i}">${x[0]}, ${inr(x[1])}</button>`).join('');
  const draw=()=>{const g=+q('#gr').value,f=g*M[m][1],t=140000+f;q('#go').textContent=g;q('#q0').textContent=`${g} plates at ${inr(M[m][1])}`;q('#q1').textContent=inr(f);q('#q2').textContent=inr(t);q('#q3').textContent=inr(t/4);ord.forEach((d,i)=>dots[d].classList.toggle('on',i<g/5));[...q('#mn').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===m))};
  q('#gr').oninput=draw;q('#mn').onclick=e=>{const b=e.target.closest('button');if(b){m=+b.dataset.i;draw()}};draw();return()=>{}}},

library:{html:`<div class="keys" id="sf" role="group" aria-label="Shift"></div><div class="desks" id="dk"></div><div class="stats">${stat('l1','seats taken here')}${stat('l2','free this shift')}${stat('l3','monthly fees from these seats')}</div>`,
 init(q){const F=[['Morning',700,'11010110'],['Evening',800,'11101111'],['Night',600,'01011010']],s=F.map(f=>[...f[2]].map(Number));let c=2;q('#sf').innerHTML=F.map((f,i)=>`<button class="btn alt" type="button" data-i="${i}">${f[0]}</button>`).join('');
  q('#dk').innerHTML=R(8,i=>`<button type="button" data-i="${i}"><svg viewBox="0 0 200 190" aria-hidden="true"><path class="glow" d="M78 62L22 146H178L122 62Z"/><path d="M100 146V60" stroke="#C98B2B" stroke-width="7"/><path class="shade" d="M70 64a30 26 0 0 1 60 0Z"/><rect x="82" y="138" width="36" height="8" rx="4" fill="#C98B2B"/><g class="who"><circle cx="100" cy="96" r="15"/><path d="M72 146v-10a28 24 0 0 1 56 0v10Z"/></g><rect x="8" y="146" width="184" height="13" rx="3" fill="#A8703F"/><path d="M24 159v28M176 159v28" stroke="#A8703F" stroke-width="9"/></svg><span></span></button>`);const b=[...q('#dk').children];
  const draw=()=>{const n=s[c].filter(Boolean).length;[...q('#sf').children].forEach((e,i)=>e.setAttribute('aria-pressed',i===c));b.forEach((e,i)=>{e.className=s[c][i]?'on':'';e.lastChild.textContent=`Seat ${i+1}, ${s[c][i]?'taken':'free'}`});q('#l1').textContent=n+' of 8';q('#l2').textContent=8-n;q('#l3').textContent=inr(n*F[c][1])};
  q('#dk').onclick=e=>{const t=e.target.closest('button');if(t){s[c][t.dataset.i]^=1;draw()}};q('#sf').onclick=e=>{const t=e.target.closest('button');if(t){c=+t.dataset.i;draw()}};draw();return()=>{}}}
};

/* ---------- page templates ---------- */
const lay=(id,layers,w,h,alt,late)=>`<div class="lay">${layers.map((l,i)=>`<img src="assets/${id}-${l}.webp" data-l="${id}-${l}" decoding="async"${late?' loading="lazy"':''} width="${w}" height="${h}" alt="${i?'':alt}">`).join('')}</div>`;
TM.layers=id=>id==='salon'?['base','obj','tool']:id==='nest'?['n0','n1','n2']:['base','obj'];
const hero=(o,art)=>`<section class="ph ${o.side}"><svg class="word" data-word="${o.word}" data-shape="${o.side}" aria-hidden="true"></svg><div class="pt"><h1>${o.sr?`<span class="sr">${o.sr}. </span>`:''}${o.h}</h1><p>${o.p}</p>${o.more||''}<p class="acts"><a class="btn" href="#demo">Book a demo</a>${o.link?`<a class="link" href="${o.link[0]}">${o.link[1]}</a>`:''}</p></div><div class="pa art">${art}</div></section>`;
const BL='#1046A0';
TM.page=id=>{
 const i=TM.S.findIndex(s=>s.id===id);
 if(i>=0){const s=TM.S[i];return{title:s.n+' software | Tecto Mark',d:s.p+' Try the demo and see how Tecto Mark works.',s,html:
  hero({...s,sr:s.n+' software',link:['#try','Try it now']},lay(id,TM.layers(id),1147,1275,s.alt))+
  `<section class="try" id="trybox"><div class="in"><div class="hd"><h2>${s.dh}</h2><p>${s.dp}</p></div><div class="dm dm-${id}">${D[id].html}</div></div></section>
  <section class="get"><div class="in"><h2>${s.gh}</h2><div class="six">${s.f.map(f=>`<article><h3>${f[0]}</h3><p>${f[1]}</p></article>`).join('')}</div></div></section>
  <section class="ps"><div class="in"><div><h2>${s.sh}</h2><p>${s.sp}</p></div><div>${TM.screen(i)}</div></div></section>`,init:D[id].init}}
 const brand={c:BL,t:P,d:'#E4ECF6',e:'#FF8A5B'};
 if(id==='about')return{title:'About | Tecto Mark',d:'Tecto Mark is the team behind the software, websites and marketing that local businesses run on. One team that builds, promotes and grows your business.',s:brand,html:hero({word:'ABOUT US',side:'r',h:'We build, promote and grow your business.',p:'Tecto Mark is the team behind the software, websites and marketing that local businesses run on.',link:['#work','How we work']},lay('nest',TM.layers('nest'),1147,1402,'Three heads, each standing inside the open top of the one below'))+
  `<section class="saying"><div class="in"><p id="say">A local business shouldn't need five different people for its software, website, WhatsApp, Instagram and ads.</p><div class="facts"><p>So we do all of it. Tecto Mark builds the screen at your counter, the website your customers find and the posts that bring them in, and keeps the three working together.</p><dl><div><dt>Started</dt><dd>2024</dd></div><div><dt>We make</dt><dd>Counter software, websites, WhatsApp automation, social media, ads</dd></div></dl></div></div></section>
  <section class="bpg">${[['BUILD','slices',['s4','s3','s2','s1','bill'],1275,1530,'Counter software and websites, made around how your place already runs.','#1046A0',P],['PROMOTE','shout',['base','mega'],1530,1275,'Reels, posts and ads put your place in front of the people who live and work nearby.','#FFB8CB','#5A0F22'],['GROW','talk',['a','b','m1','m2'],1700,1275,'WhatsApp replies and reminders bring customers back, and clear reports show you what worked.','#0A6B48',P]].map(b=>`<article style="--c:${b[6]};--t:${b[7]}"><h2><span class="sr">${b[0].toLowerCase()}</span><svg class="word" data-word="${b[0]}" aria-hidden="true"></svg></h2><p>${b[5]}</p><div class="art">${lay(b[1],b[2],b[3],b[4],'',1)}</div></article>`).join('')}</section>
  <section class="get"><div class="in"><h2>Made for places like yours</h2><div class="biz8">${TM.S.map(s=>`<a href="#${s.id}">${TM.tile(s)}<span>${s.n}</span></a>`).join('')}</div></div></section>`};
 if(id==='work')return{title:'How we work | Tecto Mark',d:'One team for everything, software fitted to your counter, and replies from the people building it. What working with Tecto Mark is like.',s:{c:'#F2601F',t:'#1C0D05',d:'#FFE9DD',e:'#FFD23F'},html:hero({word:'HOW WE WORK',side:'l',h:'What working with us is like.',p:'One small team, close enough to your counter to know how it really runs.',link:['#about','About us']},lay('lid',['base','win','lid'],1275,1530,'Head with its top lifted off and a website window standing in the gap'))+
  `<section class="ways">${[['One team for everything','Your software, website and marketing come from the same people.','nest',['n0','n1','n2'],1147,1402,'#1046A0',P],['Your way of working comes first','We look at how your counter runs today and fit the software to it.','slices',['s4','s3','s2','s1','bill'],1275,1530,'#FFE3EA','#5A0F22'],['You talk to the people building it','Call or WhatsApp us, and the reply comes from the team doing the work.','phone',['base','obj'],1275,1275,'#0A6B48',P],['Numbers you can read','Sales, bookings and enquiries in plain figures, without the jargon.','talk',['a','b','m1','m2'],1700,1275,'#FFCF5C',K]].map((w,j)=>`<article style="--c:${w[6]};--t:${w[7]};--n:${j}"><div><h2>${w[0]}</h2><p>${w[1]}</p></div><div class="art">${lay(w[2],w[3],w[4],w[5],'',1)}</div></article>`).join('')}</section>`};
 return{title:'Contact and book a demo | Tecto Mark',d:'Call or WhatsApp Tecto Mark on 88400 46842, or book a demo of software, websites and marketing for your business.',s:brand,html:hero({word:'CONTACT',side:'r',h:'Slide into our DMs.',p:'Call or WhatsApp us, and the reply comes from the team doing the work.',more:TM.phones(),link:['mailto:tectomarksupport@gmail.com','tectomarksupport@gmail.com']},lay('phone',['base','obj'],1275,1275,'Head holding a telephone whose cord loops round into its open top'))};
};
TM.PAGES=[...TM.S.map(s=>s.id),'about','work','contact'];
TM.phones=()=>`<div class="phones">${[['88400 46842','918840046842'],['94578 13408','919457813408']].map(n=>`<div><b>${n[0]}</b><a href="tel:+${n[1]}" aria-label="Call ${n[0]}" title="Call">${TM.ic.phone}</a><a href="https://wa.me/${n[1]}" aria-label="WhatsApp ${n[0]}" title="WhatsApp">${TM.ic.wa}</a><button type="button" data-copy="+${n[1]}" aria-label="Copy ${n[0]}" title="Copy">${TM.ic.copy}</button></div>`).join('')}</div>`;
}
