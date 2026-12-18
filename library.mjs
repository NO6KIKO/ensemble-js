import {instruments as gm} from './catalog.mjs'
import {expansion} from './expansion.mjs'
const labels=`三角钢琴 明亮钢琴 电声三角钢琴 酒吧钢琴 齿音电钢琴 FM电钢琴 羽管键琴 击弦电钢琴
钢片琴 钢片钟 八音盒 颤音琴 马林巴 木琴 管钟 扬琴GM
音轮风琴 打击风琴 摇滚风琴 管风琴 簧风琴 手风琴 口琴 班多钮
尼龙弦吉他 钢弦吉他 爵士吉他 清音电吉他 闷音吉他 过载吉他 失真吉他 吉他泛音
原声贝斯 指弹贝斯 拨片贝斯 无品贝斯 击弦贝斯一 击弦贝斯二 合成贝斯一 合成贝斯二
小提琴 中提琴 大提琴 低音提琴 弦乐震音 弦乐拨奏 管弦竖琴 定音鼓
快速弦乐 慢弦乐 合成弦乐一 合成弦乐二 合唱团 呜声合唱 合成人声 管弦齐奏
小号 长号 大号 弱音小号 圆号组 铜管组 合成铜管一 合成铜管二
高音萨克斯 中音萨克斯 次中音萨克斯 上低音萨克斯 双簧管 英国管 巴松 单簧管
短笛 长笛 竖笛 排箫 吹瓶 尺八 口哨 陶笛
方波主奏 锯齿主奏 汽笛风琴 气声主奏 查朗主奏 独唱合成音 五度锯齿波 低音主奏
幻想音垫 温暖音垫 复音合成器 太空人声 玻璃音垫 金属音垫 光环音垫 扫频音垫
冰雨 电影氛围 水晶 大气 光亮精灵 妖精 回声 星光
西塔琴 班卓琴 三味线 日本筝 卡林巴 风笛 民间提琴 印度唢呐
叮当铃 阿戈戈铃 钢鼓 木块 日本太鼓 旋律嗵鼓 合成鼓 反向镲
品丝噪声 呼吸声 海浪 鸟鸣 电话铃 直升机 掌声 枪声`.split(/\s+/)
const variants={'Ukulele':'尤克里里','Mandolin':'曼陀林','12-String Guitar':'十二弦吉他','Hawaiian Guitar':'夏威夷吉他','Solo French Horn':'独奏圆号','Tin Whistle':'爱尔兰哨笛','Church Bells':'教堂钟','Castanets':'响板','Tambourine':'铃鼓','Full Orchestra':'交响乐团','Woodwind Choir':'木管组','Concert Bass Drum':'音乐会大鼓','Taisho Koto':'大正琴','Rain':'雨声','Thunder':'雷声','Wind':'风声','Windchime':'风铃','Stream':'溪流','Bird 2':'鸟鸣二','Italian Accordion':'意大利手风琴','Cymbal Crash':'强音镲','Carillon':'钟琴','Bell Tower':'钟楼','Bell Piano':'铃音钢琴'}
const family=['键盘','键打','键盘','吉他','贝斯','弓弦','合奏','铜管','簧片','木管','电子','电子','电子','民族','打击','音效']
const kits=['标准鼓组一','标准鼓组二','标准鼓组三','房间鼓组','强力鼓组','电子鼓组','八零八鼓组','舞曲鼓组','爵士鼓组','刷鼓','交响鼓组','音效鼓组','复古鼓组']
let kit=0
// Keep the original group and localized aliases for existing scores and search.
const families={
  键盘:'Keyboards',键打:'Mallets',簧片:'Reeds',吉他:'Guitars',贝斯:'Bass',
  弓弦:'Bowed strings',拨弦:'Plucked strings',鼓类:'Drums',合奏:'Ensembles',
  人声:'Vocals',铜管:'Brass',木管:'Woodwinds',电子:'Synths',民族:'World',
  打击:'Percussion',音效:'Sound effects',鼓组:'Drum kits',中国民乐:'Chinese instruments'
}
export const instruments=gm.map(p=>{
  let group=p.drums?'鼓组':family[p.program>>3]
  if(!p.drums){
    if(p.program===46)group='拨弦'
    if(p.program===47)group='鼓类'
    if([21,22,23].includes(p.program))group='簧片'
    if(p.program>=68&&p.program<72)group='木管'
    if(p.program>=52&&p.program<=54)group='人声'
  }
  const zh=p.drums?kits[kit++]:variants[p.name]||labels[p.program]+(p.bank?' · '+p.bank:'')
  return {...p,zh,group,source:'GeneralUser GS',hit:group==='打击'||group==='鼓类'}
}).concat(expansion).map(p=>({...p,family:families[p.group]}))
export const aliases={piano:'Grand Piano',sax:'Tenor Sax',bass:'Acoustic Bass',drums:'Standard 1',strings:'Slow Strings',guitar:'Nylon Guitar',钢琴:'Grand Piano',萨克斯:'Tenor Sax',吉他:'Nylon Guitar',贝斯:'Acoustic Bass',鼓:'Standard 1',民谣吉他:'Steel Guitar',木吉他:'Steel Guitar',古典吉他:'Nylon Guitar',电吉他:'Clean Guitar',竖琴:'Concert Harp',黑管:'Clarinet',大管:'Bassoon',法国号:'Solo French Horn',圆号:'Solo French Horn',笛子:'Dizi',箫:'Xiao',排笛:'Pan Flute',非洲鼓:'Djembe',颤音铁琴:'Vibraphone',手风琴:'Accordion',架子鼓:'Standard 1',施坦威:'Steinway B',雅马哈:'Yamaha Upright',鼓刷:'Brush',卡洪鼓:'Cajon',马林巴琴:'Marimba',大锣:'Tam Tam',琵琶琴:'Pipa'}


