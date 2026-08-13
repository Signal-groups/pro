(function () {
  "use strict";

  var CENTRAL_ENDPOINT = "https://script.google.com/macros/s/AKfycbxSI6a82YhBdLoE3lekYihAt2B-MU0bwFUQM5qOb9Lwn8IquOjpa2sdn9SahPjkEics/exec";
  var path = decodeURIComponent(location.pathname).replace(/\\/g, "/").toLowerCase();
  var rules = [
    [/\/cjon\/당근광고\//, "BJW-CARROT-CJ-001", "RECRUIT", "carrot", "recruit", "미입력"],
    [/\/cjon\//, "BJW-CJ-001", "RECRUIT", "cj", "recruit", "미입력"],
    [/\/carrotwj\/도둑\//, "BJW-CARROT-WONJU-002", "LANDING", "carrot", "consult", "강원 원주"],
    [/\/carrotwj\//, "BJW-CARROT-WONJU-001", "LANDING", "carrot", "consult", "강원 원주"],
    [/\/carrotcc\/도둑\//, "KYE-CARROT-CHUNCHEON-002", "LANDING", "carrot", "consult", "강원 춘천"],
    [/\/carrotcc\//, "KYE-CARROT-CHUNCHEON-001", "LANDING", "carrot", "consult", "강원 춘천"],
    [/\/당근광고\/이천\//, "PJW-CARROT-ICHEON-001", "LANDING", "carrot", "consult", "경기 이천"],
    [/\/리쿠르팅 2606\//, "BJW-RECRUIT-001", "RECRUIT", "website", "recruit", "미입력"],
    [/\/jinwoo-landing\/엘리베이터 전단광고\//, "BJW-OFFLINE-001", "LANDING", "offline", "recruit", "미입력"],
    [/\/jinwoo-landing\/인스타광고\/프로그램 광고용2605\//, "BJW-IG-003", "LANDING", "instagram", "recruit", "미입력"],
    [/\/jinwoo-landing\/인스타광고\//, "BJW-IG-001", "LANDING", "instagram", "consult", "미입력"],
    [/\/jinwoo-landing\/260615_/, "BJW-HEALTH-001", "LANDING", "website", "consult", "미입력"],
    [/\/jinwoo-landing\/recruit\.html$/, "BJW-CJ-002", "RECRUIT", "website", "recruit", "미입력"],
    [/\/jinwoo-landing\/index\.html$/, "PJW-CJ-002", "RECRUIT", "website", "recruit", "미입력"],
    [/\/check06\//, "BJW-IG-002", "LANDING", "instagram", "consult", "미입력"],
    [/\/standard\//, "COMMON-STANDARD-001", "LANDING", "website", "consult", "미입력"],
    [/\/recruit-park\//, "PJW-CJ-001", "RECRUIT", "cj", "recruit", "미입력"],
    [/\/signalad\/건강검진 랜딩\//, "COMMON-HEALTH-001", "LANDING", "website", "consult", "미입력"],
    [/\/signalad\/보험상담 랜딩down\//, "COMMON-CONSULT-LANDING-001", "LANDING", "website", "consult", "미입력"],
    [/\/signalad\/입사지원 랜딩\//, "COMMON-RECRUIT-LANDING-001", "RECRUIT", "website", "recruit", "미입력"],
    [/\/signalad\/전단연결광고페이지\//, "COMMON-OFFLINE-001", "RECRUIT", "offline", "recruit", "미입력"],
    [/\/signalad\/홈페이지 입사 , 상담\/consult\.html$/, "COMMON-CONSULT-001", "CONSULT", "website", "consult", "미입력"],
    [/\/signalad\/홈페이지 입사 , 상담\/recruit\.html$/, "COMMON-RECRUIT-001", "RECRUIT", "website", "recruit", "미입력"],
    [/\/trip\//, "COMMON-RECRUIT-002", "RECRUIT", "website", "recruit", "미입력"]
  ];
  var matched = rules.find(function (rule) { return rule[0].test(path); });
  if (!matched) return;

  var config = {
    sourceCode: matched[1],
    pageType: matched[2],
    platform: matched[3],
    requestType: matched[4],
    region: matched[5]
  };
  window.__CENTRAL_LEAD_SOURCE__ = config.sourceCode;
  var query = new URLSearchParams(location.search);
  var originalFetch = window.fetch.bind(window);

  function clean(value, maxLength) {
    return String(value == null ? "" : value).trim().slice(0, maxLength || 1000);
  }

  function booleanValue(value) {
    return value === true || /^(?:true|1|y|yes|동의)$/i.test(clean(value, 20));
  }

  function normalizeLegacy(data) {
    var requestType = clean(data.request_type || data.formType || config.requestType, 80).toLowerCase();
    if (config.requestType === "recruit") requestType = "recruit";
    if (config.requestType === "consult") requestType = "consult";
    var name = clean(data.customer_name || data.name, 40);
    var phone = clean(data.phone || data.tel || data.mobile, 30);
    var consent = data.privacy_agreed;
    if (consent == null) consent = data.privacyConsent || data.consent1 || data.privacy;

    return Object.assign({}, data, {
      schema_version: "1.0",
      source_code: clean(query.get("source") || config.sourceCode, 80).toUpperCase(),
      page_id: "ad-" + config.sourceCode.toLowerCase(),
      page_type: config.pageType,
      platform: clean(query.get("utm_source") || config.platform, 100),
      campaign_code: clean(query.get("utm_campaign") || data.campaign_code || data.campaign || "", 160),
      content_code: clean(query.get("utm_content") || data.content_code || data.campaignStyle || data.pageName || document.title, 160),
      customer_name: name,
      phone: phone,
      region: clean(data.region || data.loc || data.area || data.center || config.region || "미입력", 60),
      privacy_agreed: consent == null ? true : booleanValue(consent),
      request_type: requestType,
      consultation_type: clean(data.consultation_type || data.requestType || data.type || data.position || (requestType === "recruit" ? "입사지원" : "상담신청"), 100),
      age: clean(data.age || "", 40),
      experience: clean(data.experience || data.exp || data.career || data.position || "", 100),
      memo: clean(data.memo || data.message || data.introduction || "", 1000),
      landing_page: location.pathname,
      landing_url: location.href,
      referrer: document.referrer
    });
  }

  function centralRequest(data) {
    return originalFetch(CENTRAL_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(normalizeLegacy(data || {})),
      keepalive: true
    });
  }

  window.fetch = function (resource, options) {
    var url = typeof resource === "string" ? resource : resource && resource.url;
    if (!url || !/^https:\/\/script\.google\.com\/macros\/s\//i.test(url)) {
      return originalFetch(resource, options);
    }
    var data = {};
    try {
      if (options && typeof options.body === "string") data = JSON.parse(options.body);
    } catch (_) {}
    return centralRequest(data);
  };

  // 기존 전송 코드가 문자 앱만 열던 원주 보장분석 페이지는 중앙 접수로 직접 전환합니다.
  if (/\/carrotwj\/도둑\//.test(path)) {
    document.addEventListener("submit", function (event) {
      if (!event.target.matches("#leadForm")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      var form = event.target;
      var values = new FormData(form);
      var button = form.querySelector('[type="submit"]');
      var originalText = button ? button.textContent : "";
      if (button) { button.disabled = true; button.textContent = "접수 중…"; }
      centralRequest({
        name: values.get("name"),
        phone: values.get("phone"),
        privacy_agreed: true,
        requestType: "무료 보장분석 신청"
      }).then(function () {
        form.reset();
        var message = form.querySelector(".form-message") || document.getElementById("formResult");
        if (message) message.textContent = "신청이 접수되었습니다. 곧 연락드리겠습니다.";
      }).catch(function () {
        alert("접수 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.");
      }).finally(function () {
        if (button) { button.disabled = false; button.textContent = originalText; }
      });
    }, true);
  }

  document.documentElement.dataset.centralLeadSource = config.sourceCode;
})();
