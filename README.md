# Formfit

[운동 자세 분석 열기](https://hsh3167.github.io/AI-FITNESS/)

영상 한 편에서 한 사람의 한 종목을 분석합니다. 운동 전후에 팔다리를 편 기본 자세를 포함하고, 전신이 가려지지 않게 고정 촬영하세요. 1초~3분, H.264 MP4 권장.

| 동작 | 촬영 방향 | 반복 기준 |
| --- | --- | --- |
| 스쿼트 | 측면 | 무릎 |
| 푸시업 | 측면 | 팔꿈치 |
| 런지 | 측면 | 더 굽혀진 무릎 |
| 루마니안 데드리프트 | 측면 | 고관절 |
| 숄더프레스 | 정면 | 팔꿈치 |

**영상 선택**은 자동 분류를 사용합니다. 운동 카드를 눌러 직접 종목을 지정하거나 결과에서 수정할 수 있습니다. 예시 영상도 같은 추론 과정을 거칩니다.

## 데이터 처리

TensorFlow.js와 MoveNet SinglePose Lightning으로 초당 약 8프레임을 처리합니다. 선택한 영상과 좌표는 브라우저 메모리 안에서만 다룹니다. 브라우저 저장소에는 최근 100개 분석의 종목, 시간, 각도 등 요약만 남습니다. 예시는 저장되지 않습니다. 공용 기기에서는 기록을 지우세요. GitHub Pages의 같은 호스트에서 실행되는 다른 페이지와 브라우저 저장소의 출처가 같을 수 있습니다.

저장 설정에서 데스크톱용 Google Drive 동기화 폴더를 선택하면 탭을 열어 둔 동안 그 폴더에 JSON을 저장합니다. 모바일은 공유 또는 파일 저장 후 Drive에 올리세요. 다른 기기에서 운동 기록 메뉴로 가져올 수 있습니다. Google 계정 접근 권한을 요구하지 않습니다.

## 한계와 재현

2D 관절각과 영상 내 움직임 범위로 분류하고 한 주기를 셉니다. 기구, 무게, 근활성도, 부상 여부는 판정하지 않습니다. 굽힘 변화 등 알림은 검토할 장면을 찾는 시험용 기준입니다. 여러 사람, 거울, 가려진 관절, 촬영 각도 변화 및 다른 운동은 오류를 유발할 수 있습니다.

정적 HTTP 서버로 저장소 루트를 열거나 GitHub Pages에서 main 루트를 배포하세요. Node.js에서 `node test.mjs`로 합성 데이터 테스트를 실행할 수 있습니다.

## 출처

- [TensorFlow.js 4.22.0 및 WASM backend](https://github.com/tensorflow/tfjs), [Google MoveNet SinglePose Lightning TFJS v4](https://www.kaggle.com/models/google/movenet/tfJs/singlepose-lightning/4) · Apache 2.0, LICENSE-TensorFlow.txt 참조
- sample.mp4 · Danielflefil, [Bodyweight Squats.gif](https://commons.wikimedia.org/wiki/File:Bodyweight_Squats.gif), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). MP4 변환, 축소, 3회 반복. 수정한 예시 영상에도 같은 라이선스를 적용합니다.
- [ACE Exercise Library](https://www.acefitness.org/resources/everyone/exercise-library/) 동작 설명 참고
- 첫 화면의 운동 사진은 AI로 제작한 일러스트레이션입니다. 표시된 관절선은 설명용입니다.

## 근육 지도

첫 화면의 근육 지도, 종목별 촬영 가이드, 분석 결과 및 기록에서 해당 운동의 앞뒤 근육을 볼 수 있습니다. 연두색으로 주동근을, 하늘색으로 보조·안정근을 표시합니다. 색이 있는 부위 또는 이름을 누르면 해당 근육의 위치와 역할을 확인할 수 있습니다. 지도는 대표 부위에 대한 해설이며 근활성도 측정이나 개인별 부하 계산에 사용하지 않습니다.

- 인체 SVG 경로는 [react-native-body-highlighter 3.2.0](https://github.com/HichamELBSI/react-native-body-highlighter) 자료를 편집해 사용했습니다. Copyright (c) 2022 ELABBASSI Hicham, MIT 라이선스는 LICENSE-Anatomy.txt를 참조하세요.
