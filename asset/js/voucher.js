import {
  dataProfile,
  createTransaction,
  getCustomerPhone,
  setting,
} from "/asset/js/function.js";

// Fungsi untuk load voucher data
export async function loadVoucherData() {
  try {

    // // test Delay 5 detik sebelum melanjutkan
    // await new Promise(resolve => setTimeout(resolve, 5000));

    // ambil nomor customer
    getCustomerPhone();
    
    // ambil data profile
    const profile = await dataProfile();

    // mapping profile
    const profilesMap = {};
    profile.forEach((item) => {
      profilesMap[item.name] = item;
    });

    // list data voucher
    const voucherList = setting;

    let voucherHTML = ` <div class="relative w-full">
    <button id="voucher-prev" class="absolute -left-12 z-10 bg-white/80  hover:bg-fuchsia-200 dark:hover:bg-cyan-300 text-fuchsia-700 rounded-full p-2 shadow transition-all duration-200 top-30 -tra
    nslate-y-1/2">
        <!-- Icon panah kiri -->
        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
      <section id="voucher-scroll" class="flex overflow-x-auto overflow-y-hidden scrollbar-hide gap-4 p-4 max-w-6xl mx-auto snap-x snap-mandatory transition delay-150 duration-300 ease-in-out hover:scale-105">`;

    // looping voucher
    voucherList.forEach(({ name, price }) => {
      const profile = profilesMap[name];
      voucherHTML += `
        <div
          class="relative flex w-60 flex-col rounded-lg bg-white bg-clip-border text-slate-700 shadow-md border border-fuchsia-300 dark:border-sky-200  bg-gradient-to-r from-fuchsia-50 to-purple-50 dark:bg-gradient-to-r dark:from-sky-50 dark:to-cyan-50 flex-shrink-0 snap-center">
          <div
            class="relative mx-3 -mt-4 h-32 overflow-hidden rounded-lg bg-gradient-to-r from-[#ed2788] via-[#d34dcc] to-[#7624a7] dark:bg-gradient-to-r dark:from-sky-400 dark:via-sky-500 dark:to-cyan-500  bg-clip-border text-white shadow-lg shadow-fuchsia-400/40 dark:shadow-sky-400/40 flex flex-col justify-center items-start px-4">
            <span class="text-lg font-semibold">Paket Voucher ${profile.name}</span>
            <span class="text-xl font-bold">Rp ${price.toLocaleString()}</span>
          </div>
          <div class="p-4">
            <h5
              class="mb-1 block font-sans text-sm font-bold leading-snug tracking-normal text-redline dark:text-sky-400  antialiased">
              Masa Aktif Vouchers: ${profile.name}
            </h5>
            <h5
              class="mb-1 block font-sans text-sm font-bold leading-snug tracking-normal text-redline dark:text-sky-400  antialiased">
              Kecepatan Up To: ${profile.rateLimit}
            </h5>
          </div>
          <div class="p-4 pt-0 flex justify-center">
            <button data-price="${price}"
              data-ripple-light="true"
              type="button"
              class="beli-sekarang select-none rounded-md bg-redline dark:bg-sky-500   py-2 px-4 text-center align-middle font-sans text-md font-bold uppercase text-white shadow-md shadow-redline/20 dark:shadow-sky-500/20 transition-all hover:bg-redline/80 dark:hover:bg-sky-600    focus:opacity-[0.85] focus:shadow-none active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
              Beli Sekarang
            </button>
          </div>
        </div>
      `;
    });

    voucherHTML += `</section>
      <button id="voucher-next" class="absolute -right-12 z-12 bg-white/80 hover:bg-fuchsia-200 dark:hover:bg-cyan-300 text-fuchsia-700 rounded-full p-2 shadow  transition-all duration-200 top-1/2 -translate-y-1/2">
        <!-- Icon panah kanan -->
        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
      </div>`;

    // Render ke container
    const voucherContent = document.getElementById("voucher-content");
    if (voucherContent) {
      voucherContent.innerHTML = voucherHTML;
    }

    // Setup event listeners setelah render
    setupVoucherEvents();
    
    return true;
  } catch (error) {
    console.error("Error in loadVoucherData:", error);
    throw error;
  }
}
const getId = (id) => document.getElementById(id);
// Setup event listeners untuk voucher
function setupVoucherEvents() {
  
  // tombol scroll kanan dan kiri
  const voucherScroll = getId("voucher-scroll");
  const prevBtn = getId("voucher-prev");
  const nextBtn = getId("voucher-next");
  
  if (prevBtn && voucherScroll) {
    prevBtn.onclick = () => {
      voucherScroll.scrollBy({
        left: -voucherScroll.offsetWidth * 0.8,
        behavior: "smooth",
      });
    };
  }
  
  if (nextBtn && voucherScroll) {
    nextBtn.onclick = () => {
      voucherScroll.scrollBy({
        left: voucherScroll.offsetWidth * 0.8,
        behavior: "smooth",
      });
    };
  }

  // ambil data price dari tombol beli
  const buttonBuy = document.querySelectorAll(".beli-sekarang");
  buttonBuy.forEach((btn) => {
    btn.addEventListener("click", () => {
      const popupPembayaran = document.getElementById("popup-pembayaran");
      if (popupPembayaran) {
        popupPembayaran.classList.remove("hidden");
      }
      price = btn.getAttribute("data-price");
      window.price = price;
      console.log("harga: " + price);
      
    });
  });
}

// Variabel untuk method dan price
let method = null;
let price = null;

// Event: Pilih metode pembayaran
document.querySelectorAll('input[name="payMethod"]').forEach((input) => {
  input.addEventListener("change", () => {
    method = input.value; // Simpan value radio ke variabel
  });
});

// event ambil data harga
const buttons = document.querySelectorAll(".beli-sekarang");
buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    price = btn.getAttribute("data-price");
    window.price = price; // Simpan harga ke variabel
    console.log("harga" + price);
  });
});

// transaksi
function transaction() {
  if (method && price) {
    createTransaction(method, price).then((response) => {
      // Handle response
      console.log("Transaction created:", response.data);
      // Simpan data transaksi ke localStorage
      localStorage.setItem("trx", JSON.stringify(response.data));

      window.location.href = "payment.html";
    });
  }
}

const okButton = getId("okButton");
okButton.addEventListener("click", transaction);
