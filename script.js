'use strict';

// ==========================================
// 1. DICTIONARY (EN / VN)
// ==========================================
const translations = {
    en: {
        // Nav & hero
        navAbout: "About",
        navWork: "Work",
        navExp: "Experience",
        navContact: "Contact",
        statusText: "Open to new opportunities",
        heroHi: "Hi, I'm",
        heroLede: "I work where code meets consumer psychology — building web products and data-driven marketing for the social commerce era.",
        roles: [
            "E-Commerce & Digital Marketing Specialist",
            "Front-End & Flutter Developer",
            "Social Commerce Content Creator"
        ],
        scrollCue: "Scroll",
        musicApp: "Music App",
        downloadCv: "Download CV",
        contactMe: "Contact Me",
        apiGreeting: "👋 Hello visitor from ",
        greetingFallback: "👋 Welcome to my digital space!",

        // About (bento)
        aboutTitle: "About Me",
        objTitle: "Objectives",
        objText: "As a recent E-Commerce graduate from UIT-VNU, I've developed a strong interest in the psychological side of digital platforms. After spending time building practical projects with Flutter and Firebase, I realized I want to move beyond just technical execution to understand the \"why\" behind user actions. I am particularly interested in exploring influencer marketing and social commerce.",
        focusTitle: "Professional Focus",
        focusText: "Building on my technical background, my professional focus lies at the intersection of digital marketing, consumer psychology, and business strategy. I am eager to explore how data-driven marketing, influencer dynamics, and emerging social commerce trends impact consumer decision-making and drive sustainable business growth.",
        basedIn: "Based in",
        cityName: "Ho Chi Minh City, Vietnam",
        statProjects: "Featured projects",
        statVideos: "Short-form videos produced",
        statIelts: "IELTS band score",
        statLangs: "Languages spoken",
        hobbiesTitle: "Interests & Hobbies",
        hobby1: "Video Editing (CapCut, Picsart)",
        hobby2: "MOBA Enthusiast",
        hobby3: "Anime & Manga",
        hobby4: "Digital Strategy",
        funFactTag: "Fun Fact:",
        funFactText: "I use a lot of emojis in my daily texting :3",
        eduTitle: "Education",
        uniDegree: "B.S. in E-Commerce & Information Systems",
        uniName: "University of Information Technology (UIT) - VNU HCMC",
        gpaTag: "GPA:",
        hsDegree: "High School Diploma",

        // Skills & certs
        toolkitEyebrow: "Toolkit",
        skillsTitle: "Skills & Expertise",
        skillDev: "Development",
        skillEcom: "E-Commerce",
        skillSoft: "Soft Skills",
        chipML: "Machine Learning (ANN, Bayesian NN)",
        tickerML: "Machine Learning (ANN, Bayesian NN)",
        chipArch: "Website Architecture",
        chipMkt: "Marketing Strategy",
        chipTeam: "Team Collaboration",
        chipDecision: "Decision-Making",
        certTitle: "Certifications",
        certEng: "English Proficiency",
        certJap: "Japanese Proficiency",

        // Projects
        projTitle: "Featured Projects",
        featuredTag: "Featured",
        viewRepo: "Repository",
        liveSite: "Live Site",
        playGame: "Play Game",
        downloadWindows: "Download for Windows",
        proj1Title: "Sunshade E-Commerce Website",
        proj1Text: "Acted as the Website Front-End Developer and led Keyword Planning for a team of 6. Created the website and optimized the search engine utilizing Google Search Console, Google Analytics 4, Google Keyword Planner, and Google Looker Studio.",
        proj2Title: "Social Commerce via TikTok Live",
        proj2Text: "Created and managed TikTok content for social commerce, analyzing the performance of each video and optimizing content strategy based on data insights and user engagement.",
        proj3Title: "E-Commerce Mobile App",
        proj3Text: "Developed a cross-platform mobile application with full e-commerce functionality. Implemented features like product browsing, state management, shopping cart, and secure user authentication.",
        proj4Title: "Thinking’s Music Server",
        proj4Text: "A responsive music streaming web app with a personal library, playlists and playback controls. Integrated Cloudflare R2 for media storage, Appwrite for secure backend data fetching, and the iTunes API for dynamic album artwork retrieval.",
        proj5Title: "Chess Terminal",
        proj5Text: "A terminal-themed chess arena with three modes: real-time online multiplayer with Appwrite handling matchmaking and game sync, single player against Stockfish running in a Web Worker, and same-device local play. Chess.js validates every move, with undo, board flip and PGN export.",
        proj6Title: "FrameLab",
        proj6Text: "A video toolkit for content creators, available as a website and a Windows desktop app. It covers color grading with live scopes, curves and LUT export, plus video optimization and inspection, all running on your device, so your videos never leave it. The Windows app adds a native FFmpeg engine with GPU encoding, its own app window and built-in updates. It also includes an experimental Patcher that rewrites the MP4 container without re-encoding, aimed at TikTok’s upload compression.",
        proj7Title: "PC Builder Guide",
        proj7Text: "A bilingual PC build planner with a 70+ part catalogue. Checks compatibility, estimates PSU headroom, suggests pairings and budgets with your own local prices in any currency. Builds save locally and export as JSON.",
        proj8Title: "ECApp: Electronics Store",
        proj8Text: "A bilingual (Vietnamese / English) store for gaming PCs, components, laptops and phones, built for the Vietnamese market. Filterable category pages, product pages and search, covered by unit and end-to-end tests. PostgreSQL backend and production deployment in progress.",
        proj9Title: "League of Dodging",
        proj9Text: "A fast-paced arcade dodging game drawn on HTML5 Canvas. Pick your champion, the Mage or the Assassin, and survive incoming projectiles for as long as your reflexes allow.",
        proj10Title: "Japan-Tech Corporate Website",
        proj10Text: "Built the official website for Japan-Tech Co., Ltd., a company bringing Japanese technology to Vietnamese businesses in circular agriculture, environmental treatment and operations. Five pages with a Vietnamese / Japanese / English language switcher, scroll reveals, parallax and a fully responsive layout.",
        proj11Title: "Video Lab",
        proj11Text: "A browser-based toolkit for video editors. It analyzes a music track to find beat markers, then exports them to After Effects (JSX), CapCut (SRT) or a WAV click track, with editing-style suggestions. Its experimental AI features also run on your device with no paid API: English auto-captions with Whisper, English voiceovers with Kokoro text-to-speech, and Chinese → Vietnamese subtitle translation.",
        proj12Title: "ML Prediction Models for Biotechnology Research",
        proj12Text: "Building neural-network models to predict experimental outcomes in an ongoing biotechnology study, and benchmarking them against classical Response Surface Methodology (RSM). Includes an ensemble of L2-regularised ANNs and a Bayesian neural network for uncertainty-aware predictions. Details withheld until publication.",
        ongoingTag: "Ongoing",
        companyTag: "Company Website",
        musicWebTitle: "Experience My Music Web App",
        musicWebDesc: "Want to see my code in action? Check out my custom-built music streaming platform powered by Cloudflare R2, Appwrite, and the iTunes API.",
        launchPlayer: "Launch Music Player",

        // Experience
        expTitle: "Working Experience",
        jobTitle: "Technical Marketing & Web Operations Lead (Intern)",
        jobTask1Tag: "System Administration:",
        jobTask1Text: "Created and managed a website using FastPanel, Cloudflare, and WordPress from scratch.",
        jobTask2Tag: "Performance & SEO:",
        jobTask2Text: "Engineered site structures and server-side caching to ensure optimal load speeds and search visibility.",
        jobTask3Tag: "Content Strategy:",
        jobTask3Text: "Executed a short-form video strategy (60+ assets) on TikTok for ads to increase brand recognition and engagement.",
        job2Title: "Customer Service Advisor (Expedia Flights & Activities)",
        job2Task1Tag: "Tech Stack:",
        job2Task1Text: "Amadeus GDS, Expedia CRM, Omnichannel Support Platforms, Proprietary Knowledge Bases.",
        job2Task2Tag: "Flight Operations & Logistics:",
        job2Task2Text: "Navigated the Amadeus GDS and Expedia systems to execute precise flight ticketing, manage dynamic vendor inventory, and rapidly resolve high-stress international travel disruptions (IRROPS).",
        job2Task3Tag: "Performance & SLA Management:",
        job2Task3Text: "Consistently achieved strict BPO performance metrics including CSAT, First Contact Resolution (FCR), and Average Handle Time (AHT) while maintaining meticulous policy adherence to prevent airline financial penalties (ADMs).",
        job2Task4Tag: "Consumer Behavior & CRM:",
        job2Task4Text: "Acted as a frontline mediator for global travel disputes, observing real-time customer friction points in the digital booking journey to analyze digital trust, user experience (UX), and platform abandonment.",
        job3Title: "Web Developer & Digital Marketing Specialist",
        job3Task1Tag: "Tech Stack:",
        job3Task1Text: "HTML, JavaScript, CSS, PHP, GitHub, Google Analytics 4, Adobe Premiere Pro, CapCut, Topaz AI Upscaler, HandBrake.",
        job3Task2Tag: "Website Development:",
        job3Task2Text: "Built and maintained the company's web pages, handling layout fixes, backend inquiry forms and live code deployments via GitHub.",
        job3Task3Tag: "Video Production:",
        job3Task3Text: "Prepared video assets for the website by editing raw footage in Premiere Pro and CapCut, upscaling low-resolution clips with Topaz AI and compressing files with HandBrake to keep pages loading fast.",
        job3Task4Tag: "Analytics & Tracking:",
        job3Task4Text: "Configured Google Analytics 4 and custom JavaScript event triggers ahead of launch to track page views, scroll depth and form submissions.",

        // Growth & Commerce Lab
        navLab: "Lab",
        labEyebrow: "Experiments",
        labTitle: "Growth & Commerce Lab",
        labLede: "Exploring where consumer behavior, marketing analytics and technology meet, through interactive experiments.",
        labLive: "Live",
        labSoon: "In progress",
        labOpen: "Open the lab",
        labTry: "Take the tests",
        labCompare: "Compare creators",
        labExp1: "Experiment 01",
        labExp2: "Experiment 02",
        labExp3: "Experiment 03",
        lab1Title: "Campaign Planner & Simulator",
        lab1Text: "Pick a product type and pricing strategy, get a channel mix and campaign timeline, then stress-test whether the campaign actually makes money.",
        lab1Chip1: "Pricing &amp; discounts",
        lab1Chip2: "Channel mix",
        lab1Chip3: "Break-even",
        lab2Title: "Pricing Psychology Lab",
        lab2Text: "Five randomized tests on framing, anchoring, decoys, scarcity and free shipping. Make a choice, then see the principle behind it.",
        lab3Title: "Creator Campaign Analyzer",
        lab3Text: "Compare KOLs and KOCs on reach, engagement, fee and cost per order, using your own numbers.",

        // Contact & footer
        contactSectionTitle: "Get In Touch",
        contactHeadline: "Let's build something <span class=\"gradient-text\">together.</span>",
        contactSectionDesc: "Whether you have a question, a project proposal, or just want to say hi, I'll try my best to get back to you!",
        formName: "Your Name",
        formEmail: "Your Email Address",
        formMessage: "How can I help you?",
        formSubmit: "Send Message",
        footerText: "Built with HTML, CSS & JS.",
        viewsLabel: "Total Portfolio Views 👀",
    },
    vn: {
        // Nav & hero
        navAbout: "Giới thiệu",
        navWork: "Dự án",
        navExp: "Kinh nghiệm",
        navContact: "Liên hệ",
        statusText: "Sẵn sàng cho cơ hội mới",
        heroHi: "Xin chào, tôi là",
        heroLede: "Tôi làm việc ở điểm giao giữa lập trình và tâm lý người tiêu dùng — xây dựng sản phẩm web và marketing dựa trên dữ liệu cho kỷ nguyên social commerce.",
        roles: [
            "Chuyên viên Thương mại Điện tử & Digital Marketing",
            "Lập trình viên Front-End & Flutter",
            "Nhà sáng tạo nội dung Social Commerce"
        ],
        scrollCue: "Cuộn xuống",
        musicApp: "Ứng dụng Nhạc",
        downloadCv: "Tải CV",
        contactMe: "Liên hệ",
        apiGreeting: "👋 Chào người bạn đến từ ",
        greetingFallback: "👋 Chào mừng bạn đến với portfolio của tôi!",

        // About (bento)
        aboutTitle: "Giới thiệu",
        objTitle: "Mục tiêu Nghề nghiệp",
        objText: "Là cử nhân vừa tốt nghiệp chuyên ngành Thương mại Điện tử tại UIT-VNU, tôi có niềm đam mê mãnh liệt với khía cạnh tâm lý học trên các nền tảng kỹ thuật số. Sau thời gian thực hiện các dự án thực tế với Flutter và Firebase, tôi nhận ra mình muốn tiến xa hơn việc chỉ triển khai kỹ thuật thuần túy, để thực sự hiểu rõ 'lý do' đằng sau hành vi của người dùng. Tôi đặc biệt hứng thú với việc khám phá Influencer Marketing và Social Commerce.",
        focusTitle: "Trọng tâm Chuyên môn",
        focusText: "Dựa trên nền tảng kỹ thuật sẵn có, sự tập trung của tôi nằm ở điểm giao thoa giữa Digital Marketing, tâm lý học hành vi người tiêu dùng và chiến lược kinh doanh. Tôi mong muốn khám phá cách thức tiếp thị dựa trên dữ liệu (data-driven), sức ảnh hưởng của KOL/KOC và các xu hướng Social Commerce đang tác động đến quyết định mua hàng và thúc đẩy tăng trưởng kinh doanh bền vững.",
        basedIn: "Đang sống tại",
        cityName: "TP. Hồ Chí Minh, Việt Nam",
        statProjects: "Dự án nổi bật",
        statVideos: "Video ngắn đã sản xuất",
        statIelts: "Điểm IELTS",
        statLangs: "Ngôn ngữ sử dụng",
        hobbiesTitle: "Sở thích Cá nhân",
        hobby1: "Edit Video (CapCut, Picsart)",
        hobby2: "Đam mê Game MOBA",
        hobby3: "Anime & Manga",
        hobby4: "Chiến lược Digital",
        funFactTag: "Sự thật Thú vị:",
        funFactText: "Tôi dùng rất nhiều emoji khi nhắn tin mỗi ngày :3",
        eduTitle: "Học vấn",
        uniDegree: "Cử nhân Thương mại Điện tử & Hệ thống Thông tin",
        uniName: "Trường Đại học Công nghệ Thông tin (UIT) - ĐHQG TP.HCM",
        gpaTag: "Điểm trung bình:",
        hsDegree: "Bằng Tốt nghiệp THPT",

        // Skills & certs
        toolkitEyebrow: "Kỹ năng",
        skillsTitle: "Kỹ năng & Chuyên môn",
        skillDev: "Phát triển Web/App",
        skillEcom: "Thương mại Điện tử",
        skillSoft: "Kỹ năng Mềm",
        chipML: "Học máy (ANN, Bayesian NN)",
        tickerML: "Học máy (ANN, Bayesian NN)",
        chipArch: "Kiến trúc Website",
        chipMkt: "Chiến lược Marketing",
        chipTeam: "Làm việc Nhóm",
        chipDecision: "Ra quyết định dựa trên dữ liệu",
        certTitle: "Chứng chỉ",
        certEng: "Năng lực Tiếng Anh",
        certJap: "Năng lực Tiếng Nhật",

        // Projects
        projTitle: "Dự án Nổi bật",
        featuredTag: "Nổi bật",
        viewRepo: "Mã nguồn",
        liveSite: "Xem trực tiếp",
        playGame: "Chơi ngay",
        downloadWindows: "Tải cho Windows",
        proj1Title: "Website Thương mại Điện tử Sunshade",
        proj1Text: "Đảm nhận vai trò Front-End Developer và dẫn dắt phần Keyword Planning cho nhóm 6 người. Xây dựng website và tối ưu hóa công cụ tìm kiếm sử dụng Google Search Console, GA4, Google Keyword Planner và Looker Studio.",
        proj2Title: "Social Commerce qua TikTok Live",
        proj2Text: "Sáng tạo và quản lý nội dung TikTok cho dự án Social Commerce, phân tích hiệu suất của từng video và tối ưu hóa chiến lược nội dung dựa trên dữ liệu (data insights) và mức độ tương tác của người dùng.",
        proj3Title: "Ứng dụng E-Commerce Di động",
        proj3Text: "Phát triển ứng dụng di động đa nền tảng với đầy đủ tính năng thương mại điện tử. Triển khai các tính năng như tìm kiếm sản phẩm, quản lý trạng thái, giỏ hàng và xác thực người dùng bảo mật.",
        proj4Title: "Thinking’s Music Server",
        proj4Text: "Ứng dụng web nghe nhạc trực tuyến tương thích đa nền tảng, có thư viện cá nhân, danh sách phát và điều khiển phát nhạc. Tích hợp Cloudflare R2 để lưu trữ, Appwrite để quản lý backend bảo mật, và iTunes API để truy xuất ảnh bìa album động.",
        proj5Title: "Chess Terminal (Cờ vua)",
        proj5Text: "Đấu trường cờ vua phong cách terminal với ba chế độ: đa người chơi trực tuyến thời gian thực (Appwrite xử lý ghép trận và đồng bộ ván đấu), chơi đơn với engine Stockfish chạy trong Web Worker, và hai người chơi trên cùng thiết bị. Chess.js xác thực mọi nước đi, hỗ trợ hoàn tác, xoay bàn cờ và xuất PGN.",
        proj6Title: "FrameLab",
        proj6Text: "Bộ công cụ video cho nhà sáng tạo nội dung, có cả phiên bản web và ứng dụng Windows. FrameLab hỗ trợ chỉnh màu với scope trực tiếp, đường cong màu và xuất LUT, cùng các công cụ tối ưu và kiểm tra video, tất cả chạy ngay trên máy nên video không bao giờ rời khỏi thiết bị của bạn. Bản Windows tích hợp FFmpeg gốc hỗ trợ mã hóa bằng GPU, có cửa sổ ứng dụng riêng và tự kiểm tra cập nhật. Ngoài ra còn có Patcher (thử nghiệm) chỉnh sửa container MP4 mà không mã hóa lại video, nhắm đến vấn đề nén video khi tải lên TikTok.",
        proj7Title: "PC Builder Guide",
        proj7Text: "Công cụ lên cấu hình PC song ngữ với danh mục hơn 70 linh kiện. Kiểm tra độ tương thích, ước tính công suất nguồn, gợi ý linh kiện phù hợp và lập ngân sách theo giá địa phương với bất kỳ loại tiền tệ nào. Cấu hình được lưu cục bộ và xuất ra JSON.",
        proj8Title: "ECApp: Cửa hàng Điện tử",
        proj8Text: "Cửa hàng trực tuyến song ngữ (Việt / Anh) bán PC gaming, linh kiện, laptop và điện thoại, hướng đến thị trường Việt Nam. Trang danh mục có bộ lọc, trang sản phẩm và tìm kiếm, được kiểm thử bằng unit test và end-to-end test. Đang phát triển backend PostgreSQL và triển khai production.",
        proj9Title: "League of Dodging",
        proj9Text: "Game né chiêu nhịp độ nhanh được dựng trên HTML5 Canvas. Chọn tướng Pháp sư hoặc Sát thủ và sống sót trước các đòn tấn công lâu nhất có thể bằng phản xạ của bạn.",
        proj10Title: "Website Doanh nghiệp Japan-Tech",
        proj10Text: "Xây dựng website chính thức cho Công ty TNHH Japan-Tech, đơn vị chuyển giao công nghệ Nhật Bản cho doanh nghiệp Việt Nam trong các lĩnh vực nông nghiệp tuần hoàn, xử lý môi trường và tối ưu vận hành. Gồm 5 trang, chuyển đổi ngôn ngữ Việt / Nhật / Anh, hiệu ứng cuộn, parallax và giao diện responsive.",
        proj11Title: "Video Lab",
        proj11Text: "Bộ công cụ chạy trên trình duyệt dành cho người dựng video. Video Lab phân tích nhạc để tìm điểm nhịp, rồi xuất marker sang After Effects (JSX), CapCut (SRT) hoặc file WAV đếm nhịp, kèm gợi ý phong cách edit. Các tính năng AI thử nghiệm cũng chạy ngay trên máy, không cần API trả phí: tạo phụ đề tiếng Anh tự động bằng Whisper, lồng tiếng tiếng Anh bằng Kokoro và dịch phụ đề từ tiếng Trung sang tiếng Việt.",
        proj12Title: "Mô hình dự đoán bằng học máy cho nghiên cứu công nghệ sinh học",
        proj12Text: "Xây dựng các mô hình mạng nơ-ron để dự đoán kết quả thực nghiệm trong một nghiên cứu công nghệ sinh học đang thực hiện, và so sánh với phương pháp bề mặt đáp ứng (RSM) truyền thống. Bao gồm một tập hợp (ensemble) các mạng ANN có chuẩn hóa L2 và một mạng nơ-ron Bayes để ước lượng độ bất định của dự đoán. Chi tiết được bảo mật cho đến khi công bố.",
        ongoingTag: "Đang thực hiện",
        companyTag: "Website Doanh nghiệp",
        musicWebTitle: "Trải Nghiệm Ứng Dụng Nghe Nhạc",
        musicWebDesc: "Bạn muốn xem code hoạt động thực tế? Hãy trải nghiệm nền tảng nghe nhạc trực tuyến do tôi tự xây dựng, được vận hành bởi Cloudflare R2, Appwrite và iTunes API.",
        launchPlayer: "Mở Trình Phát Nhạc",

        // Experience
        expTitle: "Kinh nghiệm Làm việc",
        jobTitle: "Trưởng nhóm Technical Marketing & Vận hành Web (Thực tập sinh)",
        jobTask1Tag: "Quản trị Hệ thống:",
        jobTask1Text: "Khởi tạo và quản lý website từ con số không sử dụng FastPanel, Cloudflare và WordPress.",
        jobTask2Tag: "Hiệu suất & SEO:",
        jobTask2Text: "Thiết lập cấu trúc trang web và bộ nhớ đệm (caching) phía máy chủ để đảm bảo tốc độ tải trang và khả năng hiển thị trên công cụ tìm kiếm đạt mức tối ưu.",
        jobTask3Tag: "Chiến lược Nội dung:",
        jobTask3Text: "Triển khai chiến lược video dạng ngắn (hơn 60 video) trên TikTok để chạy quảng cáo, giúp tăng độ nhận diện thương hiệu và tương tác.",
        job2Title: "Chuyên viên Chăm sóc Khách hàng (Expedia Flights & Activities)",
        job2Task1Tag: "Công nghệ sử dụng:",
        job2Task1Text: "Hệ thống Amadeus GDS, CRM của Expedia, Nền tảng Hỗ trợ Đa kênh, Cơ sở Kiến thức Nội bộ.",
        job2Task2Tag: "Vận hành Chuyến bay & Logistics:",
        job2Task2Text: "Thao tác trên Amadeus GDS và hệ thống Expedia để xuất vé máy bay chính xác, quản lý kho hàng đối tác và giải quyết nhanh chóng các sự cố hàng không quốc tế (IRROPS).",
        job2Task3Tag: "Quản lý Hiệu suất & SLA:",
        job2Task3Text: "Liên tục đạt các chỉ số hiệu suất BPO nghiêm ngặt (CSAT, FCR, AHT), đồng thời tuân thủ chính sách chặt chẽ để tránh các khoản phạt tài chính từ hãng hàng không (ADM).",
        job2Task4Tag: "Hành vi Người tiêu dùng & CRM:",
        job2Task4Text: "Đóng vai trò điều phối viên cho các tranh chấp du lịch toàn cầu, quan sát các điểm nghẽn thực tế của khách hàng để phân tích trải nghiệm người dùng (UX) và tỷ lệ từ bỏ nền tảng.",
        job3Title: "Lập trình viên Web & Chuyên viên Digital Marketing",
        job3Task1Tag: "Công nghệ sử dụng:",
        job3Task1Text: "HTML, JavaScript, CSS, PHP, GitHub, Google Analytics 4, Adobe Premiere Pro, CapCut, Topaz AI Upscaler, HandBrake.",
        job3Task2Tag: "Phát triển Website:",
        job3Task2Text: "Xây dựng và duy trì các trang web của công ty, xử lý lỗi bố cục, form liên hệ phía backend và triển khai mã nguồn trực tiếp qua GitHub.",
        job3Task3Tag: "Sản xuất Video:",
        job3Task3Text: "Chuẩn bị video cho website: dựng video thô bằng Premiere Pro và CapCut, nâng cấp độ phân giải các đoạn video chất lượng thấp bằng Topaz AI và nén file bằng HandBrake để trang tải nhanh.",
        job3Task4Tag: "Phân tích & Theo dõi:",
        job3Task4Text: "Cấu hình Google Analytics 4 và các sự kiện JavaScript tùy chỉnh trước khi ra mắt để theo dõi lượt xem trang, độ sâu cuộn trang và lượt gửi form.",

        // Growth & Commerce Lab
        navLab: "Lab",
        labEyebrow: "Thử nghiệm",
        labTitle: "Growth & Commerce Lab",
        labLede: "Khám phá điểm giao giữa hành vi người tiêu dùng, phân tích marketing và công nghệ qua các thử nghiệm tương tác.",
        labLive: "Đang chạy",
        labSoon: "Đang phát triển",
        labOpen: "Mở phòng lab",
        labTry: "Làm bài test",
        labCompare: "So sánh creator",
        labExp1: "Thử nghiệm 01",
        labExp2: "Thử nghiệm 02",
        labExp3: "Thử nghiệm 03",
        lab1Title: "Lập kế hoạch & Mô phỏng Chiến dịch",
        lab1Text: "Chọn loại sản phẩm và chiến lược giá, nhận đề xuất phân bổ kênh và lộ trình chiến dịch, sau đó kiểm tra chiến dịch có thực sự sinh lời hay không.",
        lab1Chip1: "Giá &amp; chiết khấu",
        lab1Chip2: "Phân bổ kênh",
        lab1Chip3: "Điểm hòa vốn",
        lab2Title: "Phòng Lab Tâm lý Giá",
        lab2Text: "Năm bài test ngẫu nhiên về hiệu ứng khung, mỏ neo giá, mồi nhử, khan hiếm và miễn phí vận chuyển. Hãy chọn, rồi khám phá nguyên lý phía sau.",
        lab3Title: "Phân tích Chiến dịch Creator",
        lab3Text: "So sánh KOL và KOC theo độ phủ, tương tác, chi phí và chi phí mỗi đơn hàng, với số liệu của chính bạn.",

        // Contact & footer
        contactSectionTitle: "Liên Hệ",
        contactHeadline: "Cùng nhau tạo nên điều <span class=\"gradient-text\">tuyệt vời.</span>",
        contactSectionDesc: "Dù bạn có câu hỏi, đề xuất dự án hay chỉ muốn kết nối, mình sẽ cố gắng phản hồi bạn sớm nhất có thể!",
        formName: "Tên của bạn",
        formEmail: "Địa chỉ Email",
        formMessage: "Mình có thể giúp gì cho bạn?",
        formSubmit: "Gửi Tin Nhắn",
        footerText: "Được xây dựng bằng HTML, CSS & JS.",
        viewsLabel: "Tổng lượt xem Portfolio 👀",
    }
};

// ==========================================
// HELPERS
// ==========================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function trackEvent(name, params) {
    if (typeof gtag === 'function') gtag('event', name, params);
}

// ==========================================
// 2. ROTATING TYPEWRITER (roles cycle per language)
// ==========================================
const typewriter = (() => {
    const el = $('#typewriter');
    let timer = null;
    let roles = [];
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
        const word = roles[roleIndex];
        if (!deleting) {
            charIndex++;
            el.textContent = word.slice(0, charIndex);
            if (charIndex === word.length) {
                deleting = true;
                timer = setTimeout(tick, 2200);
                return;
            }
            timer = setTimeout(tick, 45);
        } else {
            charIndex--;
            el.textContent = word.slice(0, charIndex);
            if (charIndex === 0) {
                deleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                timer = setTimeout(tick, 350);
                return;
            }
            timer = setTimeout(tick, 22);
        }
    }

    return {
        start(list, delay = 400) {
            clearTimeout(timer);
            roles = list;
            roleIndex = 0;
            charIndex = 0;
            deleting = false;
            if (reduceMotion) {
                el.textContent = list[0];
                return;
            }
            el.textContent = '';
            timer = setTimeout(tick, delay);
        }
    };
})();

// ==========================================
// 3. BILINGUAL TOGGLE
// ==========================================
const langToggleBtn = $('#lang-toggle');
let currentLang = localStorage.getItem('lang') === 'vn' ? 'vn' : 'en';

function setLanguage(lang, typeDelay) {
    const dict = translations[lang];
    document.documentElement.lang = lang === 'vn' ? 'vi' : 'en';
    langToggleBtn.textContent = lang === 'en' ? 'VN' : 'EN';
    langToggleBtn.setAttribute('aria-label', lang === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');

    $$('[data-i18n]').forEach(el => {
        const value = dict[el.dataset.i18n];
        if (typeof value === 'string') el.innerHTML = value; // innerHTML so icons/spans in strings render
    });

    $$('[data-i18n-placeholder]').forEach(el => {
        const value = dict[el.dataset.i18nPlaceholder];
        if (value) el.setAttribute('placeholder', value);
    });

    renderGreeting();
    typewriter.start(dict.roles, typeDelay);
}

langToggleBtn.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'vn' : 'en';
    localStorage.setItem('lang', currentLang);
    setLanguage(currentLang);
    trackEvent('language_switch', { selected_language: currentLang });
});

// ==========================================
// 4. IP GEOLOCATION GREETING (GEOJS)
// ==========================================
const greetingEl = $('#api-greeting');
let userCity = '';
let greetingState = 'pending'; // 'pending' | 'city' | 'fallback'

function renderGreeting() {
    const dict = translations[currentLang];
    if (greetingState === 'city') {
        greetingEl.textContent = dict.apiGreeting;
        const city = document.createElement('span');
        city.className = 'accent';
        city.textContent = userCity; // textContent: never inject API data as HTML
        greetingEl.append(city, '!');
    } else if (greetingState === 'fallback') {
        greetingEl.textContent = dict.greetingFallback;
    }
}

async function fetchPersonalizedGreeting() {
    try {
        const response = await fetch('https://get.geojs.io/v1/ip/geo.json');
        if (!response.ok) throw new Error('API request failed');
        const data = await response.json();
        if (!data.city) throw new Error('City not found in data');
        userCity = data.city;
        greetingState = 'city';
    } catch (error) {
        console.warn('Location API blocked. Using fallback.');
        greetingState = 'fallback';
    }
    renderGreeting();
}

// ==========================================
// 6. PERSISTENT THEME TOGGLE (circular reveal)
// ==========================================
const themeToggle = $('#theme-toggle');
const root = document.documentElement;

function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeToggle.innerHTML = theme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#07090d' : '#f4f6fb');
}

applyTheme(localStorage.getItem('theme') === 'light' ? 'light' : 'dark');

themeToggle.addEventListener('click', e => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const swap = () => {
        applyTheme(next);
        localStorage.setItem('theme', next);
    };

    if (!document.startViewTransition || reduceMotion) {
        swap();
    } else {
        const rect = themeToggle.getBoundingClientRect();
        const x = e.clientX || rect.left + rect.width / 2;
        const y = e.clientY || rect.top + rect.height / 2;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const transition = document.startViewTransition(swap);
        transition.ready.then(() => {
            root.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' }
            );
        });
    }

    trackEvent('theme_change', { selected_theme: next });
});

// ==========================================
// 7. SCROLL: PROGRESS BAR, NAV, BACK-TO-TOP, TIMELINE
// ==========================================
const progressBar = $('#scroll-progress');
const navWrap = $('.nav-wrap');
const backToTopBtn = $('.back-to-top');
const timeline = $('.timeline');
const timelineFill = $('.timeline-fill');
const timelineItems = $$('.timeline-item');
let lastScrollY = window.scrollY;
let scrollTicking = false;

function onScrollFrame() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    navWrap.classList.toggle('is-scrolled', y > 20);
    navWrap.classList.toggle('is-hidden', y > lastScrollY && y > 500);
    lastScrollY = y;

    backToTopBtn.classList.toggle('is-visible', y > 600);

    // Timeline line fills as you scroll through it; dots light up when passed
    if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const trigger = window.innerHeight * 0.6;
        const progress = Math.min(Math.max((trigger - rect.top) / rect.height, 0), 1);
        timelineFill.style.setProperty('--progress', progress.toFixed(3));
        timelineItems.forEach(item => {
            item.classList.toggle('lit', item.getBoundingClientRect().top + 40 < trigger);
        });
    }

    scrollTicking = false;
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        requestAnimationFrame(onScrollFrame);
        scrollTicking = true;
    }
}, { passive: true });

// Highlight the nav link of the section in view
const navLinks = $$('.nav-links a');
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
}, { rootMargin: '-45% 0px -50% 0px' });
['about', 'projects', 'experience', 'lab', 'contact'].forEach(id => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
});

// ==========================================
// 8. SCROLL REVEAL (with stagger) + COUNT-UP
// ==========================================
$$('[data-stagger]').forEach(group => {
    $$(':scope > .reveal', group).forEach((el, i) => el.style.setProperty('--i', i));
});

const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in');
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
$$('.reveal').forEach(el => revealObserver.observe(el));

function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) {
        el.textContent = target.toFixed(decimals);
        return;
    }
    const duration = 1600;
    const start = performance.now();
    const step = now => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
        el.textContent = (target * eased).toFixed(decimals);
        if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

const countObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            countUp(entry.target);
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => countObserver.observe(el));

// ==========================================
// 9. POINTER EFFECTS (desktop only)
//    spotlight cards · 3D tilt · magnetic buttons · cursor glow
// ==========================================
if (finePointer && !reduceMotion) {
    // Spotlight: glow follows the cursor inside each card
    $$('.spotlight').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    // 3D tilt on project cards
    $$('.tilt').forEach(card => {
        const maxTilt = card.classList.contains('featured') ? 4 : 7;
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            card.classList.add('is-tilting');
            card.style.transform = `rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => {
            card.classList.remove('is-tilting');
            card.style.transform = '';
        });
    });

    // Magnetic buttons
    $$('.magnetic').forEach(btn => {
        btn.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    // Cursor glow with smooth easing
    const glow = $('.cursor-glow');
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, glowRunning = false;
    const glowLoop = () => {
        gx += (tx - gx) * 0.12;
        gy += (ty - gy) * 0.12;
        glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
        if (Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5) {
            requestAnimationFrame(glowLoop);
        } else {
            glowRunning = false;
        }
    };
    window.addEventListener('pointermove', e => {
        tx = e.clientX;
        ty = e.clientY;
        glow.classList.add('is-active');
        if (!glowRunning) {
            glowRunning = true;
            requestAnimationFrame(glowLoop);
        }
    }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('is-active'));
}

// ==========================================
// 10. LIVE LOCAL CLOCK (Ho Chi Minh City)
// ==========================================
const clockEl = $('#local-time');
const clockFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
});
function updateClock() { clockEl.textContent = clockFmt.format(new Date()); }
updateClock();
setInterval(updateClock, 1000);

// ==========================================
// 11. LIGHTBOX
// ==========================================
const modal = $('#certModal');
const modalImg = $('#fullCertImage');
let lastFocused = null;

function openLightbox(src, alt) {
    lastFocused = document.activeElement;
    modalImg.src = src;
    modalImg.alt = alt || '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    $('.close-modal', modal).focus();
}

function closeLightbox() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
}

$$('.cert-image-container').forEach(btn => {
    const img = $('img', btn);
    btn.addEventListener('click', () => openLightbox(img.src, img.alt));
});
modal.addEventListener('click', closeLightbox);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// ==========================================
// INITIALIZATION
// ==========================================
setLanguage(currentLang, 1100); // first run waits for the hero intro
onScrollFrame();
fetchPersonalizedGreeting();

// Kick off the hero intro on the next frame so the CSS animation runs
requestAnimationFrame(() => document.body.classList.add('is-loaded'));
