'use strict';

/* =========================================================
   Growth & Commerce Lab — Creator Campaign Analyzer
   Compares creators on the funnel views → clicks → orders,
   using numbers the visitor enters. Example values are
   illustrative, not benchmarks.
   ========================================================= */

const { $, $$, reduceMotion, t, fmtNum, money, trackEvent } = Lab;

// Money fields are stored in VND and shown in the display currency (₫ or $)
const toField = vnd => (Lab.isUSD() ? Math.round(Lab.toDisplay(vnd) * 100) / 100 : vnd);
const fromField = raw => Lab.fromDisplay(parseFloat(raw));
const moneyStep = vndStep => (Lab.isUSD() ? 1 : vndStep);

const MAX_CREATORS = 3;
const MIN_CREATORS = 2;

const EXAMPLE = {
    product: { aov: 350000, cvr: 6, margin: 45 },
    creators: [
        { slot: 1, name: 'Creator A', followers: 1200000, views: 300000, er: 2,   ctr: 0.4, fee: 40000000, posts: 1 },
        { slot: 2, name: 'Creator B', followers: 45000,   views: 30000,  er: 7.5, ctr: 1.5, fee: 3000000,  posts: 1 },
        { slot: 3, name: 'Creator C', followers: 8000,    views: 6000,   er: 10,  ctr: 2.5, fee: 800000,   posts: 1 },
    ],
};

// Creator input fields: key, step, unit
const FIELDS = [
    { key: 'followers', step: 1000, unit: '' },
    { key: 'views',     step: 100,  unit: '' },
    { key: 'er',        step: 0.1,  unit: '%' },
    { key: 'ctr',       step: 0.1,  unit: '%' },
    { key: 'fee',       step: 100000, unit: '₫', money: true },
    { key: 'posts',     step: 1,    unit: '' },
];

const METRICS = [
    { id: 'cpa',          better: 'low',  icon: 'fas fa-shopping-cart' },
    { id: 'cpm',          better: 'low',  icon: 'fas fa-eye' },
    { id: 'cpe',          better: 'low',  icon: 'fas fa-heart' },
    { id: 'roas',         better: 'high', icon: 'fas fa-chart-line' },
    { id: 'contribution', better: 'high', icon: 'fas fa-coins' },
];

// =========================================================
// TEXT (EN / VN)
// =========================================================
const I18N = {
    en: {
        navCreators: 'Creators', navCompare: 'Compare', navBack: 'Portfolio',
        backToLab: 'Growth & Commerce Lab',
        labEyebrow: 'Experiment 03 · Influencer marketing',
        labTitleA: 'Creator Campaign', labTitleB: 'Analyzer',
        labLede: 'Bigger audiences are not always better deals. Enter what you know about each creator and see who actually turns budget into orders, and who is really an awareness buy.',
        noteOwn: 'Works with your own numbers', noteExample: 'Pre-filled with an illustrative example',
        step1Eyebrow: 'Inputs', step1Title: 'Your creators',
        step1Desc: 'Use numbers from the creator\'s media kit or recent posts. Average views matter more than follower count.',
        addCreator: 'Add creator', resetExample: 'Reset to example', removeCreator: 'Remove {name}',
        creatorName: 'Creator name',
        f_followers: 'Followers', f_views: 'Average views per post', f_er: 'Engagement rate', f_ctr: 'Link click rate',
        f_fee: 'Fee per post', f_posts: 'Number of posts',
        h_followers: '{x} followers', h_views: 'Reaches {x} of followers', h_er: 'Likes, comments, shares ÷ views',
        h_ctr: 'Viewers who tap the product link', h_fee: '{x}', h_posts: 'Total fee {x}',
        tier_nano: 'Nano', tier_micro: 'Micro', tier_mid: 'Mid-tier', tier_macro: 'Macro', tier_mega: 'Mega',
        productTitle: 'Your product', productSub: 'The same for every creator, so the comparison is fair.',
        fAov: 'Average order value', fCvr: 'Conversion rate after the click', fCvrHint: 'Share of link clicks that order',
        fMargin: 'Contribution margin', fMarginHint: 'After product cost and fees, before creator fees',
        step2Eyebrow: 'Results', step2Title: 'Who gives you the most for the money?',
        m_cpa: 'Cost per order', m_cpm: 'Cost per 1,000 views', m_cpe: 'Cost per engagement', m_roas: 'Return on fee (ROAS)', m_contribution: 'Profit after creator fee',
        mShort_cpa: 'Cost / order', mShort_cpm: 'CPM', mShort_cpe: 'Cost / engagement', mShort_roas: 'ROAS', mShort_contribution: 'Profit',
        lowerBetter: 'Lower is better', higherBetter: 'Higher is better',
        best: 'Best', noData: 'No orders',
        tableTitle: 'Full comparison', tableSub: 'From views to orders. The best value in each row is marked.',
        rowMetric: 'Metric',
        r_tier: 'Tier', r_views: 'Total views', r_engagements: 'Engagements', r_clicks: 'Link clicks', r_orders: 'Estimated orders',
        r_revenue: 'Revenue', r_cost: 'Total fee', r_cpm: 'Cost per 1,000 views', r_cpe: 'Cost per engagement', r_cpa: 'Cost per order',
        r_roas: 'ROAS', r_contribution: 'Profit after creator fee', r_breakeven: 'Orders needed to break even',
        verdictTitle: 'The verdict',
        vBestCpa: '<strong>{name}</strong> turns budget into orders most efficiently, at <strong>{cpa}</strong> per order. That is <strong>{pct} lower</strong> than {worst}.',
        vProfit: 'But <strong>{name}</strong> earns the most total profit (<strong>{profit}</strong>) because it brings more orders ({orders}). Cheapest per order is not the same as most profitable.',
        vReach: '<strong>{name}</strong> reaches the most people ({views} views) at {cpm} per 1,000 views.',
        vAwareness: 'Direct sales do not cover {name}\'s fee (profit {profit}). Treat this creator as an awareness buy, judged on reach and brand search, not orders.',
        vEqual: 'For {ref}\'s fee of {refCost}, you could book about <strong>{n} creators like {name}</strong>, for roughly <strong>{orders} orders</strong> instead of {refOrders}, if their results held up.',
        vAllProfit: 'Every creator here covers their fee from direct sales.',
        vNoneProfit: 'No creator covers their fee from direct sales with these numbers. Check the conversion rate, order value or fees.',
        vNoOrders: 'Not enough data to compare yet. Add views, click rate and a fee for at least two creators.',
        vCaveat: 'Small creators rarely scale linearly. Their audiences overlap and quality varies, so test a few before going all in.',
        modelNote: 'This measures direct sales only. Big creators also build awareness and search demand that this model does not count, and engagement can be inflated by fake followers. Use it to ask better questions, not as the final answer.',
        step3Eyebrow: 'Checklist', step3Title: 'Before you book a creator',
        vet1T: 'Check views, not followers', vet1: 'Look at the median views of the last 10 posts. Follower counts can be bought; consistent views are harder to fake.',
        vet2T: 'Read the comments', vet2: 'Real questions about the product ("what size?", "link pls") signal buying intent. Generic emoji spam signals bots or engagement pods.',
        vet3T: 'Match the audience', vet3: 'Ask for audience location, age and gender screenshots. 500K followers outside Vietnam will not buy from a local shop.',
        vet4T: 'Check past brand deals', vet4: 'Too many sponsored posts lower trust. Ask how previous campaigns performed and whether those brands came back.',
        vet5T: 'Track every sale', vet5: 'Give each creator a unique voucher code or link, so you measure real orders instead of guessing from likes.',
        footerBack: 'Back to the portfolio', footerNext: 'Try the Pricing Psychology Lab',
    },
    vn: {
        navCreators: 'Nhà sáng tạo', navCompare: 'So sánh', navBack: 'Portfolio',
        backToLab: 'Growth & Commerce Lab',
        labEyebrow: 'Thử nghiệm 03 · Influencer marketing',
        labTitleA: 'Phân tích Chiến dịch', labTitleB: 'Creator',
        labLede: 'Lượng người theo dõi lớn chưa chắc là lựa chọn tốt. Nhập những gì bạn biết về từng creator để xem ai thực sự biến ngân sách thành đơn hàng, và ai thực chất là khoản đầu tư cho độ nhận diện.',
        noteOwn: 'Dùng số liệu của chính bạn', noteExample: 'Điền sẵn ví dụ minh họa',
        step1Eyebrow: 'Dữ liệu đầu vào', step1Title: 'Các creator của bạn',
        step1Desc: 'Dùng số liệu từ media kit hoặc các bài đăng gần đây. Lượt xem trung bình quan trọng hơn số người theo dõi.',
        addCreator: 'Thêm creator', resetExample: 'Khôi phục ví dụ', removeCreator: 'Xóa {name}',
        creatorName: 'Tên creator',
        f_followers: 'Người theo dõi', f_views: 'Lượt xem trung bình mỗi bài', f_er: 'Tỷ lệ tương tác', f_ctr: 'Tỷ lệ bấm link',
        f_fee: 'Chi phí mỗi bài', f_posts: 'Số bài đăng',
        h_followers: '{x} người theo dõi', h_views: 'Tiếp cận {x} người theo dõi', h_er: 'Thích, bình luận, chia sẻ ÷ lượt xem',
        h_ctr: 'Người xem bấm vào link sản phẩm', h_fee: '{x}', h_posts: 'Tổng chi phí {x}',
        tier_nano: 'Nano', tier_micro: 'Micro', tier_mid: 'Tầm trung', tier_macro: 'Macro', tier_mega: 'Mega',
        productTitle: 'Sản phẩm của bạn', productSub: 'Giống nhau cho mọi creator để so sánh công bằng.',
        fAov: 'Giá trị đơn hàng trung bình', fCvr: 'Tỷ lệ chuyển đổi sau khi bấm link', fCvrHint: 'Tỷ lệ lượt bấm link tạo ra đơn hàng',
        fMargin: 'Biên lợi nhuận góp', fMarginHint: 'Sau giá vốn và phí, trước chi phí creator',
        step2Eyebrow: 'Kết quả', step2Title: 'Ai mang lại nhiều nhất cho số tiền bỏ ra?',
        m_cpa: 'Chi phí mỗi đơn', m_cpm: 'Chi phí mỗi 1.000 lượt xem', m_cpe: 'Chi phí mỗi tương tác', m_roas: 'Doanh thu trên chi phí (ROAS)', m_contribution: 'Lợi nhuận sau chi phí creator',
        mShort_cpa: 'Chi phí / đơn', mShort_cpm: 'CPM', mShort_cpe: 'Chi phí / tương tác', mShort_roas: 'ROAS', mShort_contribution: 'Lợi nhuận',
        lowerBetter: 'Càng thấp càng tốt', higherBetter: 'Càng cao càng tốt',
        best: 'Tốt nhất', noData: 'Không có đơn',
        tableTitle: 'So sánh đầy đủ', tableSub: 'Từ lượt xem đến đơn hàng. Giá trị tốt nhất mỗi dòng được đánh dấu.',
        rowMetric: 'Chỉ số',
        r_tier: 'Phân hạng', r_views: 'Tổng lượt xem', r_engagements: 'Lượt tương tác', r_clicks: 'Lượt bấm link', r_orders: 'Đơn hàng ước tính',
        r_revenue: 'Doanh thu', r_cost: 'Tổng chi phí', r_cpm: 'Chi phí mỗi 1.000 lượt xem', r_cpe: 'Chi phí mỗi tương tác', r_cpa: 'Chi phí mỗi đơn',
        r_roas: 'ROAS', r_contribution: 'Lợi nhuận sau chi phí creator', r_breakeven: 'Số đơn cần để hòa vốn',
        verdictTitle: 'Kết luận',
        vBestCpa: '<strong>{name}</strong> biến ngân sách thành đơn hàng hiệu quả nhất, với <strong>{cpa}</strong> mỗi đơn. Thấp hơn <strong>{pct}</strong> so với {worst}.',
        vProfit: 'Nhưng <strong>{name}</strong> mang lại tổng lợi nhuận cao nhất (<strong>{profit}</strong>) nhờ có nhiều đơn hơn ({orders}). Rẻ nhất trên mỗi đơn không đồng nghĩa với sinh lời nhiều nhất.',
        vReach: '<strong>{name}</strong> tiếp cận nhiều người nhất ({views} lượt xem) với {cpm} mỗi 1.000 lượt xem.',
        vAwareness: 'Doanh số trực tiếp không bù được chi phí của {name} (lợi nhuận {profit}). Hãy xem đây là khoản đầu tư cho độ nhận diện, đánh giá bằng độ phủ và lượt tìm kiếm thương hiệu, không phải đơn hàng.',
        vEqual: 'Với chi phí {refCost} của {ref}, bạn có thể thuê khoảng <strong>{n} creator như {name}</strong>, ước tính <strong>{orders} đơn</strong> thay vì {refOrders}, nếu kết quả của họ tương đương.',
        vAllProfit: 'Mọi creator ở đây đều bù được chi phí từ doanh số trực tiếp.',
        vNoneProfit: 'Không creator nào bù được chi phí từ doanh số trực tiếp với các số liệu này. Hãy kiểm tra tỷ lệ chuyển đổi, giá trị đơn hoặc chi phí.',
        vNoOrders: 'Chưa đủ dữ liệu để so sánh. Hãy nhập lượt xem, tỷ lệ bấm link và chi phí cho ít nhất hai creator.',
        vCaveat: 'Creator nhỏ hiếm khi tăng trưởng tuyến tính. Tệp khán giả trùng lặp và chất lượng không đồng đều, nên hãy thử nghiệm vài người trước khi dồn ngân sách.',
        modelNote: 'Công cụ chỉ đo doanh số trực tiếp. Creator lớn còn xây dựng độ nhận diện và nhu cầu tìm kiếm mà mô hình này không tính, và tỷ lệ tương tác có thể bị thổi phồng bởi người theo dõi ảo. Hãy dùng để đặt câu hỏi tốt hơn, không phải câu trả lời cuối cùng.',
        step3Eyebrow: 'Checklist', step3Title: 'Trước khi booking creator',
        vet1T: 'Xem lượt xem, không phải follower', vet1: 'Xem trung vị lượt xem của 10 bài gần nhất. Follower có thể mua được; lượt xem ổn định thì khó làm giả hơn.',
        vet2T: 'Đọc bình luận', vet2: 'Câu hỏi thật về sản phẩm ("size nào vậy?", "xin link") cho thấy ý định mua. Bình luận emoji chung chung là dấu hiệu của bot hoặc nhóm buff tương tác.',
        vet3T: 'Khớp tệp khán giả', vet3: 'Yêu cầu ảnh chụp thống kê vị trí, độ tuổi và giới tính của khán giả. 500K follower ở nước ngoài sẽ không mua từ shop trong nước.',
        vet4T: 'Kiểm tra các hợp đồng cũ', vet4: 'Quá nhiều bài quảng cáo làm giảm niềm tin. Hỏi các chiến dịch trước hiệu quả ra sao và nhãn hàng có quay lại hợp tác không.',
        vet5T: 'Theo dõi từng đơn hàng', vet5: 'Cấp cho mỗi creator một mã voucher hoặc link riêng để đo đơn hàng thật thay vì đoán từ lượt thích.',
        footerBack: 'Quay lại portfolio', footerNext: 'Thử Phòng Lab Tâm lý Giá',
    },
};

// =========================================================
// STATE
// =========================================================
const clone = o => JSON.parse(JSON.stringify(o));
let product = clone(EXAMPLE.product);
let creators = clone(EXAMPLE.creators);
let metric = 'cpa';

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
const fmtCompact = n => new Intl.NumberFormat(Lab.locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const fmtPct = (fraction, digits = 0) => `${fmtNum(fraction * 100, digits)}%`;
const fmtRoas = n => `${fmtNum(n, 2)}x`;
const num = v => (isFinite(v) && v >= 0 ? v : 0);

function tierOf(followers) {
    if (followers >= 1000000) return { id: 'mega', group: 'KOL' };
    if (followers >= 500000) return { id: 'macro', group: 'KOL' };
    if (followers >= 100000) return { id: 'mid', group: 'KOL' };
    if (followers >= 10000) return { id: 'micro', group: 'KOC' };
    return { id: 'nano', group: 'KOC' };
}

// =========================================================
// MODEL
// =========================================================
function compute(c) {
    const posts = Math.max(0, Math.round(num(c.posts)));
    const views = Math.round(num(c.views) * posts);
    const engagements = Math.round(views * num(c.er) / 100);
    const clicks = Math.round(views * num(c.ctr) / 100);
    const orders = Math.round(clicks * num(product.cvr) / 100);
    const cost = num(c.fee) * posts;
    const revenue = orders * num(product.aov);
    const unit = num(product.aov) * num(product.margin) / 100;
    return {
        views, engagements, clicks, orders, cost, revenue,
        contribution: revenue * num(product.margin) / 100 - cost,
        cpm: views > 0 && cost > 0 ? (cost / views) * 1000 : null,
        cpe: engagements > 0 && cost > 0 ? cost / engagements : null,
        cpa: orders > 0 && cost > 0 ? cost / orders : null,
        roas: cost > 0 ? revenue / cost : null,
        breakeven: unit > 0 ? Math.ceil(cost / unit) : null,
        reach: num(c.followers) > 0 ? num(c.views) / num(c.followers) : null,
        tier: tierOf(num(c.followers)),
    };
}

// Indices holding the best value (ties included); empty when everyone ties
function bestSet(values, better) {
    const valid = values.filter(v => v !== null && isFinite(v));
    if (!valid.length) return new Set();
    const target = better === 'low' ? Math.min(...valid) : Math.max(...valid);
    const close = v => v !== null && isFinite(v) && Math.abs(v - target) <= Math.abs(target) * 1e-9;
    const set = new Set(values.map((v, i) => (close(v) ? i : -1)).filter(i => i >= 0));
    return set.size === values.length && values.length > 1 ? new Set() : set;
}

const formatMetric = (id, v) => {
    if (v === null || !isFinite(v)) return '–';
    if (id === 'roas') return fmtRoas(v);
    return money(v);
};

// =========================================================
// RENDER — creator cards (inputs)
// =========================================================
function creatorCard(c, index) {
    const fields = FIELDS.map(f => `
        <label class="num-field">
            <span class="num-label">${t(`f_${f.key}`)}</span>
            <span class="input-affix${f.unit ? '' : ' no-affix'}">
                <input type="number" class="field" data-field="${f.key}" min="0" step="${f.money ? moneyStep(f.step) : f.step}" value="${f.money ? toField(c[f.key]) : c[f.key]}" inputmode="decimal">
                ${f.unit ? `<span class="affix">${f.money ? Lab.symbol() : f.unit}</span>` : ''}
            </span>
            <span class="num-echo" data-hint="${f.key}"></span>
        </label>`).join('');
    return `
        <article class="tile creator-card reveal" data-index="${index}" data-slot="${c.slot}">
            <div class="creator-top">
                <span class="swatch" data-slot="${c.slot}" aria-hidden="true"></span>
                <input type="text" class="creator-name" data-field="name" value="${escapeHTML(c.name)}" maxlength="28" aria-label="${t('creatorName')}">
                <span class="tier-badge" data-tier></span>
                ${creators.length > MIN_CREATORS ? `<button type="button" class="icon-btn small remove-creator" data-remove="${index}" aria-label="${escapeHTML(t('removeCreator', { name: c.name }))}"><i class="fas fa-times"></i></button>` : ''}
            </div>
            <div class="creator-fields">${fields}</div>
        </article>`;
}

function renderCreatorCards() {
    const grid = $('#creator-grid');
    grid.innerHTML = creators.map(creatorCard).join('');
    grid.dataset.count = creators.length;
    $$('.creator-card', grid).forEach((card, i) => {
        card.style.setProperty('--i', i);
        Lab.bindSpotlight(card);
    });
    Lab.observeReveals(grid);
    $('#add-creator').disabled = creators.length >= MAX_CREATORS;
    updateCardHints();
}

// Live hints under each input (formatted numbers, tier, total fee)
function updateCardHints() {
    $$('.creator-card').forEach(card => {
        const c = creators[parseInt(card.dataset.index, 10)];
        const r = compute(c);
        const badge = $('[data-tier]', card);
        badge.textContent = `${t(`tier_${r.tier.id}`)} · ${r.tier.group}`;
        badge.dataset.group = r.tier.group;
        const hint = (key, text) => { $(`[data-hint="${key}"]`, card).textContent = text; };
        hint('followers', t('h_followers', { x: fmtCompact(num(c.followers)) }));
        hint('views', r.reach === null ? '' : t('h_views', { x: fmtPct(r.reach, r.reach < 0.1 ? 1 : 0) }));
        hint('er', t('h_er'));
        hint('ctr', t('h_ctr'));
        hint('fee', `${money(num(c.fee))} ${Lab.altMoney(num(c.fee))}`);
        hint('posts', t('h_posts', { x: money(r.cost) }));
    });
    $('[data-echo="aov"]').textContent = `${money(num(product.aov))} ${Lab.altMoney(num(product.aov))}`;
}

function syncProductInputs() {
    $$('[data-product]').forEach(input => {
        const key = input.dataset.product;
        input.value = key === 'aov' ? toField(product.aov) : product[key];
        if (key === 'aov') input.step = moneyStep(1000);
    });
}

// =========================================================
// RENDER — metric bars, verdict, table
// =========================================================
function renderMetricPills() {
    const box = $('#metric-pills');
    box.innerHTML = METRICS.map(m => `
        <button type="button" class="metric-pill${m.id === metric ? ' is-active' : ''}" role="radio" aria-checked="${m.id === metric}" data-metric="${m.id}">
            <i class="${m.icon}" aria-hidden="true"></i> ${t(`mShort_${m.id}`)}
        </button>`).join('');
}

function renderBars(results) {
    const m = METRICS.find(x => x.id === metric);
    $('#metric-title').textContent = t(`m_${metric}`);
    $('#metric-sub').textContent = m.better === 'low' ? t('lowerBetter') : t('higherBetter');

    const values = results.map(r => r[metric]);
    const best = bestSet(values, m.better);
    const finite = values.filter(v => v !== null && isFinite(v));
    const lo = Math.min(0, ...finite);
    const hi = Math.max(0, ...finite);
    const span = hi - lo || 1;
    const zero = (-lo / span) * 100;

    const list = $('#cbar-list');
    list.innerHTML = '';
    creators.forEach((c, i) => {
        const v = values[i];
        const li = document.createElement('li');
        li.className = 'cbar-row' + (best.has(i) ? ' is-best' : '');

        const name = document.createElement('div');
        name.className = 'cbar-name';
        const sw = document.createElement('span');
        sw.className = 'swatch';
        sw.dataset.slot = c.slot;
        const label = document.createElement('span');
        label.textContent = c.name || '–';
        name.append(sw, label);

        const track = document.createElement('div');
        track.className = 'cbar-track';
        if (lo < 0) {
            const axis = document.createElement('span');
            axis.className = 'cbar-zero';
            axis.style.left = `${zero}%`;
            track.append(axis);
        }
        const bar = document.createElement('div');
        bar.className = 'cbar' + (v !== null && v < 0 ? ' is-neg' : '');
        bar.dataset.slot = c.slot;
        const text = v === null ? t('noData') : formatMetric(metric, v);
        bar.title = `${c.name}: ${text}`;
        track.append(bar);

        const val = document.createElement('div');
        val.className = 'cbar-val';
        val.textContent = text;
        if (v !== null && metric !== 'roas') val.insertAdjacentHTML('beforeend', Lab.altTag(v));
        if (best.has(i)) {
            const tag = document.createElement('span');
            tag.className = 'best-tag';
            tag.innerHTML = '<i class="fas fa-check-circle" aria-hidden="true"></i> ';
            tag.append(document.createTextNode(t('best')));
            val.append(tag);
        }

        li.append(name, track, val);
        li.setAttribute('aria-label', `${c.name}: ${text}${best.has(i) ? ` (${t('best')})` : ''}`);
        list.append(li);

        // Animate from the zero line
        const left = v === null ? zero : (Math.min(0, v) - lo) / span * 100;
        const width = v === null ? 0 : Math.abs(v) / span * 100;
        bar.style.left = `${zero}%`;
        bar.style.width = '0%';
        requestAnimationFrame(() => requestAnimationFrame(() => {
            bar.style.left = `${left}%`;
            bar.style.width = `${width}%`;
        }));
    });
}

function renderVerdict(results) {
    const box = $('#verdict');
    const withOrders = results.map((r, i) => ({ r, c: creators[i] })).filter(x => x.r.cpa !== null);
    const parts = [];

    if (withOrders.length < 2) {
        box.innerHTML = `<h3><i class="fas fa-gavel" aria-hidden="true"></i> ${t('verdictTitle')}</h3><p>${t('vNoOrders')}</p>`;
        return;
    }

    const byCpa = [...withOrders].sort((a, b) => a.r.cpa - b.r.cpa);
    const bestC = byCpa[0];
    const worstC = byCpa[byCpa.length - 1];
    const name = x => escapeHTML(x.c.name);

    if (bestC !== worstC && worstC.r.cpa > bestC.r.cpa) {
        parts.push({ icon: 'fas fa-trophy', cls: 'is-good', html: t('vBestCpa', {
            name: name(bestC), cpa: money(bestC.r.cpa), pct: fmtPct(1 - bestC.r.cpa / worstC.r.cpa), worst: name(worstC),
        }) });
    }

    // Lowest cost per order is not always the most total profit
    const profitLeader = results.map((r, i) => ({ r, c: creators[i] })).sort((a, b) => b.r.contribution - a.r.contribution)[0];
    if (profitLeader.c !== bestC.c && profitLeader.r.contribution > 0 && profitLeader.r.contribution > bestC.r.contribution) {
        parts.push({ icon: 'fas fa-coins', cls: 'is-good', html: t('vProfit', {
            name: name(profitLeader), profit: money(profitLeader.r.contribution), orders: fmtNum(profitLeader.r.orders), best: name(bestC),
        }) });
    }

    const reachLeader = results.map((r, i) => ({ r, c: creators[i] })).sort((a, b) => b.r.views - a.r.views)[0];
    if (reachLeader && reachLeader.c !== bestC.c && reachLeader.r.views > 0) {
        parts.push({ icon: 'fas fa-bullhorn', cls: '', html: t('vReach', {
            name: name(reachLeader), views: fmtNum(reachLeader.r.views), cpm: reachLeader.r.cpm === null ? '–' : money(reachLeader.r.cpm),
        }) });
        if (reachLeader.r.contribution < 0) {
            parts.push({ icon: 'fas fa-exclamation-triangle', cls: 'is-warn', html: t('vAwareness', {
                name: name(reachLeader), profit: money(reachLeader.r.contribution),
            }) });
        }
    }

    // Equal-budget comparison against the most expensive creator
    const ref = results.map((r, i) => ({ r, c: creators[i] })).sort((a, b) => b.r.cost - a.r.cost)[0];
    if (ref && ref.c !== bestC.c && bestC.r.cost > 0) {
        const n = Math.floor(ref.r.cost / bestC.r.cost);
        if (n >= 2) {
            parts.push({ icon: 'fas fa-balance-scale', cls: '', html: t('vEqual', {
                ref: name(ref), refCost: money(ref.r.cost), n, name: name(bestC),
                orders: fmtNum(n * bestC.r.orders), refOrders: fmtNum(ref.r.orders),
            }) });
        }
    }

    const profitable = results.filter(r => r.contribution > 0).length;
    if (profitable === results.length) parts.push({ icon: 'fas fa-check-circle', cls: 'is-good', html: t('vAllProfit') });
    else if (profitable === 0) parts.push({ icon: 'fas fa-exclamation-circle', cls: 'is-warn', html: t('vNoneProfit') });

    parts.push({ icon: 'fas fa-flask', cls: 'is-muted', html: t('vCaveat') });

    box.innerHTML = `
        <h3><i class="fas fa-gavel" aria-hidden="true"></i> ${t('verdictTitle')}</h3>
        <ul class="verdict-list">
            ${parts.map(p => `<li class="${p.cls}"><span class="note-icon"><i class="${p.icon}" aria-hidden="true"></i></span><span>${p.html}</span></li>`).join('')}
        </ul>`;
}

const TABLE_ROWS = [
    { id: 'tier' },
    { id: 'views', better: 'high', fmt: v => fmtNum(v) },
    { id: 'engagements', better: 'high', fmt: v => fmtNum(v) },
    { id: 'clicks', better: 'high', fmt: v => fmtNum(v) },
    { id: 'orders', better: 'high', fmt: v => fmtNum(v) },
    { id: 'revenue', better: 'high', fmt: v => money(v) },
    { id: 'cost', fmt: v => money(v) },
    { id: 'cpm', better: 'low', fmt: v => money(v) },
    { id: 'cpe', better: 'low', fmt: v => money(v) },
    { id: 'cpa', better: 'low', fmt: v => money(v) },
    { id: 'roas', better: 'high', fmt: v => fmtRoas(v) },
    { id: 'contribution', better: 'high', fmt: v => money(v) },
    { id: 'breakeven', fmt: v => fmtNum(v) },
];

function renderTable(results) {
    const table = $('#cmp-table');
    table.innerHTML = '';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    const th0 = document.createElement('th');
    th0.textContent = t('rowMetric');
    hr.append(th0);
    creators.forEach(c => {
        const th = document.createElement('th');
        const sw = document.createElement('span');
        sw.className = 'swatch';
        sw.dataset.slot = c.slot;
        th.append(sw, document.createTextNode(` ${c.name || '–'}`));
        hr.append(th);
    });
    thead.append(hr);

    const tbody = document.createElement('tbody');
    TABLE_ROWS.forEach(row => {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = t(`r_${row.id}`);
        tr.append(th);
        const values = results.map(r => (row.id === 'tier' ? null : r[row.id]));
        const best = row.better ? bestSet(values, row.better) : new Set();
        results.forEach((r, i) => {
            const td = document.createElement('td');
            if (row.id === 'tier') {
                td.textContent = `${t(`tier_${r.tier.id}`)} · ${r.tier.group}`;
            } else {
                const v = r[row.id];
                td.textContent = v === null || !isFinite(v) ? '–' : row.fmt(v);
                if (row.id === 'contribution' && v < 0) td.classList.add('is-bad');
                if (best.has(i)) {
                    td.classList.add('is-best');
                    const icon = document.createElement('i');
                    icon.className = 'fas fa-check-circle';
                    icon.setAttribute('aria-label', t('best'));
                    td.prepend(icon, ' ');
                }
            }
            tr.append(td);
        });
        tbody.append(tr);
    });
    table.append(thead, tbody);
}

function renderVetting() {
    const items = [
        { icon: 'fas fa-eye', n: 1 }, { icon: 'fas fa-comments', n: 2 }, { icon: 'fas fa-map-marker-alt', n: 3 },
        { icon: 'fas fa-handshake', n: 4 }, { icon: 'fas fa-ticket-alt', n: 5 },
    ];
    const grid = $('#vet-grid');
    grid.innerHTML = items.map((it, i) => `
        <article class="tile vet-card reveal" style="--i:${i}">
            <div class="tile-icon"><i class="${it.icon}" aria-hidden="true"></i></div>
            <span class="vet-num">0${it.n}</span>
            <h4>${t(`vet${it.n}T`)}</h4>
            <p>${t(`vet${it.n}`)}</p>
        </article>`).join('');
    $$('.vet-card', grid).forEach(Lab.bindSpotlight);
    Lab.observeReveals(grid);
}

function renderResults() {
    const results = creators.map(compute);
    renderBars(results);
    renderVerdict(results);
    renderTable(results);
}

function renderAll() {
    syncProductInputs();
    renderCreatorCards();
    renderMetricPills();
    renderResults();
    renderVetting();
}

// =========================================================
// EVENTS
// =========================================================
const grid = $('#creator-grid');

grid.addEventListener('input', e => {
    const input = e.target.closest('[data-field]');
    if (!input) return;
    const card = input.closest('.creator-card');
    const c = creators[parseInt(card.dataset.index, 10)];
    const key = input.dataset.field;
    const isMoney = FIELDS.some(f => f.key === key && f.money);
    c[key] = key === 'name' ? input.value : (isMoney ? fromField(input.value) : parseFloat(input.value));
    if (key === 'name') {
        const btn = $('.remove-creator', card);
        if (btn) btn.setAttribute('aria-label', t('removeCreator', { name: c.name }));
    }
    updateCardHints();
    renderResults();
});
grid.addEventListener('change', e => {
    const input = e.target.closest('[data-field]');
    if (input && input.dataset.field !== 'name') trackEvent('cca_edit', { field: input.dataset.field });
});
grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-remove]');
    if (!btn || creators.length <= MIN_CREATORS) return;
    creators.splice(parseInt(btn.dataset.remove, 10), 1);
    renderCreatorCards();
    renderResults();
    trackEvent('cca_remove', { count: creators.length });
});

$('#add-creator').addEventListener('click', () => {
    if (creators.length >= MAX_CREATORS) return;
    const used = creators.map(c => c.slot);
    const slot = [1, 2, 3].find(s => !used.includes(s));
    const template = EXAMPLE.creators.find(c => c.slot === slot);
    creators.push({ ...clone(template), name: `Creator ${String.fromCharCode(64 + slot)}` });
    creators.sort((a, b) => a.slot - b.slot);
    renderCreatorCards();
    renderResults();
    trackEvent('cca_add', { count: creators.length });
});

$('#reset-example').addEventListener('click', () => {
    product = clone(EXAMPLE.product);
    creators = clone(EXAMPLE.creators);
    renderAll();
    trackEvent('cca_reset', {});
});

$$('[data-product]').forEach(input => {
    input.addEventListener('input', () => {
        const key = input.dataset.product;
        product[key] = key === 'aov' ? fromField(input.value) : parseFloat(input.value);
        updateCardHints();
        renderResults();
    });
    input.addEventListener('change', () => trackEvent('cca_edit', { field: input.dataset.product }));
});

$('#metric-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-metric]');
    if (!btn || btn.dataset.metric === metric) return;
    metric = btn.dataset.metric;
    renderMetricPills();
    renderBars(creators.map(compute));
    trackEvent('cca_metric', { metric });
});

// =========================================================
// INIT
// =========================================================
Lab.initChrome({
    i18n: I18N,
    sections: ['creators', 'compare'],
    onRender: renderAll,     // language, currency or exchange-rate change
});
