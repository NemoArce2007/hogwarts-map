import { BookOpen, Castle, Telescope, Trees, Sprout, House, Waves, TowerControl, Fence, Church, Clock3, Landmark, Flag, Bird, Sailboat, School, LibraryBig, DoorOpen, FerrisWheel, Footprints, LandPlot, Columns3, Bell, Telescope as Observatory, Flower2 } from 'lucide'
import type {Point} from './geometry'

export const symbols = {
  hall:Church, stairs:Castle, astronomy:Telescope, clock:Clock3, viaduct:Columns3, boathouse:Sailboat,
  pitch:Flag, lake:Waves, owlery:Bird, hut:House, forest:Trees, greenhouses:Sprout, library:LibraryBig,
  gryffindor:TowerControl, entrance:DoorOpen, central:School, bell:Bell, quad:Landmark, west:BookOpen,
  transfiguration:Flower2, woodbridge:Fence, stonebridge:Footprints, grounds:LandPlot, circle:FerrisWheel, study:Observatory
}
export type PlaceID=keyof typeof symbols
export const regions=['全部','南翼','北翼','校园周边'] as const
export type View = [azimuth:number,elevation:number,distance:number,x:number,y:number,z:number]
export type Place={
  id:PlaceID
  title:string
  en:string
  region:1|2|3
  desc:string
  more:string
  pin:Point
  view:View
  rank:number
  alias:string
}
function place(id:PlaceID,title:string,en:string,region:1|2|3,pin:Point,view:View,rank:number,desc:string,more:string,alias=''):Place {
  return {id,title,en,region,pin,view,rank,desc,more,alias}
}

export const places=[
  place('boathouse','船屋','Boathouse',3,[156,23,101],[110,15,121,151,16,99],4,
    '新生第一次到达霍格沃茨，要乘小船横渡黑湖。船屋的两道拱门就在城堡下方，通往岸边的石阶。','顺着灯火往上看，石阶在岩壁上几度折返，尽头是礼堂外的庭院。','码头 船坞 小船 石阶'),
  place('entrance','入口庭院','Entrance Courtyard',1,[38,86,74],[80,52,114,37,84,72],14,
    '从湖边爬上长阶，就到了礼堂前的石铺庭院。东侧是高架桥头，另一边的门厅通往礼堂。','低矮的尖拱回廊在三面围出一小块露天空间。','门厅 前庭'),
  place('hall','礼堂','Great Hall',1,[-7,111,108],[43,12,155,2,101,101],0,
    '开学晚宴、分院仪式和每天的三餐都在这里举行。四张长桌分属四个学院，施了魔法的天花板映着户外的天空。','沿临湖的长墙数一数，九扇高窗之间各有一道石扶壁，扶壁上还有细小的尖塔。','大礼堂 大厅 分院 餐厅'),
  place('stairs','大理石楼梯塔','Grand Staircase Tower',1,[4,181,71],[68,10,261,4,142,71],2,
    '礼堂背后的巨大圆塔把城堡各层连在一起。交错的楼梯、会动的肖像与层层平台，使这里成了校内最容易迷路的地方之一。','塔顶一侧挑出三座更小的尖塔。那是校长办公室的位置。','主塔 大楼梯 主楼 大理石阶梯'),
  place('study','校长办公室','Headmaster’s Office',1,[17,182,80],[98,8,88,15,173,79],17,
    '主塔锥顶外伸的三座小塔属于校长办公室。要进入圆形办公室，先得向守门的石像说出口令。','把视角转到侧面，可以看清三座小塔不同的高度和向下收尖的石托。','邓布利多 校长室'),
  place('gryffindor','格兰芬多塔','Gryffindor Tower',1,[2,154,14],[98,26,145,2,127,14],12,
    '格兰芬多学生的公共休息室与宿舍藏在高塔里，入口由胖夫人的肖像看守。','尖顶的四座小角塔围着一座更高的塔亭。从这里能俯瞰南翼的内庭。','格兰芬多学院 宿舍 公共休息室'),
  place('quad','四方庭院','Quad Courtyard',1,[-30,84,37],[-45,63,182,-31,94,37],19,
    '南翼的楼群围成一个方形内院。外侧有面向黑湖的高墙，内侧的回廊围着一片草坪。','西边的空中连廊横过岩缝，通向大钟楼。','南庭院 内庭 医疗翼'),
  place('clock','大钟楼','Clock Tower',1,[-107,128,37],[-65,12,183,-103,111,37],7,
    '从西边的木桥回望城堡，正对着桥头的是大钟楼。钟面下方的庭院里有一座小喷泉。','绕到西侧，能看到深色钟盘、金色指针和环绕庭院的尖拱廊。','钟塔 钟楼庭院 医疗翼'),
  place('woodbridge','木桥','Wooden Bridge',1,[-179,87,37],[-21,16,154,-182,77,37],9,
    '木桥从钟楼庭院通向西侧山坡。窄长的桥面微微起伏，木屋顶沿着整段峡谷延伸。','把视角放低，从侧面能看见木梁在桥下交叉成两列支架。','廊桥 长桥'),
  place('stonebridge','石桥','Stone Bridge',1,[19,89,2],[82,48,154,19,89,1],21,
    '这条有顶的短桥连接两侧楼群，在高架桥的内侧横跨峡谷。','切到俯视视角，可以分辨这条斜向的捷径。','小桥'),
  place('viaduct','高架桥','Viaduct',1,[49,79,29],[76,10,173,49,63,29],3,
    '石桥把礼堂前的庭院和北翼入口连在一起。高耸的桥墩落入峡谷，桥面从两处岩台之间跨过。','桥身有上下两排拱。夜里，沿栏杆亮起的一列灯火最容易辨认。','长桥 石拱桥 高架石桥'),
  place('library','图书馆','Library',2,[72,108,-64],[113,25,190,61,99,-59],13,
    '北翼长廊通往图书馆。书架深处的禁书区单独隔开，学生借阅那里的书需要教授签字。','临近温室的一排尖窗，是从湖岸辨认这片建筑的线索。','禁书区 图书馆附楼'),
  place('central','中央塔','Central Tower',2,[55,157,-43],[85,14,180,55,131,-43],8,
    '在北翼长廊交汇的地方，一座高大的方塔从屋脊间升起。它南接高架桥门楼，北向双钟塔。','看看塔顶的四个角，每处都有一座附着在方塔外沿的小尖塔。','中央大厅'),
  place('astronomy','天文塔','Astronomy Tower',2,[-28,179,-35],[29,12,158,-28,156,-35],1,
    '夜间的天文学课在这里进行。学生架起望远镜，对照星图记录行星的位置和卫星的运动。','沿塔身向上看，半圆形观测台向外挑出，斜屋脊和弧形屋面在这里相接。','天文学 观星塔 天文台'),
  place('transfiguration','变形庭院','Transfiguration Courtyard',2,[11,85,-79],[-16,63,177,11,92,-79],15,
    '变形课教室附近的庭院由四面回廊环绕。草坪中央的喷泉和交叉小径将内院分成四块。','从上方看，天文塔就在庭院的西南角。','变形课 变形术 变形学庭院 中庭'),
  place('bell','双钟塔','Bell Towers',2,[67,147,-119],[143,20,208,56,111,-119],11,
    '北侧两座并立的方塔夹着通往校园草地的入口。两塔的尖顶彼此呼应。','从北侧转到东侧，可以看到玻璃温室紧挨着双塔下方的石墙。','钟楼 双子塔'),
  place('west','西侧教学楼','West Wing',2,[-90,123,-105],[-121,26,209,-78,100,-107],18,
    '西翼楼群顺着崖顶折转，两座圆塔紧贴长廊，另一侧的山坡向飞行课草坪展开。','从草坪往回看，圆塔和四方形的双钟塔形成两组不同的轮廓。','西塔 教室'),
  place('greenhouses','草药学温室','Herbology Greenhouses',2,[93,88,-91],[127,32,170,85,83,-103],5,
    '学生在温室里辨认、栽培和照料魔法植物。给曼德拉草换盆时，记得先戴好耳罩。','成排的玻璃屋顶沿北翼折了一个直角，外侧还有一座多边形小暖房。','草药课 温室 暖房 植物'),
  place('grounds','飞行课草坪','Training Grounds',3,[-71,82,-165],[-140,44,238,-74,77,-161],20,
    '第一次练习骑扫帚时，学生们在城墙边的草地上排成两行。','沿围墙走一圈，能看到小型瞭望塔和西翼的屋顶。','飞行课 训练场 扫帚'),
  place('pitch','魁地奇球场','Quidditch Pitch',3,[-310,128,-140],[32,29,353,-310,95,-140],6,
    '四个学院的观众席围着椭圆形球场。场地两端各有三只金色球环，追球手将鬼飞球投进其中就能得分。','从高处可以看清球场的中圈、两端的得分区和六根高低错落的球柱。','体育场 魁地奇 比赛'),
  place('circle','石阵','Stone Circle',3,[-229,86,37],[-35,24,87,-229,81,37],23,
    '穿过木桥，山坡上有一圈立石。这里是离开城堡、前往林边小屋的路标。','从石阵回望，木桥的屋脊正对着钟楼的钟面。','石圈 巨石阵'),
  place('hut','海格小屋','Hagrid’s Hut',3,[-260,86,82],[47,14,53,-260,78,82],10,
    '林场看守的小屋坐落在禁林边。两间八角形石屋挨在一起，门前围着小小的南瓜地。','绕到屋前，能看到矮木栏、门灯和从石板屋顶伸出的烟囱。','海格的小屋 南瓜地 猎场看守'),
  place('owlery','猫头鹰棚屋','Owlery',3,[-249,168,187],[66,12,167,-249,143,187],5,
    '学校和学生的猫头鹰住在远离主堡的山顶石塔。敞开的窗口让它们能随时出发投递信件。','从这座孤塔向东北望去，隔着山谷就是钟楼一带。','猫头鹰屋 猫头鹰塔 鸮屋'),
  place('forest','禁林','Forbidden Forest',3,[-409,140,40],[13,18,280,-409,112,40],16,
    '城堡外侧的山坡生长着茂密的树林。学生平日不得擅自走进禁林，保护神奇动物课有时会在林缘进行。','坡地从海格小屋向西抬升，越过山脊可以望见球场。','森林 林场'),
  place('lake','黑湖','Black Lake',3,[110,2,223],[29,1.8,548,20,78,118],12,
    '黑湖环抱着城堡的岩岸。新生乘船横渡湖面时，最先映入眼帘的是山崖上的尖顶和礼堂长窗。','试试切到星夜，看船灯和高窗的倒影落在水面上。','大湖 湖泊')
]
export const byId=new Map(places.map(p=>[p.id as string,p]))
export const panorama:View=[55,5,596,19,79,15]
export const overhead:View=[0,89.95,842,-93,81,-10]
