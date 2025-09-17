// Import fungsi loadVoucherData
import { loadVoucherData } from "./voucher.js";

const getId = (id) => document.getElementById(id);
const formLogin = getId("form-login");
const formMember = getId("form-member");
const formVoucher = getId("form-voucher");
const inputPassword = getId("input-password");
const inputUsername = getId("username");
const listVoucher = getId("list-voucher");

// Radio button tabs
const tabMember = getId("tab-member");
const tabVoucher = getId("tab-voucher");
const tabPaket = getId("tab-paket");
const btnLanjut = getId("lanjut");
const btnBatal = getId("batal");
const popupPembayaran = getId("popup-pembayaran");
const popupKonfirmasi = getId("confirmModal");
const cancelButton = getId("cancelButton");
const okButton = getId("okButton");

// Event listeners untuk radio button tabs
tabMember.addEventListener("change", function () {
  if (tabMember.checked) {
    formMember.style.display = "block";
    formVoucher.style.display = "none";
    formLogin.style.display = "block";
    listVoucher.style.display = "none";
  }
});

tabVoucher.addEventListener("change", function () {
  if (tabVoucher.checked) {
    formMember.style.display = "none";
    formVoucher.style.display = "block";
    formLogin.style.display = "block";
    listVoucher.style.display = "none";
  }
});



tabPaket.addEventListener("change", async function () {
  if (tabPaket.checked) {
    formLogin.style.display = "none";
    listVoucher.style.display = "flex";
    listVoucher.classList.remove("hidden");
       getId("judul-voucher").classList.remove("hidden");
    // Tampilkan loading state
    const loadingEl = getId("voucher-loading");
    const contentEl = getId("voucher-content");
    
    if (loadingEl && contentEl) {
      loadingEl.classList.remove("hidden");
      contentEl.classList.add("hidden");
      
      try {
        // Load voucher data secara lazy
        await loadVoucherData();
        
        // Sembunyikan loading, tampilkan content
        loadingEl.classList.add("hidden");
        contentEl.classList.remove("hidden");
      } catch (error) {
        console.error("Error loading voucher data:", error);
        // Tampilkan error state
        loadingEl.innerHTML = `
          <div class="text-center py-8">
            <svg class="mx-auto h-12 w-12 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p class="text-white font-medium">Gagal memuat paket voucher</p>
            <button onclick="location.reload()" class="mt-2 text-sm text-white underline hover:no-underline">
              Coba lagi
            </button>
          </div>
        `;
      }
    }
  }
});

// Initialize: sembunyikan list voucher saat halaman dimuat
listVoucher.style.display = "none";

// fungsi darkmode

const darkToggle = getId("dark-toggle");
const html = document.querySelector("html");
darkToggle.addEventListener("click", function () {
  if (darkToggle.checked) {
    html.classList.add("dark");
    localStorage.theme = "dark";
  } else {
    html.classList.remove("dark");
    localStorage.theme = "light";
  }
});

// show popup pembayaran
btnBatal.addEventListener("click", () => {
  popupPembayaran.classList.add("hidden");
  // Reset input nomor HP dan radio button saat popup ditutup
  const inputHp = getId("input-hp");
  const payMethodRadios = document.querySelectorAll('input[name="payMethod"]');
  if (inputHp) inputHp.value = "";
  payMethodRadios.forEach((radio) => (radio.checked = false));
  if (typeof validateForm === "function") validateForm();
});


// show popup konfirmasi
cancelButton.addEventListener("click", () => {
  popupKonfirmasi.classList.remove("show-modal");
});
btnLanjut.addEventListener("click", () => {
  popupKonfirmasi.classList.add("show-modal");
});

// --- Validasi tombol "Lanjutkan Pembayaran" dan input nomor HP ---
const inputHp = getId("input-hp");
const payMethodRadios = document.querySelectorAll('input[name="payMethod"]');
const hpError = getId("hpError");

// Batasi input hanya angka dan maksimal 15 digit
inputHp.addEventListener("input", function (e) {
  // Hapus semua karakter non-angka
  this.value = this.value.replace(/[^0-9]/g, "");
  // Batasi panjang maksimal 15 digit
  if (this.value.length > 15) {
    this.value = this.value.slice(0, 15);
  }
  validateForm();
});

function validateForm() {
  const hpValue = inputHp.value.trim();
  const hpFilled = hpValue.length > 0;
  const methodSelected = Array.from(payMethodRadios).some(
    (radio) => radio.checked,
  );
  const hpValid = hpFilled && hpValue.length >= 10 && hpValue.length <= 15; // min 10 digit, max 15

  // Tampilkan pesan error jika tidak valid
  if (!hpFilled) {
    hpError.classList.remove("hidden");
    hpError.textContent = "Nomor HP harus diisi!";
  } else if (!hpValid) {
    hpError.classList.remove("hidden");
    hpError.textContent = "Nomor HP minimal 10-15 digit angka!";
  } else {
    hpError.classList.add("hidden");
    hpError.textContent = "";
  }

  btnLanjut.disabled = !(hpValid && methodSelected);
}

// Event: pilih metode pembayaran
payMethodRadios.forEach((radio) => {
  radio.addEventListener("change", validateForm);
});

// Inisialisasi saat halaman dimuat
validateForm();


window.paymentWarningConfig = window.paymentWarningConfig || {
  minPrice: 9000,
  groups: [
    {
      radios: ["m-alfamart", "m-indomaret"],
      warns: ["warn-alfamart", "warn-indomaret"],
    },
    {
      radios: ["m-bca", "m-bri", "m-mandiri", "m-bni"],
      warns: ["warn-bca", "warn-bri", "warn-mandiri", "warn-bni"],
    },
  ],
  warningText: window.paymentWarningText || "Minimal Transaksi Rp 10.000",
};

function updatePaymentWarning() {
  const price = window.price ? parseInt(window.price) : 0;
  const config = window.paymentWarningConfig;
  const minPrice = config.minPrice;
  const warningText = config.warningText;
  // Loop semua group metode pembayaran
  config.groups.forEach((group) => {
    group.radios.forEach((radioId, i) => {
      const radio = getId(radioId);
      const warnSpan = getId(group.warns[i]);
      if (!radio || !warnSpan) return;
      // Reset warning dan enable radio
      warnSpan.classList.add("hidden");
      radio.disabled = false;
      // Jika harga < minPrice, tampilkan warning dan disable radio
      if (price < minPrice) {
        radio.checked = false;
        radio.disabled = true;
        warnSpan.textContent = warningText;
        warnSpan.classList.remove("hidden");
      }
    });
  });
  // Validasi form agar tombol lanjut disable jika tidak ada metode pembayaran yang bisa dipilih
  if (typeof validateForm === "function") validateForm();
}

// Jalankan saat harga berubah
window.addEventListener("pricechange", updatePaymentWarning);

// Jalankan warning saat popup pembayaran dibuka
popupPembayaran.addEventListener("transitionend", function () {
  if (!popupPembayaran.classList.contains("hidden")) {
    updatePaymentWarning();
  }
});

// Untuk mengubah config secara dinamis:
// window.paymentWarningConfig = {
//   minPrice: 20000,
//   groups: [ ... ],
//   warningText: 'Minimal pembayaran Rp 20.000 untuk metode ini'
// }
