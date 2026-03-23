---
name: 지출, 지출결의서 생성하기
description: 마크다운 템플릿을 기반으로 지정된 결재 라인과 스타일이 적용된 지출결의서 PDF를 생성하는 스킬
---

# 지출결의서 생성 스킬 가이드 (Disbursement Resolution Generator)

## 목적
이 스킬은 연구실의 복잡한 지출결의서 작성 프로세스를 단축하기 위해 설계되었습니다. Node.js 기반의 Puppeteer 엔진을 사용하여, 사용자가 작성한 간단한 마크다운 형식의 결재 정보와 폼 데이터를 아름답고 정형화된 PDF 파일로 변환합니다.

## 디렉토리 구조
- `SKILL.md`: 현재 지침서
- `scripts/`: Node.js 핵심 엔진 및 초기 설치 스크립트 보유(`index.js`, `package.json`, `install.bat`)
- `templates/`: 데이터 소스가 되는 마크다운 파일 (`approval-line.md`, `form-template.md`)
- `resources/`: 스타일 시트 (`style.css`)

## 사용 방법 (에이전트 지침)
1. 사용자가 지출결의서 작성을 요청하면, 현재 작업 디렉토리 하위에 **`YYYY-MM-DD_HH-mm-ss(지출결의서)`** 형식으로 문서 기록용 새 폴더를 생성합니다. (예: `2026-03-23_09-30-00(지출결의서)`)
2. `.agents/disbursement_skill/templates/` 경로에 미리 준비된 `form-template.md` 및 `approval-line.md`를 생성한 새 폴더 안으로 복사(Copy)합니다.
3. 새 폴더 안으로 복사된 마크다운 파일들의 데이터를 교수님의 요청에 맞춰 작성(Fill-out)합니다.
4. `.agents/disbursement_skill/scripts/` 경로의 `index.js` 스크립트를 실행하면서, 대상 폴더의 절대 경로를 인자로 넘겨줍니다. (예: `node .agents/disbursement_skill/scripts/index.js "폴더경로"`)
5. 처리가 완료되면 새 폴더 내부에 `<폴더명>_<담당자>.pdf`가 생성됩니다. 사용자(교수님)에게 생성된 경로와 파일명을 친절하게 보고하고 후속 조치를 안내합니다.
