import * as M from './model.mjs'
export const moments=[
 ['刚要笑','嘴角刚刚提起一侧，笑意先到眼睛，双唇尚未完全张开','目光迎向镜头','friendly'],
 ['笑出声','笑到一半，露出上排牙齿，眼尾自然收窄，脸颊随之抬起','看向镜头旁的同伴','friendly'],
 ['忍住笑意','嘴唇轻合，唇角微翘，脸颊略鼓起','目光略偏向镜头一侧','friendly'],
 ['听到呼唤','眉梢稍稍抬起，嘴唇微分，像刚听到自己的名字','眼神先于头部转向镜头','candid'],
 ['专注倾听','下颌放松，眉心轻收，像正在听一句话','视线停在镜头外同一高度的一点','candid'],
 ['话音刚落','双唇刚要合拢，嘴角保留说话后的轻微起伏','看向对话者所在的画外','candid'],
 ['好奇一瞥','一侧眉尾微抬，嘴唇放松，神情带一点好奇','视线短暂落向侧前方','candid'],
 ['松一口气','呼气时下颌松开，唇间稍留空隙','眼神轻轻下落','calm'],
 ['若有所思','眉头微收，唇线放松，像想到一件未说出口的事','目光穿过镜头望向更远处','calm'],
 ['闭眼感受光','眼睑轻合，眉间舒展，双唇自然相触','双眼轻闭','calm'],
 ['浅浅怀念','唇角极轻地向上，眼睑略垂，像回忆起一件小事','视线落在侧下方','calm'],
 ['克制笃定','唇线平稳，下颌有支撑，眉间放松','平稳直视镜头','confident'],
 ['疏离冷静','嘴角自然放平，眼睑略收，面部肌肉松弛','越过镜头看向身后','confident'],
 ['轻挑眉峰','单侧眉峰轻抬，嘴角留一点笑意','直视镜头','confident'],
 ['微微惊喜','眉毛稍扬，双唇轻启，保留自然眼裂大小','看向画面外上方一点','friendly'],
 ['含蓄低笑','笑意压在嘴角，脸颊略提，眼睑低垂','看向斜下方','friendly'],
 ['平静呼吸','鼻翼与唇周放松，保留面部轻微不对称','自然看向镜头','calm'],
 ['坚定远望','唇角收住，下颌稳定，眼神清醒','望向侧前方远处','confident']
].map(([name,expression,gaze,category],i)=>({id:'moment'+i,name,summary:expression,category,categoryLabel:({friendly:'轻松亲近',calm:'安静放松',confident:'干练有主见',candid:'自然瞬间'})[category],tags:[name,expression,gaze],options:{expression,gaze}}))
export const genres={
 '跟随方案':'',
 '自然肖像':'把画面停在呼吸转换的一瞬，保留微小的神态差异与皮肤明暗过渡。',
 '街头纪实':'像在街头顺势按下快门，保留环境的偶然细节和人物与周围空间的距离。',
 '时装画报':'用清晰的轮廓组织画面，身体转折与衣料垂坠相呼应，保留面料的真实反光。',
 '职业形象':'轮廓端正，透视自然，修饰克制，保留皮肤纹理和服装结构。',
 '生活方式':'抓住日常动作未完成的片刻，手指的弯曲与接触面、身体重心一致。',
 '旅行人像':'交代地点和空间纵深，让人物的受光、投影与远近层次融入现场。',
 '电影叙事':'像故事中途截下的一帧，让画面边缘与人物之间的留白延续画外空间。',
 '商品展示':'优先如实展示商品轮廓、工艺、材质及基准色，保持同款各角度比例一致。',
 '运动抓拍':'凝住发力转换的瞬间，衣料、发丝和重心随同一运动趋势变化。'
}
export function references(s,sh,x){
 let list=[],a=id=>s.assets.find(v=>v.id===id),push=(name,v,rule)=>{if(v?.image)list.push({name,image:v.image,rule})}
 let p=s.products.find(p=>p.id===sh.productId),ev=p?.evidence?.[x.angle]
 if(p?.modelMode==='retain')push('人物',{image:p.evidence?.front},'按正面实拍保留原人物的身份')
 else push('人物',a(sh.model),'以脸型、五官、可辨年龄和肤色确定身份，其他参考不参与身份')
 push('身形',a(sh.refs?.find(r=>r.role==='身形')?.assetId),'只取可见身体比例')
 if(p)push('商品',typeof ev==='string'?{image:ev}:ev,'按此角度实物保留款式、标识和颜色'+(p.modelMode==='retain'?'，保留原人物':''))
 else push('服装',a(sh.outfit),'只取可见单品、版型、基准色、面料结构与穿法')
 push('场景',a(sh.refs?.find(r=>r.role==='环境')?.assetId),'沿用空间透视、陈设与原位承托面，接触不合时微调动作，不移动或添加家具')
 if(x.poseMode!=='text')push('姿态',a(x.poseAsset),'只取动作、重心与接触关系，忽略原穿搭和背景')
 for(let d of sh.directionRefs||[])if(d.shotIds.includes(x.id))push('试拍方向',s.outputs.find(o=>o.id===d.outputId),'仅延续'+d.aspects.join('、'))
 return list
}
const direction=t=>{let v=String(t||'').split(/[，。；,;！\n]/).filter(a=>!/(不要|避免|不采用|上张|上一张|取消|不是|禁止|别用|原来)/.test(a)).join(' ');return /俯拍|俯视/.test(v)?'俯拍':/仰拍|仰视/.test(v)?'仰拍':/平视/.test(v)?'平视':''}
function phrases(raw){
 const sentences=[]
 let line=[]
 for(const part of new Set(raw)){
 const text=part.replace(/[。，；]+$/,'').replace('模型未必完全遵守','').replace(/[，]+$/,'')
 if(!text)continue
 if(line.length&&line.join('，').length+text.length>54){sentences.push(line.join('，')+'。');line=[]}
 line.push(text)
 }
 if(line.length)sentences.push(line.join('，')+'。')
 return sentences.join('')
}
export function compose(s,sh,x){
 const refs=references(s,sh,x),custom=sh.promptMode==='custom'
 if(custom)return {refs,text:sh.customPrompt||'',warnings:!sh.customPrompt?.trim()?['请补充自写全文']:[],omitted:[]}
 const warnings=[],omitted=[],val=k=>M.optionSelection(sh,x,k).entry?.value||''
 const add=[sh.supplement,x.note].filter(Boolean).join('。')
 const view=direction(M.optionSelection(sh,x,'angle').entry?.label)||direction(val('angle')),want=direction(add)
 if(view&&want&&view!==want)warnings.push('机位选了'+view+'，补充要求写了'+want+'。请保留一种。')

 const detail=['detail','upper-detail','lower-detail','accessory-detail'].includes(x.framingId)||/局部|细节特写|下半身特写/.test(val('shot'))
 if(!detail&&!/墨镜|太阳镜/.test(val('accessory'))&&/闭眼|眼睑轻合|双眼轻闭/.test(val('expression'))&&/看向|直视|望向|看着|看镜头/.test(val('gaze')))warnings.push('闭眼和明确视线不能同时生效，请调整表情或视线。')
 if(detail&&sh.purpose==='merchant'&&/全身/.test(x.title))warnings.push('这个商品镜头要求全身，当前选择为细节。请改为全身取景或切换到细节镜头。')
 const genre=sh.purpose==='merchant'?'商品展示':x.options?.genre?.value||sh.options?.genre?.value||'跟随方案'
 let auto=sh.creativePlan?.name||''
 const style=genre==='跟随方案'?(/通勤|职业|形象/.test(auto)?'职业形象':/旅行|海边|旅拍/.test(auto)?'旅行人像':/穿搭|画报/.test(auto)?'时装画报':/街|城市/.test(auto)?'街头纪实':/生活|晨间|咖啡/.test(auto)?'生活方式':sh.free?'':'自然肖像'):genre
 const clean={...x,note:'',options:{...x.options,genre:{source:'cleared'}}}
 const group={...sh,supplement:'',options:{...sh.options}};delete group.options.genre
 if(detail)for(const k of ['expression','gaze','makeup','hair','skin'])clean.options[k]={source:'cleared'}
 if(detail)omitted.push('局部取景省略面部神态、发型与妆肤')
 if(!detail&&/墨镜|太阳镜/.test(val('accessory'))) {clean.options.gaze={source:'cleared'};omitted.push('墨镜遮挡眼睛，省略视线')}
 for(let [k,v] of Object.entries(x.options||{}))if(v.source==='cleared')omitted.push((({angle:'机位',light:'光线',skin:'肤质',gaze:'视线',expression:'表情',shot:'景别',color:'影调',depth:'景深',prop:'道具',lens:'透视',placement:'位置',scale:'占比',contrast:'反差'})[k]||k)+'不写入')
 const carried=sh.studioDirections?.[x.id],source=s.tasks.find(t=>t.id===carried?.jobId)?.promptContract?.snapshot?.fields
 if(carried&&source)for(const k of carried.fields)if(source[k])clean.options[k]={value:source[k],source:'custom'}
 if(sh.purpose==='merchant'&&val('light'))group.style=''
 if(sh.purpose==='merchant'&&val('shot'))clean.description=''
 const raw=M.effectivePrompt(group,clean).split('；').filter(v=>v&&!/姿态参考只用于|仅使用动作文字|^\d+:\d+$/.test(v))
 const p=s.products.find(p=>p.id===sh.productId)
 const physical=detail?'可见细节与身体的接触自然，边缘保留真实厚度。':x.framingId==='full'&&!x.poseAsset?'头顶与双脚都在画面内，重心与身体支撑一致。':x.framingId==='place'||x.framingId==='wide-person'?'人物大小与现场透视相符，背景保留可辨识的层次。':x.framingId==='headshot'?'眼睫、眉毛与发际线保留细小变化，鼻翼和面颊的质感有区别。':''
 const closed=/闭眼|轻闭|轻合双眼|眼睑轻合/.test(val('expression')+val('gaze'))
 const micro=detail||sh.free&&genre==='跟随方案'?'':(/外套|衣服|穿搭|时装/.test(style)?'接缝走向跟随肢体转折，衣褶从受力点自然展开。':/自然肖像|职业形象/.test(style)&&!closed?'眼神有明确落点，双眼反光来自同一主光，保留眼周和唇角细小的不对称。':'')
 const lines=[detail?'拍摄一张真实的局部细节照片，画面只包含所选范围，保留接缝、织物与受光变化。':style?'拍摄一张'+style+'照片。'+genres[style]:'拍摄一张写实人像照片。',
 ...refs.map((r,i)=>'图'+(i+1)+' · '+r.name+'，'+r.rule+'。'),
 p?'本镜头展示'+x.title+'，保持'+[p.name,p.color,p.keep].filter(Boolean).join('、')+'。':'',
 phrases(raw),physical,micro,carried?.description,
 '让可见部位的受光方向、接触阴影与现场一致，保留高光和暗部的层次。',add]
 return {refs,text:lines.filter(v=>v&&v!=='。').join('\n'),warnings,omitted}
}
