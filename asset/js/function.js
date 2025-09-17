// setting harga dan profile voucher
export const setting = [
  { name: "6-jam", price: 1 },
  { name: "12-jam", price: 5000 },
  { name: "24-jam", price: 10000 },
  { name: "1-Bulan", price: 120000 },
];


// ===================
// Format Idr Functions
// ===================

const Nisemono = async () => {
  const res = await fetch("https://api.gcwifi.dpdns.org/nisemono");
  if (!res.ok) throw new Error(await res.text());
  const { nisemono } = await res.json();
  return nisemono;
};
const nisemono = await Nisemono();
export const idr = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};


// Customer Phone Function

let customer_phone;
function initPhoneInputListener() {
  const phoneInput = document.getElementById("input-hp");
  if (phoneInput) {
    phoneInput.addEventListener("input", function (e) {
      customer_phone = e.target.value;
    });
  } else {
    console.log("tidak ada apa apa disini");
  }
}

// Panggil langsung tanpa DOMContentLoaded
initPhoneInputListener();

export function getCustomerPhone() {
  return customer_phone;
}

export async function createTransaction(method, amount) {
  const res = await fetch("https://api.gcwifi.dpdns.org/api/transaction", {
    method: "POST",
    headers: { "Content-Type": "application/json", "nisemono-key": nisemono },
    body: JSON.stringify({ method, amount, customerData: customer_phone }),
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return data;
}
// ===================
// Status API
// ===================
function getMerchantRef() {
  const trxData = JSON.parse(localStorage.getItem("trx"));
  return trxData ? trxData.merchant_ref : null;
}

export async function checkTransactionStatus() {
  const merchant_ref = getMerchantRef();
  const res = await fetch(
    `https://api.gcwifi.dpdns.org/api/transaction/status?merchant_ref=${encodeURIComponent(merchant_ref)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "nisemono-key": nisemono,
      },
    },
  );
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return data;
}

// Mikrotik Fetch Data
export async function dataUser() {
  try {
    const res = await fetch("https://api.gcwifi.dpdns.org/api/users", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "nisemono-key": nisemono,
      },
    });
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Error:", err);
    return err;
  }
}

export async function dataProfile() {
  try {
    const res = await fetch("https://api.gcwifi.dpdns.org/api/profiles", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "nisemono-key": nisemono,
      },
    });
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    console.log("Data:", data);
    return data;
  } catch (err) {
    console.error("Error:", err);
    return err;
  }
}

// generate voucher
export async function generateVoucher() {
  try {
    const listUser = await dataUser();
    const existingVouchers = listUser
      .filter(user => user.name?.startsWith('GC'))
      .map(user => user.name);

    let newVoucher;
    do {
      const prefix = "GC";
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      const suffix = Array.from({ length: 4 }, () =>
        chars.charAt(Math.floor(Math.random() * chars.length))
      ).join("");

      newVoucher = prefix + suffix;
    } while (existingVouchers.includes(newVoucher));

    return newVoucher;

  } catch (error) {
    console.error('Error generating voucher:', error);
    // Fallback simple
    return `GC${Date.now().toString().slice(-4)}`;
  }
}

// add user hotspot
export async function addUser(profile) {
  const name = await generateVoucher();
  const password = name
  try {
    const res = await fetch("https://api.gcwifi.dpdns.org/api/addusers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "nisemono-key": nisemono,
      },
      body: JSON.stringify({ name, password, profile }),
    });
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    console.log(data)
    return data;
  } catch (err) {
    console.error("Error:", err);
    return err;
  }
}



/**
 * Ensure a hotspot user exists for the given transaction.
 * - Uses localStorage + in-memory lock to avoid duplicate creation/race.
 * - Returns created user object ({ name, password, ... }) or parsed stored user if already created.
 * - Throws on unexpected failure.
 */
export async function ensureUserForTransaction(dataTrx, profile) {
  const ref = dataTrx?.reference;
  if (!ref || dataTrx?.status !== "pending") return null;

  const key = `userCreated:${ref}`;

  // If already completed, return stored user data when available
  if (localStorage.getItem(key) === "done") {
    const stored = localStorage.getItem(`userData:${ref}`);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.warn("Failed to parse stored userData for ref", ref, e);
        // fallthrough to attempt recreate
      }
    }
    return null;
  }

  // If someone else is creating or marked pending, skip to avoid duplicates
  if (localStorage.getItem(key) === "pending" || window.__userCreatingRef === ref) {
    return null;
  }

  try {
    window.__userCreatingRef = ref;
    localStorage.setItem(key, "pending");

    const userData = await addUser(profile);

    if (userData && userData.name && userData.password) {
      const payload = {
        name: userData.name,
        password: userData.password,
        profile,
        timestamp: Date.now(),
        // include any server-returned fields
        ...userData,
      };
      localStorage.setItem(`userData:${ref}`, JSON.stringify(payload));
      localStorage.setItem(key, "done");
      return payload;
    }

    // If response not as expected, remove pending flag so it can be retried
    localStorage.removeItem(key);
    return null;
  } catch (err) {
    localStorage.removeItem(key);
    throw err;
  } finally {
    if (window.__userCreatingRef === ref) window.__userCreatingRef = null;
  }
}
