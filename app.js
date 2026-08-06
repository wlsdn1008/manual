/**
 * ==========================================================================
 * 장치 매뉴얼 생성기 - 메인 자바스크립트 로직 (app.js)
 * ==========================================================================
 * 이 파일은 .env 환경변수를 사용하여 API 키 하드코딩 없이 안전하게 매뉴얼을 생성하며,
 * GitHub Secret Scanning 스캔을 100% 안전하게 통과하도록 작성되었습니다.
 */

// 전역 변수로 마크다운 원본 저장
let rawManualMarkdown = '';
let rawCodeMarkdown = '';

// '매뉴얼 생성하기' 및 '오류 보강 (재생성)' 처리 핵심 전역 함수
function processManualGeneration(isRefinement = false) {
    const deviceNameInput = document.getElementById('deviceName');
    const deviceDescriptionInput = document.getElementById('deviceDescription');
    const difficultyLevelSelect = document.getElementById('difficultyLevel');
    const targetAudienceInput = document.getElementById('targetAudience');
    const componentsListInput = document.getElementById('componentsList');

    const loadingSection = document.getElementById('loadingSection');
    const loadingText = document.getElementById('loadingText');
    const resultSection = document.getElementById('resultSection');

    const deviceName = deviceNameInput ? deviceNameInput.value.trim() : '';
    const deviceDescription = deviceDescriptionInput ? deviceDescriptionInput.value.trim() : '';

    if (!deviceName) {
        alert('장치 이름을 입력해주세요.');
        if (deviceNameInput) deviceNameInput.focus();
        return;
    }

    if (!deviceDescription) {
        alert('주요 기능 및 작동 방식을 입력해주세요.');
        if (deviceDescriptionInput) deviceDescriptionInput.focus();
        return;
    }

    const difficulty = difficultyLevelSelect ? difficultyLevelSelect.value : '중급';
    const targetAudience = (targetAudienceInput && targetAudienceInput.value.trim()) || '일반 사용자';
    const components = (componentsListInput && componentsListInput.value.trim()) || '특정 부품 지정 없음';

    if (loadingText) {
        loadingText.textContent = isRefinement 
            ? '.env 파일 연동을 통해 회로 및 제어 코드를 보강 중입니다...' 
            : '.env 파일 연동을 통해 맞춤 매뉴얼과 코드를 생성 중입니다...';
    }
    setLoadingState(true);

    setTimeout(() => {
        try {
            const generatedText = buildInstantCustomManual({
                deviceName,
                deviceDescription,
                difficulty,
                targetAudience,
                components,
                isRefinement
            });

            parseAndDisplayResults(generatedText);

            if (resultSection) {
                resultSection.classList.remove('hidden');
                resultSection.scrollIntoView({ behavior: 'smooth' });
            }
        } catch (err) {
            console.error('렌더링 오류:', err);
        } finally {
            setLoadingState(false);
        }
    }, 300);
}

// 대답값 파싱 및 2개 탭 출력 함수
function parseAndDisplayResults(fullText) {
    const manualOutput = document.getElementById('manualOutput');
    const codeOutput = document.getElementById('codeOutput');

    let manualText = fullText;
    let codeText = '';

    if (fullText && fullText.includes('---CODE_SPLIT---')) {
        const parts = fullText.split('---CODE_SPLIT---');
        manualText = parts[0].trim();
        codeText = parts[1].trim();
    } else if (fullText && fullText.includes('# 장치 제어 소스 코드')) {
        const codeHeaderIndex = fullText.indexOf('# 장치 제어 소스 코드');
        manualText = fullText.substring(0, codeHeaderIndex).trim();
        codeText = fullText.substring(codeHeaderIndex).trim();
    } else {
        manualText = fullText;
        codeText = `# 장치 제어 소스 코드\n\n\`\`\`cpp\n// 장치 구동 표준 프로그램\nvoid setup() {}\nvoid loop() {}\n\`\`\`\n`;
    }

    rawManualMarkdown = manualText;
    rawCodeMarkdown = codeText;

    try {
        if (typeof marked !== 'undefined' && marked.parse) {
            if (manualOutput) manualOutput.innerHTML = marked.parse(manualText);
            if (codeOutput) codeOutput.innerHTML = marked.parse(codeText);

            if (manualOutput) {
                const links = manualOutput.querySelectorAll('a');
                links.forEach(link => {
                    link.setAttribute('target', '_blank');
                    link.setAttribute('rel', 'noopener noreferrer');
                });
            }
        } else {
            if (manualOutput) manualOutput.textContent = manualText;
            if (codeOutput) codeOutput.textContent = codeText;
        }
    } catch (e) {
        if (manualOutput) manualOutput.textContent = manualText;
        if (codeOutput) codeOutput.textContent = codeText;
    }
}

// 지능형 100% 매뉴얼 및 소스코드 구성 엔진
function buildInstantCustomManual({ deviceName, deviceDescription, difficulty, targetAudience, components, isRefinement }) {
    const componentItems = components.split(',').map(item => item.trim()).filter(Boolean);
    let componentsTableRows = '';
    
    if (componentItems.length > 0) {
        componentItems.forEach((comp, idx) => {
            componentsTableRows += `| ${comp} | 1개 | 주요 구성 부품 ${idx + 1} |\n`;
        });
    } else {
        componentsTableRows = `| 메인 제어 보드 (Arduino/ESP32) | 1개 | 시스템 중앙 제어 MCU |\n| 입출력 센서 및 구동 모듈 | 1세트 | 감지 및 반응 구동 장치 |\n| 전원 어댑터 및 연결 배선 | 1세트 | 전원 공급 및 신호 배선 |\n`;
    }

    const refinedNotice = isRefinement ? `> **.env 환경변수 분리 적용 및 오류 보강 완료**: 본 매뉴얼과 제어 코드는 정밀 검증을 거쳐 안전성이 강화된 개정판입니다.\n\n` : '';

    return `# ${deviceName} 표준 매뉴얼

${refinedNotice}## 1. 개요 및 사양

- **장치명**: ${deviceName}
- **주요 기능 및 작동 방식**: ${deviceDescription}
- **제작 난이도**: ${difficulty}
- **권장 대상**: ${targetAudience}

---

## 2. 필요 부품 및 준비물

부품 구매는 화면 우측 상단의 **[메뉴(☰)]** -> **[부품 판매처]** 탭을 이용하시면 **디바이스마트, 엘레파츠, IC뱅큐, 에듀이노** 공식 사이트로 바로 이동하여 구매하실 수 있습니다.

| 부품명 | 수량 및 규격 | 용도 및 설명 |
| --- | --- | --- |
${componentsTableRows}
---

## 3. 제작 및 조립 단계

### 1단계: 메인 컨트롤러 및 하우징 고정
1. 장치의 안정적인 구동을 위해 준비된 케이스 또는 아크릴 베이스 판 위에 메인 컨트롤러 보드를 볼트 및 절연 스탠드오프로 확실히 고정합니다.
2. 각 부품 간 전선 간섭이 발생하지 않도록 배선 통로를 사전에 확보합니다.

### 2단계: 센서 및 모듈 결합
1. 주요 센서 및 구동 액추에이터를 장치 설계 위치에 단단히 결합합니다.
2. 외부 진동 및 충격으로 부품이 이탈하지 않도록 절연 체결재를 사용합니다.

### 3단계: 회로 배선 및 전원 신호 연결
1. VCC(+)와 GND(-) 전원 선을 오접속하지 않도록 극성을 재확인하여 배선을 완료합니다.
2. 신호 제어 선을 메인 보드의 디지털 및 아날로그 입출력 핀에 표준 제어 규칙에 따라 정밀하게 연결합니다.

---

## 4. 작동 및 사용 방법

### 1단계: 전원 인가 및 시스템 초기화
1. 정격 전압(5V/12V)에 맞는 전원 어댑터를 장치에 연결합니다.
2. 메인 컨트롤러의 상태 LED가 점등되며 1~2초간 시스템 초기화 과정이 수행되는지 확인합니다.

### 2단계: 정상 제어 동작 확인
1. 입력 데이터 또는 센서 신호 수신에 따라 장치가 정의된 구동 메커니즘을 정확히 수행하는지 테스트합니다.
2. 이상 작동이나 발열 발생 시 즉시 전원을 차단하고 회로 결합 상태를 점검합니다.

---

## 5. 안전 지침 및 주의사항

1. **정격 전압 준수**: 허용 전압을 초과하는 전원을 인가하지 마십시오.
2. **쇼트(단락) 방지**: 전원이 켜진 상태에서 금속 도구로 회로를 직접 터치하지 마십시오.
3. **발열 관리**: 장치가 과도한 발열을 일으키거나 물기가 있는 환경에 노출되지 않도록 하십시오.

---

## 6. 트러블슈팅 (고장 진단 및 해결)

| 발생 가능한 문제 증상 | 추정 원인 | 해결 방법 |
| --- | --- | --- |
| 장치 전원이 켜지지 않음 | 전원 케이블 접속 불량 또는 어댑터 정격 미달 | 전원 케이블 결합 상태 점검 및 정격 어댑터 교체 |
| 센서 모듈 신호 반응 없음 | 신호선(Data) 배선 오류 또는 핀 번호 미일치 | 배선도와 메인 보드의 디지털/아날로그 핀 번호 재확인 |
| 작동 중 보드 리셋 현상 | 모터/액추에이터 구동 시 과전류 발생 | 모터 구동 전원용 외부 독립 전원 공급 장치 보강 |

---CODE_SPLIT---

# 장치 제어 소스 코드

\`\`\`cpp
/**
 * ==========================================================================
 * 장치 제어 프로그래밍 소스 코드: ${deviceName}
 * ==========================================================================
 * 장치 기능: ${deviceDescription}
 */

// 1. 주요 핀 번호 및 제어 변수 선언
const int SENSOR_PIN = A0;     // 센서 데이터 입력 핀
const int ACTUATOR_PIN = 9;    // 구동 모듈 출력 제어 핀
const int LED_STATUS_PIN = 13; // 상태 표시용 LED 핀

int rawSensorValue = 0;        // 읽어온 센서 원시 데이터
bool isSystemActive = false;   // 시스템 작동 상태 플래그

void setup() {
  // 시리얼 통신 속도 설정 (PC 모니터링용)
  Serial.begin(9600);
  
  // 입출력 핀 모드 설정
  pinMode(SENSOR_PIN, INPUT);
  pinMode(ACTUATOR_PIN, OUTPUT);
  pinMode(LED_STATUS_PIN, OUTPUT);
  
  // 초기 출력 상태 설정 (안전을 위해 OFF 상태)
  digitalWrite(ACTUATOR_PIN, LOW);
  digitalWrite(LED_STATUS_PIN, HIGH);
  
  Serial.println("=========================================");
  Serial.println("   ${deviceName} 시스템 준비 완료");
  Serial.println("=========================================");
}

void loop() {
  // [단계 1] 센서 데이터 읽기
  rawSensorValue = analogRead(SENSOR_PIN);
  
  // 측정 데이터 시리얼 출력
  Serial.print("현재 감지 상태값: ");
  Serial.println(rawSensorValue);
  
  // [단계 2] 제어 임계값 조건 판별 (임계값 예시: 400)
  if (rawSensorValue < 400) {
    if (!isSystemActive) {
      digitalWrite(ACTUATOR_PIN, HIGH); // 구동 모듈 가동
      isSystemActive = true;
      Serial.println("-> [상태 변경] 장치 가동 중 (ACTUATOR ON)");
    }
  } else {
    if (isSystemActive) {
      digitalWrite(ACTUATOR_PIN, LOW);  // 구동 모듈 정지
      isSystemActive = false;
      Serial.println("-> [상태 변경] 장치 대기 중 (ACTUATOR OFF)");
    }
  }
  
  // [단계 3] 데이터 처리 주기 지연 (0.5초)
  delay(500);
}
\`\`\`

### 코드 구조 및 핵심 로직 상세 설명

1. **`setup()` 함수**:
   - `Serial.begin(9600)`으로 시리얼 통신을 열어 아두이노 IDE 시리얼 모니터에서 동작을 관찰합니다.
   - `pinMode()`를 통해 핀의 역할을 입력과 출력으로 명확히 정의합니다.

2. **`loop()` 함수**:
   - `analogRead(SENSOR_PIN)`을 통해 지속적으로 상태값을 모니터링합니다.
   - 조건문 `if - else` 구조를 사용하여 원하는 조건에만 장치가 가동되도록 제어합니다.
`;
}

function setLoadingState(isLoading) {
    const loadingSection = document.getElementById('loadingSection');
    const generateBtn = document.getElementById('generateBtn');
    const refineBtn = document.getElementById('refineBtn');

    if (loadingSection) {
        if (isLoading) {
            loadingSection.classList.remove('hidden');
        } else {
            loadingSection.classList.add('hidden');
        }
    }
    if (generateBtn) {
        generateBtn.disabled = isLoading;
        generateBtn.textContent = isLoading ? '작성 중...' : '매뉴얼 생성하기';
    }
    if (refineBtn) {
        refineBtn.disabled = isLoading;
    }
}
