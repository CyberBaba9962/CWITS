const API='http://127.0.0.1:8000';
const tools=[
['Merge PDF','Combine multiple PDF files into one document.','organize','merge','file-multi','Available'],['Split PDF','Extract selected pages into a new PDF.','organize','split','file-pages','Available'],['Organize PDF','Reorder all pages using a page sequence.','organize','organize','file-order','Available'],['Remove Pages','Remove selected pages from a PDF.','organize','remove','file-minus','Available'],['Extract Pages','Save selected pages into a separate PDF.','organize','extract','file-output','Available'],['JPG to PDF','Convert JPG and PNG images into a PDF.','convert','images-to-pdf','image','Available'],['Rotate PDF','Rotate all pages or selected pages.','edit','rotate','rotate','Available'],['Compress / Optimize PDF','Rewrite and optimize PDF content streams.','edit','compress','compress','Available*'],['Protect PDF','Encrypt a PDF with a password.','edit','protect','lock','Available'],['Unlock PDF','Remove password protection when you know the password.','edit','unlock','unlock','Available'],
['Scan to PDF','Use JPG to PDF with images from your scanner.','convert','images-to-pdf','scan','Available'],['Word to PDF','Convert DOCX files to PDF.','convert','external','word','Needs LibreOffice'],['Excel to PDF','Convert XLSX files to PDF.','convert','external','excel','Needs LibreOffice'],['PowerPoint to PDF','Convert PPTX files to PDF.','convert','external','slides','Needs LibreOffice'],['PDF to JPG','Export PDF pages as images.','convert','external','image','Needs PDF renderer'],['OCR PDF','Recognize text in scanned documents.','ai','external','scan','Needs OCR engine'],['AI Summarizer','Summarize documents using an AI provider.','ai','external','spark','Needs AI API'],['Translate PDF','Translate document text using an AI provider.','ai','external','translate','Needs AI API'],['PDF Q&A','Ask questions about a document.','ai','external','chat','Needs AI API'],['Sign / Redact PDF','Add signatures or permanently redact content.','edit','external','signature','Advanced module required']
];
const grid=document.getElementById('toolGrid'), panel=document.getElementById('toolPanel'), form=document.getElementById('toolForm'), fields=document.getElementById('toolFields'); let current=null;
function render(filter='all',query=''){grid.innerHTML='';tools.filter(t=>(filter==='all'||t[2]===filter)&&t[0].toLowerCase().includes(query.toLowerCase())).forEach(t=>{let card=document.createElement('article');card.className='tool-card';card.innerHTML=`<div class="tool-icon">${({merge:'▤',split:'⑂',organize:'▧',remove:'⊖',extract:'⇩','images-to-pdf':'▣',rotate:'↻',compress:'⇣',protect:'◇',unlock:'♧',external:'✦'}[t[3]]||'▤')}</div><span class="status ${t[5]==='Available'?'live':'planned'}">${t[5]}</span><h3>${t[0]}</h3><p>${t[1]}</p><button class="text-link">${t[3]==='external'?'View requirements':'Open tool'} <b>→</b></button>`;card.querySelector('button').onclick=()=>openTool(t);grid.appendChild(card)})}
function field(label,name,type='text',extra=''){return `<label class="tool-input">${label}<input name="${name}" type="${type}" ${extra} required></label>`}
function openTool(t){current=t;document.getElementById('panelTitle').textContent=t[0];document.getElementById('panelDesc').textContent=t[1];panel.hidden=false;fields.innerHTML='';if(t[3]==='external'){fields.innerHTML=`<p class="notice">This feature is not active in this ZIP. It needs an additional server component (such as LibreOffice, a PDF renderer, OCR engine or paid AI API). It is not presented as a working tool.</p>`;document.getElementById('runTool').disabled=true;}else{document.getElementById('runTool').disabled=false;let multi=t[3]==='merge'||t[3]==='images-to-pdf';fields.innerHTML=field(multi?(t[3]==='merge'?'Choose at least 2 PDF files':'Choose JPG/PNG images'):'Choose PDF file','file','file',`accept="${t[3]==='images-to-pdf'?'.jpg,.jpeg,.png,image/jpeg,image/png':'application/pdf,.pdf'}" ${multi?'multiple':''}`);if(['split','remove','extract'].includes(t[3]))fields.innerHTML+=field('Page numbers (example: 1,3-5)','pages','text','placeholder="1,3-5"');if(t[3]==='organize')fields.innerHTML+=field('New page order (include every page, e.g. 3,1,2)','order','text','placeholder="3,1,2"');if(t[3]==='rotate'){fields.innerHTML+=`<label class="tool-input">Rotation<select name="degrees"><option>90</option><option>180</option><option>270</option></select></label>`+field('Pages or all','pages','text','value="all"');}if(t[3]==='protect'||t[3]==='unlock')fields.innerHTML+=field('PDF password','password','password','minlength="4"');if(t[3]==='compress')fields.innerHTML+='<p class="notice">This optimizes PDF content streams; it does not guarantee image downsampling or a smaller file.</p>'; }panel.scrollIntoView({behavior:'smooth',block:'start'});}
document.getElementById('closePanel').onclick=()=>panel.hidden=true;
form.addEventListener('submit',async e=>{e.preventDefault();if(!current||current[3]==='external')return;let fd=new FormData(form),fileInput=form.querySelector('input[type=file]'),files=[...fileInput.files];if(!files.length){msg('Please select a file.',true);return}if(current[3]==='merge'&&files.length<2){msg('Select at least two PDF files.',true);return}if(files.some(f=>f.size>25*1024*1024)){msg('Each file must be 25 MB or smaller.',true);return}let op=current[3],url=op==='images-to-pdf'?`${API}/api/pdf/images-to-pdf`:`${API}/api/pdf/${op}`;if(op==='merge'||op==='images-to-pdf'){files.forEach(f=>fd.append('files',f));fd.delete('file')}else{fd.set('file',files[0])}if(op==='organize')fd.set('order',fd.get('order'));if(op==='rotate'&&!fd.get('pages'))fd.set('pages','all');msg('Processing…');let btn=document.getElementById('runTool');btn.disabled=true;try{let res=await fetch(url,{method:'POST',body:fd});if(!res.ok){let j=await res.json().catch(()=>({detail:'Processing failed'}));throw Error(j.detail||'Processing failed')}let blob=await res.blob(),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=blob.type==='application/pdf'?`${op==='merge'?'cwits-merged':'cwits-'+op}.pdf`:'cwits-result.pdf';a.click();URL.revokeObjectURL(u);msg('Done! Your processed PDF has been downloaded.')}catch(err){msg(err.message+' — check that the CWITS backend is running.',true)}finally{btn.disabled=false}});
function msg(s,error=false){let el=document.getElementById('toolMessage');el.textContent=s;el.style.color=error?'#c0392b':'#087c58'}
document.getElementById('toolSearch').addEventListener('input',e=>render(document.querySelector('#toolFilters .active').dataset.filter,e.target.value));document.querySelectorAll('#toolFilters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#toolFilters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');render(b.dataset.filter,document.getElementById('toolSearch').value)});render();
document.getElementById('menuToggle').onclick=()=>document.getElementById('mainNav').classList.toggle('open');document.getElementById('year').textContent=new Date().getFullYear();
document.getElementById('enquiryForm').addEventListener('submit',e=>{e.preventDefault();let d=new FormData(e.target),body=[...d.entries()].map(([k,v])=>`${k}: ${v}`).join('\n');location.href=`mailto:cyber9962@gmail.com?subject=${encodeURIComponent('CWITS Website Enquiry')}&body=${encodeURIComponent(body)}`});
document.getElementById('langToggle').onclick=()=>{let hi=document.documentElement.lang!=='hi';document.documentElement.lang=hi?'hi':'en';document.getElementById('langToggle').textContent=hi?'English':'हिन्दी';document.querySelector('.hero-copy h1').innerHTML=hi?'एक डिजिटल जगह।<br><em>अनगिनत संभावनाएँ।</em>':'One workspace.<br><em>Infinite possibilities.</em>';document.querySelector('.hero-copy p').textContent=hi?'PDF टूल्स, AI उत्पादकता और प्रोफेशनल वेबसाइट डेवलपमेंट — एक ही डिजिटल प्लेटफॉर्म पर।':'Powerful document utilities, practical AI experiences and professional websites — designed to make your everyday digital work simpler.'};


// CWITS browser voice studio (uses built-in browser speech APIs; no API key)
(() => {
  const text = document.getElementById('voiceText');
  const lang = document.getElementById('voiceSelect');
  const rate = document.getElementById('voiceRate');
  const speakStatus = document.getElementById('speakStatus');
  const dictationStatus = document.getElementById('dictationStatus');
  const speakBtn = document.getElementById('speakBtn');
  const stopSpeakBtn = document.getElementById('stopSpeakBtn');
  const startBtn = document.getElementById('startDictationBtn');
  const stopBtn = document.getElementById('stopDictationBtn');
  const output = document.getElementById('dictationText');
  if (!text || !('speechSynthesis' in window)) {
    if (speakStatus) speakStatus.textContent = 'Text-to-speech is not supported in this browser. Please use the latest Google Chrome or Microsoft Edge.';
  } else {
    speakBtn.addEventListener('click', () => {
      const value = text.value.trim();
      if (!value) { speakStatus.textContent = 'Please enter text first.'; return; }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(value);
      utterance.lang = lang.value;
      utterance.rate = Number(rate.value);
      const voices = window.speechSynthesis.getVoices();
      const matching = voices.find(v => v.lang.toLowerCase() === lang.value.toLowerCase())
        || voices.find(v => v.lang.toLowerCase().startsWith(lang.value.slice(0,2).toLowerCase()));
      if (matching) utterance.voice = matching;
      utterance.onstart = () => speakStatus.textContent = 'Speaking…';
      utterance.onend = () => speakStatus.textContent = 'Finished speaking.';
      utterance.onerror = () => speakStatus.textContent = 'Voice playback failed. Check your browser voice settings.';
      window.speechSynthesis.speak(utterance);
    });
    stopSpeakBtn.addEventListener('click', () => {
      window.speechSynthesis.cancel();
      speakStatus.textContent = 'Playback stopped.';
    });
  }
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  if (!SpeechRecognition) {
    if (dictationStatus) dictationStatus.textContent = 'Speech recognition is not supported here. Try current Google Chrome and allow microphone access.';
    startBtn.disabled = true;
  } else {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'hi-IN';
    lang.addEventListener('change', () => recognition.lang = lang.value);
    recognition.onstart = () => dictationStatus.textContent = 'Listening… speak now.';
    recognition.onerror = e => dictationStatus.textContent = 'Microphone error: ' + e.error + '. Check site microphone permission.';
    recognition.onend = () => dictationStatus.textContent = 'Microphone stopped.';
    recognition.onresult = event => {
      let finalText = '';
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript + ' ';
      }
      if (finalText) output.value = (output.value + ' ' + finalText).trim();
    };
    startBtn.addEventListener('click', () => {
      recognition.lang = lang.value;
      try { recognition.start(); } catch (e) { dictationStatus.textContent = 'Already listening.'; }
    });
    stopBtn.addEventListener('click', () => recognition.stop());
  }
})();


// CWITS multilingual text translator + translated speech playback
(() => {
  const from = document.getElementById('translateFrom');
  const to = document.getElementById('translateTo');
  const input = document.getElementById('translateInput');
  const output = document.getElementById('translateOutput');
  const status = document.getElementById('translateStatus');
  const translateBtn = document.getElementById('translateBtn');
  const speakBtn = document.getElementById('speakTranslation');
  const dictateBtn = document.getElementById('dictateToTranslate');
  if (!from || !to || !input || !output) return;
  const voiceLocale = {hi:'hi-IN',en:'en-IN',bn:'bn-IN',ta:'ta-IN',te:'te-IN',mr:'mr-IN',gu:'gu-IN',pa:'pa-IN',ur:'ur-PK',ar:'ar-SA',fr:'fr-FR',de:'de-DE',es:'es-ES',it:'it-IT',pt:'pt-PT',ru:'ru-RU',zh:'zh-CN',ja:'ja-JP',ko:'ko-KR',ne:'ne-NP',id:'id-ID',tr:'tr-TR'};
  translateBtn?.addEventListener('click', async () => {
    const text = input.value.trim();
    if (!text) { status.textContent = 'Please enter or dictate some text first.'; return; }
    if (from.value === to.value) { output.value = text; status.textContent = 'Source and destination are the same; original text copied.'; return; }
    translateBtn.disabled = true; status.textContent = 'Translating… please wait.';
    try {
      const res = await fetch('http://127.0.0.1:8000/api/translate', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({text, source:from.value, target:to.value})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || 'Translation service unavailable.');
      output.value = data.translated_text || '';
      status.textContent = 'Translation complete. You can now listen to it.';
    } catch (err) {
      status.textContent = 'Translation failed: ' + err.message + ' Check that CWITS backend is running and internet is available.';
    } finally { translateBtn.disabled = false; }
  });
  speakBtn?.addEventListener('click', () => {
    if (!output.value.trim()) { status.textContent = 'Translate some text first.'; return; }
    if (!('speechSynthesis' in window)) { status.textContent = 'Speech playback is not supported in this browser.'; return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(output.value);
    u.lang = voiceLocale[to.value] || to.value;
    const voices = speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.toLowerCase() === u.lang.toLowerCase()) || voices.find(v => v.lang.toLowerCase().startsWith(to.value));
    if (voice) u.voice = voice;
    u.onstart = () => status.textContent = 'Speaking translated text…';
    u.onend = () => status.textContent = 'Finished speaking.';
    u.onerror = () => status.textContent = 'Could not play this language voice. Install/enable a matching voice in Windows or try another browser.';
    speechSynthesis.speak(u);
  });
  document.getElementById('copyTranslation')?.addEventListener('click', async () => {
    if (!output.value) { status.textContent = 'Nothing to copy yet.'; return; }
    try { await navigator.clipboard.writeText(output.value); status.textContent = 'Translation copied.'; }
    catch { output.select(); status.textContent = 'Select the text and copy it with Ctrl+C.'; }
  });
  dictateBtn?.addEventListener('click', () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { status.textContent = 'Speech recognition is unavailable. Use current Chrome or Edge.'; return; }
    const rec = new SR(); rec.lang = voiceLocale[from.value] || from.value; rec.interimResults = false;
    rec.onresult = e => { input.value = e.results[0][0].transcript; status.textContent = 'Speech captured. Press Translate text.'; };
    rec.onerror = e => status.textContent = 'Microphone error: ' + e.error + '. Allow microphone permission.';
    rec.start(); status.textContent = 'Listening… speak now.';
  });
})();
