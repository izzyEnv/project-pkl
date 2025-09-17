import {
  checkTransactionStatus,
  dataUser,
  idr,
  addUser,
  setting,
  ensureUserForTransaction,
} from "/asset/js/function.js";
const getId = (id) => document.getElementById(id);
const dataTrx = await checkTransactionStatus();

const price = parseInt(dataTrx.net_amount);
console.log(price);

// Pilih profil dengan harga tertinggi yang masih lebih kecil dari harga
// ambil hanya profil yang harganya terjangkau
//   urutkan dari harga terbesar ke terkecil
//  ambil nama profil teratas ( yang masih lebih kecil dari harga)
//jika tidak ada yang cocok, hasilkan null

const selectedProfile =
  setting.filter((s) => price >= s.price).sort((a, b) => b.price - a.price)[0]
    ?.name ?? null;

const profiles = selectedProfile;
console.log("Selected profile:", profiles);

let user = "-";
let pass = "-";

// pastikan user dibuat hanya sekali  untuk setiap transaksi
(async () => {
  try {
    const userData = await ensureUserForTransaction(dataTrx, profiles);
    if (userData && userData.name && userData.password) {
      user = userData.name;
      pass = userData.password;
      updateUserDisplay(user, pass);
      console.log("User ensured for transaction:", user, pass);
    }
  } catch (e) {
    console.error("Error ensuring user for transaction:", e);
  }
})();

// Fungsi untuk update tampilan user
function updateUserDisplay(username, password) {
  const usernameEl = getId("username");
  const passwordEl = getId("password");

  if (usernameEl) usernameEl.textContent = username;
  if (passwordEl) passwordEl.textContent = password;
}

// Coba pulihkan data user dari localStorage saat halaman dimuat
function restoreUserData() {
  const ref = dataTrx?.reference;
  if (!ref) return;

  // Cek apakah ada data user yang tersimpan
  const userDataKey = `userData:${ref}`;
  const storedUserData = localStorage.getItem(userDataKey);

  if (storedUserData) {
    try {
      const userData = JSON.parse(storedUserData);

      // Cek apakah data masih valid (kurang dari 24 jam)
      const isDataValid = Date.now() - userData.timestamp < 12 * 60 * 60 * 1000;

      if (isDataValid && userData.name && userData.password) {
        user = userData.name;
        pass = userData.password;

        // Update UI
        updateUserDisplay(user, pass);
        return true;
      } else {
        // Data sudah expired, hapus dari localStorage
        localStorage.removeItem(userDataKey);
        console.log("Stored user data expired, removed from localStorage");
      }
    } catch (error) {
      console.error("Error parsing stored user data:", error);
      localStorage.removeItem(userDataKey);
    }
  }

  return false;
}
// Jalankan restore saat halaman dimuat
restoreUserData();

// tampilkan data
getId("profile").textContent = profiles;
getId("id").textContent = dataTrx.merchant_ref;
getId("nominalBayar").textContent = idr(dataTrx.net_amount);
getId("fee").textContent = idr(dataTrx.fee_admin);
getId("totalBayar").textContent = idr(dataTrx.total_amount);

// Popup keluar saat tombol kembali ditekan
getId("backButton").addEventListener("click", function (e) {
  e.preventDefault();
  const modal = getId("confirmModal");
  modal.classList.add("show-modal");
});

// Tombol batal: tutup popup
getId("cancelButton").addEventListener("click", function () {
  const modal = getId("confirmModal");
  modal.classList.remove("show-modal");
});

// Tombol ok: redirect ke login.html
getId("okButton").addEventListener("click", function () {
  window.location.href = "login.html";
});
