import {describedEnvironment,blocksStudioShot} from './model.mjs';
import {getLanguage,tr,shootTitle} from './language.mjs';

export function studioHome({live,state,current,esc,btn,languagePicker}){
 const asset=id=>state.assets.find(a=>a.id===id)
 const recent=[current,...state.shoots.slice().reverse().filter(s=>s!==current)].filter(s=>s&&!s.archived)
 const link=(name,act,attrs='')=>btn(name,act,attrs,'lab-link')
 const section=(name,act,text)=>`<div class="lab-heading"><h2>${name}</h2>${link(text+'　›',act)}</div>`
 const cards=[['studio-portrait','拍一组人像','从三张近照开始','plan-portrait'],['workflow-merchant','制作商品套图','按款色拍摄与核对','plan-product-jewelry'],['upload-edit','修一张照片','上传原图，保留每次修改','plan-night-portrait']]
 const covers=recent.slice(0,4).map(s=>{
 const works=state.outputs.filter(o=>o.shootId===s.id&&!o.trashed)
 const frames=s.shots.filter(x=>!x.removed)
 const cover=works.find(o=>o.picked)?.image||works.at(-1)?.image||asset(frames[0]?.poseAsset)?.image||asset(s.model)?.image||'assets/generated/space-daylight-studio-loft.webp'
 return `<button class="lab-row" data-action="open-shoot" data-id="${esc(s.id)}"><img src="${esc(cover)}"><div><b>${esc(shootTitle(s))}</b><small>${frames.length} 个镜头　·　${works.length} 张作品　·　已采用 ${works.filter(o=>o.picked).length}</small></div>›</button>`
 }).join('')
 return `<div class="lab-home"><header class="lab-head"><button class="lab-brand" data-action="guide"><img src="assets/muse-frame-mark.png"><span>MUSE FRAME</span></button><div class="grow"></div>
 ${link('拍摄列表','projects')}${link('参考图库','assets')}${link('制作图库','lab-make')}${link('拍摄方案','lab-plans')}${link('作品','works')}${link('任务','tasks')}${link('更多 ···','lab-more')}${live}${btn('菜单','lab-more','','lab-mobile')}</header>
 <main id="workspace" tabindex="-1" class="lab-page"><div class="lab-heading"><h1>摄影工作台</h1><div class="row">${btn('导入拍摄计划','agent-import') }${btn('＋ 自由拍摄','new-free','','btn primary')}</div></div>
 <div class="lab-feature">${cards.map(([act,title,text,file])=>`<button data-action="${act}"><img src="assets/generated/${file}.webp"><span><b>${title}</b><small>${text}</small></span><i>↗</i></button>`).join('')}</div>
 <div class="lab-library"><section>${section('继续拍摄','projects','全部拍摄')}${covers}${state.batches.length?btn('继续商品批次','workflow-batch','data-id="'+esc(state.batches.at(-1).id)+'"'):''}</section>
 <section>${section('参考图库','lab-make','制作图库')}<button class="live-library" data-action="assets">${['收藏','上传','已提取'].map(g=>g+' '+state.assets.filter(a=>g==='收藏'?a.savedOnline:g==='上传'?a.source==='我的上传':g==='已提取'?a.galleryGroup===g||a.source?.endsWith('参考图提取'):a.galleryGroup===g).length).join('　')}　›</button><div class="lab-galleries">${[['person','人物','plan-portrait-close'],['outfit','服装','plan-product-outer'],['pose','姿态','framing-full'],['scene','场景','space-window-sheer']].map(([kind,name,file])=>`<button data-action="gallery" data-kind="${kind}" data-tab="${kind==='scene'?'local':state.assets.some(v=>v.type===kind&&v.savedOnline)?'saved':'demo'}"><img src="assets/generated/${file}.webp"><span>${name}<i>↗</i></span></button>`).join('')}</div></section></div>
 <div class="lab-btm">${btn('我的拍摄方案','recipes')}${btn('提取服装参考','upload-outfit-reference','data-type="outfit"')}${btn('提取姿态参考','upload-pose-reference','data-type="pose"')}${btn('提取环境参考','upload-scene-reference','data-type="scene"')}${btn('出图设置','connections')}${btn('拍摄记录','lab-backup')}${btn('帮助','guide')}</div>
 </main></div>`
}
export function shootChecklist(state,shoot,ids) {
  const asset=id=>state.assets.find(a=>a.id===id);
  const product=state.products.find(p=>p.id===shoot.productId);
  return shoot.shots.filter(frame=>!frame.removed&&ids.includes(frame.id)).map(frame=>{
    const missing=[],sources=[];
    const add=(label,value)=>value?sources.push(tr(label)+' · '+value):missing.push(tr(label));
    add('人物',product?.modelMode==='retain'?(product.evidence?.front?tr('商品正面人物'):''):asset(shoot.model)?.name);
    add(product?'商品依据':'服装',product?(product.evidence?.[frame.angle]?product.name+' / '+product.color:''):asset(shoot.outfit)?.name);
    const source=asset(shoot.refs?.find(ref=>ref.role==='环境')?.assetId);
    const body=shoot.refs?.find(ref=>ref.role==='身形');
    if(body)add('身形',asset(body.assetId)?.name);
    const scene=source?.name||describedEnvironment(shoot);
    const pose=frame.poseMode!=='text'&&asset(frame.poseAsset)?.name;
    if(shoot.referenceMode==='photo'||scene)add('场景',scene);
    if(shoot.referenceMode==='photo'||pose)add('姿态',pose);
    if(product&&!product.keep?.trim())missing.push(tr('商品保持项'));
    const busy=state.tasks.some(t=>t.shootId===shoot.id&&t.shotId===frame.id&&blocksStudioShot(t));
    return {id:frame.id,title:frame.title,busy,missing,sources};
  });
}
