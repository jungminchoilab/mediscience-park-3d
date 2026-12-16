# 고려대학교 메디사이언스파크 3D 지도

서울특별시 성북구 정릉로 161에 있는 정릉캠퍼스의 비공식 탐색용 지도입니다.

[**3D 지도 열기**](https://jungminchoilab.github.io/mediscience-park-3d/)

[![정릉캠퍼스 3D 지도 미리보기](docs/preview.jpg)](https://jungminchoilab.github.io/mediscience-park-3d/)

## 바로 열기

`docs/index.html`을 브라우저에서 엽니다. 기본 지도와 검색, 도보 경로는 인터넷 없이 사용할 수 있습니다. 외부 기관 안내와 출처 링크는 인터넷 연결이 필요합니다. WebGL 2를 사용할 수 없는 환경에서는 2D로 열립니다.

- 상단의 **한 / EN** 버튼으로 언어를 바꿀 수 있습니다. [영문 지도 바로 열기](https://jungminchoilab.github.io/mediscience-park-3d/?lang=en)도 지원합니다. 두 언어로 검색할 수 있으며 언어를 바꿔도 선택한 호실과 경로는 유지됩니다.
- 첫 화면에 정몽구 미래의학관 328호·306호·3층 A윙과 의료원본부 228호의 안내가 표시됩니다. 328호와 3층 A윙 실험실은 내부순환로 쪽 A윙에, 306호는 동화바이오관 쪽 B윙에 연결됩니다. 표시는 건물 또는 윙 단위이며 호실을 선택하면 상세 정보가 열립니다.
- 건물이나 이름표를 선택하면 장소 설명과 도보 경로가 열립니다. 검색창에서는 기관명과 옛 건물명으로도 검색할 수 있습니다.
- 지도를 끌어 이동하고 휠이나 두 손가락으로 확대합니다. 오른쪽 버튼을 누른 채 끌면 회전과 기울기가 바뀝니다. 휴대폰에서는 두 손가락을 돌려 방향을 조절하고 지도 표시 설정에서 기울기를 바꿉니다.
- 도보 경로를 누르면 첫 화면은 2D입니다. 출발지와 도착지를 바꾸거나 3D 및 지형으로 전환할 수 있습니다. 고도 그래프를 짚으면 지도에 현재 구간이 표시됩니다.
- 지형 화면에서 높이를 강조해도 표시하는 해발 고도와 거리, 시간은 같습니다.
- GitHub Pages에서 `main` 브랜치의 `/docs` 폴더를 게시합니다. 지도나 설명을 수정한 뒤에는 빌드 결과도 함께 커밋해야 합니다. 공유용 미리보기는 `docs/preview.jpg`에 있습니다.

## 정확도와 한계

모델의 건물 높이, 위치, 외관, 옥상, 식재, 차량, 주차선과 주변 건물은 항공사진과 공개 지도에 기반한 근사 표현입니다. 중앙 광장과 정릉로 방면 입구는 위치 설명에 사용한 명칭입니다. KU 방패는 지도용으로 직접 그린 기호입니다. 공식 교표가 아닙니다.

경로는 추정 연결망에서 평면 거리의 합이 가장 짧은 경로를 계산하고, 분당 70 m를 적용해 분 단위로 올림합니다. 실측한 길이나 공식 통행로를 의미하지 않습니다. 출입구, 계단, 경사로와 보행 가능 여부는 현장 표지와 방문 기관 안내를 확인하세요. 무장애 경로나 실시간 공사 정보는 제공하지 않습니다.

## 수정과 빌드

Node.js와 npm이 설치된 환경에서 압축을 풀고 `src` 폴더로 이동합니다.

```sh
npm ci
node build.cjs
node routes.cjs
```

빌드 결과는 `docs/index.html`에 저장됩니다. Chrome이 설치된 환경에서 `node language.cjs`로 한영 전환과 윙 검색을, `node rooms.cjs`로 첫 화면 호실 표시와 선택을, `node test.cjs`로 화면 크기별 동작을, `node direct.cjs`로 오프라인과 WebGL 지원 여부에 따른 동작을 점검합니다. 테스트용 화면 캡처는 실행 폴더에 생깁니다.

| 파일 | 역할 |
| --- | --- |
| data.js | 장소, 별칭, 건물 설명, 보행 연결망, 지면 보정과 경로 계산 |
| language.js · room-guides.js | 한영 표기, 윙별 호실 안내와 지도 연결선 |
| models.js | 주요 건물, 주변 건축물, 식재와 고가도로의 입체 모델 |
| landscape.js | 포장면, 운동장, 광장, 주변 도로, 지형과 등고선 |
| world.js · flat.js | 카메라, 조명, 건물 선택과 2D 대체 화면 |
| page.html · style.css · icons.js · main.js | 화면 구성, 검색과 조작, 경로 및 그래프 |
| heights.json | 5 m 간격의 추정 지면 높이 격자 |
| footprints.json | 참고한 건물과 도로 등의 OpenStreetMap 좌표를 지역 좌표로 가공한 자료 |

좌표 원점은 경도 127.00143°, 위도 37.60981°입니다. x는 동쪽, z는 남쪽을 양수로 하는 미터 단위입니다. 등고선·표고점 자료를 다시 가공하려면 아래 서울시 링크의 등고선 ZIP을 `src/seoul.zip`으로 저장하고 pyproj, SciPy, NumPy를 설치한 Python 환경에서 `python3 elevation.py`를 실행합니다. 일반 빌드에는 이 작업이 필요 없습니다.

## 출처와 이용 조건

- [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 [정릉동 일대](https://www.openstreetmap.org/#map=18/37.6091/127.0006) 자료를 바탕으로 건물과 도로 위치를 가공했습니다. 가공한 공간 데이터는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)에 따라 지도 정보에서 내려받을 수 있습니다.
- [서울 열린데이터광장](https://data.seoul.go.kr/dataList/OA-22241/F/1/datasetView.do)이 공개한 국토지리정보원 2023년 수치지형도의 등고선과 표고점을 보간한 뒤 건물 부지와 운동장 일부를 평탄화했습니다.
- 건물 배치와 외관은 [정림건축의 프로젝트 소개](https://junglim.com/korea-university-mediscience-park-chung-mongkoo-future-medicine-building/)를 참고했습니다.
- 시설명과 안내는 [고려대의료원](https://www.kumc.or.kr/seasonPress/KUMM_vol29/kumm41.jsp), [동화바이오관](https://www.kumc.or.kr/kr/institution/medical-research/tenant/intro.do), [백신혁신센터](https://vick.korea.ac.kr/kr/intro/contact.html), [여성의학사연구소](https://medhistory.korea.ac.kr/introduction/찾아오시는-길), [KI-STAR](https://kistar.korea.ac.kr/sub1_6.php)를 참고했습니다.
- 교수 영문명은 [연구실 구성원 소개](https://choi.korea.ac.kr/people)를 참고했습니다. 일부 영문 지명과 시설명은 길 안내용 번역 또는 약칭입니다.
- 화면과 탐색 방식은 [한양대 서울캠퍼스 3D 지도](https://taehyeonglim.github.io/hanyang-campus-3d/)를 참고해 구현했습니다.
- Three.js의 MIT 라이선스 전문은 `THREE-LICENSE.txt`와 지도의 지도 정보에 있습니다.
