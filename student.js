(function() {
  showStorageMode();

  const issueCards = Array.from(document.querySelectorAll('.issue-card'));
  const issueInput = document.getElementById('issueType');
  const routeBox = document.getElementById('routeBox');
  const form = document.getElementById('studentForm');
  const result = document.getElementById('result');

  issueCards.forEach((card) => {
    card.addEventListener('click', () => {
      issueCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const value = card.dataset.value;
      issueInput.value = value;
      routeBox.textContent = APP_CONFIG.routes[value] || 'المرشد الطلابي';
    });
  });

  form.addEventListener('reset', () => {
    setTimeout(() => {
      issueCards.forEach(c => c.classList.remove('selected'));
      issueInput.value = '';
      routeBox.textContent = 'تظهر تلقائيًا بعد اختيار نوع المشكلة';
      paint('جاهز لاستقبال مشكلة جديدة.', 'info');
    }, 0);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const studentId = document.getElementById('studentId').value.trim();
    const studentName = document.getElementById('studentName').value.trim();
    const issueType = issueInput.value.trim();
    const details = document.getElementById('details').value.trim();
    const priority = document.getElementById('priority').value;

    if (!/^\d{6,12}$/.test(studentId)) {
      paint('أدخلي رقمًا جامعيًا صحيحًا من 6 إلى 12 رقمًا.', 'error');
      return;
    }
    if (!issueType) {
      paint('اختاري نوع المشكلة أولًا.', 'error');
      return;
    }
    if (!details) {
      paint('اكتبي وصف المشكلة.', 'error');
      return;
    }

    const payload = {
      referenceNumber: createRef(),
      studentId,
      studentName: studentName || 'غير مذكور',
      issueType,
      details,
      department: APP_CONFIG.routes[issueType] || 'المرشد الطلابي',
      priority,
      status: 'جديد',
      createdAt: Date.now(),
      handledBy: '',
      decisionNote: ''
    };

    try {
      await issuesRef.add(payload);
      paint(`تم إرسال المشكلة بنجاح. الرقم المرجعي: ${payload.referenceNumber}. الجهة المحول إليها: ${payload.department}.`, 'success');
      form.reset();
    } catch (err) {
      console.error(err);
      paint('حدث خطأ أثناء الإرسال. تأكدي من اتصال الإنترنت وقواعد Firestore.', 'error');
    }
  });

  function paint(message, type) {
    result.className = `status-note ${type}`;
    result.innerHTML = `<strong>${type === 'success' ? 'نجاح' : type === 'error' ? 'تنبيه' : 'معلومة'}</strong><br>${message}`;
  }

  function createRef() {
    const part = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `BC-${Date.now().toString().slice(-6)}-${part}`;
  }
})();
