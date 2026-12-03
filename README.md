# Pixel scenes

Claude 데스크톱 앱의 배경을 코드로 그린 픽셀아트 장면으로 바꿔 주는 플러그인입니다. Claude Code 터미널용 크리스마스 색 테마 두 개도 함께 들어 있습니다.

- **크리스마스 마을**: 눈 내리는 마을, 크리스마스트리, 루돌프
- **실험실**: 현미경, 시험관, 시약 선반, 흄 후드, 창밖 도시

두 장면 모두 앱의 모양 설정을 따라갑니다. 밝은 모드에서는 낮 장면, 어두운 모드에서는 밤 장면이 보입니다.

## 설치

### 데스크톱 앱에서

1. 입력창 옆의 **+** 를 누릅니다.
2. **Plugins** → **Add marketplace** 를 고르고 `labkku/christmas-theme` 을 입력합니다.
3. **Add plugin** 에서 `pixel-scenes` 를 추가합니다.

### 터미널의 Claude Code에서

Claude Code 입력창에 아래 한 줄을 입력합니다.

```
/plugin install pixel-scenes --marketplace labkku/christmas-theme
```

`Add marketplace?` 라고 물으면 `y` 를 누르고, 설치 범위는 맨 위의 user 를 Enter 로 고릅니다.

### 셸에서

```
claude plugin install pixel-scenes --marketplace labkku/christmas-theme
```

설치한 뒤 새로 여는 세션부터 적용됩니다. 이미 열려 있는 세션은 다시 시작하세요.

> 이 플러그인의 예전 이름은 `christmas-theme` 입니다. 그 이름으로 설치했다면 지우고 `pixel-scenes` 로 다시 설치하세요.

## 사용법

### 데스크톱 앱: 배경 장면 바꾸기

`/scene` 명령으로 장면을 고릅니다.

| 입력 | 결과 |
| --- | --- |
| `/scene` | 지금 켜진 장면을 알려 줍니다 |
| `/scene christmas` | 크리스마스 마을 |
| `/scene lab` | 실험실 |
| `/scene off` | 장면을 끄고 앱 기본 모양으로 돌아갑니다 |

- 한글로 써도 됩니다: `/scene 크리스마스`, `/scene 실험실`, `/scene 끄기`
- 고른 장면은 저장되어, 새로 여는 세션도 그 장면으로 시작합니다.
- 이미 열려 있는 다른 세션은 다시 시작하거나 그 세션에서 `/scene` 을 실행해야 바뀝니다.
- 한 번도 고르지 않았다면 실험실로 시작합니다.
- 낮·밤 장면은 앱 설정의 모양(밝게/어둡게)을 바꾸면 따라 바뀝니다.

### 터미널: 색 테마

터미널에서는 배경 장면이 그려지지 않습니다. 대신 색 테마를 쓸 수 있습니다.

1. Claude Code에서 `/theme` 을 실행합니다.
2. 사용자 테마 목록에서 하나를 고릅니다.
   - **Christmas Night**: 어두운 배경용. 초록 테두리, 빨간 강조색, 금색 하이라이트
   - **Snowy Day**: 밝은 배경용. 같은 색 구성을 밝은 배경에 맞춘 것

원래대로 돌리려면 `/theme` 을 다시 실행해 기본 테마를 고르면 됩니다.

## 삭제

```
claude plugin uninstall pixel-scenes
```

## 그림 고치기

장면은 스크립트가 만들어 낸 결과물입니다. `tools/make-scene.mjs`(마을)와 `tools/make-lab.mjs`(실험실)가 픽셀 격자에 밤 팔레트와 낮 팔레트로 장면을 그린 뒤, 두 모드를 담은 SVG 하나로 내보냅니다.

```
node tools/make-lab.mjs out
```

`out/scene.js` 와 낮·밤 미리보기 SVG가 만들어집니다. `scene.js` 를 `hooks/lab.js` 에 덮어쓰고 내보내는 이름을 `LAB` 으로 바꾸면 됩니다(마을은 `hooks/village.js`, `VILLAGE`).

테스트는 저장소 폴더에서 아래 명령으로 실행합니다.

```
claude plugin test .
```
