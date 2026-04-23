(function() {
  showStorageMode();

  const total = document.getElementById('metricTotal');
  const solved = document.getElementById('metricSolved');
  const open = document.getElementById('metricOpen');
  const rejected = document.getElementById('metricRejected');
  const byTypeBody = document.getElementById('byTypeBody');
  const emptyBox = document.getElementById('statsEmpty');

  let statusChart;
  let typeChart;

  issuesRef.orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
    const items = snapshot.docs.map(normalizeIssue).filter(isProjectIssue);
    render(items);
  }, (error) => {
    console.error(error);
    emptyBox.style.display = 'block';
    emptyBox.textContent = 'تعذر تحميل الإحصائيات من Firebase.';
  });

  function render(items) {
    total.textContent = items.length;
    solved.textContent = items.filter(i => i.status === 'تم الحل').length;
    rejected.textContent = items.filter(i => i.status === 'مرفوض').length;
    open.textContent = items.filter(i => i.status !== 'تم الحل').length;

    emptyBox.style.display = items.length ? 'none' : 'block';

    const statusCounts = {
      'جديد': 0,
      'قيد المعالجة': 0,
      'تم الحل': 0,
      'مرفوض': 0
    };

    const typeCounts = {};

    items.forEach((item) => {
      statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
      typeCounts[item.issueType] = (typeCounts[item.issueType] || 0) + 1;
    });

    byTypeBody.innerHTML = Object.keys(typeCounts).length
      ? Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).map(([type, count]) => {
          const solvedForType = items.filter(i => i.issueType === type && i.status === 'تم الحل').length;
          const unsolvedForType = items.filter(i => i.issueType === type && i.status !== 'تم الحل').length;
          return `<tr><td>${type}</td><td>${count}</td><td>${solvedForType}</td><td>${unsolvedForType}</td></tr>`;
        }).join('')
      : '<tr><td colspan="4" class="empty">لا توجد بيانات بعد.</td></tr>';

    drawStatusChart(statusCounts);
    drawTypeChart(typeCounts);
  }

  function drawStatusChart(counts) {
    const ctx = document.getElementById('statusChart');
    if (statusChart) statusChart.destroy();
    statusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(counts),
        datasets: [{ data: Object.values(counts) }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }

  function drawTypeChart(counts) {
    const ctx = document.getElementById('typeChart');
    if (typeChart) typeChart.destroy();
    typeChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(counts),
        datasets: [{ data: Object.values(counts) }]
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
        plugins: { legend: { display: false } }
      }
    });
  }
})();
