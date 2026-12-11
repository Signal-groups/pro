(() => {
  'use strict';

  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxSI6a82YhBdLoE3lekYihAt2B-MU0bwFUQM5qOb9Lwn8IquOjpa2sdn9SahPjkEics/exec';
  const SOURCE_CODE = 'BJW-RECRUIT-001';
  const EXTRA_EMAILS = 'jw20371035@gmail.com, jinwoo8506@gmail.com, kye1004s7@gmail.com';
  const form = document.getElementById('leadForm');
  const phone = form.elements.phone;
  const privacy = form.elements.privacy;
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');
  const privacyModal = document.getElementById('privacyModal');
  const successModal = document.getElementById('successModal');
  let submitting = false;

  const updateSubmitState = () => {
    const agreed = privacy.checked;
    submit.disabled = submitting || !agreed;
    submit.setAttribute('aria-disabled', String(!agreed));
    if (!submitting) {
      submit.innerHTML = agreed
        ? '지금 바로 지원하기 <span>›</span>'
        : '정보 동의 후 지원하기 <span>›</span>';
    }
  };

  const openModal = modal => {
    modal.classList.add('open');
    modal.querySelector('button').focus();
  };
  const closeModal = modal => modal.classList.remove('open');

  phone.addEventListener('input', () => {
    const digits = phone.value.replace(/\D/g, '').slice(0, 11);
    phone.value = digits.length > 7
      ? `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
      : digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;
  });
  privacy.addEventListener('change', () => {
    status.textContent = '';
    updateSubmitState();
  });

  document.getElementById('privacyOpen').addEventListener('click', () => openModal(privacyModal));
  document.getElementById('privacyClose').addEventListener('click', () => closeModal(privacyModal));
  document.getElementById('successClose').addEventListener('click', () => closeModal(successModal));
  [privacyModal, successModal].forEach(modal => modal.addEventListener('click', event => {
    if (event.target === modal) closeModal(modal);
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') [privacyModal, successModal].forEach(closeModal);
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    const values = new FormData(form);
    const customerName = String(values.get('customer_name') || '').trim();
    const phoneNumber = String(values.get('phone') || '').trim();
    const validPhone = /^01[016789]-?\d{3,4}-?\d{4}$/.test(phoneNumber);
    if (!customerName || !validPhone || !form.elements.privacy.checked) {
      status.textContent = '이름, 올바른 연락처, 개인정보 동의를 확인해 주세요.';
      status.style.color = '#c83245';
      return;
    }

    submitting = true;
    submit.disabled = true;
    submit.innerHTML = '접수 중입니다…';
    status.textContent = '';
    const query = new URLSearchParams(location.search);
    const payload = {
      schema_version: '3.0',
      source_code: SOURCE_CODE,
      formType: 'recruit',
      page_id: 'medicare-consultant-recruit-2026',
      page_type: 'RECRUIT',
      platform: query.get('source') || query.get('utm_source') || 'website',
      campaign_code: query.get('campaign') || query.get('utm_campaign') || 'medicare-consultant-2026',
      content_code: query.get('utm_content') || '메디케어 컨설턴트 모집',
      name: customerName,
      customer_name: customerName,
      phone: phoneNumber,
      position: '메디케어 컨설턴트',
      campaign: '메디케어 컨설턴트 모집',
      campaignStyle: '메디케어 컨설턴트 모집 상세페이지',
      memo: '🚑 [메디케어 접수] 메디케어 컨설턴트 지원',
      message: '🚑 [메디케어 접수] 메디케어 컨설턴트 지원',
      extra_email: EXTRA_EMAILS,
      privacy_agreed: true,
      request_type: 'recruit',
      consultation_type: '메디케어 컨설턴트 입사지원',
      landing_page: location.pathname,
      landing_url: location.href,
      referrer: document.referrer,
      brand: '메타리치 시그널그룹',
      telegramTitle: '🚑 [메디케어 접수] 신규 입사지원',
      timestamp: new Date().toLocaleString('ko-KR')
    };

    try {
      await fetch(ENDPOINT, {
        method: 'POST', mode: 'no-cors', keepalive: true,
        headers: {'Content-Type': 'text/plain;charset=utf-8'},
        body: JSON.stringify(payload)
      });
      form.reset();
      updateSubmitState();
      openModal(successModal);
    } catch (error) {
      status.textContent = '접수 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
      status.style.color = '#c83245';
    } finally {
      submitting = false;
      updateSubmitState();
    }
  });
  updateSubmitState();
})();
