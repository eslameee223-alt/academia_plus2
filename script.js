(function ($) {
    'use strict';
  
    $(function () {
  
      // ---------- INIT AOS ----------
      if (window.AOS) {
        AOS.init({ duration: 900, once: true });
      }
  
      // ---------- Helpers ----------
      function progKey(courseId) {
        return 'ap_progress_' + courseId;
      }
  
      // يحاول العثور على course id من العنصر أو الأجداد
      function getCourseId($el) {
        if (!$el || !$el.length) return null;
        var $col = $el.closest('[data-course-id]');
        if ($col.length) {
          var id = $col.attr('data-course-id') || $col.data('course-id');
          if (id) return String(id);
        }
        // بعض البطاقات قد تحمل data-course على زر أو بطاقة داخلية
        var $btn = $el.closest('[data-course]');
        if ($btn.length) {
          var bid = $btn.attr('data-course') || $btn.data('course');
          if (bid) return String(bid);
        }
        return null;
      }
  
      // يحدّث شارات المستويات على الكروت من localStorage
      function refreshCourseBadges() {
        $('[data-course-id]').each(function () {
          var $col = $(this);
          var id = $col.attr('data-course-id') || $col.data('course-id');
          if (!id) return;
          var prog = parseInt(localStorage.getItem(progKey(id)) || '0', 10);
          prog = isNaN(prog) ? 0 : Math.max(0, Math.min(2, prog));
          var levelNames = ['مبتدئ', 'متوسط', 'متقدم'];
          var $badge = $col.find('.badge').first();
          if (!$badge.length) {
            // حاول إيجاد بادج داخل الكارد
            $badge = $col.find('.card .badge').first();
          }
          if ($badge.length) {
            $badge.text(levelNames[prog] || 'مبتدئ')
              .removeClass('bg-success bg-primary bg-warning text-dark')
              .addClass(prog === 0 ? 'bg-success' : (prog === 1 ? 'bg-primary' : 'bg-warning text-dark'));
          }
        });
  
        // تحديث أيضاً بطاقات عامة (إن وُجدت دون data-course-id)
        $('.course-card').each(function () {
          var $card = $(this);
          var cid = getCourseId($card);
          if (!cid) return;
          var prog = parseInt(localStorage.getItem(progKey(cid)) || '0', 10);
          prog = isNaN(prog) ? 0 : Math.max(0, Math.min(2, prog));
          var levelNames = ['مبتدئ', 'متوسط', 'متقدم'];
          var $badge = $card.find('.badge').first();
          if ($badge.length) {
            $badge.text(levelNames[prog] || 'مبتدئ')
              .removeClass('bg-success bg-primary bg-warning text-dark')
              .addClass(prog === 0 ? 'bg-success' : (prog === 1 ? 'bg-primary' : 'bg-warning text-dark'));
          }
        });
      }
  
      // ---------- NAV SMOOTH ----------
      $(document).on('click', 'a.nav-link', function (e) {
        var href = $(this).attr('href') || '';
        if (href.indexOf('#') === 0) {
          e.preventDefault();
          var $target = $(href);
          if ($target.length) {
            var top = $target.offset().top - 70;
            $('html, body').animate({ scrollTop: top }, 600);
          }
        }
      });
  
      // ---------- NAV SHADOW ON SCROLL ----------
      function handleNavScroll() {
        if ($(window).scrollTop() > 30) $('.navbar').addClass('scrolled');
        else $('.navbar').removeClass('scrolled');
      }
      $(window).on('scroll resize', handleNavScroll);
      handleNavScroll();
  
      // ---------- SEARCH (highlights results) ----------
      $('#searchForm').on('submit', function (e) {
        e.preventDefault();
        var q = ($('#searchInput').val() || '').trim().toLowerCase();
        if (!q) {
          alert('اكتب كلمة للبحث');
          return;
        }
  
        // نظف أي تمييز سابق
        $('.course-card').removeClass('search-match');
  
        var matches = [];
        $('.card.course-card').each(function () {
          var $card = $(this);
          var title = ($card.find('.card-title').text() || '').trim().toLowerCase();
          if (title.indexOf(q) !== -1) {
            matches.push(title);
            $card.addClass('search-match'); // يمكن الاستفادة بالـ CSS لإبراز
          }
        });
  
        if (matches.length) {
          // اسكرول لأول نتيجة وابرزها
          var $first = $('.course-card.search-match').first();
          if ($first.length) {
            var top = $first.offset().top - 80;
            $('html,body').animate({ scrollTop: top }, 500);
          }
        } else {
          alert('لم نجد كورسات مطابقة لبحثك.');
        }
      });
  
      // ---------- QUIZ DATA ----------
      var quizzes = {
        'html-css': [
          { q: 'ما العنصر المستخدم لعرض عنوان رئيسي في HTML؟', options: ['<h1>', '<p>', '<div>'], a: 0 },
          { q: 'أي خاصية CSS تغير لون الخلفية؟', options: ['color', 'background-color', 'font-color'], a: 1 },
          { q: 'ما نوع الملف الذي يحتوي على CSS عادةً؟', options: ['.js', '.css', '.html'], a: 1 }
        ],
        'javascript': [
          { q: 'أي كلمة مفتاحية تعلن عن متغير؟', options: ['var/let/const', 'func', 'def'], a: 0 },
          { q: 'ما نوع القيمة التي تمثل عدم وجود قيمة؟', options: ['NaN', 'null', 'undefined'], a: 1 },
          { q: 'أي طريقة تضيف عنصر للمصفوفة؟', options: ['push()', 'pop()', 'slice()'], a: 0 }
        ],
        'python': [
          { q: 'ما هي طريقة تعريف دالة في بايثون؟', options: ['function', 'def', 'fn'], a: 1 },
          { q: 'ما نوع البيانات لتمثيل سلسلة نصية؟', options: ['str', 'int', 'bool'], a: 0 },
          { q: 'أين يُستخدم indent (المسافة البادئة)؟', options: ['تنسيق الكود في بايثون', 'تعليق', 'استيراد مكتبات'], a: 0 }
        ],
        'react': [
          { q: 'ما هو JSX؟', options: ['لغة جديدة', 'امتداد لجاڤاسكربت يشبه HTML', 'قاعدة بيانات'], a: 1 },
          { q: 'أداة لإدارة الحالة في React؟', options: ['useState', 'setState', 'getState'], a: 0 },
          { q: 'ماذا يعيد component؟', options: ['DOM element', 'String فقط', 'لا شيء'], a: 0 }
        ],
        'nodejs': [
          { q: 'Node.js مبني على أي محرك؟', options: ['V8', 'SpiderMonkey', 'Chakra'], a: 0 },
          { q: 'أشهر إطار لبناء APIs؟', options: ['Express', 'Django', 'Laravel'], a: 0 },
          { q: 'ما نوع JS في Node؟', options: ['Server-side', 'Browser-only', 'Database'], a: 0 }
        ],
        'php': [
          { q: 'لغة PHP تستخدم عادة في؟', options: ['Frontend', 'Backend', 'Mobile'], a: 1 },
          { q: 'امتداد ملفات PHP هو؟', options: ['.php', '.html', '.js'], a: 0 },
          { q: 'Laravel إطار مبني على؟', options: ['PHP', 'Python', 'Ruby'], a: 0 }
        ],
        'flutter': [
          { q: 'لغة Flutter الأساسية؟', options: ['Dart', 'Kotlin', 'Swift'], a: 0 },
          { q: 'Flutter لتطوير؟', options: ['ويب فقط', 'موبايل فقط', 'موبايل وويب'], a: 2 },
          { q: 'مكتبة واجهة Flutter تسمى؟', options: ['Widgets', 'Components', 'Views'], a: 0 }
        ],
        'cplus': [
          { q: 'C++ لغة؟', options: ['إجرائية فقط', 'شيئية', 'قاعدة بيانات'], a: 1 },
          { q: 'أي امتداد لملف C++؟', options: ['.cpp', '.py', '.java'], a: 0 },
          { q: 'تستخدم C++ كثيرا في؟', options: ['تطبيقات النظام والألعاب', 'التصميم الجرافيكي فقط', 'التسويق'], a: 0 }
        ]
      };
  
      // ---------- OPEN QUIZ MODAL ----------
      var currentQuizCourse = null;
      var quizModalEl = document.getElementById('levelQuizModal');
      var quizModal = quizModalEl ? new bootstrap.Modal(quizModalEl) : null;
  
      $(document).on('click', '.btn-quiz', function (e) {
        e.preventDefault();
        var $btn = $(this);
        currentQuizCourse = $btn.data('course') || getCourseId($btn);
        var courseTitle = $btn.closest('.card').find('.card-title').text().trim() || 'الكورس';
        $('#modalCourseTitle').text(courseTitle);
  
        var qs = quizzes[currentQuizCourse] || quizzes['html-css'];
        var $container = $('#quizQuestions').empty();
  
        qs.forEach(function (item, idx) {
          var idPrefix = 'q' + idx;
          var html = $('<div/>').addClass('single-q').append(
            $('<div/>').addClass('mb-2').html('<strong>س' + (idx + 1) + '.</strong> ' + item.q)
          );
          item.options.forEach(function (opt, iOpt) {
            var inputId = idPrefix + 'o' + iOpt;
            var $wrap = $('<div/>').addClass('form-check');
            var $input = $('<input/>', {
              class: 'form-check-input',
              type: 'radio',
              name: idPrefix,
              id: inputId,
              value: String(iOpt),
              required: true
            });
            var $label = $('<label/>', {
              class: 'form-check-label',
              for: inputId,
              text: opt
            });
            $wrap.append($input).append($label);
            html.append($wrap);
          });
          $container.append(html);
        });
  
        // reset and show modal
        $('#quizResult').addClass('d-none');
        $('#quizArea').removeClass('d-none');
        $('#quizForm')[0].reset();
        if (quizModal) quizModal.show();
      });
  
      // ---------- SUBMIT QUIZ ----------
      $('#quizForm').on('submit', function (e) {
        e.preventDefault();
        if (!currentQuizCourse) return;
  
        var qs = quizzes[currentQuizCourse] || quizzes['html-css'];
        var correct = 0;
        qs.forEach(function (item, idx) {
          var val = $('input[name="q' + idx + '"]:checked').val();
          if (typeof val !== 'undefined' && parseInt(val, 10) === item.a) {
            correct++;
          }
        });
  
        var percent = Math.round((correct / qs.length) * 100);
        var resultText = '';
        var note = '';
  
        if (percent >= 70) {
          resultText = 'ممتاز! نجحت في الاختبار بنسبة ' + percent + '%';
          note = 'تم فتح مستوى أعلى في هذا الكورس. يمكنك اختيار البدء من المستوى التالي.';
          var key = progKey(currentQuizCourse);
          var prev = parseInt(localStorage.getItem(key) || '0', 10) || 0;
          var newVal = Math.min(2, prev + 1); // نرتقي مستوى واحد عند النجاح
          localStorage.setItem(key, String(newVal));
        } else {
          resultText = 'للأسف لم تجتاز الاختبار (' + percent + '%).';
          note = 'ننصح بالبدء من المستوى المبتدئ ومراجعة الدروس ثم إعادة المحاولة.';
        }
  
        $('#quizArea').addClass('d-none');
        $('#quizResultText').text(resultText);
        $('#quizResultNote').text(note);
        $('#quizResult').removeClass('d-none');
  
        // تحديث البادجات
        refreshCourseBadges();
      });
  
      // ---------- LEVEL SELECT (modal dynamic) ----------
      $(document).on('click', '.btn-level', function (e) {
        e.preventDefault();
        var courseId = $(this).data('course') || getCourseId($(this));
        if (!courseId) {
          alert('تعذر تحديد الكورس.');
          return;
        }
        var key = progKey(courseId);
        var prog = parseInt(localStorage.getItem(key) || '0', 10) || 0;
        prog = Math.max(0, Math.min(2, prog));
        var levelNames = ['مبتدئ', 'متوسط', 'متقدم'];
  
        // تأكد من إزالة أي مودال قديم بنفس id
        $('#chooseLevelModal').remove();
  
        var $list = $('<div/>').addClass('list-group');
        levelNames.forEach(function (lvl, idx) {
          var disabled = idx > prog;
          var $btn = $('<button/>', {
            class: 'list-group-item list-group-item-action level-start-btn',
            'data-course': courseId,
            'data-level': idx,
            text: lvl + (disabled ? ' (مغلق — اختبر لفتحه)' : '')
          });
          if (disabled) {
            $btn.addClass('disabled').attr('disabled', 'disabled').attr('aria-disabled', 'true');
          }
          $list.append($btn);
        });
  
        var modalHtml = '\
          <div class="modal fade" id="chooseLevelModal" tabindex="-1" aria-hidden="true">\
            <div class="modal-dialog modal-dialog-centered">\
              <div class="modal-content">\
                <div class="modal-header">\
                  <h5 class="modal-title">اختر مستوى البدء</h5>\
                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="إغلاق"></button>\
                </div>\
                <div class="modal-body"></div>\
              </div>\
            </div>\
          </div>';
        $('body').append(modalHtml);
        $('#chooseLevelModal .modal-body').append($list);
  
        var chooseModalEl = document.getElementById('chooseLevelModal');
        var chooseModal = new bootstrap.Modal(chooseModalEl);
        chooseModal.show();
  
        // bind click handlers for choices
        $('#chooseLevelModal').on('click', '.level-start-btn', function () {
          var course = $(this).data('course');
          var level = parseInt($(this).data('level'), 10);
          var levelName = ['مبتدئ', 'متوسط', 'متقدم'][level] || 'مبتدئ';
          alert('تم اختيار البدء في مستوى: ' + levelName + ' لكورس ' + course);
          // مثال: هنا يمكن توجيه المستخدم لصفحة الكورس أو فتح دروس المستوى
          chooseModal.hide();
        });
  
        // تنظيف المودال بعد الإغلاق
        $(chooseModalEl).on('hidden.bs.modal', function () {
          $(this).remove();
        });
      });
  
      // ---------- refresh on load ----------
      refreshCourseBadges();
  
      // ---------- support chat demo ----------
      $('#openSupportChat').on('click', function (e) {
        e.preventDefault();
        alert('ميزة التواصل المباشر تجريبية — راسل support@academiaplus.com أو اترك رسالة عبر البريد.');
      });
  
      // ---------- refresh AOS after modals (fix animations) ----------
      $('#levelQuizModal').on('hidden.bs.modal', function () {
        if (window.AOS && AOS.refresh) AOS.refresh();
      });
  
      // small accessibility: allow enter key on course card to open quiz / level if buttons present
      $(document).on('keypress', '.course-card', function (e) {
        if (e.key === 'Enter' || e.keyCode === 13) {
          var $btn = $(this).find('.btn-quiz, .btn-level').first();
          if ($btn && $btn.length) $btn.trigger('click');
        }
      });
  
      // end ready
    });
  
  })(jQuery);


  // فورم تواصل معنا
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
  
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
  
    if (name && email && message) {
      alert('شكرا على رسالتك سيتم التواصل معك فى اسرع وقت ')
      this.reset();
    } else {
      alert("من فضلك املأ جميع الحقول قبل الإرسال ⚠");
    }
  });


  // Initialize AOS animation
AOS.init({
  duration: 1000,
  once: true,
});




