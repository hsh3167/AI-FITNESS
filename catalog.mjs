// Stable IDs keep saved workouts independent of translated display names.
export const kit={
 bw:'맨몸',db:'덤벨',bb:'바벨',kb:'케틀벨',bag:'샌드백',ball:'메디신볼',trx:'TRX',band:'밴드',box:'박스·벤치',bar:'철봉',erg:'로잉·스키',bike:'바이크',sled:'슬레드',rope:'배틀로프',skip:'줄넘기',plate:'원판'
}
const startTips={
 rowErg:'발판과 좌석, 손잡이까지 측면에서 담으세요. 무릎을 접고 팔을 뻗은 캐치에서 시작하세요.',
 bikeErg:'측면에서 카메라 쪽 페달이 가장 낮은 순간부터 찍으세요. 고관절과 발목까지 담으세요.',
 airBike:'핸들과 페달을 함께 담고 카메라 쪽 페달이 내려간 상태에서 시작하세요.',
 trxHam:'누운 자세에서 스트랩에 건 뒤꿈치와 골반까지 담고 다리를 편 상태에서 시작하세요.',

}
const original={
 squat:'bw squat',push:'bw push up',lunge:'bw forward lunge',hinge:'bb,db,kb romanian deadlift rdl',press:'db,bb shoulder press',
 split:'box,db bulgarian split squat',goblet:'kb,db goblet squat',step:'box step up',thrust:'box,bb hip thrust',calf:'bw calf raise',
 bench:'bb,box bench press',dumbbell:'db,box chest press',row:'db bent over row',raise:'db lateral raise',curl:'db biceps curl',pull:'bar pull up',
 burpee:'bw burpee',swing:'kb kettlebell swing',thruster:'db dumbbell thruster',climb:'bw mountain climber',jack:'bw jumping jack',box:'box box jump',high:'bw high knees',jump:'bw jump squat',
 plank:'bw plank',side:'bw side plank',crunch:'bw crunch',leg:'bw leg raise',twist:'bw,ball russian twist',bug:'bw dead bug',bicycle:'bw bicycle crunch',bird:'bw bird dog'
}
export const meta={}
function tag(id,tags,english){
 meta[id]={gear:tags.split(','),english}
}
for(const [id,item] of Object.entries(original))tag(id,item.split(' ')[0],item.slice(item.indexOf(' ')+1))
export const signalTips={
 knee:'엉덩이부터 발목까지 담고 무릎을 편 자세에서 시작하세요.',
 hip:'어깨와 골반, 무릎이 함께 보이게 찍으세요.',
 elbow:'어깨와 팔꿈치, 손목이 겹치지 않게 찍으세요.',
 shoulder:'위팔과 몸통이 모두 보이게 촬영하세요.',
 tilt:'어깨와 골반을 가리지 말고 몸통이 세워진 상태부터 담으세요.',
 hand:'손목을 끝까지 담으세요. 어깨에 대한 손목 높이를 사용합니다.',
 hands:'두 손이 벌어질 때도 화면에 들어와야 합니다.',
 feet:'양 발목의 간격이 보이게 발까지 담으세요.',
 sweep:'두 손이 좌우를 한 번 왕복하는 구간을 담으세요.',
 rise:'카메라를 고정하고 발목과 바닥을 함께 담으세요.',
 hold:'동작을 유지하거나 이동하는 구간만 담으세요. 추적 시간으로 표시합니다.',
 tap:'지지하는 손과 반대쪽 어깨가 모두 보이게 찍으세요.',
 reach:'두 손과 가슴 사이 거리가 보이도록 측면에서 찍으세요.',
 sidestep:'양 발목과 골반이 잘 보이게 정면에서 촬영하세요.'
}
export const extra={}
// id | name | English search terms | equipment | metric (+ for maxima) | muscles | coaching cue
function add(category,body){
 for(const line of body.trim().split('\n')){
 const [id,name,en,gear,sig,parts,cue]=line.split('|')
 const view=sig.startsWith('F')?'정면':'측면',signal=sig.replace(/^F/,'')
 if(meta[id]||!cue||!signalTips[signal.replace('+','')])throw Error('Invalid profile '+id)
 tag(id,gear,en)
 extra[id]=[category,name,view,signal,parts,startTips[id]||signalTips[signal.replace('+','')],cue]
 }
}
add(0,`
backSquat|바벨 백 스쿼트|back squat|bb|knee|quad glute add back|내려가는 동안 바벨이 발의 중심에서 크게 벗어나는지 확인하세요.
frontSquat|바벨 프런트 스쿼트|front squat|bb|knee|quad glute core upper|바닥에서 일어날 때 팔꿈치가 먼저 떨어지는지 살펴보세요.
zercher|저처 스쿼트|zercher squat|bb|knee|quad glute core bi|팔에 받친 바와 가슴 사이 간격을 일정하게 유지해 보세요.
boxSquat|박스 스쿼트|box squat|box,bb|knee|quad glute ham core|박스에 닿는 순간 몸통이 뒤로 넘어가는지 보세요.
sumo|덤벨 스모 스쿼트|sumo squat|db,kb|knee|quad glute add core|발을 넓혀 선 상태에서 중량이 두 발 사이로 내려가는지 확인하세요.
pistol|피스톨 스쿼트|pistol single leg squat|bw|knee|quad glute med core|지지하는 쪽을 선택하고 반대발이 바닥에 닿는지 살펴보세요.
wallSit|월 싯|wall sit|bw|hold|quad glute calf core|벽에 기대 앉은 동안 엉덩이 높이가 달라지는지 확인하세요.
heelSquat|뒤꿈치 높인 스쿼트|heels elevated squat|plate,db|knee|quad glute add core|뒤꿈치를 받친 원판 위에서 발이 밀리지 않는지 확인하세요.
splitStatic|스플릿 스쿼트|static split squat|bw,db|knee|quad glute med add|앞다리를 선택하고 앞발이 고정된 상태로 내려가는지 보세요.
reverse|리버스 런지|reverse lunge|bw,db|knee|quad glute med ham|제자리에서 뒷발을 뻗었다가 돌아오며 앞다리의 흔들림을 살피세요.
walkLunge|워킹 런지|walking lunge|bw,db|knee|quad glute ham med|보폭과 몸통 기울기를 반복마다 비교하세요. 한쪽 무릎 기준입니다.
lateral|사이드 런지|lateral side lunge|bw,db|Fsidestep+|glute quad add med|선택한 다리를 옆으로 내딛고 중앙으로 돌아오세요. 골반과 발목의 간격을 비교합니다.
curtsy|커티시 런지|curtsy lunge|bw,db|knee|glute quad med add|앞다리를 선택하고 뒷발이 교차할 때 몸통의 회전을 확인하세요.
jumpLunge|점프 런지|jumping alternating lunge|bw|knee|quad glute calf med|발을 교대할 때 착지마다 무릎이 굽혀지는 폭을 살펴보세요.
stepDown|박스 스텝다운|box step down|box|knee|quad glute med calf|박스 위 다리를 선택하세요. 내려갈 때 몸이 한쪽으로 쏠리는지 확인하세요.
deadlift|바벨 데드리프트|conventional deadlift|bb|hip+|glute quad ham back|바닥에서 시작해 서고 다시 내려오세요. 바와 정강이의 거리를 확인하세요.
sumoDead|스모 데드리프트|sumo deadlift|bb,kb|hip+|glute quad add back|바닥부터 시작하며 중량과 어깨가 함께 올라오는지 확인하세요.
kDead|케틀벨 데드리프트|kettlebell deadlift|kb|hip+|glute ham quad back|바닥에 놓인 벨을 들 때 손이 두 발 사이에 놓이는지 보세요.
oneRdl|싱글 레그 데드리프트|single leg rdl|db,kb|hip|glute ham med core|지지하는 다리를 선택하고 몸통과 뒷다리가 함께 움직이는지 확인하세요.
goodMorning|바벨 굿모닝|good morning|bb|hip|ham glute back core|고관절을 접을 때 무릎 굽힘과 몸통의 변화를 함께 비교하세요.
bridge|글루트 브리지|glute bridge|bw|hip+|glute ham core add|바닥에 누운 상태부터 시작해 골반이 내려올 때까지 담으세요.
singleBridge|싱글 레그 브리지|single leg bridge|bw|hip+|glute ham med core|지지하는 다리를 선택하고 반대쪽 골반이 내려가는지 확인하세요.
bandWalk|밴드 사이드 워크|lateral band walk|band|Ffeet+|med glute quad core|양발 간격이 넓어졌다 좁아지는 한 주기를 셉니다. 무릎 높이를 비교하세요.
kickback|밴드 힙 킥백|glute kickback|band|hip+|glute ham med core|몸통을 살짝 기울여 고정한 상태에서 운동하는 다리가 펴지는 범위를 비교하세요.
`)
add(1,`
inclinePress|인클라인 덤벨 프레스|incline chest press|db,box|elbow+|pec tri frontDelt serr|가슴 옆에서 시작하고 벤치에서 어깨가 먼저 들리는지 관찰하세요.
floorPress|덤벨 플로어 프레스|floor press|db|elbow+|pec tri frontDelt serr|팔꿈치를 바닥에 댄 상태부터 시작해 매회 같은 위치로 돌아오는지 보세요.
fly|덤벨 체스트 플라이|chest fly|db,box|Fhands+|pec frontDelt bi serr|벤치의 발끝 쪽에서 촬영하고 양팔을 펼 때 팔꿈치 굽힘을 비교하세요.
pullover|덤벨 풀오버|dumbbell pullover|db,box|shoulder+|lat pec tri core|가슴 위에서 시작하고 중량을 머리 뒤로 보낼 때 몸통이 들리는지 살펴보세요.
inclinePush|인클라인 푸시업|incline push up|box|elbow|pec tri frontDelt core|손을 박스에 올리고 가슴과 골반이 동시에 이동하는지 확인하세요.
declinePush|디클라인 푸시업|decline push up|box|elbow|pec tri frontDelt core|발을 박스에 올린 상태로 어깨와 발목 사이의 몸통 정렬을 확인하세요.
diamond|다이아몬드 푸시업|diamond narrow push up|bw|elbow|tri pec frontDelt core|손을 가깝게 둔 채 팔꿈치가 펴지는 타이밍을 비교하세요.
handPush|핸드 릴리스 푸시업|hand release push up|bw|elbow|pec tri frontDelt core|바닥에서 손을 뗐다가 다시 짚을 때 가슴과 골반이 함께 움직이는지 보세요.
pikePush|파이크 푸시업|pike push up|bw|elbow|delt tri trap serr|골반을 높인 자세로 팔을 굽힐 때 머리의 궤적을 확인하세요.
dip|벤치 딥스|bench dips|box|elbow|tri frontDelt pec core|팔을 편 자세에서 시작하고 골반과 벤치 사이 거리를 비교하세요.
renegade|레니게이드 로우|renegade row|db|elbow|lat upper bi core|당기는 팔을 선택하세요. 덤벨이 올라올 때 골반이 크게 돌아가는지 살펴보세요.
bbRow|바벨 벤트오버 로우|bent over barbell row|bb|elbow|lat upper bi back|바를 당기면서 상체가 함께 일어나는지 비교하세요.
supportedRow|체스트 서포티드 로우|chest supported row|db,box|elbow|upper lat bi trap|벤치에 가슴을 댄 상태에서 양쪽 팔꿈치의 이동 폭을 보세요.
upright|덤벨 업라이트 로우|upright row|db,bb|Fhand+|delt trap bi fore|손목을 올리면서 어깨 높이가 좌우로 달라지는지 확인하세요.
reverseFly|덤벨 리버스 플라이|rear delt reverse fly|db|Fhands+|upper delt trap core|숙인 몸통의 높이와 양손을 벌리는 폭을 일정하게 유지해 보세요.
hammer|해머 컬|hammer curl|db|elbow|brach bi fore core|손바닥이 마주 보게 잡고 팔꿈치가 앞으로 움직이는지 확인하세요.
zpress|덤벨 Z 프레스|seated z press|db|Felbow+|delt tri trap core|앉아서 어깨 높이부터 밀 때 몸통이 뒤로 젖혀지는지 살펴보세요.
arnold|아놀드 프레스|arnold press|db|Felbow+|delt tri serr trap|가슴 앞에서 시작하세요. 손목 회전은 영상에서 직접 확인하세요.
frontRaise|덤벨 프런트 레이즈|front raise|db,plate|shoulder+|frontDelt trap serr core|팔을 올릴 때 어깨와 골반의 상대 위치를 비교하세요.
extension|오버헤드 삼두 익스텐션|overhead triceps extension|db|elbow|tri delt core fore|팔을 편 상태에서 시작해 팔꿈치가 굽혀질 때 위팔의 이동을 확인하세요.
trikick|덤벨 트라이셉스 킥백|triceps kickback|db|elbow+|tri delt upper core|팔을 굽힌 자세에서 시작해 팔꿈치가 펴질 때 위팔의 위치를 비교하세요.
chin|친업|chin up|bar|Felbow|lat bi upper core|매달린 상태에서 당길 때 두 팔의 움직임과 몸통 반동을 비교하세요.
`)
add(2,`
snatch|덤벨 스내치|single arm snatch|db|hand+|glute quad delt trap|사용하는 팔을 선택하고 바닥에서 머리 위로 올리는 손목의 경로를 확인하세요.
cleanPress|덤벨 클린 앤 프레스|clean and press|db|hand+|glute delt quad tri|아래에서 시작해 어깨에 받은 뒤 머리 위까지 올리고 다시 처음으로 돌아오세요.
pushPress|푸시 프레스|push press|db,bb|hand+|delt tri quad glute|어깨 높이에서 시작해 무릎을 펴는 동작과 손목이 올라가는 시점을 비교하세요.
hangClean|바벨 행 클린|hang clean|bb|hand+|glute quad ham trap|허벅지에서 어깨까지 바가 몸 가까이 움직이는지 보세요.
powerClean|바벨 파워 클린|power clean|bb|hand+|glute quad ham trap|바닥에서 시작하고 바를 받을 때 무릎과 골반이 어떻게 굽혀지는지 관찰하세요.
highPull|바벨 하이 풀|high pull|bb|hand+|glute trap ham delt|고관절이 펴지는 동안 팔꿈치가 올라가는 시점을 확인하세요.
bbThruster|바벨 스러스터|barbell thruster|bb|hand+|quad delt glute tri|바를 어깨에 올리고 시작해 일어서면서 바를 머리 위로 미는 흐름을 확인하세요.
kClean|케틀벨 클린|kettlebell clean|kb|hand+|glute ham trap fore|사용하는 팔을 선택하고 벨이 전완에 안착하는 구간을 천천히 보세요.
kSnatch|케틀벨 스내치|kettlebell snatch|kb|hand+|glute ham delt trap|벨이 올라가고 내려올 때 손목과 어깨의 상대 위치를 비교하세요.
kPress|케틀벨 클린 앤 프레스|kettlebell clean and press|kb|hand+|glute delt ham tri|벨을 다리 사이에서 어깨로 받은 후 머리 위로 미는 순서를 살펴보세요.
singleSwing|원암 케틀벨 스윙|single arm swing|kb|hip|glute ham back fore|고관절을 접었다 펼 때 벨을 든 쪽 어깨가 먼저 돌아가는지 보세요.
kHigh|케틀벨 하이 풀|kettlebell high pull|kb|hand+|glute trap ham delt|고관절에서 시작한 움직임이 팔꿈치로 이어지는지 확인하세요.
manmaker|덤벨 맨메이커|man maker|db|tilt+|quad glute pec delt|선 상태에서 바닥으로 내려갔다 서는 큰 주기만 셉니다. 로우와 프레스는 직접 확인하세요.
devil|데빌 프레스|devil press|db|hand+|glute delt pec quad|바닥에서 시작해 양손을 머리 위까지 올렸다 내려오세요. 작은 손목 반동은 추가 집계될 수 있어요.
burpeeBox|버피 박스 점프|burpee box jump|box|tilt+|quad glute pec calf|바닥 자세를 기준으로 셉니다. 박스 위 착지는 별도로 확인하세요.
broadBurpee|버피 브로드 점프|burpee broad jump|bw|tilt+|quad glute pec calf|이동 전체를 측면에서 담으세요. 바닥 자세마다 한 번씩 셉니다.
farmer|파머스 캐리|farmer carry walk|db,kb|Fhold|fore trap core med|걷는 동안 양쪽 어깨 높이와 보폭을 살펴보세요. 거리는 계산하지 않습니다.
suitcase|수트케이스 캐리|suitcase carry|kb,db|Fhold|fore oblique med trap|한쪽에 중량을 들었을 때 몸통의 좌우 기울기를 보세요. 이동 시간만 확인합니다.
`)
add(3,`
sitUp|싯업|sit up|bw|hip|abs flex oblique core|누운 자세에서 시작하고 일어날 때 양쪽 발이 들리는지 확인하세요.
vup|브이업|v up jackknife|bw|hip|abs flex quad oblique|어깨와 다리가 동시에 올라오는지 측면에서 보세요.
reverseCrunch|리버스 크런치|reverse crunch|bw|hip|abs flex oblique core|무릎을 몸통 쪽으로 당길 때 골반이 움직이는 범위를 확인하세요.
hollow|할로우 홀드|hollow hold|bw|hold|abs flex quad oblique|다리와 어깨 높이가 달라지는 시점을 관찰하세요.
tapPlank|플랭크 숄더 탭|plank shoulder tap|bw|Ftap|core delt serr glute|선택한 손이 반대쪽 어깨로 접근할 때 골반이 회전하는지 확인하세요.
plankJack|플랭크 잭|plank jack|bw|Ffeet+|core med delt calf|앞에서 발목까지 보이게 촬영하고 다리가 벌어질 때 골반 높이를 비교하세요.
upDown|플랭크 업다운|commando up down plank|bw|elbow|tri core delt serr|손바닥으로 지지한 상태에서 시작해 한쪽 팔꿈치가 굽혀졌다 펴지는 구간을 셉니다.
flutter|플러터 킥|flutter kicks|bw|hip|flex abs quad oblique|한쪽 다리 기준으로 오르내리는 폭과 속도를 확인하세요.
hanging|행잉 니 레이즈|hanging knee raise|bar|hip|flex abs fore lat|몸통을 늘어뜨린 상태에서 무릎을 당길 때 몸이 앞뒤로 흔들리는지 확인하세요.
toesBar|토즈 투 바|toes to bar|bar|hip|abs flex lat fore|발이 철봉에 닿는지는 직접 확인하세요. 고관절 굽힘 주기를 셉니다.
woodchop|원판 우드촙|plate wood chop|plate,ball|Fhand+|oblique delt core glute|낮은 위치에서 대각선 위로 올라가는 손의 높이를 기준으로 셉니다.
pallof|밴드 팔로프 프레스|pallof press|band|reach+|oblique core pec tri|가슴 앞에서 손을 앞으로 뻗을 때 몸통의 회전을 살펴보세요.
`)
add(4,`
trxRow|TRX 로우|suspension row|trx|elbow|lat upper bi core|몸이 기울어진 상태에서 가슴과 손잡이가 가까워질 때 골반이 내려가는지 보세요.
trxHigh|TRX 하이 로우|high row|trx|Felbow|upper delt bi trap|정면에서 팔꿈치를 옆으로 당길 때 양쪽 높이를 비교하세요.
trxPress|TRX 체스트 프레스|chest press|trx|elbow|pec tri frontDelt core|팔을 편 상태에서 시작해 몸통이 한 덩어리로 이동하는지 확인하세요.
trxFly|TRX 체스트 플라이|chest fly|trx|Fhands+|pec frontDelt core bi|양손을 모았다가 벌릴 때 좌우 팔꿈치 각도를 비교하세요.
trxCurl|TRX 바이셉스 컬|biceps curl|trx|elbow|bi brach fore core|팔을 편 상태에서 손잡이를 이마 쪽으로 당길 때 팔꿈치가 내려가는지 살펴보세요.
trxTri|TRX 삼두 익스텐션|triceps extension|trx|elbow|tri delt serr core|팔을 편 자세에서 굽힐 때 위팔이 몸통에 대해 움직이는 폭을 보세요.
trxSquat|TRX 스쿼트|assisted squat|trx|knee|quad glute core upper|내려가고 올라올 때 팔로 당기는 정도가 달라지는지 확인하세요.
trxPistol|TRX 싱글 레그 스쿼트|pistol single leg squat|trx|knee|quad glute med core|지지하는 쪽을 선택해 한 발로 내려갈 때 골반의 흔들림을 확인하세요.
trxLunge|TRX 서스펜디드 런지|suspended lunge|trx|knee|quad glute med core|앞다리를 선택하고 뒷발이 스트랩에서 흔들리는지 살펴보세요.
trxHam|TRX 햄스트링 컬|hamstring curl|trx|knee|ham glute core calf|다리를 편 자세부터 시작하고 뒤꿈치를 당기는 동안 골반 높이를 비교하세요.
trxPike|TRX 파이크|suspended pike|trx|hip|abs flex delt serr|플랭크에서 무릎을 편 채 골반을 올리는 범위를 살펴보세요.
trxTuck|TRX 니 턱|suspended knee tuck|trx|hip|flex abs delt core|다리를 뻗은 상태부터 시작해 무릎을 당기고 돌아올 때 골반이 떨어지는지 확인하세요.
`)
add(5,`
bagSquat|샌드백 베어허그 스쿼트|sandbag bear hug squat|bag|knee|quad glute core upper|샌드백을 가슴에 안고 내려갈 때 가방과 몸 사이 간격을 확인하세요.
bagLunge|샌드백 워킹 런지|sandbag walking lunge|bag|knee|quad glute med core|선택한 쪽 무릎의 굽힘을 비교하고 가방이 앞뒤로 흔들리는지 살펴보세요.
bagReverse|샌드백 리버스 런지|sandbag reverse lunge|bag|knee|glute quad med core|앞발을 디딘 쪽을 선택하고 뒷발이 돌아올 때 흔들리는지 보세요.
bagClean|샌드백 클린|sandbag clean|bag|hand+|glute quad ham trap|바닥에서 가슴까지 들어 올리며 샌드백이 몸에서 멀어지는지 살펴보세요.
bagRow|샌드백 벤트오버 로우|sandbag row|bag|elbow|lat upper bi back|가방에 손이 가리지 않게 옆에서 찍고 상체 반동을 확인하세요.
bagDead|샌드백 데드리프트|sandbag deadlift|bag|hip+|glute ham quad back|바닥에서 시작해 가방 양끝의 높이가 달라지는지 살펴보세요.
bagPress|샌드백 푸시 프레스|sandbag push press|bag|hand+|delt tri quad glute|가슴에서 머리 위로 밀 때 손목과 무릎이 펴지는 시점을 비교하세요.
slam|메디신볼 슬램|medicine ball slam deadball 데드볼|ball|hand+|lat abs delt glute|공을 낮은 위치에서 들어 올렸다 내리는 손목의 주기를 셉니다. 공의 속도는 측정하지 않습니다.
wallBall|월 볼 샷|wall ball shot 월볼|ball|knee|quad glute delt tri|선 자세에서 스쿼트한 뒤 공을 던지는 동작을 담으세요. 타깃 명중은 확인하지 않습니다.
chestPass|메디신볼 체스트 패스|medicine ball chest pass|ball|reach+|pec tri frontDelt core|가슴 앞에서 손을 뻗었다 돌아오는 폭을 확인하세요. 패스 성공과는 별개입니다.
`)
add(6,`
rowErg|로잉머신|rowing machine rowerg 로우에르그 로워|erg|knee+|quad glute lat bi|다리를 민 다음 몸통과 팔이 이어지는지 확인하세요.
skiErg|스키에르그|ski erg skierg 스키머신 스키에르그 더블 폴|erg|hand|lat abs tri glute|양손을 위에 둔 상태에서 시작해 손이 허벅지 옆까지 내려오는 구간을 셉니다.
skiAlt|스키에르그 교대 당기기|ski erg alternate|erg|hand|lat tri oblique delt|선택한 쪽 손이 높은 곳에서 내려갔다 돌아오는 동안 반대팔의 타이밍을 살펴보세요.
bikeErg|바이크에르그|bike erg bikeerg cycle 자전거 사이클|bike|knee|quad glute ham calf|해당 페달이 아래일 때부터 찍으세요. 한쪽 무릎 주기로 페달 회전을 추정합니다.
airBike|에어 바이크|air assault bike 어썰트 에어바이크|bike|knee|quad glute pec lat|페달이 내려간 상태에서 시작하고 손잡이와 무릎의 교차 움직임을 확인하세요.
sledPush|슬레드 푸시|sled push 썰매 밀기 슬레드 푸쉬|sled|hold|quad glute calf core|옆에서 한 방향으로 미는 동안 몸통 기울기를 확인하세요. 시간만 표시합니다.
sledPull|슬레드 풀|sled pull 썰매 당기기|sled|elbow|lat bi upper core|팔을 뻗었다 당기는 한쪽 주기를 셉니다. 걷는 동작은 별도로 세지 않습니다.
sledDrag|백워드 슬레드 드래그|backward sled drag|sled|hold|quad glute calf core|팔 길이를 고정하고 뒤로 이동하는 동안 상체 기울기를 확인하세요.
ropeAlt|배틀로프 교대 웨이브|battle rope alternating waves|rope|Fhand+|delt fore core oblique|한쪽 손이 낮아졌다 올라가는 주기를 셉니다. 반대쪽 손과 교대로 움직이는지 보세요.
ropeDouble|배틀로프 더블 웨이브|battle rope double waves|rope|Fhand+|delt fore core quad|양손을 낮게 둔 상태에서 시작하세요. 두 손이 함께 올라가는지 확인하세요.
ropeSlam|배틀로프 파워 슬램|battle rope power slam|rope|hand+|lat delt abs glute|손을 아래에서 위로 올렸다 내릴 때 고관절이 함께 접히는지 확인하세요.
ropeOut|배틀로프 아웃사이드 서클|battle rope outside circles|rope|Fhands+|delt upper fore core|양손을 모아 시작하고 바깥으로 벌렸다 모을 때의 폭을 비교하세요.
`)
add(2,`
skip|줄넘기|skipping jump rope|skip|rise+|calf soleus quad fore|발목의 상승으로 점프를 셉니다. 줄 회전 횟수는 직접 확인하세요.
skater|스케이터 점프|ice skater lateral bound|bw|Fsweep|glute med quad calf|두 손을 모은 채 좌우로 이동하세요. 골반에 대한 양손의 왕복을 한 주기로 셉니다.
tuckJump|턱 점프|tuck jump|bw|hip|quad glute flex calf|선 자세부터 시작해 공중에서 무릎이 몸 쪽으로 올라오는 높이를 확인하세요.
dropSquat|드롭 스쿼트|drop squat|bw|Ffeet+|quad glute med calf|발을 좁게 모아 시작한 뒤 벌려 착지하고 다시 모으는 한 주기를 셉니다.
sprawl|스프롤|sprawl no push burpee|bw|tilt+|quad core delt glute|선 상태에서 다리를 뒤로 보내며 바닥을 짚었다 돌아오는 주기를 확인하세요.
bear|베어 크롤|bear crawl|bw|hold|delt core quad serr|기어가는 동안 무릎이 바닥에 닿거나 골반이 올라가는지 살펴보세요.
boxOver|박스 스텝 오버|box step over|box|knee|quad glute med calf|상자 너머 착지까지 담으세요. 선택한 무릎의 굽힘을 세므로 통과 횟수와 다를 수 있어요.
shuttle|셔틀런|shuttle run 왕복 달리기|bw|hold|quad ham glute calf|방향을 바꿀 때 몸통의 기울기를 확인하세요. 왕복 횟수와 거리는 계산하지 않습니다.
`)
const aliases={db:'dumbbell',kb:'kettlebell',bb:'barbell',ball:'med ball 메디신볼 메디슨볼',bw:'bodyweight',box:'bench box',bag:'sandbag 샌드백 샌드벡',rope:'battle ropes 배틀로프 배틀로프웨이브',trx:'suspension 서스펜션 티알엑스',sled:'썰매 sled',erg:'erg',bike:'bike',band:'band',plate:'plate',bar:'pullup bar',skip:'skipping rope'}
export function matches(d,query='',gear=''){
 const compact=s=>s.toLowerCase().replace(/[\s·_-]/g,'')
 const terms=[d.name,d.english,...d.gear.flatMap(k=>[k,k==='erg'?'':kit[k],aliases[k]])].map(compact).join(' ')
 return (!gear||d.gear.includes(gear))&&query.trim().split(/\s+/).every(x=>terms.includes(compact(x)))
}
export const featured=['rowErg','skiErg','airBike','sledPush','sledPull','ropeAlt','wallBall','bagLunge','farmer','broadBurpee','snatch','cleanPress','pushPress','renegade','trxRow','slam','reverse','lateral','walkLunge','swing','thruster','burpee','box','climb']
