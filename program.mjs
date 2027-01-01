import {extra,meta} from './catalog.mjs?v=401'
// category, name, view, movement signal, targets (prime movers first), recording tip, cue
const table={
 squat:[0,'스쿼트','측면','knee','quad glute add core','발과 머리까지 옆에서 담으세요.','발바닥 전체를 지지하고 골반과 어깨가 함께 올라오는지 확인하세요.'],
 push:[1,'푸시업','측면','elbow','pec tri frontDelt abs','바닥 높이에서 손목과 발끝까지 담으세요.','가슴과 골반이 함께 올라오도록 몸통을 유지하세요.'],
 lunge:[0,'런지','측면','knee','quad glute med ham','앞뒤 발이 겹치지 않도록 찍으세요.','앞발을 지지하고 몸통이 좌우로 흔들리지 않는지 확인하세요.'],
 hinge:[0,'루마니안 데드리프트','측면','hip','glute ham back add','원판이 무릎을 가리지 않도록 촬영하세요.','무릎을 조금 굽히고 엉덩이를 뒤로 보낼 때 중량이 몸에서 멀어지지 않는지 확인하세요.'],
 press:[1,'숄더프레스','정면','elbow','delt tri trap serr','팔을 다 폈을 때도 양 손목이 보여야 합니다.','반동을 줄이고 양손을 같은 속도로 밀어 보세요.'],
 split:[0,'불가리안 스플릿 스쿼트','측면','knee','quad glute med ham','앞다리를 카메라 쪽에 두고 뒷발 받침까지 담으세요.','앞발을 고정하고 골반이 돌아가지 않는지 확인하세요.'],
 goblet:[0,'고블릿 스쿼트','측면','knee','quad glute add core','가슴 앞의 중량과 발을 함께 담으세요.','중량을 몸 가까이에 두고 발바닥으로 바닥을 밀어 보세요.'],
 step:[0,'스텝업','측면','knee','quad glute ham med','바닥에서 시작해 같은 발을 올렸다 내리세요.','올라간 발을 발판에 충분히 얹고 반대발의 반동을 줄이세요.'],
 thrust:[0,'힙 스러스트','측면','hip+','glute ham quad core','벤치 옆에서 어깨와 골반을 모두 담으세요.','허리를 과하게 젖히지 않고 골반을 펴 보세요.'],
 calf:[0,'카프 레이즈','측면','rise+','calf soleus tib core','발을 가리지 않게 카메라를 고정하고 전신을 담으세요. 발목 높이로 셉니다.','발목이 흔들리지 않도록 천천히 높이를 조절하세요.'],
 bench:[1,'벤치프레스','측면','elbow','pec tri frontDelt serr','벤치 옆에서 원판에 가리지 않는 팔을 담으세요.','손목과 팔꿈치의 정렬을 확인하며 반동 없이 밀어 보세요.'],
 dumbbell:[1,'덤벨 체스트 프레스','측면','elbow','pec tri frontDelt serr','벤치 옆에서 손목과 팔꿈치가 보여야 합니다.','손목이 꺾이지 않게 하고 일정한 궤적으로 밀어 보세요.'],
 row:[1,'덤벨 로우','측면','elbow','lat upper bi back','당기는 쪽 팔이 카메라를 향하게 하세요.','상체 반동을 줄이고 팔꿈치를 몸 가까이 당겨 보세요.'],
 raise:[1,'사이드 레터럴 레이즈','정면','shoulder+','delt supra trap serr','양팔이 화면 밖으로 나가지 않게 찍으세요.','팔꿈치의 굽힘을 일정하게 유지하고 어깨가 귀에 가까워지는지 살펴보세요.'],
 curl:[1,'덤벨 컬','측면','elbow','bi brach fore core','팔꿈치와 손목이 겹치지 않게 옆에서 찍으세요.','위팔의 앞뒤 흔들림을 줄이고 팔꿈치를 중심으로 움직이세요.'],
 pull:[1,'풀업','정면','elbow','lat bi upper core','바에 매달린 자세에서 시작하세요.','몸을 흔들지 않고 두 팔이 비슷한 속도로 당겨지는지 확인하세요.'],
 burpee:[2,'버피','측면','tilt+','quad pec glute core','선 자세부터 바닥 자세까지 전신을 담으세요.','바닥 구간에서 몸통이 꺾이지 않는지 확인하고 일어서세요.'],
 swing:[2,'케틀벨 스윙','측면','hip','glute ham back core','몸과 케틀벨의 전체 이동 범위를 담으세요.','팔로 들어 올리기보다 엉덩이를 펴는 타이밍을 확인하세요.'],
 thruster:[2,'덤벨 스러스터','측면','knee','quad delt glute tri','스쿼트부터 머리 위로 뻗은 손까지 담으세요.','다리를 펴는 흐름이 팔을 밀어 올리는 동작으로 이어지는지 보세요.'],
 climb:[2,'마운틴 클라이머','측면','hip','flex abs quad delt','양쪽 무릎을 번갈아 당기세요. 선택한 다리 기준입니다.','손으로 바닥을 지지하며 골반 높이를 일정하게 유지하세요.'],
 jack:[2,'점핑잭','정면','shoulder+','med delt calf core','양손과 양발이 모두 보이게 찍으세요.','팔과 다리가 함께 벌어지고 모이는지 확인하세요.'],
 box:[2,'박스 점프','측면','knee','quad glute calf ham','한 번 점프한 뒤 걸어 내려오세요. 도약과 착지 굽힘을 따로 셀 수 있습니다.','착지 시 양발이 발판에 안정적으로 닿는지 확인하세요.'],
 high:[2,'하이 니','측면','hip','flex quad calf core','머리부터 발끝까지 담으세요. 선택한 다리 기준입니다.','몸통이 뒤로 젖혀지지 않는 범위에서 무릎을 들어 보세요.'],
 jump:[2,'점프 스쿼트','측면','knee','quad glute calf ham','점프 정점부터 착지까지 담으세요.','착지할 때 무릎과 고관절이 함께 굽혀지는지 확인하세요.'],
 plank:[3,'플랭크','측면','hold','abs core glute serr','버티는 구간만 잘라서 촬영하세요.','어깨와 골반, 발목이 거의 일직선으로 유지되는지 살펴보세요.'],
 side:[3,'사이드 플랭크','정면','hold','oblique med delt core','가슴 앞에서 몸 전체가 보이게 버티는 구간만 촬영하세요.','골반이 아래로 처지는지 확인하세요.'],
 crunch:[3,'크런치','측면','hip','abs oblique flex core','어깨와 골반을 가리지 마세요. 상체 굽힘의 대리 지표입니다.','목을 당기지 말고 상체가 들리는 폭을 일정하게 유지하세요.'],
 leg:[3,'레그 레이즈','측면','hip','flex abs quad oblique','누운 상태에서 발이 올라가는 범위까지 찍으세요.','몸통을 지지할 수 있는 범위까지만 다리를 내리세요.'],
 twist:[3,'러시안 트위스트','정면','sweep','oblique abs flex back','양손을 모으고 정면에서 찍으세요. 손이 좌우를 왕복하면 한 번입니다.','팔만 움직이거나 골반까지 크게 돌아가는지 확인하세요.'],
 bug:[3,'데드버그','측면','hip+','abs core flex oblique','한쪽 다리가 펴졌다 돌아오면 한 번입니다.','팔다리가 멀어지는 동안 몸통의 위치가 바뀌는지 확인하세요.'],
 bicycle:[3,'바이시클 크런치','측면','hip','oblique abs flex quad','선택한 다리를 한 번 접었다 펴는 동작을 셉니다.','목을 손으로 당기지 않고 상체를 회전하세요.'],
 bird:[3,'버드독','측면','hip+','glute back abs med','네발 기기 자세에서 카메라 쪽 다리를 뻗고 돌아오세요.','다리를 뻗을 때 골반이 기울거나 허리가 과하게 젖혀지는지 보세요.']
}
Object.assign(table,extra)
export const categories=['하체','상체','전신·유산소','코어','TRX','샌드백·볼','머신·썰매·로프']
export const labels={hand:'손목 높이',hands:'양손 간격',feet:'양발 간격',sidestep:'발목 옆 이동',reach:'손의 뻗기',tap:'손과 반대 어깨 거리',knee:'무릎',hip:'고관절',elbow:'팔꿈치',shoulder:'어깨',line:'몸통 정렬',tilt:'몸통 기울기',rise:'발목 상승',sweep:'손의 좌우 이동'}
export const spec={},targets={},moves={}
export const autoIds=new Set('squat push lunge hinge press raise curl pull row burpee thruster climb jack high jump plank leg swing thrust'.split(' '))
export function build(groups){
 for(const [id,[cat,name,view,signal,parts,tip,cue]] of Object.entries(table)){
 const keys=parts.split(' '),names=keys.map(k=>groups[k][0])
 const key=signal==='hold'?'line':signal.replace('+','')
 spec[id]={...meta[id],cat,name,view,key,peak:signal.endsWith('+'),hold:signal==='hold',unit:['rise','sweep','hand','hands','feet','sidestep','reach','tap'].includes(key)?'%':'°',tip,cue,auto:autoIds.has(id)}
 targets[id]=keys
 moves[id]=[name,view,labels[key],names.slice(0,2).join(' · '),names.slice(2).join(' · '),tip,cue]
 }
}
export const groups={
 quad:['대퇴사두근','허벅지 앞쪽','굽힌 무릎을 펴며 일어날 때 힘을 냅니다.'],
 glute:['대둔근','엉덩이 뒤쪽','굽힌 고관절을 펴서 몸을 일으킵니다.'],
 add:['내전근','허벅지 안쪽','다리를 몸 중앙으로 모으고 고관절을 안정시키는 데 관여합니다.'],
 core:['몸통 안정근','복부와 허리','몸통이 흔들리지 않도록 지지합니다. 그림에는 복부와 허리의 대표 부위를 표시했습니다.'],
 pec:['대흉근','가슴 앞쪽','양팔을 가슴 앞으로 모으고 미는 동작에 관여합니다.'],
 tri:['상완삼두근','위팔 뒤쪽','팔꿈치를 펴는 역할을 합니다.'],
 frontDelt:['전면 삼각근','어깨 앞쪽','위팔을 몸 앞쪽으로 움직이는 데 관여합니다.'],
 abs:['복부 근육','배 앞쪽과 옆쪽','몸통을 굽히거나 흔들리지 않게 지지합니다.'],
 med:['중둔근','엉덩이 위·바깥쪽','한쪽 다리에 무게를 실을 때 골반을 안정시킵니다.'],
 ham:['햄스트링','허벅지 뒤쪽','고관절을 펴거나 무릎을 굽히는 데 관여합니다.'],
 back:['척추기립근','척추 양옆의 허리 부위','상체를 숙인 상태에서 척추를 지지합니다. 허리 쪽의 대표 위치를 표시했습니다.'],
 delt:['삼각근','어깨 앞쪽과 옆쪽','팔을 들어 올립니다. 어깨 앞쪽과 옆쪽을 중심으로 표시했습니다.'],
 trap:['승모근','목 뒤와 등 위쪽','팔을 머리 위로 올릴 때 견갑골의 회전을 돕습니다.'],
 serr:['전거근','겨드랑이 아래 옆구리','견갑골을 갈비뼈에 밀착시키고 위쪽으로 회전하도록 돕습니다.']
}

Object.assign(groups,{
 calf:['비복근','종아리 뒤쪽','발뒤꿈치를 드는 동작에 관여합니다.'],
 soleus:['가자미근','종아리 깊은 층','발목을 펴는 근육입니다. 아래쪽에 드러나는 위치를 간략히 표시했습니다.'],
 tib:['전경골근','정강이 앞쪽','발목을 조절하는 근육입니다.'],
 lat:['광배근','등 양옆','위팔을 몸통 쪽으로 당깁니다.'],
 upper:['등 상부 근육','날개뼈 주변','견갑골을 몸통 쪽으로 모으고 고정합니다.'],
 bi:['상완이두근','위팔 앞쪽','팔꿈치를 굽히는 동작에 힘을 냅니다.'],
 fore:['전완근','아래팔','물체를 쥐고 손목을 고정합니다.'],
 brach:['상완근','위팔 앞쪽 아래','팔꿈치를 굽힙니다. 이두근 아래 깊은 위치를 간략히 표시했습니다.'],
 supra:['극상근','어깨뼈 위쪽','팔을 옆으로 들어 올릴 때 어깨 관절을 안정시킵니다. 깊은 근육의 대략적인 위치입니다.'],
 flex:['고관절 굴곡근','골반 앞쪽','허벅지를 몸통 쪽으로 끌어당깁니다. 깊은 근육의 대략적인 위치입니다.'],
 oblique:['복사근','옆구리','몸통을 돌리거나 기울어지지 않게 지지합니다.']
})
build(groups)
