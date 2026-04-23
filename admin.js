(function() {
  showStorageMode();

  const tbody = document.getElementById('issuesBody');
  const statusFilter = document.getElementById('statusFilter');
  const typeFilter = document.getElementById('typeFilter');
  const searchInput = document.getElementById('searchInput');
  const totalCount = document.getElementById('totalCount');
  const solvedCount = document.getElementById('solvedCount');
  const pendingCount = document.getElementById('pendingCount');
  const rejectedCount = document.getElementById('rejectedCount');
  const emptyBox = document.getElementById('emptyBox');

  issueTypeList.forEach((type) => {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type;
    typeFilter.appendChild(option);
  });

  let allItems = [];

  issuesRef.orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
    allItems = snapshot.docs.map(normalizeIssue).filter(isProjectIssue);
    render();
  }, (error) => {
    console.error(error);
    emptyBox.style.display = 'block';
    emptyBox.textContent = 'تعذر قراءة البيانات من Firebase. تأكد من قواعد Firestore.';
  });

  [statusFilter, typeFilter, searchInput].forEach((el) => el.addEventListener('input', render));

  tbody.addEventListener('change', async (e) => {
    if (!e.target.matches('.status-select')) return;
    const docId = e.target.dataset.id;
    const value = e.target.value;
    try {
      await issuesRef.doc(docId).update({ status: value });
    } catch (err) {
      console.error(err);
      alert('تعذر تحديث الحالة.');
    }
  });

  tbody.addEventListener('click', async (e) => {
    const button = e.target.closest('button[data-action="resolve"]');
    if (!button) return;
    const docId = button.dataset.id;
    try {
      await issuesRef.doc(docId).update({ status: 'تم الحل' });
    } catch (err) {
      console.error(err);
      alert('تعذر تحديث الحالة.');
    }
  });

  function render() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = allItems.filter((item) => {
      const statusOk = !statusFilter.value || item.status === statusFilter.value;
      const typeOk = !typeFilter.value || item.issueType === typeFilter.value;
      const text = [item.referenceNumber, item.studentId, item.studentName, item.issueType, item.details].join(' ').toLowerCase();
      const searchOk = !query || text.includes(query);
      return statusOk && typeOk && searchOk;
    });

    totalCount.textContent = allItems.length;
    solvedCount.textContent = allItems.filter(i => i.status === 'تم الحل').length;
    rejectedCount.textContent = allItems.filter(i => i.status === 'مرفوض').length;
    pendingCount.textContent = allItems.filter(i => i.status !== 'تم الحل').length;

    tbody.innerHTML = '';
    emptyBox.style.display = filtered.length ? 'none' : 'block';

    filtered.forEach((item) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${item.referenceNumber}</td>
        <td>${item.studentId}<br><small>${item.studentName}</small></td>
        <td>${item.issueType}<br><small>${item.department}</small></td>
        <td>${item.details}</td>
        <td><span class="status-pill ${statusClassMap[item.status] || 'status-new'}">${item.status}</span></td>
        <td>${formatDate(item.createdAt)}</td>
        <td>
          <div class="row-actions">
            <select class="status-select" data-id="${item.docId}">
              ${APP_CONFIG.statuses.map(status => `<option value="${status}" ${status === item.status ? 'selected' : ''}>${status}</option>`).join('')}
            </select>
            <button type="button" data-action="resolve" data-id="${item.docId}">تعيين كمحلول</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
})();
