'use strict';

/* =========================================================
   Growth & Commerce Lab — Pricing Psychology Lab
   Five between-subjects tests: each visitor is randomly given
   version A or B of every test and only sees the other version
   after answering. Answers go to GA4 as anonymous events.
   ========================================================= */

const { $, $$, reduceMotion, t, fmtNum, trackEvent } = Lab;

// Price points in VND. In USD mode every one is converted at the live rate.
const PRICES_VND = {
    hpOld: 1000000, hpNow: 799000,
    bagHigh: 2000000, bagLow: 150000, buckets: [300000, 600000, 1000000, 1500000],
    plans: { basic: 49000, plus: 95000, premium: 99000 },
    sneakers: 890000, skinBase: 249000, skinShip: 30000,
    premiumModel: 2490000, midModel: 1290000, threshold: 300000,
};

// Converted to cents, with totals rebuilt from their parts so the maths
// on screen still adds up exactly (e.g. base + shipping = total).
function P() {
    const cents = vnd => (Lab.isUSD() ? Math.round(Lab.toDisplay(vnd) * 100) / 100 : vnd);
    const v = PRICES_VND;
    const hpOld = cents(v.hpOld), hpNow = cents(v.hpNow);
    const skinBase = cents(v.skinBase), skinShip = cents(v.skinShip);
    return {
        hpOld, hpNow, save: Math.round((hpOld - hpNow) * 100) / 100,
        bagHigh: cents(v.bagHigh), bagLow: cents(v.bagLow),
        buckets: v.buckets.map(b => (Lab.isUSD() ? Math.round(Lab.toDisplay(b)) : b)),
        plans: { basic: cents(v.plans.basic), plus: cents(v.plans.plus), premium: cents(v.plans.premium) },
        sneakers: cents(v.sneakers), skinBase, skinShip, skinTotal: Math.round((skinBase + skinShip) * 100) / 100,
        premiumModel: cents(v.premiumModel), midModel: cents(v.midModel),
        threshold: Lab.isUSD() ? Math.round(Lab.toDisplay(v.threshold)) : v.threshold,
    };
}

// Format a price point that is already in the display currency
const price = x => Lab.fmtDisplay(x);
// Short form for range labels: whole dollars, or compact đồng (300K ₫)
const priceShort = x => (Lab.isUSD()
    ? new Intl.NumberFormat(Lab.locale(), { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(x)
    : Lab.moneyCompactDisplay(x));

// Test texts get the price points as {placeholders}; a "_usd" variant wins in USD mode
function tt(key) {
    const k = Lab.isUSD() && I18N[Lab.lang][`${key}_usd`] ? `${key}_usd` : key;
    const p = P();
    return t(k, {
        old: price(p.hpOld), now: price(p.hpNow), save: price(p.save),
        high: price(p.bagHigh), low: price(p.bagLow),
        premium: price(p.premiumModel), mid: price(p.midModel),
        base: price(p.skinBase), ship: price(p.skinShip), total: price(p.skinTotal),
        threshold: priceShort(p.threshold),
    });
}

function bucketLabel(n) {
    const b = P().buckets.map(priceShort);
    if (n === 1) return t('bucketUnder', { x: b[0] });
    if (n === 5) return t('bucketOver', { x: b[3] });
    return t('bucketRange', { a: b[n - 2], b: b[n - 1] });
}

const STORE_KEY = 'ppl_state_v1';
const TESTS = [
    { id: 'framing',   type: 'scale',  icon: 'fas fa-percentage' },
    { id: 'anchoring', type: 'bucket', icon: 'fas fa-anchor' },
    { id: 'decoy',     type: 'plan',   icon: 'fas fa-layer-group' },
    { id: 'scarcity',  type: 'scale',  icon: 'fas fa-hourglass-half' },
    { id: 'shipping',  type: 'scale',  icon: 'fas fa-truck' },
];

// =========================================================
// TEXT (EN / VN)
// =========================================================
const I18N = {
    en: {
        navTests: 'Tests', navResults: 'Results', navBack: 'Portfolio',
        backToLab: 'Growth & Commerce Lab',
        labEyebrow: 'Experiment 02 · Consumer psychology',
        labTitleA: 'Pricing Psychology', labTitleB: 'Lab',
        labLede: 'Five quick shopping decisions. Each one quietly tests a pricing principle that e-commerce brands use every day. Answer honestly first, then see what was going on.',
        noteTime: 'About 2 minutes', noteRandom: 'You see one of two versions, picked at random', noteAnon: 'Anonymous',
        resultsEyebrow: 'Results', resultsTitle: 'What you just experienced',
        privacyNote: 'Each answer is sent to Google Analytics as an anonymous event (test, version, answer) so that results across visitors can be published here later. Nothing identifies you, and your progress is only saved in this browser.',
        footerBack: 'Back to the portfolio', footerSim: 'Try the Campaign Simulator',

        testN: 'Test {n}', testOf: 'Test {n} of {total}', mystery: 'Principle hidden until you answer',
        scale1: 'Very unlikely', scale2: 'Unlikely', scale3: 'Not sure', scale4: 'Likely', scale5: 'Very likely',
        bucketUnder: 'Under {x}', bucketRange: '{a} – {b}', bucketOver: 'Over {x}',
        plan_basic: 'Basic', plan_plus: 'Plus', plan_premium: 'Premium', perMonth: '/month', choosePlan: 'Choose {plan}',
        feat_songs: 'Unlimited songs', feat_noAds: 'No ads', feat_hq: 'High-quality audio', feat_offline: 'Offline listening',
        youSaw: 'You saw version {v}', youAnswered: 'Your answer: <strong>{a}</strong>', versionLabel: 'Version {v}', youTag: 'You saw this',
        researchH: 'The research', applyH: 'In e-commerce', ethicsH: 'The ethical line',
        nextTest: 'Next test', seeResults: 'See your results', prevTest: 'Previous',
        doneTitle: 'All 5 tests done', doneText: 'Your summary is below. Restart any time to get a fresh random set of versions.',
        restart: 'Restart with new versions', review: 'Review',
        resultsEmpty: 'Answer the tests above to build your summary.',
        resultsProgress: '{n} of {total} tests done',
        colPrinciple: 'Principle', colVersion: 'Your version', colAnswer: 'Your answer',
        takeawaysTitle: 'The pattern behind all five',
        takeawaysText: 'In every test the product stayed the same. Only the presentation changed: the wording of a discount, a number seen first, an extra option, a countdown, where the shipping fee sits. That is why pricing is a marketing decision, not just a finance one, and why good teams A/B test it instead of guessing.',
        resultsSim: 'See what discounts do to profit in the Campaign Simulator',

        // Product mockups
        prodHeadphones: 'Wireless noise-cancelling headphones', prodHeadphonesMeta: '40-hour battery · Bluetooth 5.3',
        saveAmount: 'Save {x}', pctOff: '{x}% OFF',
        prodBag: 'Handmade leather laptop bag', prodBagMeta: 'Genuine leather · fits a 14" laptop · 2 colors',
        anchorHigh: 'Similar leather bags sell for up to {x}.', anchorLow: 'Similar bags start from {x}.', priceHidden: 'Price shown at checkout',
        planTitle: 'Music streaming: choose your plan',
        prodSneakers: 'Everyday running sneakers', prodSneakersMeta: 'Breathable mesh · sizes 36–44',
        inStock: 'In stock', freeReturns: 'Free returns within 7 days',
        onlyLeft: 'Only {n} left in stock', endsIn: 'Flash sale ends in {time}', viewing: '{n} people are viewing this',
        prodSkincare: 'Hydrating skincare set (3 items)', prodSkincareMeta: 'Cleanser · toner · moisturizer',
        plusShipping: '+ {x} shipping', freeShipping: 'Free shipping',

        // Tests
        framing_name: 'Framing effect', framing_short: 'Framing',
        framing_scenario: 'You are shopping for new wireless headphones and find this deal.',
        framing_question: 'How likely are you to buy at this price?',
        framing_vA: 'Discount shown as an amount: "Save {save}"', framing_vB: 'Discount shown as a percentage: "20.1% OFF"',
        framing_explain: 'Both versions are exactly the same deal: {now} instead of {old}. Only the wording of the discount changed. Shoppers react to how big the number <em>looks</em>, so the same saving can feel larger or smaller depending on how it is written.',
        framing_research: 'Jonah Berger\'s "Rule of 100" (<em>Contagious</em>, 2013): for prices under $100 a percentage discount tends to look bigger; above $100 the absolute amount does. With đồng, the absolute number almost always looks bigger, which is exactly why it is worth testing instead of assuming.',
        framing_research_usd: 'Jonah Berger\'s "Rule of 100" (<em>Contagious</em>, 2013): for prices under $100 a percentage discount tends to look bigger; above $100 the absolute amount does. At {old}, this deal is under the $100 line, so the rule predicts "20.1% OFF" feels like the better deal.',
        framing_apply: 'Test discount wording on product pages, banners and ads. It costs nothing to change and can move click-through and conversion.',
        framing_ethics: 'Both framings must describe the same real discount from a price that was actually charged before.',
        framing_takeaway: 'How a discount is written changes how big it feels.',

        anchoring_name: 'Anchoring', anchoring_short: 'Anchoring',
        anchoring_scenario: 'You find this bag in an online store. The price is not shown yet.',
        anchoring_question: 'What price would you expect for this bag?',
        anchoring_vA: 'High reference: "up to {high}"', anchoring_vB: 'Low reference: "from {low}"',
        anchoring_explain: 'Everyone saw the same bag. One group read a high reference price, the other a low one. Price estimates usually drift toward whichever number was seen first, even when people know it says nothing about this product.',
        anchoring_research: 'Tversky & Kahneman (1974), "Judgment under Uncertainty: Heuristics and Biases": people\'s estimates were pulled toward an arbitrary starting number, even one produced by a spinning wheel.',
        anchoring_apply: 'Show the premium model or the original price first. Next to a {premium} model, a {mid} one feels reasonable.',
        anchoring_ethics: 'The anchor must be real. A strike-through price that nobody ever paid misleads buyers.',
        anchoring_takeaway: 'The first number people see sets their sense of a fair price.',

        decoy_name: 'Decoy effect', decoy_short: 'Decoy',
        decoy_scenario: 'You want a music streaming subscription and compare the plans.',
        decoy_question: 'Which plan would you pick?',
        decoy_vA: 'Two plans: Basic and Premium', decoy_vB: 'Three plans: a "Plus" decoy added',
        decoy_explain: 'Version B added a Plus plan that costs almost as much as Premium but offers less. It is not meant to be bought. Its job is to make Premium look like the obvious bargain, and it often shifts choices toward Premium.',
        decoy_research: 'Huber, Payne & Puto (1982) named this the asymmetric dominance effect. In Dan Ariely\'s <em>Economist</em> example (<em>Predictably Irrational</em>, 2008), adding a print-only option at the same price as print + web pushed most students to choose the bundle.',
        decoy_apply: 'The middle option shapes which plan people pick. Streaming plans, SaaS tiers and combo menus all use it.',
        decoy_ethics: 'A decoy steers choice without hiding information, but the plan it promotes should still be good value for the buyer.',
        decoy_takeaway: 'An option nobody buys can still change what people buy.',

        scarcity_name: 'Scarcity & urgency', scarcity_short: 'Scarcity',
        scarcity_scenario: 'You are browsing sneakers and open this product page.',
        scarcity_question: 'How likely are you to buy these sneakers today?',
        scarcity_vA: 'Plain "In stock"', scarcity_vB: 'Low stock, countdown and live viewers',
        scarcity_explain: 'The sneakers and price were identical. Version B added "only 3 left", a countdown and "12 people viewing". Signals that something is running out make it feel more valuable and push people to decide faster.',
        scarcity_research: 'Worchel, Lee & Adewole (1975): people rated identical cookies as more desirable when the jar held 2 cookies instead of 10.',
        scarcity_apply: 'Real limits work and are legitimate: actual stock levels, true flash-sale end times, genuine viewer counts in Shopee or TikTok Shop livestreams.',
        scarcity_ethics: 'The countdown on this page was fake, and that is the point: fake urgency is a dark pattern. Customers who notice it stop trusting the brand.',
        scarcity_takeaway: 'Scarcity and time pressure speed up decisions, which is why fake urgency is tempting and harmful.',

        shipping_name: 'Zero-price effect', shipping_short: 'Free shipping',
        shipping_scenario: 'You are buying a skincare set and reach the product page.',
        shipping_question: 'How likely are you to buy this set?',
        shipping_vA: '{base} + {ship} shipping', shipping_vB: '{total} with free shipping',
        shipping_explain: 'Both versions cost exactly {total} in total. Version B moved the shipping fee into the price and called it free. The word "free" tends to beat an equal, or even bigger, saving.',
        shipping_research: 'Shampanier, Mazar & Ariely (2007), "Zero as a Special Price": when one option became free, people switched to it far more than the price difference alone would predict.',
        shipping_apply: 'Free-shipping thresholds ("free shipping over {threshold}") use this to raise order value. Shopee\'s freeship vouchers work the same way.',
        shipping_ethics: 'Building shipping into the price is fine as long as the total is clear before checkout.',
        shipping_takeaway: '"Free" is valued far above its actual price difference.',
    },
    vn: {
        navTests: 'Bài test', navResults: 'Kết quả', navBack: 'Portfolio',
        backToLab: 'Growth & Commerce Lab',
        labEyebrow: 'Thử nghiệm 02 · Tâm lý người tiêu dùng',
        labTitleA: 'Phòng Lab', labTitleB: 'Tâm lý Giá',
        labLede: 'Năm quyết định mua sắm nhanh. Mỗi quyết định âm thầm kiểm tra một nguyên lý định giá mà các thương hiệu thương mại điện tử dùng hằng ngày. Hãy trả lời thật lòng trước, rồi xem điều gì đã diễn ra.',
        noteTime: 'Khoảng 2 phút', noteRandom: 'Bạn thấy một trong hai phiên bản, chọn ngẫu nhiên', noteAnon: 'Ẩn danh',
        resultsEyebrow: 'Kết quả', resultsTitle: 'Những gì bạn vừa trải nghiệm',
        privacyNote: 'Mỗi câu trả lời được gửi đến Google Analytics dưới dạng sự kiện ẩn danh (bài test, phiên bản, câu trả lời) để có thể công bố kết quả tổng hợp sau này. Không có thông tin nào nhận dạng bạn, và tiến trình chỉ được lưu trên trình duyệt này.',
        footerBack: 'Quay lại portfolio', footerSim: 'Thử Mô phỏng Chiến dịch',

        testN: 'Bài {n}', testOf: 'Bài {n} / {total}', mystery: 'Nguyên lý được ẩn cho đến khi bạn trả lời',
        scale1: 'Rất không muốn', scale2: 'Không muốn', scale3: 'Chưa chắc', scale4: 'Muốn mua', scale5: 'Rất muốn mua',
        bucketUnder: 'Dưới {x}', bucketRange: '{a} – {b}', bucketOver: 'Trên {x}',
        plan_basic: 'Cơ bản', plan_plus: 'Plus', plan_premium: 'Premium', perMonth: '/tháng', choosePlan: 'Chọn gói {plan}',
        feat_songs: 'Nghe nhạc không giới hạn', feat_noAds: 'Không quảng cáo', feat_hq: 'Âm thanh chất lượng cao', feat_offline: 'Nghe offline',
        youSaw: 'Bạn đã thấy phiên bản {v}', youAnswered: 'Câu trả lời của bạn: <strong>{a}</strong>', versionLabel: 'Phiên bản {v}', youTag: 'Bạn đã thấy',
        researchH: 'Nghiên cứu', applyH: 'Trong thương mại điện tử', ethicsH: 'Giới hạn đạo đức',
        nextTest: 'Bài tiếp theo', seeResults: 'Xem kết quả', prevTest: 'Bài trước',
        doneTitle: 'Đã hoàn thành cả 5 bài', doneText: 'Tóm tắt của bạn ở bên dưới. Bạn có thể làm lại bất cứ lúc nào để nhận bộ phiên bản ngẫu nhiên mới.',
        restart: 'Làm lại với phiên bản mới', review: 'Xem lại',
        resultsEmpty: 'Hãy trả lời các bài test phía trên để xem tóm tắt.',
        resultsProgress: 'Đã hoàn thành {n} / {total} bài',
        colPrinciple: 'Nguyên lý', colVersion: 'Phiên bản của bạn', colAnswer: 'Câu trả lời',
        takeawaysTitle: 'Điểm chung của cả năm bài',
        takeawaysText: 'Trong mọi bài test, sản phẩm không hề thay đổi. Chỉ cách trình bày thay đổi: cách viết mức giảm giá, con số nhìn thấy đầu tiên, một lựa chọn thêm vào, đồng hồ đếm ngược, vị trí của phí vận chuyển. Vì vậy định giá là quyết định marketing chứ không chỉ là tài chính, và các đội ngũ giỏi luôn A/B test thay vì phỏng đoán.',
        resultsSim: 'Xem giảm giá ảnh hưởng lợi nhuận thế nào trong Mô phỏng Chiến dịch',

        prodHeadphones: 'Tai nghe không dây chống ồn', prodHeadphonesMeta: 'Pin 40 giờ · Bluetooth 5.3',
        saveAmount: 'Tiết kiệm {x}', pctOff: 'Giảm {x}%',
        prodBag: 'Túi laptop da thủ công', prodBagMeta: 'Da thật · vừa laptop 14" · 2 màu',
        anchorHigh: 'Các mẫu túi da tương tự có giá lên đến {x}.', anchorLow: 'Các mẫu túi tương tự có giá chỉ từ {x}.', priceHidden: 'Giá hiển thị khi thanh toán',
        planTitle: 'Nghe nhạc trực tuyến: chọn gói của bạn',
        prodSneakers: 'Giày chạy bộ hằng ngày', prodSneakersMeta: 'Lưới thoáng khí · size 36–44',
        inStock: 'Còn hàng', freeReturns: 'Đổi trả miễn phí trong 7 ngày',
        onlyLeft: 'Chỉ còn {n} sản phẩm', endsIn: 'Flash sale kết thúc sau {time}', viewing: '{n} người đang xem sản phẩm này',
        prodSkincare: 'Bộ dưỡng da cấp ẩm (3 món)', prodSkincareMeta: 'Sữa rửa mặt · toner · kem dưỡng',
        plusShipping: '+ {x} phí vận chuyển', freeShipping: 'Miễn phí vận chuyển',

        framing_name: 'Hiệu ứng khung (Framing)', framing_short: 'Khung giảm giá',
        framing_scenario: 'Bạn đang tìm mua tai nghe không dây và thấy ưu đãi này.',
        framing_question: 'Bạn có muốn mua với mức giá này không?',
        framing_vA: 'Giảm giá dạng số tiền: "Tiết kiệm {save}"', framing_vB: 'Giảm giá dạng phần trăm: "Giảm 20,1%"',
        framing_explain: 'Hai phiên bản là cùng một ưu đãi: {now} thay vì {old}. Chỉ cách viết mức giảm thay đổi. Người mua phản ứng theo việc con số <em>trông</em> lớn đến đâu, nên cùng một khoản tiết kiệm có thể có cảm giác lớn hoặc nhỏ tùy cách trình bày.',
        framing_research: '"Quy tắc 100" của Jonah Berger (<em>Contagious</em>, 2013): với giá dưới 100 USD, giảm theo phần trăm trông lớn hơn; trên 100 USD, số tiền tuyệt đối trông lớn hơn. Với tiền đồng, số tiền tuyệt đối hầu như luôn trông lớn hơn, đó chính là lý do nên thử nghiệm thay vì phỏng đoán.',
        framing_research_usd: '"Quy tắc 100" của Jonah Berger (<em>Contagious</em>, 2013): với giá dưới 100 USD, giảm theo phần trăm trông lớn hơn; trên 100 USD, số tiền tuyệt đối trông lớn hơn. Ở mức {old}, ưu đãi này nằm dưới ngưỡng 100 USD, nên quy tắc dự đoán "Giảm 20,1%" sẽ có cảm giác hời hơn.',
        framing_apply: 'A/B test cách viết giảm giá trên trang sản phẩm, banner và quảng cáo. Thay đổi không tốn chi phí nhưng có thể tác động đến tỷ lệ click và chuyển đổi.',
        framing_ethics: 'Cả hai cách viết phải mô tả cùng một mức giảm thật, từ mức giá đã thực sự được áp dụng trước đó.',
        framing_takeaway: 'Cách viết mức giảm giá thay đổi cảm nhận về độ lớn của nó.',

        anchoring_name: 'Hiệu ứng mỏ neo (Anchoring)', anchoring_short: 'Mỏ neo giá',
        anchoring_scenario: 'Bạn thấy chiếc túi này trên một cửa hàng online. Giá chưa được hiển thị.',
        anchoring_question: 'Bạn nghĩ chiếc túi này có giá khoảng bao nhiêu?',
        anchoring_vA: 'Mốc giá cao: "lên đến {high}"', anchoring_vB: 'Mốc giá thấp: "chỉ từ {low}"',
        anchoring_explain: 'Mọi người đều thấy cùng một chiếc túi. Một nhóm đọc mốc giá cao, nhóm còn lại đọc mốc giá thấp. Ước tính giá thường bị kéo về phía con số nhìn thấy đầu tiên, kể cả khi người ta biết con số đó không nói gì về sản phẩm này.',
        anchoring_research: 'Tversky & Kahneman (1974), "Judgment under Uncertainty: Heuristics and Biases": ước tính của người tham gia bị kéo về phía một con số khởi đầu ngẫu nhiên, kể cả con số từ một vòng quay may mắn.',
        anchoring_apply: 'Hiển thị mẫu cao cấp hoặc giá gốc trước. Đặt cạnh mẫu {premium}, mẫu {mid} trở nên hợp lý.',
        anchoring_ethics: 'Mốc giá phải là thật. Giá gạch ngang mà chưa ai từng trả là đánh lừa người mua.',
        anchoring_takeaway: 'Con số đầu tiên người mua nhìn thấy định hình cảm nhận về mức giá hợp lý.',

        decoy_name: 'Hiệu ứng mồi nhử (Decoy)', decoy_short: 'Mồi nhử',
        decoy_scenario: 'Bạn muốn đăng ký nghe nhạc trực tuyến và đang so sánh các gói.',
        decoy_question: 'Bạn sẽ chọn gói nào?',
        decoy_vA: 'Hai gói: Cơ bản và Premium', decoy_vB: 'Ba gói: thêm gói "Plus" làm mồi nhử',
        decoy_explain: 'Phiên bản B thêm gói Plus có giá gần bằng Premium nhưng ít quyền lợi hơn. Gói này không được tạo ra để bán. Nhiệm vụ của nó là khiến Premium trông như món hời rõ ràng, và thường kéo lựa chọn về phía Premium.',
        decoy_research: 'Huber, Payne & Puto (1982) gọi đây là hiệu ứng thống trị bất đối xứng. Trong ví dụ về tạp chí <em>Economist</em> của Dan Ariely (<em>Predictably Irrational</em>, 2008), việc thêm gói chỉ bản in với giá bằng gói in + online khiến phần lớn sinh viên chọn gói kết hợp.',
        decoy_apply: 'Lựa chọn ở giữa định hình gói mà người mua chọn. Gói nghe nhạc, gói phần mềm SaaS và menu combo đều áp dụng cách này.',
        decoy_ethics: 'Mồi nhử điều hướng lựa chọn mà không che giấu thông tin, nhưng gói được đẩy lên vẫn phải thực sự đáng giá với người mua.',
        decoy_takeaway: 'Một lựa chọn không ai mua vẫn có thể thay đổi thứ người ta mua.',

        scarcity_name: 'Khan hiếm & cấp bách', scarcity_short: 'Khan hiếm',
        scarcity_scenario: 'Bạn đang xem giày và mở trang sản phẩm này.',
        scarcity_question: 'Bạn có muốn mua đôi giày này ngay hôm nay không?',
        scarcity_vA: 'Chỉ ghi "Còn hàng"', scarcity_vB: 'Sắp hết hàng, đếm ngược và người đang xem',
        scarcity_explain: 'Đôi giày và mức giá hoàn toàn giống nhau. Phiên bản B thêm "chỉ còn 3", đồng hồ đếm ngược và "12 người đang xem". Tín hiệu sắp hết khiến sản phẩm có vẻ giá trị hơn và thúc người mua quyết định nhanh hơn.',
        scarcity_research: 'Worchel, Lee & Adewole (1975): người tham gia đánh giá cùng một loại bánh quy là hấp dẫn hơn khi hũ chỉ còn 2 chiếc thay vì 10 chiếc.',
        scarcity_apply: 'Giới hạn thật thì hiệu quả và chính đáng: số lượng tồn kho thực, thời gian kết thúc flash sale thật, số người xem thật trong livestream Shopee hay TikTok Shop.',
        scarcity_ethics: 'Đồng hồ đếm ngược trên trang này là giả, và đó chính là vấn đề: tạo cấp bách giả là một "dark pattern". Khách hàng nhận ra sẽ mất niềm tin vào thương hiệu.',
        scarcity_takeaway: 'Khan hiếm và áp lực thời gian khiến người mua quyết định nhanh hơn, vì vậy cấp bách giả vừa hấp dẫn vừa có hại.',

        shipping_name: 'Hiệu ứng "miễn phí"', shipping_short: 'Freeship',
        shipping_scenario: 'Bạn đang mua một bộ dưỡng da và mở trang sản phẩm.',
        shipping_question: 'Bạn có muốn mua bộ sản phẩm này không?',
        shipping_vA: '{base} + {ship} phí vận chuyển', shipping_vB: '{total}, miễn phí vận chuyển',
        shipping_explain: 'Cả hai phiên bản đều có tổng tiền đúng {total}. Phiên bản B gộp phí vận chuyển vào giá và gọi là miễn phí. Chữ "miễn phí" thường thắng một khoản tiết kiệm bằng, thậm chí lớn hơn.',
        shipping_research: 'Shampanier, Mazar & Ariely (2007), "Zero as a Special Price": khi một lựa chọn trở nên miễn phí, người tham gia chuyển sang nó nhiều hơn hẳn mức chênh lệch giá thực tế.',
        shipping_apply: 'Ngưỡng miễn phí vận chuyển ("freeship cho đơn từ {threshold}") tận dụng hiệu ứng này để tăng giá trị đơn hàng. Voucher freeship của Shopee hoạt động theo cùng cách.',
        shipping_ethics: 'Gộp phí vận chuyển vào giá là chấp nhận được, miễn là tổng tiền rõ ràng trước khi thanh toán.',
        shipping_takeaway: 'Chữ "miễn phí" được đánh giá cao hơn nhiều so với chênh lệch giá thực tế.',
    },
};

// =========================================================
// STATE (saved in this browser only)
// =========================================================
function newState() {
    const assign = {};
    TESTS.forEach(test => { assign[test.id] = Math.random() < 0.5 ? 'A' : 'B'; });
    return { assign, answers: {} };
}

function loadState() {
    try {
        const s = JSON.parse(localStorage.getItem(STORE_KEY));
        if (s && s.assign && s.answers && TESTS.every(test => s.assign[test.id] === 'A' || s.assign[test.id] === 'B')) return s;
    } catch (e) { /* ignore broken storage */ }
    return newState();
}

let state = loadState();
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state));
save();

const firstOpen = () => {
    const i = TESTS.findIndex(test => state.answers[test.id] === undefined);
    return i === -1 ? TESTS.length : i;
};
const answeredCount = () => TESTS.filter(test => state.answers[test.id] !== undefined).length;

let current = firstOpen();
let countdownTimer = null;

// =========================================================
// MOCKUPS — the "shop" each visitor sees
// =========================================================
const pct = x => fmtNum(x, 1);

function mockShell({ icon, tone, img, title, meta, body, compact }) {
    const photo = img ? `<img src="img/${img}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : '';
    return `
        <div class="mock${compact ? ' is-compact' : ''}">
            <div class="mock-media tone-${tone}"><i class="${icon}" aria-hidden="true"></i>${photo}</div>
            <div class="mock-body">
                <p class="mock-title">${title}</p>
                <p class="mock-meta">${meta}</p>
                ${body}
            </div>
        </div>`;
}

const PLANS = {
    basic:   { feats: { songs: true, noAds: false, hq: false, offline: false } },
    plus:    { feats: { songs: true, noAds: true,  hq: false, offline: false } },
    premium: { feats: { songs: true, noAds: true,  hq: true,  offline: true } },
};

function planCards(variant, { interactive, selected, compact }) {
    const ids = variant === 'A' ? ['basic', 'premium'] : ['basic', 'plus', 'premium'];
    const cards = ids.map(id => {
        const p = PLANS[id];
        const feats = Object.entries(p.feats).map(([f, on]) =>
            `<li class="${on ? 'on' : 'off'}"><i class="fas ${on ? 'fa-check' : 'fa-times'}" aria-hidden="true"></i> ${t(`feat_${f}`)}</li>`).join('');
        const inner = `
            <span class="plan-name">${t(`plan_${id}`)}</span>
            <span class="plan-price">${price(P().plans[id])}<small>${t('perMonth')}</small></span>
            <ul class="plan-feats">${feats}</ul>`;
        const cls = `plan-card${selected === id ? ' is-selected' : ''}`;
        return interactive
            ? `<button type="button" class="${cls}" data-answer="${id}" aria-label="${t('choosePlan', { plan: t(`plan_${id}`) })}">${inner}</button>`
            : `<div class="${cls}">${inner}</div>`;
    }).join('');
    return `<div class="plan-grid${compact ? ' is-compact' : ''}" data-count="${ids.length}">${cards}</div>`;
}

function renderMock(id, variant, { compact = false, interactive = false, selected } = {}) {
    switch (id) {
        case 'framing': {
            const badge = variant === 'A' ? t('saveAmount', { x: price(P().save) }) : t('pctOff', { x: pct(20.1) });
            return mockShell({
                compact, icon: 'fas fa-headphones', tone: 1, img: 'headphones',
                title: t('prodHeadphones'), meta: t('prodHeadphonesMeta'),
                body: `<div class="mock-price-row"><span class="mock-price">${price(P().hpNow)}</span><s class="mock-old">${price(P().hpOld)}</s></div>
                       <span class="mock-badge">${badge}</span>`,
            });
        }
        case 'anchoring': {
            const note = variant === 'A' ? t('anchorHigh', { x: price(P().bagHigh) }) : t('anchorLow', { x: price(P().bagLow) });
            return mockShell({
                compact, icon: 'fas fa-briefcase', tone: 2, img: 'leather-bag',
                title: t('prodBag'), meta: t('prodBagMeta'),
                body: `<p class="mock-hidden-price"><i class="fas fa-lock" aria-hidden="true"></i> ${t('priceHidden')}</p>
                       <p class="mock-note"><i class="fas fa-info-circle" aria-hidden="true"></i> ${note}</p>`,
            });
        }
        case 'decoy':
            return `<div class="mock mock-plans${compact ? ' is-compact' : ''}">
                        <p class="mock-title"><i class="fas fa-music" aria-hidden="true"></i> ${t('planTitle')}</p>
                        ${planCards(variant, { interactive, selected, compact })}
                    </div>`;
        case 'scarcity': {
            const cues = variant === 'A'
                ? `<li class="cue-ok"><i class="fas fa-check-circle" aria-hidden="true"></i> ${t('inStock')}</li>`
                : `<li class="cue-hot"><i class="fas fa-fire" aria-hidden="true"></i> ${t('onlyLeft', { n: 3 })}</li>
                   <li class="cue-hot"><i class="fas fa-stopwatch" aria-hidden="true"></i> ${t('endsIn', { time: `<span class="countdown" data-countdown>02:14:37</span>` })}</li>
                   <li class="cue-hot"><i class="fas fa-eye" aria-hidden="true"></i> ${t('viewing', { n: 12 })}</li>`;
            return mockShell({
                compact, icon: 'fas fa-shoe-prints', tone: 3, img: 'sneakers',
                title: t('prodSneakers'), meta: t('prodSneakersMeta'),
                body: `<div class="mock-price-row"><span class="mock-price">${price(P().sneakers)}</span></div>
                       <ul class="mock-cues">${cues}<li><i class="fas fa-undo" aria-hidden="true"></i> ${t('freeReturns')}</li></ul>`,
            });
        }
        case 'shipping': {
            const body = variant === 'A'
                ? `<div class="mock-price-row"><span class="mock-price">${price(P().skinBase)}</span></div>
                   <p class="mock-ship">${t('plusShipping', { x: price(P().skinShip) })}</p>`
                : `<div class="mock-price-row"><span class="mock-price">${price(P().skinTotal)}</span></div>
                   <span class="mock-badge is-green"><i class="fas fa-truck" aria-hidden="true"></i> ${t('freeShipping')}</span>`;
            return mockShell({ compact, icon: 'fas fa-spa', tone: 4, img: 'skincare', title: t('prodSkincare'), meta: t('prodSkincareMeta'), body });
        }
        default:
            return '';
    }
}

// =========================================================
// RESPONSES
// =========================================================
function answerLabel(test, value) {
    if (test.type === 'scale') return `${value}/5 · ${t(`scale${value}`)}`;
    if (test.type === 'bucket') return bucketLabel(value);
    return t(`plan_${value}`);
}

function responseControl(test, answered) {
    const value = state.answers[test.id];
    if (test.type === 'plan') return ''; // the plan cards themselves are the control
    const prefix = test.type === 'scale' ? 'scale' : 'bucket';
    const buttons = [1, 2, 3, 4, 5].map(n => `
        <button type="button" class="scale-btn${value === n ? ' is-selected' : ''}" data-answer="${n}" ${answered ? 'disabled' : ''} aria-pressed="${value === n}">
            ${test.type === 'scale' ? `<span class="scale-num">${n}</span>` : ''}
            <span class="scale-label">${test.type === 'bucket' ? bucketLabel(n) : t(`${prefix}${n}`)}</span>
        </button>`).join('');
    return `<div class="scale ${test.type === 'bucket' ? 'is-bucket' : ''}" role="group" aria-label="${t(`${test.id}_question`)}">${buttons}</div>`;
}

function onAnswer(test, raw) {
    if (state.answers[test.id] !== undefined) return;
    const value = test.type === 'plan' ? raw : parseInt(raw, 10);
    state.answers[test.id] = value;
    save();
    trackEvent('ppl_response', { experiment: test.id, variant: state.assign[test.id], response: String(value), currency: Lab.currency });
    if (answeredCount() === TESTS.length) trackEvent('ppl_complete', {});
    renderAll({ animate: false, focusReveal: true }); // only the reveal panel animates in
}

// =========================================================
// RENDER
// =========================================================
function renderSteps() {
    const list = $('#ppl-steps');
    const open = firstOpen();
    list.innerHTML = TESTS.map((test, i) => {
        const done = state.answers[test.id] !== undefined;
        const locked = i > open;
        const cls = ['ppl-step', done ? 'is-done' : '', i === current ? 'is-current' : '', locked ? 'is-locked' : ''].join(' ');
        return `<li>
            <button type="button" class="${cls}" data-step="${i}" ${locked ? 'disabled' : ''} ${i === current ? 'aria-current="step"' : ''}>
                <span class="ppl-step-num">${done ? '<i class="fas fa-check" aria-hidden="true"></i>' : String(i + 1).padStart(2, '0')}</span>
                <span class="ppl-step-name">${done ? t(`${test.id}_short`) : t('testN', { n: i + 1 })}</span>
            </button>
        </li>`;
    }).join('');
    list.style.setProperty('--progress', answeredCount() / TESTS.length);
}

function revealPanel(test) {
    const v = state.assign[test.id];
    const other = v === 'A' ? 'B' : 'A';
    const value = state.answers[test.id];
    const figure = ver => `
        <figure class="compare-item${ver === v ? ' is-you' : ''}">
            <figcaption>
                <span class="compare-ver">${t('versionLabel', { v: ver })}</span>
                ${ver === v ? `<span class="you-tag">${t('youTag')}</span>` : ''}
                <span class="compare-desc">${tt(`${test.id}_v${ver}`)}</span>
            </figcaption>
            ${renderMock(test.id, ver, { compact: true, selected: ver === v && test.type === 'plan' ? value : undefined })}
        </figure>`;
    const isLast = current === TESTS.length - 1;
    return `
        <div class="ppl-reveal">
            <div class="ppl-reveal-head">
                <span class="ppl-version-chip"><i class="fas fa-random" aria-hidden="true"></i> ${t('youSaw', { v })}</span>
                <h3><i class="${test.icon}" aria-hidden="true"></i> ${t(`${test.id}_name`)}</h3>
                <p class="ppl-you">${t('youAnswered', { a: answerLabel(test, value) })}</p>
            </div>
            <div class="ppl-compare">${figure('A')}${figure('B')}</div>
            <p class="ppl-explain">${tt(`${test.id}_explain`)}</p>
            <div class="ppl-facts">
                <div class="ppl-fact"><h4><i class="fas fa-book-open" aria-hidden="true"></i> ${t('researchH')}</h4><p>${tt(`${test.id}_research`)}</p></div>
                <div class="ppl-fact"><h4><i class="fas fa-store" aria-hidden="true"></i> ${t('applyH')}</h4><p>${tt(`${test.id}_apply`)}</p></div>
                <div class="ppl-fact is-ethics"><h4><i class="fas fa-balance-scale" aria-hidden="true"></i> ${t('ethicsH')}</h4><p>${t(`${test.id}_ethics`)}</p></div>
            </div>
            <div class="ppl-actions">
                ${current > 0 ? `<button type="button" class="btn btn-ghost" data-go="${current - 1}"><i class="fas fa-arrow-left"></i> ${t('prevTest')}</button>` : '<span></span>'}
                ${isLast
                    ? `<button type="button" class="btn btn-primary magnetic" data-go="results">${t('seeResults')} <i class="fas fa-arrow-down"></i></button>`
                    : `<button type="button" class="btn btn-primary magnetic" data-go="${current + 1}" ${state.answers[TESTS[current + 1].id] === undefined && firstOpen() < current + 1 ? 'disabled' : ''}>${t('nextTest')} <i class="fas fa-arrow-right"></i></button>`}
            </div>
        </div>`;
}

function renderStage({ animate = true, focusReveal = false } = {}) {
    clearInterval(countdownTimer);
    const stage = $('#ppl-stage');

    if (current >= TESTS.length) {
        stage.innerHTML = `
            <article class="tile ppl-card ppl-done${animate && !reduceMotion ? ' ppl-enter' : ''}">
                <div class="ppl-done-icon"><i class="fas fa-flag-checkered" aria-hidden="true"></i></div>
                <h3>${t('doneTitle')}</h3>
                <p class="muted">${t('doneText')}</p>
                <div class="ppl-actions centered">
                    <button type="button" class="btn btn-ghost" data-restart><i class="fas fa-redo"></i> ${t('restart')}</button>
                    <button type="button" class="btn btn-primary magnetic" data-go="results">${t('seeResults')} <i class="fas fa-arrow-down"></i></button>
                </div>
            </article>`;
        bindStage(stage);
        return;
    }

    const test = TESTS[current];
    const v = state.assign[test.id];
    const answered = state.answers[test.id] !== undefined;
    stage.innerHTML = `
        <article class="tile ppl-card type-${test.type}${animate && !reduceMotion ? ' ppl-enter' : ''}${answered ? ' is-answered' : ''}">
            <header class="ppl-head">
                <span class="ppl-count">${t('testOf', { n: current + 1, total: TESTS.length })}</span>
                <span class="ppl-tag${answered ? ' is-revealed' : ''}">
                    <i class="${answered ? test.icon : 'fas fa-question'}" aria-hidden="true"></i>
                    ${answered ? t(`${test.id}_name`) : t('mystery')}
                </span>
            </header>
            ${test.type === 'plan' ? `
            <div class="ppl-body is-single">
                <p class="ppl-scenario">${t(`${test.id}_scenario`)}</p>
                <h3 class="ppl-q">${t(`${test.id}_question`)}</h3>
                ${renderMock(test.id, v, { interactive: !answered, selected: state.answers[test.id] })}
            </div>` : `
            <div class="ppl-body">
                <div class="ppl-scene">
                    <p class="ppl-scenario">${t(`${test.id}_scenario`)}</p>
                    ${renderMock(test.id, v)}
                </div>
                <div class="ppl-question">
                    <h3 class="ppl-q">${t(`${test.id}_question`)}</h3>
                    ${responseControl(test, answered)}
                </div>
            </div>`}
            ${answered ? revealPanel(test) : ''}
        </article>`;

    bindStage(stage, test);
    startCountdowns(stage);

    if (focusReveal) {
        const panel = $('.ppl-reveal', stage);
        if (panel) setTimeout(() => panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }), 350);
    }
}

function bindStage(stage, test) {
    $$('[data-answer]', stage).forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.add('is-selected', 'is-picked');
            setTimeout(() => onAnswer(test, btn.dataset.answer), reduceMotion ? 0 : 260);
        });
    });
    $$('[data-go]', stage).forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.dataset.go === 'results') {
                $('#results').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
                return;
            }
            goTo(parseInt(btn.dataset.go, 10));
        });
    });
    $$('[data-restart]', stage).forEach(btn => btn.addEventListener('click', restart));
    $$('.tile', stage).forEach(Lab.bindSpotlight);
    $$('.magnetic', stage).forEach(Lab.bindMagnetic);
}

// The scarcity countdown is deliberately fake (the reveal says so)
function startCountdowns(scope) {
    const els = $$('[data-countdown]', scope);
    if (!els.length || reduceMotion) return;
    let remaining = 2 * 3600 + 14 * 60 + 37;
    const fmt = s => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
    countdownTimer = setInterval(() => {
        remaining = Math.max(0, remaining - 1);
        els.forEach(el => { el.textContent = fmt(remaining); });
    }, 1000);
}

function goTo(index) {
    if (index > firstOpen()) return;
    current = index;
    renderSteps();
    renderStage();
    const top = $('#tests').getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
}

function renderResults() {
    const box = $('#ppl-results');
    const done = answeredCount();
    if (done === 0) {
        box.innerHTML = `<div class="tile ppl-results-empty"><i class="fas fa-clipboard-list" aria-hidden="true"></i><p>${t('resultsEmpty')}</p></div>`;
        return;
    }
    const rows = TESTS.map((test, i) => {
        const value = state.answers[test.id];
        if (value === undefined) return '';
        const v = state.assign[test.id];
        return `
            <li class="result-row">
                <span class="result-icon"><i class="${test.icon}" aria-hidden="true"></i></span>
                <div class="result-main">
                    <h4>${t(`${test.id}_name`)}</h4>
                    <p>${t(`${test.id}_takeaway`)}</p>
                </div>
                <dl class="result-meta">
                    <div><dt>${t('colVersion')}</dt><dd>${v} · ${tt(`${test.id}_v${v}`)}</dd></div>
                    <div><dt>${t('colAnswer')}</dt><dd>${answerLabel(test, value)}</dd></div>
                </dl>
                <button type="button" class="result-review" data-go="${i}">${t('review')} <i class="fas fa-arrow-up"></i></button>
            </li>`;
    }).join('');

    const complete = done === TESTS.length;
    box.innerHTML = `
        <div class="ppl-results">
            <div class="results-progress">
                <span>${t('resultsProgress', { n: done, total: TESTS.length })}</span>
                <div class="results-bar"><span style="width:${(done / TESTS.length) * 100}%"></span></div>
            </div>
            <ul class="result-list">${rows}</ul>
            ${complete ? `
                <article class="tile takeaways">
                    <h3><i class="fas fa-lightbulb" aria-hidden="true"></i> ${t('takeawaysTitle')}</h3>
                    <p>${t('takeawaysText')}</p>
                    <div class="ppl-actions">
                        <button type="button" class="btn btn-ghost" data-restart><i class="fas fa-redo"></i> ${t('restart')}</button>
                        <a href="campaign-simulator.html" class="btn btn-primary magnetic">${t('resultsSim')} <i class="fas fa-arrow-right"></i></a>
                    </div>
                </article>` : ''}
        </div>`;

    $$('[data-go]', box).forEach(btn => btn.addEventListener('click', () => goTo(parseInt(btn.dataset.go, 10))));
    $$('[data-restart]', box).forEach(btn => btn.addEventListener('click', restart));
    $$('.tile', box).forEach(Lab.bindSpotlight);
    $$('.magnetic', box).forEach(Lab.bindMagnetic);
}

function restart() {
    state = newState();
    save();
    current = 0;
    trackEvent('ppl_restart', {});
    renderAll();
    const top = $('#tests').getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
}

function renderAll(opts = {}) {
    renderSteps();
    renderStage(opts);
    renderResults();
}

// Step navigation (event delegation, list is re-rendered)
$('#ppl-steps').addEventListener('click', e => {
    const btn = e.target.closest('[data-step]');
    if (btn && !btn.disabled) goTo(parseInt(btn.dataset.step, 10));
});

// =========================================================
// INIT
// =========================================================
Lab.initChrome({
    i18n: I18N,
    sections: ['tests', 'results'],
    onRender: () => renderAll({ animate: false }),   // language, currency or rate change
});
