const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const matter = require('gray-matter');
const { marked } = require('marked');

async function generatePDF() {
    console.log('[*] 지출결의서 생성을 시작합니다...');

    const argsDir = process.argv[2];
    const targetDir = argsDir ? path.resolve(argsDir) : path.join(__dirname, '../templates');
    
    const formPath = path.join(targetDir, 'form-template.md');
    const approvalPath = path.join(targetDir, 'approval-line.md');
    const cssPath = path.join(__dirname, '../resources/style.css');

    if (!fs.existsSync(formPath) || !fs.existsSync(approvalPath)) {
        console.error(`[!] 필수 MD 파일이 없습니다.\n경로: ${targetDir}`);
        return;
    }

    const formData = matter(fs.readFileSync(formPath, 'utf8'));
    const approvalData = matter(fs.readFileSync(approvalPath, 'utf8'));
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    let items = formData.data.items || [];
    
    // 내용(Content) 중에 슬래시(/)로 구분된 마크다운 리스트가 있다면 파싱해서 아이템에 병합! (YAML을 몰라도 쓸 수 있게 함)
    const lines = formData.content.split('\n');
    for (const line of lines) {
        if (line.trim().startsWith('-')) {
            const parts = line.replace(/^\s*-\s*/, '').split('/').map(s => s.trim());
            const desc = parts[1] || '';
            const isExample = desc.includes('적요(내용)') || desc.includes('AI 모델 학습 테스트용') || desc.includes('연구실 조교 및 연구원 간식');
            
            // 안내용 예시는 쏙 빼고, 최소 3분할(날짜/내역/금액) 이상 된 진짜 데이터만 담기
            if (parts.length >= 3 && !isExample) {
                items.push({
                    date: parts[0] || '',
                    description: parts[1] || '',
                    amount: parts[2] || '',
                    note: parts[3] || ''
                });
            }
        }
    }

    let tableRowsHtml = '';
    let computedTotal = 0;

    for (let i = 0; i < 8; i++) {
        const item = items[i] || { date: '', description: '', amount: '', note: '' };
        
        // 들어온 금액 문구에서 숫자만 추출해 총합 누적
        let displayAmount = item.amount;
        if (item.amount) {
            const numStr = String(item.amount).replace(/[^\d]/g, '');
            if (numStr) {
                computedTotal += parseInt(numStr, 10);
                displayAmount = parseInt(numStr, 10).toLocaleString('ko-KR');
            }
        }

        tableRowsHtml += `
            <tr>
                <td>${item.date}</td>
                <td>${item.description}</td>
                <td>${displayAmount}</td>
                <td>${item.note}</td>
            </tr>
        `;
    }

    const formattedTotal = computedTotal > 0 ? computedTotal.toLocaleString('ko-KR') : '-';

    let totalHtml = `
    <tr class="summary-row">
        <td colspan="2">대금결제 합계</td>
        <td>${formattedTotal}</td>
        <td></td>
    </tr>
    `;

    let contentHtml = `
    <table class="main-table">
        <thead>
            <tr>
                <th>일자</th>
                <th>적 요</th>
                <th>금 액</th>
                <th>비 고</th>
            </tr>
        </thead>
        <tbody>
            ${tableRowsHtml}
            ${totalHtml}
        </tbody>
    </table>
    `;

    // 폴더 내 아무 이미지 파일이나 하나 색출해서 담당자(0번째) 도장으로 자동 매핑
    const files = fs.readdirSync(targetDir);
    const imageFile = files.find(f => /\.(png|jpe?g|gif)$/i.test(f));
    const autoStampPath = imageFile ? path.join(targetDir, imageFile) : null;

    const approvers = approvalData.data.approvers || [];
    let approvalThs = '';
    let approvalTds = '';
    for (let i = 0; i < 4; i++) {
        const approver = approvers[i] || {};
        const role = approver.role || '';
        
        let stampPath = null;
        if (approver.stamp) {
            stampPath = path.join(targetDir, approver.stamp);
        } else if (i === 0 && autoStampPath) {
            stampPath = autoStampPath;
        }
        
        let signContent = '';
        if (stampPath && fs.existsSync(stampPath)) {
            const ext = path.extname(stampPath).substring(1) || 'png';
            const mimeType = ext.toLowerCase() === 'jpg' ? 'jpeg' : ext;
            const base64Img = fs.readFileSync(stampPath).toString('base64');
            const imgTag = `<img src="data:image/${mimeType};base64,${base64Img}" style="max-width: 45px; max-height: 45px;" />`;
            
            // 이름 위에 도장이 겹쳐서 보이도록 처리
            const nameHtml = approver.name ? `<div style="font-size: 14px; position: relative; z-index: 1;">${approver.name}</div>` : '';
            signContent = `
                <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                    ${nameHtml}
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 2; opacity: 0.85;">
                        ${imgTag}
                    </div>
                </div>
            `;
        } else {
            // 도장이 없을 때는 단순히 이름만 표기 (서명 대기)
            signContent = approver.name ? `<div style="font-size: 14px;">${approver.name}</div>` : '';
        }

        approvalThs += `<th>${role}</th>`;
        approvalTds += `<td class="sign-box">${signContent}</td>`;
    }

    const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <style>${cssContent}</style>
    </head>
    <body>
        <div class="header">
            <div>
                <h1>${formData.data.title || '지출결의서'}</h1>
                <p style="font-size: 22px; font-weight: bold; margin-top: -15px; letter-spacing: 2px;">Data Wise Lab</p>
            </div>
            <table class="approval-table">
                <tr>
                    <th rowspan="2" class="approval-label">결재</th>
                    ${approvalThs}
                </tr>
                <tr>
                    ${approvalTds}
                </tr>
            </table>
        </div>

        ${contentHtml}

        <div class="footer">
            <p>위 금액을 집행하고자 하오니 지출을 결의하여 주시기 바랍니다.</p>
            <p class="footer-date">${String(formData.data.date).split('-').join(' 년 ')} 일</p>
        </div>
    </body>
    </html>
    `;

    console.log('[*] PDF 엔진 구동...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    
    await page.setContent(htmlTemplate, { waitUntil: 'networkidle0' });
    
    const folderName = path.basename(targetDir);
    const personInCharge = (approvers.length > 0 && approvers[0].name) ? approvers[0].name.trim() : '담당자';
    const outputPath = path.join(targetDir, `${folderName}_${personInCharge}.pdf`);
    
    await page.pdf({
        path: outputPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '30mm', bottom: '30mm', left: '20mm', right: '20mm' }
    });

    await browser.close();
    console.log('[*] 생성 완료: ' + outputPath);
}

generatePDF().catch(console.error);