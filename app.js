(() => {
  const $ = (selector) => document.querySelector(selector);
  const grid = $("#listingGrid");
  const modal = $("#modalBackdrop");
  const modalContent = $("#modalContent");
  const demo = [
    {id:"demo1",title:"Classic campus backpack",description:"Spacious everyday backpack for lectures and daily use.",price:12500,category:"Fashion",sellerName:"Ada N.",emoji:"🎒",createdAt:Date.now()-3600000},
    {id:"demo2",title:"Wireless earbuds",description:"Compact earbuds for music, calls and study sessions.",price:8500,category:"Electronics",sellerName:"Chuka O.",emoji:"🎧",createdAt:Date.now()-7200000},
    {id:"demo3",title:"Fresh lunch packs",description:"Homemade meals. Pre-order for convenient campus pickup.",price:2500,category:"Food",sellerName:"Nkem Foods",emoji:"🍱",business:true,createdAt:Date.now()-10800000},
    {id:"demo4",title:"Graphics & flyer design",description:"Flyers, logos and social media designs for student brands.",price:5000,category:"Services",sellerName:"Pixel Studio",emoji:"🎨",business:true,createdAt:Date.now()-14400000},
    {id:"demo5",title:"First-year course materials",description:"Neat study materials and recommended texts.",price:4000,category:"Books",sellerName:"Emeka I.",emoji:"📚",createdAt:Date.now()-18000000},
    {id:"demo6",title:"Beauty bookings",description:"Student-friendly beauty services. Book a convenient time.",price:7000,category:"Beauty",sellerName:"Glow by U.",emoji:"✨",business:true,createdAt:Date.now()-22000000},
    {id:"demo7",title:"Scientific calculator",description:"A reliable calculator for class work and calculations.",price:6500,category:"Electronics",sellerName:"Ifeanyi K.",emoji:"🧮",createdAt:Date.now()-26000000},
    {id:"demo8",title:"Laundry pickup service",description:"Laundry assistance with scheduled pickup and drop-off.",price:2000,category:"Services",sellerName:"CleanStart",emoji:"🧺",business:true,createdAt:Date.now()-30000000}
  ];
  let listings = [...demo];
  let category = "All";
  let search = "";
  let sort = "newest";
  let user = null;
  let db = null;
  let auth = null;
  let storage = null;
  async function uploadMediaFiles(files, folder, maxCount, maxBytes = 5 * 1024 * 1024) {
    const selected = Array.from(files || []);
    if (!selected.length) return [];
    if (selected.length > maxCount) throw new Error(`Choose no more than ${maxCount} files.`);
    if (!storage || !user) throw new Error("Sign in and configure Firebase Storage before uploading media.");
    const urls = [];
    for (const file of selected) {
      if (!/^image\//.test(file.type)) throw new Error("Please choose image files only.");
      if (file.size > maxBytes) throw new Error("Each image must be 5 MB or smaller.");
      const safeName = file.name.replace(/[^a-z0-9._-]/gi, "_");
      const ref = storage.ref(`${folder}/${user.uid}/${Date.now()}_${safeName}`);
      await ref.put(file, {contentType:file.type});
      urls.push(await ref.getDownloadURL());
    }
    return urls;
  }
  const saved = new Set(JSON.parse(localStorage.getItem("esutrade_saved") || "[]"));
  const config = window.ESUTRADE_FIREBASE_CONFIG || {};
  const firebaseConfigured = !!(window.firebase && config.apiKey && !config.apiKey.startsWith("PASTE_") && config.authDomain && !config.authDomain.startsWith("PASTE_"));

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function formatPrice(value) {
    return "₦" + Number(value || 0).toLocaleString("en-NG");
  }
  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.classList.remove("show"), 2600);
  }
  function render() {
    let results = listings.filter((item) => {
      const categoryMatch = category === "All" || item.category === category;
      const text = [item.title,item.description,item.category,item.sellerName].join(" ").toLowerCase();
      return categoryMatch && text.includes(search);
    });
    results.sort((a,b) => sort === "low" ? a.price-b.price : sort === "high" ? b.price-a.price : (b.createdAt||0)-(a.createdAt||0));
    $("#resultCount").textContent = results.length + (results.length === 1 ? " listing" : " listings");
    grid.innerHTML = results.map((item) => `
      <article class="listing-card">
        <div class="listing-photo">
          ${((item.imageURLs && item.imageURLs[0]) || item.imageURL) ? `<img src="${escapeHTML((item.imageURLs && item.imageURLs[0]) || item.imageURL)}" alt="${escapeHTML(item.title)}" loading="lazy">` : `<span class="photo-placeholder">${escapeHTML(item.emoji || "🛍️")}</span>`}
          <span class="listing-badge">${item.business ? "STUDENT BUSINESS" : escapeHTML(item.category || "ITEM")}</span>
          <button class="save-card ${saved.has(item.id) ? "saved" : ""}" data-save="${escapeHTML(item.id)}" aria-label="Save listing">${saved.has(item.id) ? "♥" : "♡"}</button>
        </div>
        <div class="listing-info">
          <span class="listing-category">${escapeHTML(item.category || "Other")}</span>
          <h3>${escapeHTML(item.title)}</h3>
          <p class="listing-desc">${escapeHTML(item.description)}</p>
          <div class="listing-bottom"><strong class="price">${formatPrice(item.price)}</strong><button class="contact-btn" data-details="${escapeHTML(item.id)}">View details</button></div>
          <div class="seller"><span class="seller-dot">${escapeHTML((item.sellerName || "E").charAt(0).toUpperCase())}</span>${escapeHTML(item.sellerName || "ESUT seller")}</div>
        </div>
      </article>`).join("");
    $("#emptyState").classList.toggle("hidden", results.length !== 0);
    grid.classList.toggle("hidden", results.length === 0);
  }
  function openModal(markup) {
    modalContent.innerHTML = markup;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }
  function openListingForm() {
    openModal(`
      <span class="eyebrow green">SELL ON ESUTRADE</span>
      <h2 id="modalTitle">Post a listing</h2>
      <p class="sub">Show the campus what you have. Clear details help buyers make better decisions.</p>
      <form id="listingForm">
        <label class="form-field"><span>What are you offering? *</span><input name="title" maxlength="70" required placeholder="e.g. Wireless earbuds"></label>
        <div class="form-row">
          <label class="form-field"><span>Category *</span><select name="category" required><option value="">Choose category</option>${["Fashion","Electronics","Food","Services","Beauty","Books","Housing","Other"].map((value) => `<option>${value}</option>`).join("")}</select></label>
          <label class="form-field"><span>Price (₦) *</span><input name="price" type="number" min="0" max="100000000" required placeholder="e.g. 5000"></label>
        </div>
        <label class="form-field"><span>Description *</span><textarea name="description" maxlength="500" required placeholder="Describe the item or service, condition and pickup details..."></textarea></label>
        <label class="form-field"><span>Your display name *</span><input name="sellerName" maxlength="35" required value="${escapeHTML(user?.displayName || "")}" placeholder="Name buyers will see"></label>
        <label class="form-field"><span>Product photos (up to 5)</span><input name="images" id="listingImages" type="file" accept="image/*" multiple><small class="upload-hint">Add up to 5 clear product photos. Maximum 5 MB per image.</small><div id="listingImagePreview" class="media-preview"></div></label>
        <label class="form-field"><span><input type="checkbox" name="business" style="width:auto;margin-right:7px">This advertises my student business</span></label>
        <div class="form-note">Keep personal contact details private. Meet in a safe, public place when arranging an exchange. ESUTRADE is an independent student marketplace, not an official university service.</div>
        <button class="primary-btn" type="submit">Publish listing</button>
      </form>`);
    $("#listingImages").addEventListener("change", (event) => {\n      const files = Array.from(event.target.files || []);\n      const preview = $("#listingImagePreview");\n      if (files.length > 5) { event.target.value = ""; preview.textContent = "Maximum 5 images."; return; }\n      preview.innerHTML = files.map(file => `<span>${escapeHTML(file.name)}</span>`).join("");\n    });\n    $("#listingForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const item = {
        title:String(data.get("title")).trim(),
        category:String(data.get("category")),
        price:Number(data.get("price")),
        description:String(data.get("description")).trim(),
        sellerName:String(data.get("sellerName")).trim(),
        imageURLs:[],
        business:data.get("business") === "on",
        createdAt:Date.now(),
        status:"available",
        sellerUid:user?.uid || "local-demo"
      };
      if (!item.title || !item.description || !item.sellerName || !Number.isFinite(item.price) || item.price < 0) {
        toast("Please check the listing details.");
        return;
      }
      if (db && user) {
        try {
          item.imageURLs = await uploadMediaFiles(data.getAll("images"), "marketplace/listing-images", 5);
          await db.ref("marketplace/listings").push(item);
          toast("Your listing has been published.");
        } catch (error) {
          console.error(error);
          toast("Could not publish. Check Firebase security rules.");
          return;
        }
      } else {
        if (data.getAll("images").some(file => file && file.size)) { toast("Sign in and configure Firebase Storage to publish listing photos."); return; }
        item.id = "local-" + Date.now();
        listings.unshift(item);
        const localItems = listings.filter((entry) => String(entry.id).startsWith("local-"));
        localStorage.setItem("esutrade_local_listings", JSON.stringify(localItems));
        toast("Saved on this device. Firebase setup is needed for online publishing.");
      }
      closeModal();
      render();
    });
  }
  function accountModal() {
    if (user) {
      openModal(`<span class="eyebrow green">YOUR ACCOUNT</span><h2>Welcome, ${escapeHTML(user.displayName || "student")}</h2><p class="sub">Signed in as ${escapeHTML(user.email || "")}.</p><button class="primary-btn" id="signOutBtn">Sign out</button>`);
      $("#signOutBtn").onclick = () => auth.signOut().then(() => { closeModal(); toast("Signed out."); });
      return;
    }
    if (!auth) {
      openModal('<span class="eyebrow green">ACCOUNT SETUP</span><h2>Join the ESUT community</h2><p class="sub">Firebase sign-in is prepared, but the Firebase Web App configuration still needs to be added by the project owner.</p><div class="form-note">The supplied Realtime Database URL is already included. Add the Web App configuration in firebase-config.js and enable an authentication provider in Firebase Console to activate accounts and cross-device sync.</div><button class="primary-btn" id="accountClose">Got it</button>');
      $("#accountClose").onclick = closeModal;
      return;
    }
    openModal('<span class="eyebrow green">WELCOME TO ESUTRADE</span><h2>Sign in to continue</h2><p class="sub">Use your Google account to create your marketplace profile.</p><button class="primary-btn" id="googleSignIn">Continue with Google</button>');
    $("#googleSignIn").onclick = async () => {
      try {
        await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
        closeModal();
        toast("Welcome to ESUTRADE.");
      } catch (error) {
        console.error(error);
        toast("Sign-in could not be completed.");
      }
    };
  }
  function showDetails(id) {
    const item = listings.find((entry) => entry.id === id);
    if (!item) return;
    const canMakeSellerCode = !!item.sellerUid && item.sellerUid !== "local-demo";
    const sellerCode = canMakeSellerCode ? "ESU-" + String(item.sellerUid).slice(-8).toUpperCase() : "LOCAL-PREVIEW";
    const sellerUrl = canMakeSellerCode ? new URL("seller.html?uid=" + encodeURIComponent(item.sellerUid), location.href).toString() : "";
    openModal(`<span class="eyebrow green">${escapeHTML(item.category || "LISTING")}</span><h2>${escapeHTML(item.title)}</h2><p class="sub">${escapeHTML(item.description)}</p><div class="form-note"><b>${formatPrice(item.price)}</b><br>Posted by ${escapeHTML(item.sellerName || "ESUT seller")}${item.business ? " · Student business" : ""}</div>${(item.imageURLs||[]).length?`<div class="listing-gallery">${item.imageURLs.slice(0,5).map(url=>`<img src="${escapeHTML(url)}" alt="${escapeHTML(item.title)}">`).join("")}</div>`:""}
      <section class="seller-code-panel"><strong>ESUTRADE SELLER CODE</strong><strong>${escapeHTML(sellerCode)}</strong><small>Use this code to identify and share this seller's public storefront.</small>
      <div id="sellerQr" class="seller-qr"><span class="sub">${canMakeSellerCode ? "Tap below to generate seller QR" : "Seller QR is available after online account setup"}</span></div>
      <div class="seller-code-actions">${canMakeSellerCode ? `<button type="button" id="makeSellerQr">Generate QR code</button><button type="button" id="copySellerCode">Copy seller code</button><a href="${escapeHTML(sellerUrl)}" target="_blank" rel="noopener">Open storefront</a>` : '<span>Demo listing — no permanent seller identity yet</span>'}</div></section>
      <p class="sub">Ask questions and inspect an item before agreeing to buy. Never share passwords or verification codes.</p><button class="primary-btn" id="detailClose">Close details</button>`);
    $("#detailClose").onclick = closeModal;
    if (canMakeSellerCode) {
      $("#makeSellerQr").onclick = () => {
        const box = $("#sellerQr");
        box.innerHTML = "";
        if (window.QRCode) new QRCode(box, {text:sellerUrl,width:170,height:170,colorDark:"#075b35",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
        else box.textContent = "QR library is unavailable. Open the storefront link instead.";
      };
      $("#copySellerCode").onclick = async () => {
        try { await navigator.clipboard.writeText(sellerCode); toast("Seller code copied."); }
        catch { toast("Copy is unavailable on this browser."); }
      };
    }
  }
  function showSaved() {
    const items = listings.filter((item) => saved.has(item.id));
    const body = items.length ? items.map((item) => escapeHTML(item.title) + " — " + formatPrice(item.price)).join("<br>") : "You have not saved any listings yet.";
    openModal(`<span class="eyebrow green">YOUR SHORTLIST</span><h2>Saved listings</h2><p class="sub">${body}</p><button class="primary-btn" id="savedClose">Continue exploring</button>`);
    $("#savedClose").onclick = closeModal;
  }

  document.addEventListener("click", (event) => {
    const saveButton = event.target.closest("[data-save]");
    if (saveButton) {
      const id = saveButton.dataset.save;
      saved.has(id) ? saved.delete(id) : saved.add(id);
      localStorage.setItem("esutrade_saved", JSON.stringify([...saved]));
      render();
      return;
    }
    const detailButton = event.target.closest("[data-details]");
    if (detailButton) { showDetails(detailButton.dataset.details); return; }
    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) {
      category = categoryButton.dataset.category;
      document.querySelectorAll(".cat-tile").forEach((button) => button.classList.toggle("active", button === categoryButton));
      render();
    }
  });
  $("#searchInput").addEventListener("input", (event) => { search = event.target.value.toLowerCase().trim(); render(); });
  $("#sortSelect").addEventListener("change", (event) => { sort = event.target.value; render(); });
  $("#clearFilters").onclick = () => {
    search = ""; category = "All"; sort = "newest";
    $("#searchInput").value = ""; $("#sortSelect").value = "newest";
    document.querySelectorAll(".cat-tile").forEach((button) => button.classList.toggle("active", button.dataset.category === "All"));
    render();
  };
  ["sellHero","sellTop","mobileSell","emptySell","businessBtn"].forEach((id) => { $("#" + id).onclick = openListingForm; });
  ["accountBtn","mobileAccount"].forEach((id) => { $("#" + id).onclick = accountModal; });
  ["savedBtn","mobileSaved"].forEach((id) => { $("#" + id).onclick = showSaved; });
  $("#modalClose").onclick = closeModal;
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
  $("#year").textContent = new Date().getFullYear();

  const localItems = JSON.parse(localStorage.getItem("esutrade_local_listings") || "[]");
  listings = [...localItems, ...listings];

  if (firebaseConfigured) {
    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
      auth = firebase.auth();
      db = firebase.database();
      auth.onAuthStateChanged((currentUser) => {
        user = currentUser;
        $("#accountBtn").textContent = currentUser ? (currentUser.displayName || "Account").split(" ")[0] : "Sign in";
      });
      db.ref("marketplace/listings").on("value", (snapshot) => {
        const value = snapshot.val();
        if (value) listings = [...localItems, ...Object.entries(value).map(([id,item]) => ({id,...item})).filter((item) => item.status !== "removed")];
        render();
      }, (error) => { console.warn("ESUTRADE database read failed:", error); toast("Could not sync marketplace listings."); });
    } catch (error) {
      console.error("Firebase setup error:", error);
    }
  }

  render();
  const launchScreen = $("#esutradeBoot");
  if (launchScreen) setTimeout(() => launchScreen.classList.add("is-hidden"), 1300);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();