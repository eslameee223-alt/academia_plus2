// -------------------- تسجيل الدخول و إنشاء الحساب --------------------
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');

if (registerForm) {
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const specialty = document.getElementById('specialty').value;

    localStorage.setItem('instructor', JSON.stringify({ name, email, password, specialty }));
    alert('تم إنشاء الحساب بنجاح!');
    window.location.href = 'instructor-login.html';
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const savedData = JSON.parse(localStorage.getItem('instructor'));

    if (savedData && savedData.email === email && savedData.password === password) {
      localStorage.setItem('loggedInInstructor', savedData.name);
      window.location.href = 'instructor-dashboard.html';
    } else {
      alert('بيانات الدخول غير صحيحة');
    }
  });
}

// -------------------- الداشبورد --------------------
const sidebarItems = document.querySelectorAll('.sidebar li[data-section]');
const sections = document.querySelectorAll('.section');
const instructorName = document.getElementById('instructorName');
const logoutBtn = document.getElementById('logout');
const courseForm = document.getElementById('courseForm');
const courseList = document.getElementById('courseList');
const courseCount = document.getElementById('courseCount');

if (instructorName) {
  const loggedName = localStorage.getItem('loggedInInstructor');
  instructorName.textContent = loggedName ? loggedName : 'مدرب';
}

// التنقل بين الأقسام
sidebarItems.forEach((item) => {
  item.addEventListener('click', () => {
    sidebarItems.forEach((el) => el.classList.remove('active'));
    sections.forEach((sec) => sec.classList.remove('active'));

    item.classList.add('active');
    document.getElementById(item.dataset.section).classList.add('active');
  });
});

// تسجيل الخروج
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('loggedInInstructor');
    window.location.href = 'instructor-login.html';
  });
}

// -------------------- إدارة الكورسات --------------------
function loadCourses() {
  const savedCourses = JSON.parse(localStorage.getItem('courses')) || [];
  courseList.innerHTML = '';
  if (savedCourses.length === 0) {
    courseList.innerHTML = '<p>لم تقم بإضافة أي كورسات بعد.</p>';
  } else {
    savedCourses.forEach((course, index) => {
      const div = document.createElement('div');
      div.classList.add('course-card');
      div.innerHTML = `
        <div class="course-actions">
          <button onclick="editCourse(${index})">✏</button>
          <button onclick="deleteCourse(${index})">🗑</button>
        </div>
        <h3>${course.title}</h3>
        <p>${course.desc}</p>
        <small>⏱ المدة: ${course.duration}</small><br>
        <small>💰 السعر: ${course.price || 'مجاني'}</small>
      `;
      courseList.appendChild(div);
    });
  }
  courseCount.textContent = savedCourses.length;
}

if (courseForm) {
  courseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('courseTitle').value;
    const desc = document.getElementById('courseDesc').value;
    const duration = document.getElementById('courseDuration').value;
    const price = document.getElementById('coursePrice').value;

    const newCourse = { title, desc, duration, price };
    const savedCourses = JSON.parse(localStorage.getItem('courses')) || [];
    savedCourses.push(newCourse);
    localStorage.setItem('courses', JSON.stringify(savedCourses));

    alert('✅ تم إضافة الكورس بنجاح');
    document.getElementById('courseForm').reset();
    loadCourses();
  });
}

// تعديل الكورس
function editCourse(index) {
  const savedCourses = JSON.parse(localStorage.getItem('courses')) || [];
  const course = savedCourses[index];
  const newTitle = prompt("تعديل اسم الكورس:", course.title);
  const newDesc = prompt("تعديل الوصف:", course.desc);
  const newDuration = prompt("تعديل المدة:", course.duration);
  const newPrice = prompt("تعديل السعر:", course.price);

  if (newTitle && newDesc && newDuration) {
    savedCourses[index] = {
      title: newTitle,
      desc: newDesc,
      duration: newDuration,
      price: newPrice
    };
    localStorage.setItem('courses', JSON.stringify(savedCourses));
    loadCourses();
  }
}

// حذف الكورس
function deleteCourse(index) {
  if (confirm('هل أنت متأكد من حذف هذا الكورس؟')) {
    const savedCourses = JSON.parse(localStorage.getItem('courses')) || [];
    savedCourses.splice(index, 1);
    localStorage.setItem('courses', JSON.stringify(savedCourses));
    loadCourses();
  }
}

// تحميل الكورسات عند فتح الصفحة
if (courseList) loadCourses();