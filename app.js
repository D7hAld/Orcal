document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    let state = {
        isLoggedIn: false,
        currentUser: null,
        courses: [],
        videos: [],
        currentAdminTab: 'courses'
    };

    // --- DOM ELEMENTS ---
    const welcomeScreen = document.getElementById('welcomeScreen');
    const mainHeader = document.getElementById('mainHeader');
    const mainContent = document.getElementById('mainContent');
    const sections = document.querySelectorAll('.section');
    const authModal = document.getElementById('authModal');
    const videoModal = document.getElementById('videoModal');
    const verificationModal = document.getElementById('verificationModal');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authError = document.getElementById('authError');
    const logoutButton = document.getElementById('logoutButton');
    const adminNavLink = document.getElementById('adminNav');
    const coursesDetailContainer = document.getElementById('coursesDetailContainer');
    const videoTutorials = document.getElementById('videoTutorials');
    const adminPanel = document.getElementById('adminPanel');

    // --- DEFAULT DATA ---
    const defaultCourses = [
        {
            id: 1, 
            title: 'أساسيات كالي لينكس', 
            icon: 'fab fa-linux',
            description: 'تعلم أساسيات تثبيت واستخدام نظام كالي لينكس للأمن السيبراني.',
            details: `
                <h4>نظرة عامة شاملة</h4>
                <p>كالي لينكس هو توزيعة لينكس مصممة خصيصاً لاختبار الاختراق والتحليل الأمني. تأتي محملة بأكثر من 600 أداة أمنية متقدمة.</p>
                <h4>محاور الكورس</h4>
                <ul>
                    <li>تثبيت كالي على الأجهزة الافتراضية (VirtualBox/VMware)</li>
                    <li>فهم بنية النظام وأدوات التحديث (apt update & upgrade)</li>
                    <li>أوامر الطرفية الأساسية وإدارة الملفات</li>
                    <li>إعداد شبكة VPN وأدوات الحماية</li>
                    <li>تخصيص بيئة العمل وأدوات التطوير</li>
                </ul>
            `
        },
        {
            id: 2, 
            title: 'الهندسة العكسية المتقدمة', 
            icon: 'fas fa-microchip',
            description: 'تحليل البرامج والملفات التنفيذية لفهم طريقة عملها واكتشاف نقاط ضعفها.',
            details: `
                <h4>ما هي الهندسة العكسية؟</h4>
                <p>الهندسة العكسية هي عملية تفكيك وتحليل نظام أو برنامج لفهم مكوناته وطريقة عمله.</p>
                <h4>الأدوات المستخدمة</h4>
                <ul>
                    <li>IDA Pro للتحليل المتقدم</li>
                    <li>Ghidra من NSA</li>
                    <li>x64dbg للتشخيص</li>
                    <li>Wireshark لتحليل الشبكة</li>
                </ul>
            `
        },
        {
            id: 3, 
            title: 'أمان الشبكات والاختراق', 
            icon: 'fas fa-network-wired',
            description: 'تعلم تقنيات اختراق الشبكات السلكية واللاسلكية وكيفية تأمينها.',
            details: `
                <h4>أساسيات أمان الشبكات</h4>
                <p>يركز هذا الكورس على اكتشاف واستغلال نقاط الضعف في البنية التحتية للشبكات.</p>
                <h4>الأدوات المستخدمة</h4>
                <ul>
                    <li>Nmap لفحص الشبكات</li>
                    <li>Aircrack-ng للواي فاي</li>
                    <li>Burp Suite لتطبيقات الويب</li>
                </ul>
            `
        }
    ];

    const defaultVideos = [
        {
            id: 1,
            title: 'شرح الهندسة العكسية',
            description: 'تعلم أساسيات الهندسة العكسية وتحليل البرمجيات خطوة بخطوة',
            icon: 'fas fa-microchip',
            videoId: 'dQw4w9WgXcQ', // مثال - استبدل بالفيديو الحقيقي
            duration: '45:30'
        },
        {
            id: 2,
            title: 'أساسيات الشبكات وبروتوكولاتها',
            description: 'فهم عميق لبروتوكولات الشبكة وطرق تحليلها',
            icon: 'fas fa-network-wired',
            videoId: 'dQw4w9WgXcQ',
            duration: '38:15'
        },
        {
            id: 3,
            title: 'مقدمة في Metasploit Framework',
            description: 'تعلم استخدام أقوى أداة في اختبار الاختراق',
            icon: 'fas fa-bomb',
            videoId: 'dQw4w9WgXcQ',
            duration: '52:20'
        },
        {
            id: 4,
            title: 'تأمين نظام كالي لينكس',
            description: 'طرق تأمين وحماية نظام كالي من التهديدات',
            icon: 'fas fa-shield-alt',
            videoId: 'dQw4w9WgXcQ',
            duration: '29:45'
        }
    ];

    function loadState() {
        const storedCourses = localStorage.getItem('orcal_courses');
        state.courses = storedCourses ? JSON.parse(storedCourses) : defaultCourses;
        
        const storedVideos = localStorage.getItem('orcal_videos');
        state.videos = storedVideos ? JSON.parse(storedVideos) : defaultVideos;
        
        const storedUser = localStorage.getItem('orcal_currentUser');
        if (storedUser) {
            state.currentUser = JSON.parse(storedUser);
            state.isLoggedIn = true;
        }
    }

    function saveState() {
        localStorage.setItem('orcal_courses', JSON.stringify(state.courses));
        localStorage.setItem('orcal_videos', JSON.stringify(state.videos));
        if (state.currentUser) {
            localStorage.setItem('orcal_currentUser', JSON.stringify(state.currentUser));
        } else {
            localStorage.removeItem('orcal_currentUser');
        }
        updateUI();
    }

    // --- UI & RENDERING FUNCTIONS ---
    function updateUI() {
        if (state.isLoggedIn) {
            welcomeScreen.classList.add('hidden');
            mainHeader.classList.add('visible');
            mainContent.classList.add('visible');
            logoutButton.style.display = 'inline-flex';
            if (state.currentUser?.role === 'admin') {
                adminNavLink.style.display = 'block';
            }
        } else {
            welcomeScreen.classList.remove('hidden');
            mainHeader.classList.remove('visible');
            mainContent.classList.remove('visible');
            logoutButton.style.display = 'none';
            adminNavLink.style.display = 'none';
        }
        renderCourses();
        renderVideos();
        renderAdminPanel();
    }

    function renderCourses() {
        coursesDetailContainer.innerHTML = '';
        if (!state.isLoggedIn) {
            coursesDetailContainer.innerHTML = `
                <div class="access-denied" style="grid-column: 1/-1; text-align: center; padding: 3rem; background: var(--card-bg); border-radius: 15px;">
                    <i class="fas fa-lock" style="font-size: 3rem; color: var(--primary-red); margin-bottom: 1rem;"></i>
                    <h3>يجب تسجيل الدخول لعرض الكورسات</h3>
                </div>
            `;
            return;
        }
        state.courses.forEach(course => {
            const courseEl = document.createElement('div');
            courseEl.className = 'course-card';
            courseEl.innerHTML = `
                <i class="${course.icon}"></i>
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <div class="course-details">${course.details}</div>
            `;
            coursesDetailContainer.appendChild(courseEl);
        });
    }

    function renderVideos() {
        videoTutorials.innerHTML = '';
        if (!state.isLoggedIn) {
            videoTutorials.innerHTML = `
                <div class="access-denied" style="grid-column: 1/-1; text-align: center; padding: 3rem; background: var(--card-bg); border-radius: 15px;">
                    <i class="fas fa-lock" style="font-size: 3rem; color: var(--primary-red); margin-bottom: 1rem;"></i>
                    <h3>يجب تسجيل الدخول لمشاهدة الشروحات</h3>
                </div>
            `;
            return;
        }
        state.videos.forEach(video => {
            const videoEl = document.createElement('div');
            videoEl.className = 'video-card';
            videoEl.innerHTML = `
                <i class="${video.icon}"></i>
                <h3>${video.title}</h3>
                <p>${video.description}</p>
                <div style="color: var(--text-secondary); font-size: 0.9rem; margin: 1rem 0;">
                    <i class="fas fa-clock"></i> ${video.duration}
                </div>
                <button class="play-btn" onclick="openVideo(${video.id})">
                    <i class="fas fa-play"></i> مشاهدة الشرح
                </button>
            `;
            videoTutorials.appendChild(videoEl);
        });
    }

    window.openVideo = (videoId) => {
        const video = state.videos.find(v => v.id === videoId);
        if (video) {
            document.getElementById('videoTitle').textContent = video.title;
            document.getElementById('videoDescription').textContent = video.description;
            document.getElementById('videoFrame').src = `https://www.youtube.com/embed/${video.videoId}?autoplay=1`;
            videoModal.classList.add('show');
        }
    };

    window.closeVideoModal = () => {
        videoModal.classList.remove('show');
        document.getElementById('videoFrame').src = '';
    };

    // --- ADMIN PANEL ---
    window.showAdminTab = (tab) => {
        state.currentAdminTab = tab;
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[onclick="showAdminTab('${tab}')"]`).classList.add('active');
        renderAdminPanel();
    };

    function renderAdminPanel() {
        if (!state.isLoggedIn || state.currentUser?.role !== 'admin') {
            adminPanel.innerHTML = `
                <div class="access-denied" style="text-align: center; padding: 3rem;">
                    <i class="fas fa-user-secret" style="font-size: 3rem; color: var(--primary-red); margin-bottom: 1rem;"></i>
                    <h3>وصول خاص بالمشرفين</h3>
                </div>
            `;
            return;
        }

        if (state.currentAdminTab === 'courses') {
            renderCoursesAdmin();
        } else if (state.currentAdminTab === 'videos') {
            renderVideosAdmin();
        }
    }

    function renderCoursesAdmin() {
        adminPanel.innerHTML = `
            <div class="admin-form">
                <h3>إضافة / تعديل كورس</h3>
                <form id="courseForm">
                    <input type="hidden" id="courseId">
                    <div class="form-group">
                        <label>عنوان الكورس</label>
                        <input type="text" id="courseTitle" required>
                    </div>
                    <div class="form-group">
                        <label>الوصف القصير</label>
                        <input type="text" id="courseDescription" required>
                    </div>
                    <div class="form-group">
                        <label>أيقونة (Font Awesome)</label>
                        <input type="text" id="courseIcon" required placeholder="مثال: fas fa-code">
                    </div>
                    <div class="form-group">
                        <label>التفاصيل (HTML)</label>
                        <textarea id="courseDetails" rows="8" required></textarea>
                    </div>
                    <button type="submit" class="submit-btn">حفظ الكورس</button>
                </form>
            </div>
            <h3>الكورسات الحالية</h3>
            <div class="admin-courses-list" id="adminCoursesList"></div>
        `;
        
        renderAdminCourseList();
        document.getElementById('courseForm').addEventListener('submit', handleSaveCourse);
    }

    function renderVideosAdmin() {
        adminPanel.innerHTML = `
            <div class="admin-form">
                <h3>إضافة / تعديل فيديو</h3>
                <form id="videoForm">
                    <input type="hidden" id="videoId">
                    <div class="form-group">
                        <label>عنوان الفيديو</label>
                        <input type="text" id="videoTitle" required>
                    </div>
                    <div class="form-group">
                        <label>الوصف</label>
                        <textarea id="videoDescription" rows="3" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>أيقونة (Font Awesome)</label>
                        <input type="text" id="videoIcon" required placeholder="مثال: fas fa-microchip">
                    </div>
                    <div class="form-group">
                        <label>معرف الفيديو على YouTube</label>
                        <input type="text" id="videoVideoId" required placeholder="dQw4w9WgXcQ">
                    </div>
                    <div class="form-group">
                        <label>مدة الفيديو</label>
                        <input type="text" id="videoDuration" required placeholder="45:30">
                    </div>
                    <button type="submit" class="submit-btn">حفظ الفيديو</button>
                </form>
            </div>
            <h3>الفيديوهات الحالية</h3>
            <div class="admin-courses-list" id="adminVideosList"></div>
        `;
        
        renderAdminVideoList();
        document.getElementById('videoForm').addEventListener('submit', handleSaveVideo);
    }

    function renderAdminCourseList() {
        const listContainer = document.getElementById('adminCoursesList');
        if (!listContainer) return;
        
        listContainer.innerHTML = '';
        state.courses.forEach(course => {
            const item = document.createElement('div');
            item.className = 'admin-course-item';
            item.innerHTML = `
                <div>
                    <h4>${course.title}</h4>
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">${course.description.substring(0, 100)}...</p>
                </div>
                <div class="actions">
                    <button class="edit-btn" onclick="editCourse(${course.id})"><i class="fas fa-edit"></i> تعديل</button>
                    <button class="delete-btn" onclick="deleteCourse(${course.id})"><i class="fas fa-trash"></i> حذف</button>
                </div>
            `;
            listContainer.appendChild(item);
        });
    }

    function renderAdminVideoList() {
        const listContainer = document.getElementById('adminVideosList');
        if (!listContainer) return;
        
        listContainer.innerHTML = '';
        state.videos.forEach(video => {
            const item = document.createElement('div');
            item.className = 'admin-course-item';
            item.innerHTML = `
                <div>
                    <h4>${video.title}</h4>
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">${video.description.substring(0, 100)}...</p>
                    <small style="color: var(--text-secondary);">المدة: ${video.duration}</small>
                </div>
                <div class="actions">
                    <button class="edit-btn" onclick="editVideo(${video.id})"><i class="fas fa-edit"></i> تعديل</button>
                    <button class="delete-btn" onclick="deleteVideo(${video.id})"><i class="fas fa-trash"></i> حذف</button>
                </div>
            `;
            listContainer.appendChild(item);
        });
    }

    // --- CRUD FUNCTIONS ---
    function handleSaveCourse(e) {
        e.preventDefault();
        const id = document.getElementById('courseId').value;
        const newCourse = {
            id: id ? parseInt(id) : Date.now(),
            title: document.getElementById('courseTitle').value,
            description: document.getElementById('courseDescription').value,
            icon: document.getElementById('courseIcon').value,
            details: document.getElementById('courseDetails').value
        };

        if (id) {
            state.courses = state.courses.map(c => c.id === newCourse.id ? newCourse : c);
        } else {
            state.courses.push(newCourse);
        }
        
        saveState();
        e.target.reset();
        document.getElementById('courseId').value = '';
        renderAdminCourseList();
    }

    function handleSaveVideo(e) {
        e.preventDefault();
        const id = document.getElementById('videoId').value;
        const newVideo = {
            id: id ? parseInt(id) : Date.now(),
            title: document.getElementById('videoTitle').value,
            description: document.getElementById('videoDescription').value,
            icon: document.getElementById('videoIcon').value,
            videoId: document.getElementById('videoVideoId').value,
            duration: document.getElementById('videoDuration').value
        };

        if (id) {
            state.videos = state.videos.map(v => v.id === newVideo.id ? newVideo : v);
        } else {
            state.videos.push(newVideo);
        }
        
        saveState();
        e.target.reset();
        document.getElementById('videoId').value = '';
        renderAdminVideoList();
    }

    window.editCourse = (id) => {
        const course = state.courses.find(c => c.id === id);
        if (course) {
            document.getElementById('courseId').value = course.id;
            document.getElementById('courseTitle').value = course.title;
            document.getElementById('courseDescription').value = course.description;
            document.getElementById('courseIcon').value = course.icon;
            document.getElementById('courseDetails').value = course.details;
        }
    };

    window.deleteCourse = (id) => {
        if (confirm('هل أنت متأكد من حذف هذا الكورس؟')) {
            state.courses = state.courses.filter(c => c.id !== id);
            saveState();
            renderAdminCourseList();
        }
    };

    window.editVideo = (id) => {
        const video = state.videos.find(v => v.id === id);
        if (video) {
            document.getElementById('videoId').value = video.id;
            document.getElementById('videoTitle').value = video.title;
            document.getElementById('videoDescription').value = video.description;
            document.getElementById('videoIcon').value = video.icon;
            document.getElementById('videoVideoId').value = video.videoId;
            document.getElementById('videoDuration').value = video.duration;
        }
    };

    window.deleteVideo = (id) => {
        if (confirm('هل أنت متأكد من حذف هذا الفيديو؟')) {
            state.videos = state.videos.filter(v => v.id !== id);
            saveState();
            renderAdminVideoList();
        }
    };

    // --- AUTHENTICATION ---
    window.showAuthModal = (mode) => {
        authModal.classList.add('show');
        switchAuthForm(mode);
    };

    window.closeAuthModal = () => {
        authModal.classList.remove('show');
    };

    window.switchAuthForm = (mode) => {
        authError.textContent = '';
        if (mode === 'login') {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        } else {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        }
    };

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        if (username === 'Orcal Admin' && password === 'Orcal123') {
            state.isLoggedIn = true;
            state.currentUser = { username: 'Orcal Admin', role: 'admin' };
            saveState();
            closeAuthModal();
            return;
        }
        
        if (username && password) {
            state.isLoggedIn = true;
            state.currentUser = { username, role: 'user' };
            saveState();
            closeAuthModal();
        } else {
            authError.textContent = 'بيانات الدخول غير صحيحة.';
        }
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        
        if (username && email) {
            closeAuthModal();
            verificationModal.classList.add('show');
        } else {
            authError.textContent = 'يرجى ملء جميع الحقول.';
        }
    });

    window.activateAccount = () => {
        const username = document.getElementById('registerUsername').value;
        state.isLoggedIn = true;
        state.currentUser = { username, role: 'user' };
        saveState();
        verificationModal.classList.remove('show');
    };

    window.logout = () => {
        state.isLoggedIn = false;
        state.currentUser = null;
        saveState();
    };

    // --- NAVIGATION ---
    window.showSection = (id) => {
        sections.forEach(s => s.classList.remove('active'));
        document.getElementById(id)?.classList.add('active');
        
        if (id === 'courses') {
            renderCourses();
        } else if (id === 'admin') {
            renderAdminPanel();
        }
    };

    // --- ANIMATIONS ---
    const typingText = "learn --ethical-hacking --penetration-testing";
    let i = 0;
    function typeWriter() {
        if (i < typingText.length) {
            document.getElementById("typing-command").innerHTML += typingText.charAt(i);
            i++;
            setTimeout(typeWriter, 80);
        }
    }

    // --- STARTUP ---
    loadState();
    updateUI();
    typeWriter();
    if(state.isLoggedIn) showSection('home');
});