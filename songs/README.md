# 노래 작업 기록 (2026-12-26 기준, 보류 중)

가사, 생성 설정, 편곡 파일만 보관한다. 음원(MP3/WAV)과 AI 모델은 들어 있지 않다.

## 곡 목록

| 폴더 | 곡 | 설정 | 상태 |
|---|---|---|---|
| `first_snow` | 첫눈 | Oscilla 원곡 + ACE-Step 커버(강도 0.8 / 0.5) | 전달함 |
| `jpop` | J-pop | Oscilla 밑그림 + ACE-Step 커버 | ACE-Step 버전까지 생성, 전달 안 함 |
| `aimai` | 曖昧 | `big.py`: 88bpm, A단조, 120초, 시드 2024(시안 1) / 88(시안 2) | 시안 2개 전달, 선택 대기 |
| `encore_v1` | アンコール 시안 1 | 140bpm, G장조, 110초, 시드 77 | 전달함, 참고곡과 장르가 다르다는 의견 |
| `encore_v2` | 시안 2 (빠른 록) | 142bpm 지시 → 실제 약 145bpm, G단조, 105초, 시드 303 | 전달함, 의견 대기 |

가사는 각 폴더의 Python 파일 안 `LY`(또는 lyrics) 문자열과 `make.mjs`에 있다. 모두 새로 쓴 가사이고 멜로디도 새로 만들었다. 참고곡의 음원이나 가수 목소리는 쓰지 않았다.

## アンコール을 만드는 순서

1. `encore2.py`: ACE-Step 1.5(turbo + 5Hz LM 1.7B)로 노래 생성 → `take1.wav`
2. `tools/sepfast.py`: 목소리 분리 → `voc1.wav`
3. `analyze2.py`: 박자와 코드 분석 → `an1.json`
4. `band.mjs`: Oscilla 악보(JSON) 생성 → `node dist/cli.js render`로 악기별 WAV 렌더링
5. `mixenc2.py`: 목소리와 악기를 합치고 검사

`band.mjs`의 코드와 박자는 그때 나온 노래 1개에 맞춘 값이다. 노래를 다시 생성하면 3번부터 다시 해야 한다.

## 사용한 도구

- [Oscilla](https://github.com/Oscilla-Sound/Oscilla) 커밋 `10a1536` (Apache-2.0)
- [ACE-Step 1.5](https://github.com/ACE-Step/ACE-Step-1.5) 커밋 `2e59c9d` (MIT)
- 목소리 분리: Mel-Band RoFormer 가중치 `KimberleyJSN/melbandroformer`, `BS-RoFormer==0.3.10`
- Python 패키지 버전: `tools/requirements-ace-venv.txt`
- GPU 없이 CPU로 생성했다. 메모리 16GB에서는 bf16으로 불러와야 한다(fp32는 메모리 부족).

## 주의

- 스크립트의 경로는 작업 당시 임시 환경의 절대 경로다. 다시 쓸 때 바꿔야 한다.
- 저장소에 옮긴 뒤 새 환경에서 다시 실행해 보지는 않았다.
- 시드가 같아도 환경이 다르면 같은 노래가 나온다는 보장이 없다.

## 다음에 할 일

- encore_v2: 장르와 속도감 의견 확인, 1절 반주를 줄여 후렴 강조, 34마디 부근 화음 확인
- aimai: 시안 1과 2 중 선택
- jpop: 목소리 분리와 합치기
