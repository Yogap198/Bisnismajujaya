// Firebase Config Placeholder
const firebaseConfig = 
  apiKey: "AIzaSyCoJviNkJJLePitPX3GLYAxgn2SjRaUnMg",
  authDomain: "maju-jaya-418b6.firebaseapp.com",
  projectId: "maju-jaya-418b6",
  storageBucket: "maju-jaya-418b6.firebasestorage.app",
  messagingSenderId: "263041607266",
  appId: "1:263041607266:web:c55bc83f11a5c09bb0133b",
};

// Init Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

let currentUser = null;

// Auth Elements
const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const logoutBtn = document.getElementById("logoutBtn");

document.getElementById("loginBtn").onclick = () => {
  auth.signInWithEmailAndPassword(
    document.getElementById("email").value,
    document.getElementById("password").value
  ).catch(alert);
};

document.getElementById("registerBtn").onclick = () => {
  auth.createUserWithEmailAndPassword(
    document.getElementById("email").value,
    document.getElementById("password").value
  ).catch(alert);
};

logoutBtn.onclick = () => auth.signOut();

auth.onAuthStateChanged(user => {
  if (user) {
    currentUser = user;
    authSection.style.display = "none";
    appSection.style.display = "block";
    logoutBtn.style.display = "inline-block";
    loadTransactions();
  } else {
    currentUser = null;
    authSection.style.display = "block";
    appSection.style.display = "none";
    logoutBtn.style.display = "none";
  }
});

// Add Transaction
document.getElementById("addTransactionBtn").onclick = () => {
  const type = document.getElementById("type").value;
  const desc = document.getElementById("desc").value;
  const amount = document.getElementById("amount").value;

  if (!desc || !amount) return alert("Lengkapi semua data!");

  const newRef = db.ref("transactions").push();
  newRef.set({
    uid: currentUser.uid,
    date: new Date().toLocaleString(),
    type,
    desc,
    amount: parseInt(amount)
  });

  document.getElementById("desc").value = "";
  document.getElementById("amount").value = "";
};

// Load Transactions Realtime
function loadTransactions() {
  const tbody = document.querySelector("#transactionTable tbody");
  db.ref("transactions").on("value", snapshot => {
    tbody.innerHTML = "";
    snapshot.forEach(child => {
      const t = child.val();
      if (t.uid === currentUser.uid) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${t.date}</td>
          <td>${t.type}</td>
          <td>${t.desc}</td>
          <td>Rp ${t.amount.toLocaleString()}</td>
          <td>
            <button onclick="generateInvoice('${child.key}')">Invoice</button>
            <button style="background:green;" onclick="shareWhatsApp('${child.key}')">WA</button>
          </td>
        `;
        tbody.appendChild(tr);
      }
    });
  });
}

// Generate Invoice
function generateInvoice(id) {
  db.ref("transactions/" + id).once("value").then(snap => {
    const t = snap.val();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text("MAJU JAYA", 14, 20);
    doc.text(`Invoice`, 14, 30);
    doc.text(`Tanggal: ${t.date}`, 14, 40);
    doc.text(`Jenis: ${t.type}`, 14, 50);
    doc.text(`Deskripsi: ${t.desc}`, 14, 60);
    doc.text(`Jumlah: Rp ${t.amount.toLocaleString()}`, 14, 70);
    doc.save(`Invoice-${t.date}.pdf`);
  });
}

// Share WhatsApp
function shareWhatsApp(id) {
  db.ref("transactions/" + id).once("value").then(snap => {
    const t = snap.val();
    const message = `Halo, ini detail transaksi:\nTanggal: ${t.date}\nJenis: ${t.type}\nDeskripsi: ${t.desc}\nJumlah: Rp ${t.amount.toLocaleString()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  });
}