window.APP_CONFIG = {
  collectionName: "studentIssues",
  routes: {
    "مشكلة البريد الإلكتروني الجامعي": "المرشد الطلابي / الدعم التقني",
    "مشكلة الرقم الجامعي": "المرشد الطلابي / القبول والتسجيل",
    "مشكلة البلاك بورد": "المرشد الطلابي / التعليم الإلكتروني",
    "مشكلة البوابة الطلابية": "المرشد الطلابي / الدعم التقني",
    "مشكلة التسجيل الأكاديمي": "المرشد الطلابي / القبول والتسجيل",
    "مشكلة أخرى": "المرشد الطلابي"
  },
  statuses: ["جديد", "قيد المعالجة", "تم الحل", "مرفوض"]
};

const firebaseConfig = {
  apiKey: "AIzaSyDtXKsZsFF9L5V2--iC2srzFHNykU2BHtg",
  authDomain: "studentscomplainscenter.firebaseapp.com",
  projectId: "studentscomplainscenter",
  storageBucket: "studentscomplainscenter.firebasestorage.app",
  messagingSenderId: "80038575689",
  appId: "1:80038575689:web:9517016b0941cbe09e0998"
};

firebase.initializeApp(firebaseConfig);
window.db = firebase.firestore();
window.issuesRef = window.db.collection(window.APP_CONFIG.collectionName);

window.statusClassMap = {
  "جديد": "status-new",
  "قيد المعالجة": "status-processing",
  "تم الحل": "status-solved",
  "مرفوض": "status-rejected"
};

window.issueTypeList = Object.keys(window.APP_CONFIG.routes);

window.formatDate = function(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("ar-SA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
};

window.showStorageMode = function() {
  document.querySelectorAll("[data-storage-mode]").forEach((el) => {
    el.textContent = "وضع التخزين: Firebase Cloud Firestore";
  });
};

window.normalizeIssue = function(doc) {
  const data = typeof doc.data === "function" ? doc.data() : doc;
  return {
    docId: doc.id || data.docId || "",
    referenceNumber: data.referenceNumber || "-",
    studentId: data.studentId || "",
    studentName: data.studentName || "غير مذكور",
    issueType: data.issueType || "",
    details: data.details || "",
    department: data.department || "",
    status: data.status || "جديد",
    priority: data.priority || "عادية",
    createdAt: data.createdAt || Date.now(),
    handledBy: data.handledBy || "",
    decisionNote: data.decisionNote || ""
  };
};

window.isProjectIssue = function(item) {
  return !!(item && item.studentId && item.issueType);
};
