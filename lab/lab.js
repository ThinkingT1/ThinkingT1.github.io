'use strict';

/* =========================================================
   Growth & Commerce Lab — Campaign Planner & Simulator
   All numbers are illustrative assumptions for a Vietnam
   e-commerce context, not measured industry benchmarks.
   ========================================================= */

// Shared helpers from lab-common.js
const { $, $$, reduceMotion, t, fmtNum, money, trackEvent } = Lab;

// =========================================================
// 1. MODEL DATA
// =========================================================
// price: list price (₫) · cogs: product cost % of list price · fees: % of selling price
// cpc: cost per click (₫) · cvr: base conversion rate (%) · lift: CVR lift (%) per 10% discount
// mix: base channel weights before the goal adjustment
const CATEGORIES = [
    { id: 'fashion',     icon: 'fas fa-tshirt',          price: 350000,  cogs: 45, fees: 12, cpc: 1500, cvr: 2.0, lift: 30, mix: { tiktok: 35, meta: 25, google: 5,  kol: 20, market: 15 } },
    { id: 'beauty',      icon: 'fas fa-spa',             price: 280000,  cogs: 35, fees: 12, cpc: 1800, cvr: 2.5, lift: 25, mix: { tiktok: 30, meta: 15, google: 5,  kol: 35, market: 15 } },
    { id: 'electronics', icon: 'fas fa-headphones',      price: 1500000, cogs: 72, fees: 8,  cpc: 3500, cvr: 1.0, lift: 20, mix: { tiktok: 10, meta: 15, google: 35, kol: 15, market: 25 } },
    { id: 'fmcg',        icon: 'fas fa-shopping-basket', price: 150000,  cogs: 55, fees: 12, cpc: 1000, cvr: 3.5, lift: 20, mix: { tiktok: 25, meta: 20, google: 5,  kol: 15, market: 35 } },
    { id: 'home',        icon: 'fas fa-couch',           price: 600000,  cogs: 50, fees: 12, cpc: 2200, cvr: 1.5, lift: 15, mix: { tiktok: 15, meta: 30, google: 20, kol: 10, market: 25 } },
    { id: 'digital',     icon: 'fas fa-laptop-code',     price: 990000,  cogs: 10, fees: 5,  cpc: 2500, cvr: 1.2, lift: 30, mix: { tiktok: 20, meta: 35, google: 25, kol: 20, market: 0 } },
];

const CHANNELS = [
    { id: 'tiktok', icon: 'fab fa-tiktok' },
    { id: 'meta',   icon: 'fab fa-facebook' },
    { id: 'google', icon: 'fab fa-google' },
    { id: 'kol',    icon: 'fas fa-user-friends' },
    { id: 'market', icon: 'fas fa-store' },
];

// How the campaign goal shifts the channel mix (percentage points)
const GOAL_SHIFT = {
    launch: { tiktok: 5, kol: 10, google: -5, market: -10 },
    sale:   { tiktok: -5, kol: -10, google: 5, market: 10 },
    always: {},
};

const PHASES = ['warm', 'peak', 'sustain', 'retarget'];
const PHASE_SPLIT = {
    launch: { budget: [0.20, 0.40, 0.25, 0.15], time: [0.25, 0.25, 0.30, 0.20] },
    sale:   { budget: [0.10, 0.55, 0.15, 0.20], time: [0.30, 0.20, 0.25, 0.25] },
    always: { budget: [0.15, 0.35, 0.30, 0.20], time: [0.25, 0.25, 0.25, 0.25] },
};

// =========================================================
// 2. TEXT (EN / VN)
// =========================================================
const I18N = {
    en: {
        navPlanner: 'Planner', navSimulator: 'Simulator', navBack: 'Portfolio',
        backToLab: 'Growth & Commerce Lab',
        labEyebrow: 'Experiment 01 · Performance marketing',
        labTitleA: 'Campaign Planner', labTitleB: '&amp; Simulator',
        labLede: 'Pick a product, set its price, and see how discounts, channel choices and ad spend decide whether a campaign actually makes money.',
        noteDemo: 'Interactive demo', noteAssume: 'Illustrative assumptions, not industry benchmarks',
        step1Eyebrow: 'Step 1', step1Title: 'Plan the campaign',
        step1Desc: 'Choose what you sell and how you price it. The plan updates instantly.',
        fsProduct: 'Product type', fsPricing: 'Pricing', fsCampaign: 'Campaign',
        lblPrice: 'List price', lblCogs: 'Product cost', hintCogs: '% of list price',
        lblFees: 'Platform, payment &amp; shipping fees', hintFees: '% of selling price',
        lblDiscount: 'Discount', lblLift: 'Conversion lift per 10% off',
        hintLift: 'Assumption: how strongly buyers respond to discounts',
        lblGoal: 'Campaign goal', goal_launch: 'Product launch', goal_sale: 'Seasonal sale', goal_always: 'Always-on',
        lblBudget: 'Ad budget', lblWeeks: 'Duration',
        weeks: '{n} weeks', week: '1 week',
        catAssume: '<strong>Assumed for {cat}:</strong> cost per click ≈ {cpc}, base conversion rate ≈ {cvr}. Fine-tune both in the simulator.',
        ueTitle: 'Unit economics', ueSub: 'Where the money from each order goes',
        ueSell: 'Selling price', ueContrib: 'Contribution per order', ueLift: 'Extra orders needed', ueLiftMeta: 'to match full-price profit',
        ueSellMeta: '{d}% off {p}', ueNoDiscount: 'No discount',
        ueMarginMeta: '{m} margin', ueNA: 'n/a', ueLiftNone: 'None',
        partCost: 'Product cost', partFees: 'Fees', partContrib: 'Contribution',
        lossNote: 'Costs exceed the selling price: you lose {x} on every order before ad spend.',
        chartTitle: 'Which discount earns the most?',
        chartSub: 'Campaign contribution after ad spend, by discount level',
        chartAxisX: 'Discount', chartYou: 'Your plan', chartPeak: 'Peak', chartYouPeak: 'Your plan · peak',
        chartAria: 'Line chart of campaign contribution by discount from 0% to 50%. Your plan at {d}% earns {c}. Contribution peaks at {bd}% with {bc}.',
        ttDiscount: 'Discount', ttPrice: 'Price', ttOrders: 'Orders',
        insightPeakSame: 'Your <strong>{d}%</strong> discount is already the most profitable level under these assumptions.',
        insightPeakOther: 'Under these assumptions, contribution peaks at <strong>{bd}% off</strong> (<strong>{bc}</strong>), versus <strong>{c}</strong> for your plan.',
        insightAllLoss: 'Every discount level loses money with this budget. Fix price, cost or conversion first.',
        showTable: 'Show data table', thDiscount: 'Discount', thPrice: 'Selling price', thOrders: 'Est. orders', thContrib: 'Contribution',
        mixTitle: 'Recommended channel mix', mixSub: 'Share of ad budget, based on product type and goal',
        ch_tiktok: 'TikTok Ads & Shop', ch_meta: 'Facebook & Instagram', ch_google: 'Google Search & Shopping', ch_kol: 'KOL / KOC creators', ch_market: 'Shopee & Lazada ads',
        notUsed: 'Not used',
        tlTitle: 'Campaign timeline', tlSub: '{days} days · {budget} total, split by phase',
        thPhase: 'Phase', thDays: 'Days', thBudget: 'Budget', thFocus: 'Focus',
        ph_warm: 'Warm-up', ph_peak: 'Peak', ph_sustain: 'Sustain', ph_retarget: 'Retarget',
        dayRange: 'Day {a}–{b}', dayOne: 'Day {a}',
        focus_warm_launch: 'Teasers, creator seeding, build a retargeting audience',
        focus_warm_sale: 'Countdown content, vouchers saved to cart, wishlist reminders',
        focus_warm_always: 'Test creatives and audiences with small budgets',
        focus_peak_launch: 'Launch day: hero video, KOL reveal, livestream',
        focus_peak_sale: 'Sale days: livestream selling, marketplace flash deals',
        focus_peak_always: 'Scale the winning ads and channels',
        focus_sustain: 'Keep reach with UGC, KOC reviews and best-performing ads',
        focus_retarget: 'Re-engage visitors and cart abandoners, collect reviews',
        notesTitle: 'Strategy notes',
        noteLoss: '<strong>Loss on every order.</strong> At this price and discount, cost and fees exceed what the customer pays. Raise the price or reduce the discount before spending on ads.',
        noteLift: '<strong>A {d}% discount needs {lift} more orders</strong> just to earn the same contribution as selling at full price. Consider a gift, bundle or free shipping instead of a deeper cut.',
        noteThin: '<strong>Thin margin ({m}).</strong> A small rise in cost per click can wipe out the profit, so watch cost per order daily.',
        noteCharm: '<strong>Psychological price:</strong> try <strong>{charm}</strong> instead of {price}. Buyers anchor on the left digit, so it feels cheaper than its {pct} difference.',
        noteHealthy: '<strong>Healthy margin ({m}).</strong> You have room to test creators and new channels.',
        goalTip_launch: '<strong>Launch:</strong> reach comes first, so budget leans toward creators and video before pushing conversions.',
        goalTip_sale: '<strong>Seasonal sale:</strong> marketplaces get crowded, so book vouchers and livestream slots early.',
        goalTip_always: '<strong>Always-on:</strong> test small, then move budget weekly to the channels with the lowest cost per order.',
        applyBtn: 'Send plan to simulator', applyHint: 'Pre-fills the simulator below with this plan\'s numbers.',
        applyBlocked: 'Fix the pricing first: this plan loses money on every order.',
        applyClamped: 'Some values were outside the simulator\'s range and were capped.',
        step2Eyebrow: 'Step 2', step2Title: 'Stress-test the numbers',
        step2Desc: 'The plan pre-fills these sliders. Change any assumption to see where the campaign stops making money.',
        simBudget: 'Ad budget', simCpc: 'Cost per click (CPC)', simCvr: 'Conversion rate', simAov: 'Average order value', simMargin: 'Contribution margin before ads',
        resetBtn: 'Reset to plan',
        kpiRevenue: 'Projected revenue', kpiRoas: 'Return on ad spend', kpiOrders: 'Orders', kpiContrib: 'Contribution after ads',
        funnelTitle: 'From click to order', fVisitors: 'Visitors', fOrders: 'Orders', fCpa: 'Cost per order', fMaxCpa: 'Break-even cost per order',
        meterTitle: 'ROAS vs break-even ROAS', meterBe: 'Break-even {x}',
        statusGood: 'Profitable', statusBad: 'Losing money',
        meterAria: 'ROAS {r} against a break-even ROAS of {b}.',
        simGoodTitle: 'Profitable under these assumptions',
        simGoodBody: 'ROAS <strong>{roas}</strong> beats the break-even <strong>{be}</strong>. You could pay up to <strong>{maxCpa}</strong> per order, which is <strong>{headroom}</strong> more than now, before the campaign stops paying for itself.',
        simBadTitle: 'This campaign loses {x}',
        simBadBody: 'To break even, you need <strong>one</strong> of these:',
        simBadCvr: 'conversion rate of at least <strong>{v}</strong>',
        simBadCpc: 'cost per click at or below <strong>{v}</strong>',
        simBadAov: 'average order value of at least <strong>{v}</strong>',
        simNoOrders: 'No orders at these settings. Increase the budget or conversion rate.',
        modelNote: 'Simplified model: cost per click and conversion rate stay constant as spend grows. Real campaigns hit diminishing returns, so treat results as directional, not forecasts.',
        footerBack: 'Back to the portfolio',
        cat_fashion: 'Fashion', cat_beauty: 'Beauty', cat_electronics: 'Electronics', cat_fmcg: 'Food & FMCG', cat_home: 'Home & living', cat_digital: 'Online course',
        beh_fashion: 'Impulse, visual purchase. Short videos and creators drive demand.',
        beh_beauty: 'Trust-driven purchase. Reviews, before/after results and creator credibility matter most.',
        beh_electronics: 'Considered purchase. Buyers compare specs, prices and reviews before committing.',
        beh_fmcg: 'Low-price, repeat purchase. Convenience and habit win.',
        beh_home: 'Inspiration-led purchase. People buy a look, not just a product.',
        beh_digital: 'High-margin, trust-led purchase. The buyer is paying for an outcome.',
        tips_fashion: [
            'Use try-on videos and KOC outfit content on TikTok, since short video shows the fit better than photos.',
            'Bundle pieces into outfits (buy 2, save more) to raise order value without cutting the hero product\'s price.',
        ],
        tips_beauty: [
            'Seed products to micro-KOCs for honest reviews, because credibility beats follower count.',
            'Gift-with-purchase and minis protect perceived value better than deep discounts.',
        ],
        tips_electronics: [
            'Capture high-intent search on Google and marketplace search bars, because buyers research first.',
            'Margins are thin: prefer installments, extended warranty or free accessories over price cuts.',
        ],
        tips_fmcg: [
            'Multi-buy packs and free-shipping thresholds lift order value on low-price items.',
            'Flash deals win the first order; "buy again" reminders turn it into a habit.',
        ],
        tips_home: [
            'Show products styled in real rooms, since inspiration content works well on Facebook and Instagram.',
            'Set the free-shipping threshold just above your average order value.',
        ],
        tips_digital: [
            'Lead with free value (webinar, mini-lesson) and retarget the people who engaged.',
            'Use early-bird pricing with a real deadline. Constant discounts train buyers to wait.',
        ],
    },
    vn: {
        navPlanner: 'Lập kế hoạch', navSimulator: 'Mô phỏng', navBack: 'Portfolio',
        backToLab: 'Growth & Commerce Lab',
        labEyebrow: 'Thử nghiệm 01 · Performance marketing',
        labTitleA: 'Lập kế hoạch', labTitleB: '&amp; Mô phỏng chiến dịch',
        labLede: 'Chọn sản phẩm, đặt giá bán và xem chiết khấu, lựa chọn kênh và ngân sách quảng cáo quyết định chiến dịch có thực sự sinh lời hay không.',
        noteDemo: 'Demo tương tác', noteAssume: 'Giả định minh họa, không phải số liệu chuẩn ngành',
        step1Eyebrow: 'Bước 1', step1Title: 'Lập kế hoạch chiến dịch',
        step1Desc: 'Chọn sản phẩm và cách định giá. Kế hoạch được cập nhật ngay lập tức.',
        fsProduct: 'Loại sản phẩm', fsPricing: 'Định giá', fsCampaign: 'Chiến dịch',
        lblPrice: 'Giá niêm yết', lblCogs: 'Giá vốn sản phẩm', hintCogs: '% giá niêm yết',
        lblFees: 'Phí sàn, thanh toán &amp; vận chuyển', hintFees: '% giá bán thực tế',
        lblDiscount: 'Mức giảm giá', lblLift: 'Tăng tỷ lệ chuyển đổi mỗi 10% giảm',
        hintLift: 'Giả định: người mua phản ứng mạnh thế nào với giảm giá',
        lblGoal: 'Mục tiêu chiến dịch', goal_launch: 'Ra mắt sản phẩm', goal_sale: 'Mùa sale', goal_always: 'Chạy thường xuyên',
        lblBudget: 'Ngân sách quảng cáo', lblWeeks: 'Thời gian',
        weeks: '{n} tuần', week: '1 tuần',
        catAssume: '<strong>Giả định cho {cat}:</strong> chi phí mỗi click ≈ {cpc}, tỷ lệ chuyển đổi gốc ≈ {cvr}. Có thể tinh chỉnh cả hai trong phần mô phỏng.',
        ueTitle: 'Kinh tế đơn vị', ueSub: 'Tiền từ mỗi đơn hàng đi đâu',
        ueSell: 'Giá bán', ueContrib: 'Lợi nhuận góp mỗi đơn', ueLift: 'Số đơn cần tăng thêm', ueLiftMeta: 'để bằng lợi nhuận khi bán nguyên giá',
        ueSellMeta: 'Giảm {d}% từ {p}', ueNoDiscount: 'Không giảm giá',
        ueMarginMeta: 'Biên lợi nhuận {m}', ueNA: 'Không áp dụng', ueLiftNone: 'Không cần',
        partCost: 'Giá vốn', partFees: 'Phí', partContrib: 'Lợi nhuận góp',
        lossNote: 'Chi phí vượt giá bán: bạn lỗ {x} trên mỗi đơn trước cả chi phí quảng cáo.',
        chartTitle: 'Mức giảm giá nào sinh lời nhiều nhất?',
        chartSub: 'Lợi nhuận góp của chiến dịch sau chi phí quảng cáo, theo mức giảm giá',
        chartAxisX: 'Mức giảm giá', chartYou: 'Kế hoạch', chartPeak: 'Đỉnh', chartYouPeak: 'Kế hoạch · đỉnh',
        chartAria: 'Biểu đồ đường lợi nhuận góp theo mức giảm giá từ 0% đến 50%. Kế hoạch {d}% đạt {c}. Lợi nhuận cao nhất ở mức {bd}% với {bc}.',
        ttDiscount: 'Giảm giá', ttPrice: 'Giá', ttOrders: 'Đơn hàng',
        insightPeakSame: 'Mức giảm <strong>{d}%</strong> của bạn đã là mức sinh lời cao nhất theo các giả định này.',
        insightPeakOther: 'Theo các giả định này, lợi nhuận góp cao nhất ở mức giảm <strong>{bd}%</strong> (<strong>{bc}</strong>), so với <strong>{c}</strong> của kế hoạch hiện tại.',
        insightAllLoss: 'Mọi mức giảm giá đều lỗ với ngân sách này. Hãy điều chỉnh giá, chi phí hoặc tỷ lệ chuyển đổi trước.',
        showTable: 'Xem bảng dữ liệu', thDiscount: 'Giảm giá', thPrice: 'Giá bán', thOrders: 'Đơn ước tính', thContrib: 'Lợi nhuận góp',
        mixTitle: 'Phân bổ kênh đề xuất', mixSub: 'Tỷ trọng ngân sách quảng cáo theo loại sản phẩm và mục tiêu',
        ch_tiktok: 'TikTok Ads & Shop', ch_meta: 'Facebook & Instagram', ch_google: 'Google Search & Shopping', ch_kol: 'Nhà sáng tạo KOL / KOC', ch_market: 'Quảng cáo Shopee & Lazada',
        notUsed: 'Không sử dụng',
        tlTitle: 'Lộ trình chiến dịch', tlSub: '{days} ngày · tổng {budget}, chia theo giai đoạn',
        thPhase: 'Giai đoạn', thDays: 'Ngày', thBudget: 'Ngân sách', thFocus: 'Trọng tâm',
        ph_warm: 'Khởi động', ph_peak: 'Cao điểm', ph_sustain: 'Duy trì', ph_retarget: 'Tiếp thị lại',
        dayRange: 'Ngày {a}–{b}', dayOne: 'Ngày {a}',
        focus_warm_launch: 'Teaser, gửi sản phẩm cho creator, xây dựng tệp retargeting',
        focus_warm_sale: 'Nội dung đếm ngược, lưu voucher vào giỏ, nhắc wishlist',
        focus_warm_always: 'Thử nghiệm nội dung và tệp khách hàng với ngân sách nhỏ',
        focus_peak_launch: 'Ngày ra mắt: video chủ đạo, KOL công bố, livestream',
        focus_peak_sale: 'Ngày sale: livestream bán hàng, flash deal trên sàn',
        focus_peak_always: 'Tăng ngân sách cho quảng cáo và kênh hiệu quả nhất',
        focus_sustain: 'Duy trì độ phủ bằng UGC, review từ KOC và quảng cáo tốt nhất',
        focus_retarget: 'Tiếp cận lại người đã xem và bỏ giỏ hàng, thu thập đánh giá',
        notesTitle: 'Ghi chú chiến lược',
        noteLoss: '<strong>Lỗ trên mỗi đơn hàng.</strong> Với giá và mức giảm này, giá vốn và phí đã vượt số tiền khách trả. Hãy tăng giá hoặc giảm mức chiết khấu trước khi chạy quảng cáo.',
        noteLift: '<strong>Giảm {d}% cần thêm {lift} đơn hàng</strong> chỉ để đạt lợi nhuận góp như khi bán nguyên giá. Cân nhắc tặng quà, bán combo hoặc miễn phí vận chuyển thay vì giảm sâu.',
        noteThin: '<strong>Biên lợi nhuận mỏng ({m}).</strong> Chi phí mỗi click tăng nhẹ cũng có thể xóa sạch lợi nhuận, cần theo dõi chi phí mỗi đơn hằng ngày.',
        noteCharm: '<strong>Giá tâm lý:</strong> thử <strong>{charm}</strong> thay vì {price}. Người mua chú ý chữ số đầu tiên nên mức giá này có cảm giác rẻ hơn so với chênh lệch thực tế {pct}.',
        noteHealthy: '<strong>Biên lợi nhuận tốt ({m}).</strong> Bạn có dư địa để thử nghiệm creator và kênh mới.',
        goalTip_launch: '<strong>Ra mắt:</strong> ưu tiên độ phủ trước, ngân sách nghiêng về creator và video trước khi đẩy chuyển đổi.',
        goalTip_sale: '<strong>Mùa sale:</strong> các sàn rất cạnh tranh, hãy đăng ký voucher và khung giờ livestream sớm.',
        goalTip_always: '<strong>Chạy thường xuyên:</strong> thử nghiệm nhỏ, sau đó dồn ngân sách hằng tuần vào kênh có chi phí mỗi đơn thấp nhất.',
        applyBtn: 'Chuyển kế hoạch sang mô phỏng', applyHint: 'Tự động điền các số liệu của kế hoạch vào phần mô phỏng bên dưới.',
        applyBlocked: 'Hãy điều chỉnh giá trước: kế hoạch này lỗ trên mỗi đơn hàng.',
        applyClamped: 'Một số giá trị nằm ngoài phạm vi của trình mô phỏng và đã được giới hạn.',
        step2Eyebrow: 'Bước 2', step2Title: 'Kiểm tra độ vững của các con số',
        step2Desc: 'Kế hoạch tự điền các thanh trượt. Thay đổi bất kỳ giả định nào để xem khi nào chiến dịch bắt đầu lỗ.',
        simBudget: 'Ngân sách quảng cáo', simCpc: 'Chi phí mỗi click (CPC)', simCvr: 'Tỷ lệ chuyển đổi', simAov: 'Giá trị đơn hàng trung bình', simMargin: 'Biên lợi nhuận góp trước quảng cáo',
        resetBtn: 'Khôi phục theo kế hoạch',
        kpiRevenue: 'Doanh thu dự kiến', kpiRoas: 'ROAS (doanh thu / chi phí QC)', kpiOrders: 'Đơn hàng', kpiContrib: 'Lợi nhuận góp sau quảng cáo',
        funnelTitle: 'Từ click đến đơn hàng', fVisitors: 'Lượt truy cập', fOrders: 'Đơn hàng', fCpa: 'Chi phí mỗi đơn', fMaxCpa: 'Chi phí mỗi đơn hòa vốn',
        meterTitle: 'ROAS so với ROAS hòa vốn', meterBe: 'Hòa vốn {x}',
        statusGood: 'Có lãi', statusBad: 'Đang lỗ',
        meterAria: 'ROAS {r} so với ROAS hòa vốn {b}.',
        simGoodTitle: 'Có lãi theo các giả định này',
        simGoodBody: 'ROAS <strong>{roas}</strong> cao hơn mức hòa vốn <strong>{be}</strong>. Bạn có thể chi tối đa <strong>{maxCpa}</strong> cho mỗi đơn, cao hơn hiện tại <strong>{headroom}</strong>, trước khi chiến dịch không còn có lãi.',
        simBadTitle: 'Chiến dịch này lỗ {x}',
        simBadBody: 'Để hòa vốn, bạn cần đạt <strong>một</strong> trong các điều kiện:',
        simBadCvr: 'tỷ lệ chuyển đổi tối thiểu <strong>{v}</strong>',
        simBadCpc: 'chi phí mỗi click tối đa <strong>{v}</strong>',
        simBadAov: 'giá trị đơn hàng trung bình tối thiểu <strong>{v}</strong>',
        simNoOrders: 'Không có đơn hàng với thiết lập này. Hãy tăng ngân sách hoặc tỷ lệ chuyển đổi.',
        modelNote: 'Mô hình đơn giản hóa: chi phí mỗi click và tỷ lệ chuyển đổi được giữ cố định khi tăng ngân sách. Thực tế hiệu quả sẽ giảm dần, vì vậy hãy xem kết quả như định hướng, không phải dự báo.',
        footerBack: 'Quay lại portfolio',
        cat_fashion: 'Thời trang', cat_beauty: 'Làm đẹp', cat_electronics: 'Điện tử', cat_fmcg: 'Thực phẩm & FMCG', cat_home: 'Nhà cửa', cat_digital: 'Khóa học online',
        beh_fashion: 'Mua theo cảm hứng, dựa vào hình ảnh. Video ngắn và creator tạo ra nhu cầu.',
        beh_beauty: 'Mua dựa trên niềm tin. Review, kết quả trước/sau và uy tín của creator quan trọng nhất.',
        beh_electronics: 'Mua có cân nhắc. Người mua so sánh thông số, giá và đánh giá trước khi quyết định.',
        beh_fmcg: 'Giá thấp, mua lặp lại. Sự tiện lợi và thói quen chiến thắng.',
        beh_home: 'Mua theo cảm hứng. Người mua chọn một phong cách, không chỉ một sản phẩm.',
        beh_digital: 'Biên lợi nhuận cao, dựa trên niềm tin. Người mua trả tiền cho kết quả.',
        tips_fashion: [
            'Dùng video thử đồ và nội dung phối đồ từ KOC trên TikTok, vì video ngắn thể hiện form dáng tốt hơn ảnh.',
            'Gộp sản phẩm thành set (mua 2 tiết kiệm hơn) để tăng giá trị đơn mà không giảm giá sản phẩm chủ lực.',
        ],
        tips_beauty: [
            'Gửi sản phẩm cho micro-KOC để có review chân thực, vì uy tín quan trọng hơn số người theo dõi.',
            'Quà tặng kèm và size mini giữ giá trị cảm nhận tốt hơn giảm giá sâu.',
        ],
        tips_electronics: [
            'Tận dụng nhu cầu tìm kiếm trên Google và thanh tìm kiếm của sàn, vì người mua luôn tìm hiểu trước.',
            'Biên lợi nhuận mỏng: ưu tiên trả góp, bảo hành mở rộng hoặc tặng phụ kiện thay vì giảm giá.',
        ],
        tips_fmcg: [
            'Combo nhiều sản phẩm và ngưỡng miễn phí vận chuyển giúp tăng giá trị đơn cho hàng giá thấp.',
            'Flash deal giúp có đơn đầu tiên; nhắc "mua lại" biến nó thành thói quen.',
        ],
        tips_home: [
            'Trình bày sản phẩm trong không gian thật, vì nội dung truyền cảm hứng hiệu quả trên Facebook và Instagram.',
            'Đặt ngưỡng miễn phí vận chuyển cao hơn một chút so với giá trị đơn trung bình.',
        ],
        tips_digital: [
            'Bắt đầu bằng nội dung miễn phí (webinar, bài học ngắn) và tiếp thị lại người đã tương tác.',
            'Dùng giá ưu đãi sớm với hạn chót thật. Giảm giá liên tục khiến người mua quen chờ đợi.',
        ],
    },
};

// =========================================================
// 3. FORMATTING
// =========================================================
const fmtPct = (fraction, digits = 1) => `${fmtNum(fraction * 100, digits)}%`;
const fmtRoas = n => `${fmtNum(n, 2)}x`;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

// =========================================================
// 4. STATE
// =========================================================
const plan = {
    category: 'fashion',
    price: 350000, cogs: 45, fees: 12, discount: 10, lift: 30,
    goal: 'launch', budget: 10000000, weeks: 4,
};
const sim = { budget: 10000000, cpc: 1500, cvr: 2.3, aov: 315000, margin: 38 };
let simFromPlan = { ...sim };
let lastPlan = null;

const getCat = id => CATEGORIES.find(c => c.id === id);

// =========================================================
// 5. PLAN MODEL
// =========================================================
function unitEconomics(p, d) {
    const sell = p.price * (1 - d);
    const cost = p.price * p.cogs / 100;
    const fees = sell * p.fees / 100;
    return { sell, cost, fees, contrib: sell - cost - fees };
}

// Split a total into integer parts by weights, keeping the exact sum (largest remainder)
function splitInt(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    const raw = weights.map(w => (w / sum) * total);
    const out = raw.map(Math.floor);
    let rest = total - out.reduce((a, b) => a + b, 0);
    raw.map((v, i) => ({ i, r: v - Math.floor(v) }))
        .sort((a, b) => b.r - a.r)
        .forEach(({ i }) => { if (rest > 0 && weights[i] > 0) { out[i]++; rest--; } });
    return out;
}

// Returns a charm price in the display currency, or null
function charmPrice(priceVnd) {
    if (Lab.isUSD()) {
        const p = Math.round(Lab.toDisplay(priceVnd) * 100) / 100;
        const cents = Math.round(p * 100) % 100;
        if (p < 2 || cents === 99 || cents === 95) return null;
        return Math.floor(p) - 0.01;
    }
    const r = Math.round(priceVnd / 1000) * 1000;
    if (r < 20000) return null;
    const unit = r >= 1000000 ? 100000 : 10000;
    if (r % unit === unit - 1000) return null; // already ends in …9,000 / …99,000
    const charm = Math.floor(r / unit) * unit - 1000;
    return charm > 0 && charm < r ? charm : null;
}

function computePlan() {
    const cat = getCat(plan.category);
    const d = plan.discount / 100;
    const k = (plan.lift / 100) * 10; // relative CVR lift per 100% discount
    const econ = unitEconomics(plan, d);
    const full = unitEconomics(plan, 0);
    const margin = econ.sell > 0 ? econ.contrib / econ.sell : 0;
    const requiredLift = d === 0 ? 0 : (econ.contrib > 0 ? full.contrib / econ.contrib - 1 : Infinity);
    const baseCvr = cat.cvr / 100;
    const cvr = baseCvr * (1 + k * d);
    // Whole visitors and orders, same as the simulator, so both show the same numbers
    const visitors = Math.round(plan.budget / cat.cpc);

    const curve = [];
    for (let i = 0; i <= 50; i++) {
        const di = i / 100;
        const e = unitEconomics(plan, di);
        const orders = Math.round(visitors * baseCvr * (1 + k * di));
        curve.push({ d: i, sell: e.sell, orders, contrib: orders * e.contrib - plan.budget });
    }
    const best = curve.reduce((a, b) => (b.contrib > a.contrib + 0.5 ? b : a));
    const current = curve[plan.discount];

    // Channel mix
    const shift = GOAL_SHIFT[plan.goal];
    const weights = CHANNELS.map(ch => (cat.mix[ch.id] > 0 ? Math.max(0, cat.mix[ch.id] + (shift[ch.id] || 0)) : 0));
    const shares = splitInt(100, weights);
    const mix = CHANNELS.map((ch, i) => ({ ...ch, share: shares[i], budget: plan.budget * shares[i] / 100 }));

    // Phases
    const split = PHASE_SPLIT[plan.goal];
    const totalDays = plan.weeks * 7;
    const days = splitInt(totalDays, split.time);
    let dayCursor = 1;
    const phases = PHASES.map((id, i) => {
        const start = dayCursor;
        const end = dayCursor + days[i] - 1;
        dayCursor = end + 1;
        return { id, slot: i + 1, share: split.budget[i], budget: plan.budget * split.budget[i], start, end, days: days[i] };
    });

    return { cat, econ, full, margin, requiredLift, cvr, visitors, curve, best, current, mix, phases, totalDays };
}

// =========================================================
// 6. RENDER — PLANNER
// =========================================================
function setRangeFill(input) {
    const min = parseFloat(input.min), max = parseFloat(input.max), v = parseFloat(input.value);
    input.style.setProperty('--fill', `${((v - min) / (max - min)) * 100}%`);
}

function renderCategoryCards() {
    const grid = $('#category-grid');
    grid.innerHTML = '';
    CATEGORIES.forEach(cat => {
        const label = document.createElement('label');
        label.className = 'cat-option';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'category';
        input.value = cat.id;
        input.checked = cat.id === plan.category;
        const card = document.createElement('span');
        card.className = 'cat-card';
        const icon = document.createElement('i');
        icon.className = cat.icon;
        icon.setAttribute('aria-hidden', 'true');
        const name = document.createElement('span');
        name.textContent = t(`cat_${cat.id}`);
        card.append(icon, name);
        label.append(input, card);
        grid.append(label);
    });
}

function syncPlanInputs() {
    syncPriceInput();
    ['cogs', 'fees', 'discount', 'lift', 'budget', 'weeks'].forEach(key => {
        const input = $(`#plan-${key}`);
        input.value = plan[key];
        setRangeFill(input);
    });
    $$('input[name="goal"]').forEach(r => { r.checked = r.value === plan.goal; });
    $$('input[name="category"]').forEach(r => { r.checked = r.value === plan.category; });
}

function renderPlanOutputs() {
    $('#out-plan-cogs').textContent = `${plan.cogs}%`;
    $('#out-plan-fees').textContent = `${plan.fees}%`;
    $('#out-plan-discount').textContent = `${plan.discount}%`;
    $('#out-plan-lift').textContent = `+${plan.lift}%`;
    $('#out-plan-budget').textContent = money(plan.budget);
    $('#out-plan-weeks').textContent = plan.weeks === 1 ? t('week') : t('weeks', { n: plan.weeks });
}

function renderSegBar(barEl, parts, ariaLabel) {
    barEl.innerHTML = '';
    barEl.setAttribute('aria-label', ariaLabel);
    const visible = parts.filter(p => p.value > 0);
    visible.forEach(p => {
        const seg = document.createElement('div');
        seg.className = 'seg';
        seg.dataset.slot = p.slot;
        seg.style.flex = `${p.value} 1 0`;
        seg.setAttribute('role', 'listitem');
        seg.tabIndex = 0;
        seg.title = p.title;
        seg.setAttribute('aria-label', p.title);
        const label = document.createElement('span');
        label.className = 'seg-label';
        label.textContent = p.inside;
        seg.append(label);
        barEl.append(seg);
    });
    // Only keep labels that fit with padding — never clip them
    requestAnimationFrame(() => {
        $$('.seg', barEl).forEach(seg => {
            const label = $('.seg-label', seg);
            label.hidden = false;
            if (label.scrollWidth + 16 > seg.clientWidth) label.hidden = true;
        });
    });
}

function renderLegend(listEl, items) {
    listEl.innerHTML = '';
    items.forEach(item => {
        const li = document.createElement('li');
        const sw = document.createElement('span');
        sw.className = 'swatch';
        sw.dataset.slot = item.slot;
        const name = document.createElement('span');
        name.textContent = item.name;
        li.append(sw, name);
        if (item.value) {
            const v = document.createElement('span');
            v.className = 'legend-value';
            v.textContent = item.value;
            li.append(v);
        }
        listEl.append(li);
    });
}

function renderUnitEconomics(res) {
    const { econ, margin, requiredLift } = res;
    $('#ue-sell').innerHTML = money(econ.sell) + Lab.altTag(econ.sell);
    $('#ue-sell-meta').textContent = plan.discount > 0 ? t('ueSellMeta', { d: plan.discount, p: money(plan.price) }) : t('ueNoDiscount');

    const contribEl = $('#ue-contrib');
    contribEl.innerHTML = money(econ.contrib) + Lab.altTag(econ.contrib);
    contribEl.classList.toggle('is-bad', econ.contrib <= 0);
    const metaEl = $('#ue-contrib-meta');
    metaEl.textContent = t('ueMarginMeta', { m: fmtPct(margin) });
    metaEl.classList.toggle('is-bad', econ.contrib <= 0);

    const liftEl = $('#ue-lift');
    if (plan.discount === 0) liftEl.textContent = t('ueLiftNone');
    else if (!isFinite(requiredLift)) liftEl.textContent = t('ueNA');
    else liftEl.textContent = `+${fmtPct(requiredLift, 0)}`;
    liftEl.classList.toggle('is-bad', !isFinite(requiredLift) || requiredLift > 0.5);

    const bar = $('#ue-bar');
    const prev = bar.previousElementSibling;
    if (prev && prev.classList.contains('loss-note')) prev.remove();

    const total = econ.contrib > 0 ? econ.sell : econ.cost + econ.fees;
    const parts = [
        { slot: 1, name: t('partCost'), value: econ.cost },
        { slot: 2, name: t('partFees'), value: econ.fees },
        { slot: 3, name: t('partContrib'), value: Math.max(econ.contrib, 0) },
    ].map(p => ({
        ...p,
        inside: fmtPct(p.value / total, 0),
        title: `${p.name}: ${money(p.value)} (${fmtPct(p.value / total, 0)})`,
    }));
    renderSegBar(bar, parts, `${t('ueTitle')}: ${parts.map(p => p.title).join(', ')}`);
    renderLegend($('#ue-legend'), parts.filter(p => p.value > 0).map(p => ({ slot: p.slot, name: p.name, value: money(p.value) })));

    if (econ.contrib <= 0) {
        const note = document.createElement('p');
        note.className = 'loss-note';
        note.textContent = t('lossNote', { x: money(-econ.contrib) });
        bar.before(note);
    }
}

function renderMix(res) {
    const list = $('#mix-list');
    list.innerHTML = '';
    const max = Math.max(...res.mix.map(m => m.share), 1);
    res.mix.forEach(m => {
        const li = document.createElement('li');
        li.className = 'bar-row' + (m.share === 0 ? ' is-zero' : '');
        const top = document.createElement('div');
        top.className = 'bar-row-top';
        const name = document.createElement('span');
        name.className = 'name';
        const icon = document.createElement('i');
        icon.className = m.icon;
        icon.setAttribute('aria-hidden', 'true');
        name.append(icon, document.createTextNode(t(`ch_${m.id}`)));
        const val = document.createElement('span');
        val.className = 'val';
        if (m.share === 0) {
            val.textContent = t('notUsed');
        } else {
            const strong = document.createElement('strong');
            strong.textContent = `${m.share}%`;
            val.append(strong, document.createTextNode(` · ${money(m.budget)}`));
        }
        top.append(name, val);
        const track = document.createElement('div');
        track.className = 'bar-track';
        const bar = document.createElement('div');
        bar.className = 'bar';
        track.append(bar);
        li.append(top, track);
        list.append(li);
        requestAnimationFrame(() => { bar.style.width = `${(m.share / max) * 100}%`; });
    });
}

function renderTimeline(res) {
    $('#tl-sub').textContent = t('tlSub', { days: res.totalDays, budget: money(plan.budget) });
    const parts = res.phases.map(p => ({
        slot: p.slot,
        name: t(`ph_${p.id}`),
        value: p.share,
        inside: fmtPct(p.share, 0),
        title: `${t(`ph_${p.id}`)}: ${money(p.budget)} (${fmtPct(p.share, 0)})`,
    }));
    renderSegBar($('#tl-bar'), parts, `${t('tlTitle')}: ${parts.map(p => p.title).join(', ')}`);
    renderLegend($('#tl-legend'), parts.map(p => ({ slot: p.slot, name: p.name })));

    const tbody = $('#tl-table');
    tbody.innerHTML = '';
    res.phases.forEach(p => {
        const tr = document.createElement('tr');
        const tdName = document.createElement('td');
        const nameWrap = document.createElement('span');
        nameWrap.className = 'phase-name';
        const sw = document.createElement('span');
        sw.className = 'swatch';
        sw.dataset.slot = p.slot;
        nameWrap.append(sw, document.createTextNode(t(`ph_${p.id}`)));
        tdName.append(nameWrap);
        const tdDays = document.createElement('td');
        tdDays.textContent = p.days <= 0 ? '–' : (p.start === p.end ? t('dayOne', { a: p.start }) : t('dayRange', { a: p.start, b: p.end }));
        const tdBudget = document.createElement('td');
        tdBudget.textContent = money(p.budget);
        const tdFocus = document.createElement('td');
        const focusKey = (p.id === 'warm' || p.id === 'peak') ? `focus_${p.id}_${plan.goal}` : `focus_${p.id}`;
        tdFocus.textContent = t(focusKey);
        tr.append(tdName, tdDays, tdBudget, tdFocus);
        tbody.append(tr);
    });
}

function renderNotes(res) {
    const { econ, margin, requiredLift, cat } = res;
    const notes = [];
    if (econ.contrib <= 0) {
        notes.push({ cls: 'is-warn', icon: 'fas fa-exclamation-triangle', html: t('noteLoss') });
    } else {
        if (plan.discount > 0 && requiredLift > 0.25) {
            notes.push({ cls: 'is-warn', icon: 'fas fa-percentage', html: t('noteLift', { d: plan.discount, lift: fmtPct(requiredLift, 0) }) });
        }
        if (margin < 0.15) notes.push({ cls: 'is-warn', icon: 'fas fa-exclamation-triangle', html: t('noteThin', { m: fmtPct(margin) }) });
        else if (margin >= 0.35) notes.push({ cls: 'is-good', icon: 'fas fa-check', html: t('noteHealthy', { m: fmtPct(margin) }) });
    }
    const charm = econ.contrib > 0 ? charmPrice(econ.sell) : null;
    if (charm) {
        notes.push({
            cls: '', icon: 'fas fa-tag',
            html: t('noteCharm', { charm: Lab.fmtDisplay(charm), price: money(econ.sell), pct: fmtPct(1 - charm / Lab.toDisplay(econ.sell)) }),
        });
    }
    notes.push({ cls: '', icon: 'fas fa-bullseye', html: t(`goalTip_${plan.goal}`) });
    t(`tips_${cat.id}`).forEach(tip => notes.push({ cls: '', icon: 'fas fa-lightbulb', text: tip }));

    const list = $('#notes-list');
    list.innerHTML = '';
    notes.forEach(n => {
        const li = document.createElement('li');
        if (n.cls) li.className = n.cls;
        const icon = document.createElement('span');
        icon.className = 'note-icon';
        icon.innerHTML = `<i class="${n.icon}" aria-hidden="true"></i>`;
        const body = document.createElement('span');
        if (n.html) body.innerHTML = n.html; // our own dictionary strings
        else body.textContent = n.text;
        li.append(icon, body);
        list.append(li);
    });
}

function renderApplyState(res) {
    const btn = $('#apply-plan');
    const hint = $('#apply-hint');
    const blocked = res.econ.contrib <= 0;
    btn.disabled = blocked;
    hint.textContent = blocked ? t('applyBlocked') : t('applyHint');
    hint.classList.toggle('is-bad', blocked);
}

// =========================================================
// 7. DISCOUNT CHART (inline SVG, crosshair + tooltip)
// =========================================================
function niceTicks(min, max, count = 5) {
    if (min === max) { min -= 1; max += 1; }
    const rough = (max - min) / count;
    const mag = 10 ** Math.floor(Math.log10(rough));
    const norm = rough / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const ticks = [];
    for (let v = Math.floor(min / step) * step; v <= Math.ceil(max / step) * step + step / 2; v += step) ticks.push(Number(v.toPrecision(12)));
    return ticks;
}

const chart = { res: null, hoverIndex: null, geom: null };

function renderChart(res) {
    chart.res = res;
    const wrap = $('#discount-chart');
    const tooltip = $('#chart-tooltip');
    const W = Math.max(wrap.clientWidth, 280);
    const H = 280;
    const m = { top: 30, right: 18, bottom: 40, left: 58 };
    const iw = W - m.left - m.right;
    const ih = H - m.top - m.bottom;
    const pts = res.curve;
    const ys = pts.map(p => Lab.toDisplay(p.contrib));
    const ticks = niceTicks(Math.min(0, ...ys), Math.max(0, ...ys), 5); // display currency
    const yMin = Lab.fromDisplay(ticks[0]), yMax = Lab.fromDisplay(ticks[ticks.length - 1]);
    const x = d => m.left + (d / 50) * iw;
    const y = v => m.top + ((yMax - v) / (yMax - yMin)) * ih;
    chart.geom = { x, y, m, iw, ih, W, H };

    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)},${y(p.contrib).toFixed(1)}`).join('');
    const area = `M${x(0)},${y(0)}${pts.map(p => `L${x(p.d).toFixed(1)},${y(p.contrib).toFixed(1)}`).join('')}L${x(50)},${y(0)}Z`;

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" tabindex="0" role="img">`;
    ticks.forEach(td => {
        const v = Lab.fromDisplay(td);
        if (td !== 0) svg += `<line class="grid" x1="${m.left}" x2="${W - m.right}" y1="${y(v)}" y2="${y(v)}"/>`;
        svg += `<text class="tick" x="${m.left - 10}" y="${y(v) + 4}" text-anchor="end">${Lab.moneyCompactDisplay(td)}</text>`;
    });
    svg += `<line class="zero" x1="${m.left}" x2="${W - m.right}" y1="${y(0)}" y2="${y(0)}"/>`;
    for (let d = 0; d <= 50; d += 10) {
        svg += `<text class="tick" x="${x(d)}" y="${H - m.bottom + 20}" text-anchor="middle">${d}%</text>`;
    }
    svg += `<text class="axis-title" x="${W - m.right}" y="${H - 4}" text-anchor="end">${t('chartAxisX')} →</text>`;
    svg += `<path class="area" d="${area}"/><path class="line" d="${line}"/>`;

    // Markers: your plan + the peak (direct labels, sparing)
    const cur = res.current, best = res.best;
    const labelX = px => clamp(px, m.left + 40, W - m.right - 40);
    const same = cur.d === best.d;
    const near = Math.abs(cur.d - best.d) < 12;
    if (!same) {
        const by = y(best.contrib);
        const below = near && best.contrib < cur.contrib;
        svg += `<circle class="dot" cx="${x(best.d)}" cy="${by}" r="5"/>`;
        svg += `<text class="dot-label" x="${labelX(x(best.d))}" y="${below ? by + 20 : by - 12}" text-anchor="middle">${t('chartPeak')} · ${best.d}%</text>`;
    }
    const cy = y(cur.contrib);
    const curBelow = !same && near && cur.contrib < best.contrib;
    svg += `<circle class="dot" cx="${x(cur.d)}" cy="${cy}" r="5"/>`;
    svg += `<text class="dot-label" x="${labelX(x(cur.d))}" y="${curBelow ? cy + 20 : cy - 12}" text-anchor="middle">${same ? t('chartYouPeak') : t('chartYou')} · ${cur.d}%</text>`;

    // Crosshair (hidden until hover/focus) + hit area covering the whole plot
    svg += `<g class="hover-layer" visibility="hidden"><line class="crosshair" y1="${m.top}" y2="${m.top + ih}"/><circle class="dot" r="5"/></g>`;
    svg += `<rect class="hit" x="${m.left}" y="${m.top}" width="${iw}" height="${ih}" fill="transparent"/>`;
    svg += '</svg>';

    // Replace the old SVG, keep the tooltip element
    $$('svg', wrap).forEach(s => s.remove());
    wrap.insertAdjacentHTML('afterbegin', svg);
    const svgEl = $('svg', wrap);
    svgEl.setAttribute('aria-label', t('chartAria', { d: cur.d, c: money(cur.contrib), bd: best.d, bc: money(best.contrib) }));
    tooltip.hidden = true;

    const showAt = index => {
        chart.hoverIndex = index;
        const p = pts[index];
        const layer = $('.hover-layer', svgEl);
        layer.setAttribute('visibility', 'visible');
        const lineEl = $('.crosshair', layer);
        lineEl.setAttribute('x1', x(p.d));
        lineEl.setAttribute('x2', x(p.d));
        const dot = $('circle', layer);
        dot.setAttribute('cx', x(p.d));
        dot.setAttribute('cy', y(p.contrib));

        tooltip.replaceChildren();
        const strong = document.createElement('strong');
        const key = document.createElement('span');
        key.className = 'tt-key';
        strong.append(key, document.createTextNode(money(p.contrib)));
        const rows = [
            `${t('ttDiscount')}: ${p.d}%`,
            `${t('ttPrice')}: ${money(p.sell)}`,
            `${t('ttOrders')}: ${fmtNum(Math.round(p.orders))}`,
        ].map(text => { const div = document.createElement('div'); div.textContent = text; return div; });
        tooltip.append(strong, ...rows);
        tooltip.hidden = false;
        const scale = svgEl.getBoundingClientRect().width / W;
        const tw = tooltip.offsetWidth;
        let left = x(p.d) * scale + 14;
        if (left + tw > wrap.clientWidth) left = x(p.d) * scale - tw - 14;
        tooltip.style.transform = `translate(${Math.max(0, left)}px, ${Math.max(0, y(p.contrib) * scale - 70)}px)`;
    };
    const hide = () => {
        chart.hoverIndex = null;
        $('.hover-layer', svgEl).setAttribute('visibility', 'hidden');
        tooltip.hidden = true;
    };

    svgEl.addEventListener('pointermove', e => {
        const rect = svgEl.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * W;
        const d = clamp(Math.round(((px - m.left) / iw) * 50), 0, 50);
        showAt(d);
    });
    svgEl.addEventListener('pointerleave', hide);
    svgEl.addEventListener('focus', () => showAt(cur.d));
    svgEl.addEventListener('blur', hide);
    svgEl.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const next = clamp((chart.hoverIndex ?? cur.d) + (e.key === 'ArrowRight' ? 1 : -1), 0, 50);
        showAt(next);
    });

    // Insight + table view
    const insight = $('#chart-insight');
    if (best.contrib <= 0) insight.innerHTML = t('insightAllLoss');
    else if (same) insight.innerHTML = t('insightPeakSame', { d: cur.d });
    else insight.innerHTML = t('insightPeakOther', { bd: best.d, bc: money(best.contrib), c: money(cur.contrib) });

    const tbody = $('#curve-table');
    tbody.innerHTML = '';
    pts.filter(p => p.d % 5 === 0 || p.d === cur.d || p.d === best.d).forEach(p => {
        const tr = document.createElement('tr');
        if (p.d === cur.d) tr.className = 'is-current';
        [`${p.d}%`, money(p.sell), fmtNum(Math.round(p.orders)), money(p.contrib)].forEach(text => {
            const td = document.createElement('td');
            td.textContent = text;
            tr.append(td);
        });
        tbody.append(tr);
    });
}

// =========================================================
// 8. RENDER EVERYTHING FOR THE PLAN
// =========================================================
function renderPlan() {
    const res = computePlan();
    lastPlan = res;
    renderPlanOutputs();
    $('#price-alt').innerHTML = Lab.altTag(plan.price);
    $('#cat-behavior').textContent = t(`beh_${res.cat.id}`);
    $('#cat-assumption').innerHTML = t('catAssume', { cat: t(`cat_${res.cat.id}`), cpc: money(res.cat.cpc), cvr: fmtPct(res.cat.cvr / 100) });
    renderUnitEconomics(res);
    renderChart(res);
    renderMix(res);
    renderTimeline(res);
    renderNotes(res);
    renderApplyState(res);
    return res;
}

// =========================================================
// 9. SIMULATOR
// =========================================================
const SIM_KEYS = ['budget', 'cpc', 'cvr', 'aov', 'margin'];

function planToSim(res) {
    const target = {
        budget: plan.budget,
        cpc: res.cat.cpc,
        cvr: Math.round(res.cvr * 1000) / 10,
        aov: Math.round(res.econ.sell / 1000) * 1000,
        margin: Math.round(res.margin * 1000) / 10,
    };
    let clamped = false;
    SIM_KEYS.forEach(key => {
        const input = $(`#sim-${key}`);
        const v = clamp(target[key], parseFloat(input.min), parseFloat(input.max));
        if (v !== target[key]) clamped = true;
        target[key] = v;
    });
    return { values: target, clamped };
}

function syncSimInputs() {
    SIM_KEYS.forEach(key => {
        const input = $(`#sim-${key}`);
        input.value = sim[key];
        setRangeFill(input);
    });
}

// altVnd: optional VND amount to show converted to the other currency underneath
function setKpi(el, text, state, altVnd) {
    if (el.dataset.main !== text && !reduceMotion) {
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
    }
    el.dataset.main = text;
    el.textContent = text;
    if (altVnd !== undefined) el.insertAdjacentHTML('beforeend', Lab.altTag(altVnd));
    el.classList.toggle('is-good', state === 'good');
    el.classList.toggle('is-bad', state === 'bad');
}

function renderSim() {
    const { budget, cpc, aov } = sim;
    const cvr = sim.cvr / 100;
    const m = sim.margin / 100;

    $('#out-sim-budget').textContent = money(budget);
    $('#out-sim-cpc').textContent = money(cpc);
    $('#out-sim-cvr').textContent = `${fmtNum(sim.cvr, 1)}%`;
    $('#out-sim-aov').textContent = money(aov);
    $('#out-sim-margin').textContent = `${fmtNum(sim.margin, 1)}%`;

    const visitors = Math.round(budget / cpc);
    const orders = Math.round(visitors * cvr);
    const revenue = orders * aov;
    const roas = revenue / budget;
    const contribution = revenue * m - budget;
    const cpa = orders > 0 ? budget / orders : Infinity;
    const maxCpa = aov * m;
    const beRoas = 1 / m;
    const good = contribution > 0;

    setKpi($('#kpi-revenue'), money(revenue), undefined, revenue);
    setKpi($('#kpi-roas'), fmtRoas(roas));
    setKpi($('#kpi-orders'), fmtNum(orders));
    setKpi($('#kpi-contrib'), money(contribution), good ? 'good' : 'bad', contribution);

    $('#f-visitors').textContent = fmtNum(visitors);
    $('#f-rate').textContent = `${fmtNum(sim.cvr, 1)}%`;
    $('#f-orders').textContent = fmtNum(orders);
    $('#f-cpa').textContent = isFinite(cpa) ? money(cpa) : '–';
    $('#f-maxcpa').textContent = money(maxCpa);

    // Meter: ROAS against break-even ROAS
    const scaleMax = Math.max(roas, beRoas) * 1.25 || 1;
    const fill = $('#meter-fill');
    fill.style.width = `${clamp(roas / scaleMax, 0, 1) * 100}%`;
    fill.classList.toggle('is-bad', !good);
    $('#meter-mark').style.left = `${clamp(beRoas / scaleMax, 0, 1) * 100}%`;
    $('#meter-mark-label').textContent = t('meterBe', { x: fmtRoas(beRoas) });
    $('#meter').setAttribute('aria-label', t('meterAria', { r: fmtRoas(roas), b: fmtRoas(beRoas) }));
    const status = $('#meter-status');
    status.className = `meter-status ${good ? 'is-good' : 'is-bad'}`;
    status.innerHTML = `<i class="fas ${good ? 'fa-check-circle' : 'fa-exclamation-circle'}" aria-hidden="true"></i> `;
    status.append(document.createTextNode(`${fmtRoas(roas)} · ${good ? t('statusGood') : t('statusBad')}`));

    // Insight
    const box = $('#sim-insight');
    box.classList.toggle('is-good', good);
    box.classList.toggle('is-bad', !good);
    const icon = `<span class="insight-icon"><i class="fas ${good ? 'fa-chart-line' : 'fa-exclamation-triangle'}" aria-hidden="true"></i></span>`;
    if (orders === 0) {
        box.innerHTML = `${icon}<div><h4>${t('simBadTitle', { x: money(-contribution) })}</h4><p>${t('simNoOrders')}</p></div>`;
    } else if (good) {
        box.innerHTML = `${icon}<div><h4>${t('simGoodTitle')}</h4><p>${t('simGoodBody', {
            roas: fmtRoas(roas), be: fmtRoas(beRoas), maxCpa: money(maxCpa), headroom: money(maxCpa - cpa),
        })}</p></div>`;
    } else {
        const beCvr = cpc / (aov * m);
        const beCpc = aov * m * cvr;
        const beAov = cpc / (cvr * m);
        box.innerHTML = `${icon}<div><h4>${t('simBadTitle', { x: money(-contribution) })}</h4><p>${t('simBadBody')}</p><ul>
            <li>${t('simBadCvr', { v: fmtPct(beCvr, 2) })}</li>
            <li>${t('simBadCpc', { v: money(beCpc) })}</li>
            <li>${t('simBadAov', { v: money(beAov) })}</li>
        </ul></div>`;
    }
}

function applyPlanToSim({ scroll = true, track = true } = {}) {
    if (!lastPlan || lastPlan.econ.contrib <= 0) return;
    const { values, clamped } = planToSim(lastPlan);
    Object.assign(sim, values);
    simFromPlan = { ...values };
    syncSimInputs();
    renderSim();
    if (clamped) {
        const hint = $('#apply-hint');
        hint.textContent = t('applyClamped');
    }
    if (scroll) {
        $('#simulator').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        const controls = $('.sim-controls');
        controls.classList.remove('flash');
        void controls.offsetWidth;
        controls.classList.add('flash');
    }
    if (track) trackEvent('lab_plan_applied', { category: plan.category, goal: plan.goal, discount: plan.discount });
}

// =========================================================
// 10. EVENTS
// =========================================================
function onCategoryChange(id) {
    const cat = getCat(id);
    Object.assign(plan, { category: id, price: cat.price, cogs: cat.cogs, fees: cat.fees, lift: cat.lift });
    syncPlanInputs();
    renderPlan();
    trackEvent('lab_category', { category: id });
}

$('#category-grid').addEventListener('change', e => {
    if (e.target.name === 'category') onCategoryChange(e.target.value);
});

$$('input[name="goal"]').forEach(r => r.addEventListener('change', () => {
    plan.goal = r.value;
    renderPlan();
}));

$$('[data-plan]').forEach(input => {
    input.addEventListener('input', () => {
        plan[input.dataset.plan] = parseFloat(input.value);
        setRangeFill(input);
        renderPlan();
    });
});

const priceInput = $('#plan-price');

// The list price is stored in VND; the field shows the display currency
function syncPriceInput() {
    const usd = Lab.isUSD();
    priceInput.step = usd ? '0.01' : '1000';
    priceInput.min = usd ? '0.5' : '10000';
    priceInput.max = usd ? '2000' : '50000000';
    priceInput.value = usd ? Math.round(Lab.toDisplay(plan.price) * 100) / 100 : plan.price;
    priceInput.classList.remove('is-invalid');
}

priceInput.addEventListener('input', () => {
    const v = Lab.fromDisplay(parseFloat(priceInput.value));
    const ok = isFinite(v) && v >= 10000 && v <= 50000000;
    priceInput.classList.toggle('is-invalid', !ok);
    if (ok) {
        plan.price = Math.round(v);
        renderPlan();
    }
});
priceInput.addEventListener('blur', syncPriceInput);

$('#plan-form').addEventListener('submit', e => e.preventDefault());

$$('[data-sim]').forEach(input => {
    input.addEventListener('input', () => {
        sim[input.dataset.sim] = parseFloat(input.value);
        setRangeFill(input);
        renderSim();
    });
    input.addEventListener('change', () => trackEvent('lab_sim_adjust', { field: input.dataset.sim }));
});

$('#apply-plan').addEventListener('click', () => applyPlanToSim());

$('#sim-reset').addEventListener('click', () => {
    Object.assign(sim, simFromPlan);
    syncSimInputs();
    renderSim();
});

// Re-draw the chart when its container resizes
let resizeFrame = null;
new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => { if (chart.res) renderChart(chart.res); });
}).observe($('#discount-chart'));

// =========================================================
// 11. INIT
// =========================================================
syncPlanInputs();
Lab.initChrome({
    i18n: I18N,
    sections: ['planner', 'simulator'],
    onRender: () => {         // runs now and on every language or currency switch
        syncPriceInput();
        renderCategoryCards();
        renderPlan();
        renderSim();
    },
});
applyPlanToSim({ scroll: false, track: false });
