const SHEET_NAME = '신청DB';

function doGet() {
  return json_({ ok: true, message: '접수 API가 정상 작동 중입니다.' });
}

function doPost(e) {
  try {
    const data = parseRequest_(e);
    const name = clean_(data.name || data.customer_name, 40);
    const phone = clean_(data.phone, 30);
    const region = clean_(data.region, 80);
    const memo = clean_(data.memo || data.message, 1000);
    const source = clean_(data.source || data.source_code || 'landing-page', 100);
    const pageUrl = clean_(data.page_url || data.landing_url, 500);
    const privacyAgreed = isTrue_(data.privacy_agreed);

    if (!name || !phone) throw new Error('이름과 연락처가 필요합니다.');
    if (!privacyAgreed) throw new Error('개인정보 수집·이용 동의가 필요합니다.');

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    let row;
    try {
      const sheet = getSheet_();
      row = [new Date(), safeCell_(name), safeCell_(phone), safeCell_(region), safeCell_(memo), safeCell_(source), safeCell_(pageUrl), 'NEW'];
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    sendNotification_({ name, phone, region, memo, source, pageUrl });
    return json_({ ok: true, message: '신청이 저장되었습니다.' });
  } catch (error) {
    return json_({ ok: false, message: String(error.message || error) });
  }
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.getActive();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['접수일시', '이름', '연락처', '지역', '문의내용', '출처', '페이지주소', '처리상태']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sendNotification_(lead) {
  const email = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!email) return;
  const body = [
    '새 신청이 접수되었습니다.',
    '',
    '이름: ' + lead.name,
    '연락처: ' + lead.phone,
    '지역: ' + (lead.region || '-'),
    '문의내용: ' + (lead.memo || '-'),
    '출처: ' + lead.source,
    '페이지: ' + (lead.pageUrl || '-'),
    '',
    '시트: ' + SpreadsheetApp.getActive().getUrl()
  ].join('\n');
  MailApp.sendEmail({ to: email, subject: '[신규 DB] ' + lead.name + '님의 신청', body: body, name: '랜딩페이지 DB 알림' });
}

function parseRequest_(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (error) {}
  }
  return e && e.parameter ? e.parameter : {};
}

function clean_(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength || 200);
}

function safeCell_(value) {
  const text = String(value || '');
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function isTrue_(value) {
  return value === true || String(value).toLowerCase() === 'true' || String(value) === '1' || String(value).toLowerCase() === 'on';
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
