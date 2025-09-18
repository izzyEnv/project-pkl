import { checkTransactionStatus, idr } from "/asset/js/function.js";

const getId = (id) => document.getElementById(id);

const bankPayment = ["bcava", "briva", "mandiriva", "bniva", "permatava"];

// fungsi menampilkan qrcode
function showQRCode(container, qrValue) {
  container.innerHTML = "";
  new QRCode(container, {
    text: qrValue,
    width: 260,
    height: 260,
    colorDark: "#000000",
    colorLight: "rgba(101, 43, 43, 0)",
    correctLevel: QRCode.CorrectLevel.L,
    margin: 2,
  });
  const qrImage = container.querySelector("img");
  if (qrImage) qrImage.style.background = "transparent";
}
// tampilan link pembayaran
function showPaymentLink(data, dataTrx) {
  const paymentLink =
    data.actions?.mobile_deeplink_checkout_url ||
    data.actions?.mobile_web_checkout_url ||
    data.keterangan ||
    "";

  if (paymentLink) {
    const linkElement = getId("pembayaran");
    const bgLink = getId("bg-link");
    const textbayar = getId("text-bayar");
    linkElement.disabled;
    linkElement.textContent = paymentLink;
    linkElement.href = paymentLink;
    paymentLink
      ? bgLink.classList.add("bg-sky-700", "no-underline")
      : bgLink.classList.remove("bg-slate-800");

    getId("text-bayar").textContent =
      "Silahkan Lakukan Pembayaran Dengan Link:";
    if (
      dataTrx.payment_method_code === "alfamart" ||
      dataTrx.payment_method_code === "indomaret"
    ) {
      textbayar.textContent = "";
      linkElement.style.pointerEvents = "none";
      linkElement.setAttribute("aria-disabled", "true");
      linkElement.addEventListener("click", function (e) {
        e.preventDefault();
      });
    }

    // tampilkan bank pembayaran
    const bankCode = dataTrx.payment_code;
    const code = getId("codeva");
    if (bankPayment.includes(dataTrx.payment_method_code)) {
      textbayar.textContent =
        "Silahkan Lakukan Pembayaran dengan Kode Virtual Account:";
      code.textContent = `kode virtual account: ${bankCode}`;
      linkElement.style.pointerEvents = "none";
      linkElement.setAttribute("aria-disabled", "true");
      linkElement.addEventListener("click", function (e) {
        e.preventDefault();
      });
    } else {
      code.textContent = "";
    }
  }
}

// render data pembayaran
async function renderPaymentData() {
  try {
    const data = JSON.parse(localStorage.getItem("trx"));
    const dataTrx = await checkTransactionStatus();

    // Jika transaksi sudah sukses, tampilkan popup sukses.
    if (dataTrx.status === "success") {
      showPaymentSuccess();
      return;
    }

    getId("id").textContent = dataTrx.merchant_ref;
    getId("paymentMethod").textContent =
      data.payment_method || dataTrx.payment_method_code;
    getId("Method").textContent = dataTrx.payment_method_code;
    getId("netAmount").textContent = idr(dataTrx.net_amount);
    getId("adminFee").textContent = idr(dataTrx.fee_admin);
    getId("totalAmount").textContent = idr(data.total_amount);
    getId("paymentAmount").textContent = idr(dataTrx.total_amount);
    getId("status").textContent = dataTrx.status;

    const container = getId("qrcode");
    container.innerHTML = "";
    const linkElement = getId("pembayaran");

    if (data.payment_method === "qris" && data.payment_code) {
      showQRCode(container, data.payment_code);
      linkElement.style.pointerEvents = "none";
      linkElement.setAttribute("aria-disabled", "true");
      linkElement.addEventListener("click", function (e) {
        e.preventDefault();
      });
    } else {
      showPaymentLink(data, dataTrx);
    }
  } catch (err) {
    console.error("Failed to render payment data:", err);
  }
}

// popup sukses pembayaran
function showPaymentSuccess() {
  const overlay = getId("popupOverlay");
  const container = getId("popupContainer");
  const spinner = getId("spinner");
  const successIcon = getId("successIcon");
  const title = getId("title");
  const message = getId("message");
  const backBtn = getId("backBtn");

  // Open overlay smoothly using is-open flag
  overlay.classList.remove("hidden");
  overlay.classList.add("flex", "is-open");
  container.classList.add("is-open");

  // Initial states
  spinner.classList.remove("hidden");
  successIcon.classList.add("opacity-0");
  title.classList.add("opacity-0");
  message.classList.add("opacity-0");
  backBtn.classList.add("opacity-0");

  // After container enters, reveal success elements sequentially
  setTimeout(() => {
    // Hide spinner
    spinner.classList.add("hidden");

    // Show success icon
    successIcon.classList.remove("opacity-0");

    setTimeout(() => {
      title.classList.remove("opacity-0");
      setTimeout(() => {
        message.classList.remove("opacity-0");
        setTimeout(() => {
          backBtn.classList.remove("opacity-0");
        }, 150);
      }, 150);
    }, 150);
  }, 250);
}

const dataTrx = await checkTransactionStatus();

getId("payButton").addEventListener("click", async function () {
  // Tampilkan popup sukses segera saat tombol bisa ditekan
 
  try {
    const status = dataTrx.status;

    if (status !== "success") {
      this.disabled = true;
      this.textContent = "Tunggu Transaksi Selesai";
      this.classList.add(
        "opacity-60",
        "pointer-events-none",
        "cursor-not-allowed",
      );
      this.classList.remove(
        "hover:from-pink-400",
        "hover:to-red-400",
        "hover:shadow-2xl",
        "hover:scale-105",
      );
    } else if (status === "success") {
      const card = document.querySelector(".receipt-card");
      card.classList.add("fade-out");
      this.disabled = false;
      this.textContent = "Lanjutkan Pembayaran";
      this.classList.remove(
        "opacity-60",
        "pointer-events-none",
        "cursor-not-allowed",
      );
      this.classList.add(
        "hover:from-pink-400",
        "hover:to-red-400",
        "hover:shadow-2xl",
        "hover:scale-105",
      );
      showPaymentSuccess();
    }
  } catch (err) {
    console.error("Failed to check payment status:", err);
  }
});

// pop up untuk ke history
getId("backBtn").addEventListener("click", function (e) {
  e.preventDefault();
  // Close overlay smoothly
  const overlay = getId("popupOverlay");
  const container = getId("popupContainer");
  container.classList.remove("is-open");
  overlay.classList.remove("is-open");
  setTimeout(() => {
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
  }, 360);
  document.querySelector(".receipt-card").classList.add("fade-out");

  window.location.href = "history.html";
});

window.addEventListener("DOMContentLoaded", renderPaymentData);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderPaymentData();
});

let paymentInterval = null;

  paymentInterval = setInterval(async () => {
    renderPaymentData();
  }, 3000);