// Traditional Chinese is the source locale. Only static UI is bound at startup.
// User titles, notes, flags and video metadata are never translation keys.
const english = {
 'LoopCorner v1.0.0 · 吉他練習室':'LoopCorner v1.0.0 · Guitar practice studio',
 '吉 他 練 習 室':'G U I T A R   P R A C T I C E',
 '貼上 YouTube 影片連結':'Paste a YouTube link',
 'YouTube 連結':'YouTube link',
 '載入影片':'Load video',
 '我的曲庫':'Library',
 '全螢幕':'Full screen',
 '退出':'Exit',
 '操作說明':'Help',
 '貼上連結開始練習':'Paste a link to start',
 '倒退 5 秒':'Back 5 seconds',
 '播放 / 暫停':'Play / pause',
 '前進 5 秒':'Forward 5 seconds',
 '用目前時間設定起點 A':'Set A at the playhead',
 '用目前時間設定終點 B':'Set B at the playhead',
 '設 A，使用目前播放時間':'Set A at the current time',
 '設 B，使用目前播放時間':'Set B at the current time',
 '設 A':'Set A',
 '設 B':'Set B',
 '音量':'Volume',
 '回到 A':'Back to A',
 '循環':'Loop',
 '減速':'Slower',
 '加速':'Faster',
 '影片欄寬':'Video panel width',
 '左右拖曳調整欄寬，連點兩下還原':'Drag to resize. Double-click to reset.',
 '影片 {0}%，練習區段 {1}%':'Video {0}%, practice sections {1}%',
 '練習區段':'Sections',
 '依序練習':'Play all',
 '停止連播':'Stop all',
 '速度':'Speed',
 '間隔':'Gap',
 '無':'Off',
 '循環設定':'Loop settings',
 '原曲 BPM':'Original BPM',
 '敲拍 Tap':'Tap',
 '節拍器':'Metronome',
 '節拍設定':'Beat settings',
 '小節起點來源':'Downbeat source',
 '目前播放時間':'Playhead',
 '選取點':'Selection',
 '起點 A':'Start A',
 '終點 B':'End B',
 '設為小節起點':'Set downbeat',
 '修改曲名':'Rename song',
 '在目前時間新增標記':'Add a marker at the playhead',
 '新增標記':'Add marker',
 '管理標記':'Manage markers',
 '格線':'Grid',
 '吸附':'Snap',
 '關閉視窗':'Close', '關閉':'Off',
 '每拍':'Beat',
 '小節':'Bar',
 '縮小':'Zoom out',
 '放大':'Zoom in',
 '放大 A/B':'Fit A/B',
 '全曲':'Full song',
 '拖曳全曲總覽平移視窗':'Drag the overview to pan',
 '點擊時間軸定位，拖曳端點、色塊或空白處調整區段':'Click to seek. Drag a handle, the selection, or empty space to edit a section.',
 '微調':'Step',
 '微調單位':'Nudge size',
 '0.01 秒':'0.01 s',
 '0.1 秒':'0.1 s',
 '1 秒':'1 s',
 '1 拍':'1 beat',
 '1 小節':'1 bar',
 '復原':'Undo',
 '重做':'Redo',
 '重設':'Reset',
 '儲存區段':'Save section',
 '另存區段':'Save as new',
 '起點提前':'Move A earlier',
 '起點延後':'Move A later',
 '按下即可將目前播放時間設為起點':'Press to set the start at the playhead',
 '試聽起點':'Preview A',
 '整段提前':'Shift earlier',
 '整段平移':'Shift section',
 '整段延後':'Shift later',
 '播放選段':'Play A/B',
 '終點提前':'Move B earlier',
 '終點延後':'Move B later',
 '按下即可將目前播放時間設為終點':'Press to set the end at the playhead',
 '試聽終點':'Preview B',
 '自動儲存於此瀏覽器':'Autosaved in this browser',
 '關閉循環設定':'Close loop settings',
 '前置播放':'Pre-roll',
 '2 小節':'2 bars',
 '預備拍':'Count-in',
 '啟用':'Enable',
 '預備拍數':'Count-in beats',
 '2 拍':'2 beats',
 '4 拍':'4 beats',
 '8 拍':'8 beats',
 '「間隔」讓兩輪之間安靜幾秒。「前置播放」會先播 A 前的原曲。若要打完預備拍就從 A 開始，請把前置播放設為「無」。播放次數可在「⋯」內編輯。':'Gap adds silence between passes. Pre-roll plays the music before A. To start at A after the count-in, set Pre-roll to Off. Edit repeat counts under ⋯.',
 '關閉節拍設定':'Close beat settings',
 '套用':'Apply to',
 '此區段':'This section',
 '拍號':'Time signature',
 '從 A 選取':'Select from A',
 '4 小節':'4 bars',
 '8 小節':'8 bars',
 '16 小節':'16 bars',
 '原曲':'Original',
 '校正 BPM':'Adjust BPM',
 '拍點偏移':'Beat offset',
 '歸零':'Reset',
 '拍點偏移會同步調整格線、節拍器及之後的吸附位置，已選的 A/B 不變。':'Offset shifts the grid, metronome and future snap points. A and B stay in place.',
 '節拍器音量':'Metronome volume',
 '關閉操作說明':'Close help',
 '調整欄寬':'Panel widths',
 '左右拖曳中間的分隔線，瀏覽器會記住比例。連點兩下可還原。鍵盤可用左右鍵調整，按 Enter 還原。':'Drag the divider to resize the panels. Your browser remembers the split. Double-click to reset. With the divider focused, use the arrow keys to resize or Enter to reset.',
 '還原預設欄寬':'Reset panel widths',
 '選段與移動':'Select and move',
 '點時間軸定位，再按下方的 A、B 或旁邊的時間數字，把目前播放時間設成起點或終點。全螢幕時，改用播放列的「設 A」「設 B」。拖動橘色 A 或青綠色 B 可調整單一端點。拖動色塊可平移整段，拖動外側空白處可建立新選段。若沒有空白處，從時間刻度列拖曳也能重選。':'Click the timeline to seek, then press A, B or the time next to it to set a boundary. In full screen, use Set A and Set B. Drag the orange or teal handle to move one end, or drag the highlight to move both. Drag on empty space or the time ruler to select a new section.',
 '雙擊或連點兩下色塊放大選段。拖曳上方全曲總覽可平移視窗。時間軸上的旗標可直接跳轉。':'Double-click or double-tap the highlight to zoom in. Drag the overview to pan. Click a flag to jump to a marker.',
 '微調與節拍':'Fine tuning and beats',
 '選好微調單位，再用 A、整段或 B 的加減鍵。1 拍與 1 小節依原曲 BPM 和拍號計算。啟用吸附只會影響拖曳選段，按鍵微調會保留指定的步幅。':'Choose a step, then use − or + for A, the whole section, or B. Beats and bars use the original tempo and meter. Snapping leaves button nudges at the chosen step size.',
 '跟著歌曲敲拍約 8 次，在強拍按「設為小節起點」。也可先點選時間軸或指定 A、B 作為基準，再從節拍設定微調。':'Tap about eight times in rhythm, then press Set downbeat on beat one. You can also select a point on the timeline or use A or B as the reference. Fine-tune the offset in Beat settings.',
 '循環播放':'Loop playback',
 '間隔是兩輪之間的靜音時間。預備拍結束後，若前置播放設為「無」，會從 A 開始。選擇 1 或 2 小節則會先播放 A 前的原曲。':'Gap adds silence between passes. With pre-roll off, the count-in leads straight to A. A pre-roll of one or two bars plays the original music just before A.',
 '儲存與快捷鍵':'Saving and shortcuts',
 '已選的練習區段會自動儲存修改。新選段請按「儲存區段」。開啟「我的曲庫」可匯入或匯出 JSON。':'Changes to saved sections are automatic. For a new selection, press Save section. Open Library to import or export JSON.',
 '空白鍵播放／暫停，A、B 設點，L 循環，T 敲拍，左右鍵微調選取的端點。Ctrl 或 ⌘ 加 Z 復原，加 Shift 重做。':'Space plays or pauses. A and B set the boundaries. L toggles looping. T taps the tempo. Use the arrow keys to nudge the active end. Ctrl/⌘ + Z undoes an edit. Add Shift to redo.',
 '格式不符':'Invalid format',
 '已自動儲存 · {0} 首':'Autosaved · {0} tracks',
 '儲存失敗，請匯出 JSON':'Save failed. Export JSON for a backup.',
 '無法讀取儲存空間，請匯出備份':'Storage unavailable. Export a backup.',
 '儲存':'Save',
 '名稱':'Name',
 '請輸入曲名':'Enter a song title.',
 '新增練習區段':'New section',
 '編輯練習區段':'Edit section',
 '播放次數（0 為無限，依序練習時算 1 次）':'Repeats (0 loops forever, or once in Play all)',
 '練習筆記':'Practice notes',
 '段落 {0}':'Section {0}',
 '請確認名稱及起訖時間，區段至少 0.5 秒（分:秒或秒）':'Enter a name and valid times in mm:ss or seconds. The section must last at least 0.5 s.',
 '請輸入名稱':'Enter a name.',
 '旗標 {0}':'Flags {0}',
 '時間軸標記':'Timeline markers',
 '刪除':'Delete',
 '我的練習曲庫':'Practice library',
 '匯出 JSON':'Export JSON',
 '匯入 JSON':'Import JSON',
 '載入 YouTube 影片後會自動加入曲庫。':'Videos appear here when you load them.',
 '{0} 段':'{0} sections',
 '刪除歌曲及所有練習資料？':'Delete this song and all its practice data?',
 '儲存失敗':'Save failed',
 '此備份沒有歌曲':'This backup contains no songs.',
 '匯入 {0} 首，會取代 {1} 首相同影片的設定。其他歌曲會保留。確定匯入？':'Import {0} tracks? Settings for {1} matching videos will be replaced. Other songs will be kept.',
 '匯入失敗，請確認 LoopCorner 或 SlowJam 備份格式及瀏覽器可用空間。':'Import failed. Check the LoopCorner or SlowJam backup format and available browser storage.',
 '尚未載入影片':'No video loaded',
 '已開啟':'On',
 '已關閉':'Off',
 '重試':'Retry',
 '在 YouTube 開啟':'Open on YouTube',
 '正在連線至 YouTube…':'Connecting to YouTube…',
 'YouTube 載入逾時，請檢查網路或嵌入權限。':'YouTube timed out. Check the connection and embedding permissions.',
 '請直接點選影片中的播放鍵。':'Press Play in the YouTube player.',
 '影片無法播放（{0}），請確認是否允許嵌入。':'Playback failed ({0}). Check whether embedding is allowed.',
 '無法連線至 YouTube。仍可手動建立區段。':'Cannot connect to YouTube. You can still enter sections manually.',
 '請貼上有效的 YouTube 影片網址。':'Paste a valid YouTube video link.',
 '播放 {0} BPM':'Now {0} BPM',
 '基準 {0} · 偏移 {1}':'Downbeat {0} · Offset {1}',
 '每拍為八分音符':'One click per eighth note',
 '每拍為四分音符':'One click per quarter note',
 '跟著音樂敲 8 拍，再設定小節起點。':'Tap 8 beats, then set the downbeat.',
 '已敲 {0} 拍':'Taps {0}',
 '原速 {0} BPM，請在強拍設定第一拍':'Original {0} BPM. Set the downbeat on beat one.',
 '繼續敲至 8 拍':'Keep tapping up to 8 beats.',
 '節奏不穩，請繼續敲拍':'Keep tapping at a steady pace.',
 '已固定選取點':'Selection pinned',
 '使用目前播放時間':'Using the playhead',
 '使用 {0} 對拍':'Sync to {0}',
 '小節起點已設為 {0}':'Downbeat set at {0}',
 '原曲速度範圍為 30 至 300 BPM。':'Original tempo must be 30–300 BPM.',
 '移除此區段的獨立節拍設定，改用全曲設定？':'Remove this section’s beat settings and use the song settings?',
 '剩餘時間不足，請把 A 往前移。':'Not enough time left. Move A earlier.',
 '新選段':'New selection',
 '自動儲存':'Autosave',
 '前置 {0} 小節':'Pre-roll {0}',
 '預備 {0} 拍':'Count-in {0}',
 '{0} 秒':'{0} s',
 '在下方時間軸選好 A、B，再按「儲存區段」。':'Set A and B below, then press Save section.',
 '{0} 次':'{0}×',
 '標為未完成':'Mark incomplete',
 '標為完成':'Mark complete',
 '管理 {0}':'Manage {0}',
 '編輯區段':'Edit section',
 '上移':'Move up',
 '下移':'Move down',
 '刪除區段':'Delete section',
 '刪除「{0}」？':'Delete “{0}”?',
 '區段至少需要 0.5 秒。':'Select at least 0.5 s.',
 '已到邊界，A 與 B 至少需相隔 0.5 秒。':'Limit reached. Keep A and B at least 0.5 s apart.',
 '起點必須比 B 早至少 0.5 秒，請先調整 B。':'A must be at least 0.5 s before B. Move B first.',
 '終點必須比 A 晚至少 0.5 秒，請先調整 A。':'B must be at least 0.5 s after A. Move A first.',
 '{0} 已設為 {1}':'{0} set to {1}',
 '{0} 小節':'{0} bars',
 '已練 {0} 次':'Passes {0}',
 '播放':'Play',
 '暫停':'Pause',
 '等待影片時長，可手動儲存區段':'Waiting for duration. You can enter times manually.',
 '載入影片後，拖曳 A 和 B 選取範圍':'Load a video, then drag A and B to select a section.',
 '影片仍在緩衝，請確認網路或直接點選影片播放。':'Still buffering. Check the connection or press Play in the video.',
 '預備 {0}':'Count-in {0}',
 '間隔 {0} 秒':'Gap {0} s',
 '請等 YouTube 播放器載入後再連播。':'Wait for YouTube to load before playing all sections.',
 '{0} 試聽':'Preview {0}',
 '無法定位練習起點，請確認影片已載入後再按播放。':'Cannot seek to the start. Wait for the video to load and press Play again.',
 '試聽尚未開始，請先點選 YouTube 影片播放。':'Preview has not started. Press Play in the YouTube player.'
}

const languageKey='loopcorner.language.1'
function preferredLanguage(){
 try{
  const saved=localStorage.getItem(languageKey)
  if(saved==='zh-Hant'||saved==='en')return saved
 }catch{}
 return /^zh/i.test(globalThis.navigator?.language||'zh')?'zh-Hant':'en'
}
let locale=preferredLanguage()
function tr(key,...values){
 const message=locale==='en'?english[key]??key:key
 if(locale==='en'&&values[0]===1){
  if(key==='已自動儲存 · {0} 首')return 'Autosaved · 1 track'
  if(key==='{0} 段')return '1 section'
  if(key==='{0} 小節')return '1 bar'
 }
 return message.replace(/\{(\d+)\}/g,(_,n)=>String(values[n]))
}

// Capture individual text nodes so SVG icons and nested controls survive a switch.
const bindings=[]
function bindLabels(){
 for(const node of document.querySelectorAll('title, body *')){
  for(const attr of ['aria-label','aria-description','title','placeholder']){
   const key=node.getAttribute(attr)
   if(key&&Object.hasOwn(english,key))bindings.push(()=>node.setAttribute(attr,tr(key)))
  }
  for(const child of node.childNodes){
   if(child.nodeType!==3)continue
   const source=child.nodeValue,key=source.trim()
   if(Object.hasOwn(english,key))bindings.push(()=>{child.nodeValue=source.replace(key,()=>tr(key))})
  }
 }
}
function localizePage(){
 if(document.documentElement)document.documentElement.lang=locale
 for(const apply of bindings)apply()
 const toggle=$('language')
 toggle.textContent=locale==='en'?'繁中':'EN'
 toggle.title=locale==='en'?'切換至繁體中文':'Switch to English'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.setAttribute('lang',locale==='en'?'zh-Hant':'en')
}
bindLabels()
localizePage()

// Repaint live status text without restarting the player or its timers.
const liveLabels=new Map()
function reportText(id,key,...args){
 const draw=()=>{$(id).textContent=tr(key,...args)}
 liveLabels.set(id,draw)
 draw()
}
function say(key,...args){
 reportText('msg',key,...args)
}
function switchLanguage(){
 locale=locale==='en'?'zh-Hant':'en'
 try{localStorage.setItem(languageKey,locale)}catch{}
 localizePage()
 for(const draw of liveLabels.values())draw()
 if($('url').validity?.customError)$('url').setCustomValidity(tr('請貼上有效的 YouTube 影片網址。'))
 for(const opt of $('gap').options||[])if(+opt.value)opt.textContent=tr('{0} 秒',+opt.value)
 if(selectedPoint!==null)$('pickedOption').textContent=tr('選取點')+' '+precise(selectedPoint)
 $('originHelp').textContent=$('modeTip').textContent=$('setResult').textContent=''
 tapHint=''
 lastIcon=''
 focusLabel(document.body.classList.contains('staging'))
 if(!s.id)cover()
 render()
 window.dispatchEvent?.(new Event('loopcornerlanguage'))
}
on('language',switchLanguage)
