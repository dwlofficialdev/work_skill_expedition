# Antigravity 스킬: 업무 자동화 모음집 (work_skill_expedition)

버전: 0.0.1

이 저장소는 Data Wise Lab 등에서 활용하는 **Antigravity**용 커스텀 업무 자동화 스킬(`.agents` 폴더 내 스킬 모음)을 포함합니다.
사용자는 파일 시스템 내 원하는 프로젝트 폴더 루트에 이 `.agents` 폴더를 복사하여 에이전트 기능을 확장할 수 있습니다.

## 📦 포함된 기능

1. **지출결의서 자동화 스킬 (`disbursement_skill`)**
   - 마크다운 파일 양식을 파싱하여 자동으로 합계를 계산합니다.
   - 담당자/결재자 도장(서명)을 자동 배치합니다.
   - `<폴더명>_<담당자>.pdf` 포맷으로 지출결의서 통합 PDF 문서를 자동 생성합니다.

## 🚀 설치 방법

1. 깃허브에서 이 리포지토리를 복제(Clone)하거나 다운로드합니다.
   ```bash
   git clone https://github.com/dwlofficialdev/work_skill_expedition.git
   ```
2. 다운로드된 `.agents` 폴더를 Antigravity가 작동하는 현재 작업 공간(Workspace/Root Directory)으로 이동시킵니다.
3. Node.js 의존성 패키지가 필요한 스킬의 경우, 해당 스크립트 디렉토리(`.agents/disbursement_skill/scripts`)로 이동 후 모듈을 설치합니다.
   ```bash
   cd .agents/disbursement_skill/scripts
   npm install
   ```

## ⚙️ 사용법 (지출결의서 스킬 예시)

Antigravity 에이전트에게 자연어로 다음과 같이 요청할 수 있습니다.
- "오늘 날짜로 지출결의서 만들어줘. 커피 5000원 샀어."
- "이 폴더의 마크다운 파일을 PDF 결의서로 변환해줘."

에이전트는 제공된 양식에 따라 문서를 업데이트하고 엔진 구동을 통해 PDF 결과물을 최종 완성합니다.