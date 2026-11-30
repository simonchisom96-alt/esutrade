(() => {
  const $ = (selector) => document.querySelector(selector);
  const grid = $("#listingGrid");
  const modal = $("#modalBackdrop");
  const modalContent = $("#modalContent");
  let listings = [];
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
    if (!storage || !user) throw new Error("Cloud photo uploads are not connected yet. Text listings can still be saved locally.");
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
  const deviceGuestId = localStorage.getItem("esutrade_guest_buyer") || ("guest-" + Math.random().toString(36).slice(2) + Date.now().toString(36));
  localStorage.setItem("esutrade_guest_buyer", deviceGuestId);
  const savedRecords = {};
  const savedRaw = JSON.parse(localStorage.getItem("esutrade_saved") || "[]");
  if (Array.isArray(savedRaw)) savedRaw.forEach(id => { savedRecords[id] = {listing:null,buyerUid:deviceGuestId,buyerName:"Guest buyer",savedAt:Date.now()}; });
  else if (savedRaw && typeof savedRaw === "object") Object.assign(savedRecords,savedRaw);
  const saved = new Set(Object.keys(savedRecords));
  function saveSaved(){localStorage.setItem("esutrade_saved",JSON.stringify(savedRecords));if(db&&user)db.ref("userSavedListings/"+user.uid).set(savedRecords).catch(()=>{});}
  function syncSaved(uid){if(!db||!uid)return;db.ref("userSavedListings/"+uid).once("value").then(s=>{Object.entries(s.val()||{}).forEach(([id,record])=>{savedRecords[id]=record;saved.add(id)});localStorage.setItem("esutrade_saved",JSON.stringify(savedRecords));render()}).catch(()=>{});}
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
          <div class="seller"><span class="seller-dot">${escapeHTML((item.sellerName || "E").charAt(0).toUpperCase())}</span>${escapeHTML(item.sellerName || "ESUT seller")}</div>${item.meetingLocation ? `<div class="listing-meetup">📍 ${escapeHTML(item.meetingLocation)}</div>` : ""}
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
        <label class="form-field"><span>Meeting / pickup location *</span><input name="meetingLocation" id="meetingLocation" maxlength="140" required placeholder="e.g. ESUT main gate, Agbani"><small class="upload-hint">Tell buyers exactly where you are comfortable meeting. Choose a public, busy meeting point inside ESUT campus, Agbani.</small></label>
        <div class="location-picker"><div class="location-search"><input id="mapSearch" type="search" placeholder="Search a place or address"><button type="button" id="findMapPlace">Find</button><button type="button" id="useMyLocation">Use my location</button></div><div id="sellerMap" aria-label="Choose meeting point on map"></div><small id="mapHint">Map restricted to ESUT campus, Agbani. Tap to select a public meeting point.</small><input type="hidden" name="meetingLat" id="meetingLat"><input type="hidden" name="meetingLng" id="meetingLng"></div>
        <label class="form-field"><span>Product photos (up to 5)</span><input name="images" id="listingImages" type="file" accept="image/*" multiple><small class="upload-hint">Add up to 5 clear product photos. Maximum 5 MB per image. Images are uploaded only when Firebase is configured.</small><div id="listingImagePreview" class="media-preview"></div></label>
        <label class="form-field"><span><input type="checkbox" name="business" style="width:auto;margin-right:7px">This advertises my student business</span></label>
        <div class="form-note">Keep personal contact details private. Meet in a safe, public place when arranging an exchange. ESUTRADE is an independent student marketplace, not an official university service.</div>
        <button class="primary-btn" type="submit">Publish listing</button>
      </form>`);
    if(window.L){setTimeout(()=>{const esutCenter=[6.30524,7.53613];const map=L.map("sellerMap",{minZoom:15}).setView(esutCenter,16);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{minZoom:15,maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);let pin=null,campusRing=null;const lat=$("#meetingLat"),lng=$("#meetingLng"),place=$("#meetingLocation"),hint=$("#mapHint");function insideRing(p,ring){let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const x=ring[i][1],y=ring[i][0],xx=ring[j][1],yy=ring[j][0];if(((y>p[0])!==(yy>p[0]))&&(p[1]<(xx-x)*(p[0]-y)/(yy-y)+x))c=!c}return c}fetch("https://overpass-api.de/api/interpreter?data="+encodeURIComponent("[out:json][timeout:20];way(1433092440);out geom;")).then(r=>r.json()).then(j=>{const w=(j.elements||[]).find(x=>x.type==="way"&&x.geometry?.length);if(w){campusRing=w.geometry.map(p=>[p.lat,p.lon]);L.polygon(campusRing,{color:"#078747",weight:2,fillOpacity:.04}).addTo(map);map.setMaxBounds(L.latLngBounds(campusRing));map.options.maxBoundsViscosity=1;map.fitBounds(L.latLngBounds(campusRing),{padding:[8,8]});hint.textContent="Exact ESUT campus boundary loaded. Only points inside the green outline can be saved."}}).catch(()=>{hint.textContent="Exact ESUT boundary is unavailable. Map selection is locked until the verified campus outline loads.";map.dragging.disable();map.scrollWheelZoom.disable();map.doubleClickZoom.disable();map.boxZoom.disable();map.keyboard.disable();map.touchZoom.disable();});async function choosePoint(a,b,label){if(!campusRing){hint.textContent="Wait until the exact ESUT campus boundary loads. No approximate-area pin is allowed.";return}if(!insideRing([a,b],campusRing)){hint.textContent="Choose a meeting point inside ESUT campus, Agbani. Locations outside campus are not allowed.";return}lat.value=a;lng.value=b;if(pin)pin.setLatLng([a,b]);else pin=L.marker([a,b],{draggable:true}).addTo(map);pin.off("dragend").on("dragend",()=>{const p=pin.getLatLng();if(!campusRing||!insideRing([p.lat,p.lng],campusRing)){pin.setLatLng([Number(lat.value),Number(lng.value)]);hint.textContent="That point is outside ESUT. The pin returned to the last valid campus point.";return}lat.value=p.lat;lng.value=p.lng;hint.textContent="Meeting pin selected inside ESUT. Drag it to adjust."});if(label)place.value=label;hint.textContent="Meeting point selected. Drag the pin to adjust it.";map.setView([a,b],16)}map.on("click",e=>choosePoint(e.latlng.lat,e.latlng.lng));async function findPlace(){const q=$("#mapSearch").value.trim();if(!q)return;hint.textContent="Searching map…";try{const b=campusRing?L.latLngBounds(campusRing):null;if(!b){hint.textContent="Wait for the exact ESUT campus boundary before searching.";return}const viewbox=[b.getWest(),b.getNorth(),b.getEast(),b.getSouth()].join(",");const res=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=8&bounded=1&viewbox="+viewbox+"&q="+encodeURIComponent(q+" ESUT Agbani"));const rows=await res.json();if(!rows.length){hint.textContent="No match found. Try a more specific place name.";return}const p=rows.find(x=>campusRing&&insideRing([Number(x.lat),Number(x.lon)],campusRing));if(!p){hint.textContent="No result inside ESUT campus. Search for a campus building or tap the map.";return}await choosePoint(Number(p.lat),Number(p.lon),p.display_name); }catch(e){hint.textContent="Map search failed. You can still tap the map to choose a point."}}$("#findMapPlace").onclick=findPlace;$("#mapSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();findPlace()}});$("#useMyLocation").onclick=()=>{if(!navigator.geolocation){hint.textContent="Location is not available in this browser.";return}hint.textContent="Waiting for location permission…";navigator.geolocation.getCurrentPosition(p=>choosePoint(p.coords.latitude,p.coords.longitude,place.value||"ESUT campus meeting point"),()=>hint.textContent="Location permission was not granted. Search for a public meeting point instead.",{enableHighAccuracy:true,timeout:12000})};map.invalidateSize()},180)}
    $("#listingImages").addEventListener("change", (event) => {
      const files = Array.from(event.target.files || []);
      const preview = $("#listingImagePreview");
      if (files.length > 5) { event.target.value = ""; preview.textContent = "Maximum 5 images."; return; }
      preview.innerHTML = files.map(file => `<span>${escapeHTML(file.name)}</span>`).join("");
    });
    $("#listingForm").addEventListener("submit", async (event) => {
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
        sellerUid:user?.uid || ""
      };
      item.meetingLocation = String(data.get("meetingLocation") || "").trim(); item.meetingLat = data.get("meetingLat") ? Number(data.get("meetingLat")) : null; item.meetingLng = data.get("meetingLng") ? Number(data.get("meetingLng")) : null;
      if (!item.title || !item.description || !item.sellerName || !item.meetingLocation || !Number.isFinite(item.meetingLat) || !Number.isFinite(item.meetingLng) || !Number.isFinite(item.price) || item.price < 0) {
        toast("Complete the listing and pin your exact public meeting point on the map.");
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
        item.sellerUid = "local-demo";
        item.localOnly = true;
        item.imageURLs = [];
        listings.unshift({...item,id:"local-"+Date.now()});
        const localItems = JSON.parse(localStorage.getItem("esutrade_local_listings") || "[]");
        localItems.push(item); localStorage.setItem("esutrade_local_listings",JSON.stringify(localItems));
        toast("Saved on this device. Public posting activates when the Firebase project is connected.");
        closeModal(); render(); return;
      }
      closeModal();
      render();
    });
  }
  function showDetails(id) {
    const item = listings.find((entry) => entry.id === id) || savedRecords[id]?.listing;
    if (!item) return;
    const canMakeSellerCode = !!item.sellerUid && item.sellerUid !== "local-demo";
    const sellerCode = canMakeSellerCode ? "ESU-" + String(item.sellerUid).slice(-8).toUpperCase() : "SELLER PROFILE UNAVAILABLE";
    const sellerUrl = canMakeSellerCode ? new URL("seller.html?uid=" + encodeURIComponent(item.sellerUid), location.href).toString() : "";
    openModal(`<span class="eyebrow green">${escapeHTML(item.category || "LISTING")}</span><h2>${escapeHTML(item.title)}</h2><p class="sub">${escapeHTML(item.description)}</p><div class="form-note"><b>${formatPrice(item.price)}</b><br>Posted by ${escapeHTML(item.sellerName || "ESUT seller")}${item.business ? " · Student business" : ""}</div>${item.sellerUid ? `<a class="directions-btn" href="chat.html?uid=${encodeURIComponent(item.sellerUid)}">Message seller ↗</a>` : ""}${(item.imageURLs||[]).length?`<div class="listing-gallery">${item.imageURLs.slice(0,5).map(url=>`<img src="${escapeHTML(url)}" alt="${escapeHTML(item.title)}">`).join("")}</div>`:""}
      <section class="seller-code-panel"><strong>ESUTRADE SELLER CODE</strong><strong>${escapeHTML(sellerCode)}</strong><small>Use this code to identify and share this seller's public storefront.</small>
      <div id="sellerQr" class="seller-qr"><span class="sub">${canMakeSellerCode ? "Tap below to generate seller QR" : "Seller QR is available after seller account setup"}</span></div>
      <div class="seller-code-actions">${canMakeSellerCode ? `<button type="button" id="makeSellerQr">Generate QR code</button><button type="button" id="copySellerCode">Copy seller code</button><a href="${escapeHTML(sellerUrl)}" target="_blank" rel="noopener">Open storefront</a>` : '<span>Demo listing — no permanent seller identity yet</span>'}</div></section>
      ${item.meetingLocation ? `<div class="listing-location"><b>📍 ESUT meeting point</b><p>${escapeHTML(item.meetingLocation)}</p><small>Selected on the ESUT-only map in the listing form.</small></div>` : ""}
      <section class="seller-ratings"><b>Seller ratings & reviews</b><small class="upload-hint">Community feedback; not yet verified against completed orders. One rating per Firebase identity.</small><div id="sellerRatingSummary">Loading seller feedback…</div><div id="sellerRatingForm"></div></section>
      <p class="sub">Ask questions and inspect an item before agreeing to buy. Meet in a busy public place.</p><button class="primary-btn" id="detailClose">Close details</button>`);
    $("#detailClose").onclick = closeModal;
    loadSellerRatings(item);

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
  async function loadSellerRatings(item){const box=$("#sellerRatingSummary"),form=$("#sellerRatingForm");if(!box||!form)return;if(!db||!item.sellerUid){box.textContent="No verified seller feedback yet.";return}try{const snap=await db.ref("marketplace/sellerRatings/"+item.sellerUid).once("value");const rows=Object.entries(snap.val()||{}).map(([uid,r])=>({uid,...r}));const avg=rows.length?rows.reduce((a,r)=>a+Number(r.stars||0),0)/rows.length:0;box.innerHTML=rows.length?`<strong>${avg.toFixed(1)} / 5 ★</strong> · ${rows.length} rating(s)`:"No ratings yet — be the first to leave feedback.";if(user&&user.uid!==item.sellerUid){const own=rows.find(r=>r.uid===user.uid);form.innerHTML=own?`<p class="upload-hint">You rated this seller ${own.stars}/5. ${escapeHTML(own.comment||"")}</p>`:`<form id="sellerReviewForm"><label class="form-field"><span>Your rating</span><select name="stars" required><option value="">Choose stars</option><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Very good</option><option value="3">★★★ Okay</option><option value="2">★★ Poor</option><option value="1">★ Very poor</option></select></label><label class="form-field"><span>Review (optional)</span><textarea name="comment" maxlength="300" placeholder="Describe your experience"></textarea></label><button class="primary-btn" type="submit">Submit seller rating</button></form>`;$("#sellerReviewForm")?.addEventListener("submit",async e=>{e.preventDefault();const d=new FormData(e.currentTarget);try{await db.ref("marketplace/sellerRatings/"+item.sellerUid+"/"+user.uid).set({stars:Number(d.get("stars")),comment:String(d.get("comment")||"").trim(),createdAt:Date.now(),reviewerUid:user.uid});toast("Your seller rating was submitted.");loadSellerRatings(item)}catch(err){toast("Could not submit rating. Check database rules.")}})}else form.textContent="Guest identity is not connected yet; seller reviews will appear when the cloud guest session is ready."}catch(e){box.textContent="Seller ratings are temporarily unavailable."}}
  function showSaved() {
    const items = [...saved].map(id => listings.find(item => item.id === id) || savedRecords[id]?.listing).filter(Boolean);
    const body = items.length ? items.map(item => `<article class="saved-row"><b>${escapeHTML(item.title)}</b><strong>${formatPrice(item.price)}</strong><small>Saved by ${escapeHTML(savedRecords[item.id]?.buyerName || "Guest buyer")} · ${new Date(savedRecords[item.id]?.savedAt || Date.now()).toLocaleString()}</small><button class="contact-btn" data-details="${escapeHTML(item.id)}">View</button><button class="save-card saved" data-save="${escapeHTML(item.id)}">Remove ♥</button></article>`).join("") : '<div class="empty-state"><h3>No saved listings yet</h3><p>Tap the heart on any real listing to save its complete details to your buyer shortlist.</p></div>';
    openModal(`<span class="eyebrow green">YOUR SHORTLIST</span><h2>Saved listings</h2><div class="saved-list">${body}</div><button class="primary-btn" id="savedClose">Continue exploring</button>`);
    $("#savedClose").onclick = closeModal;
  }

  document.addEventListener("click", (event) => {
    const saveButton = event.target.closest("[data-save]");
    if (saveButton) {
      const id = saveButton.dataset.save;
      if(saved.has(id)){saved.delete(id);delete savedRecords[id];}
      else {const item=listings.find(x=>x.id===id);if(item){saved.add(id);savedRecords[id]={buyerUid:user?.uid||deviceGuestId,buyerName:"Guest buyer",savedAt:Date.now(),listing:{...item,imageURLs:[...(item.imageURLs||[])]}};}}
      saveSaved();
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

  ["savedBtn","mobileSaved"].forEach((id) => { $("#" + id).onclick = showSaved; });
  $("#modalClose").onclick = closeModal;
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
  $("#year").textContent = new Date().getFullYear();


  if (firebaseConfigured) {
    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
      auth = firebase.auth();
      db = firebase.database();
      storage = firebase.storage();
      auth.onAuthStateChanged(async (currentUser) => {
        user = currentUser;
        if(!currentUser){try{await auth.signInAnonymously()}catch(error){console.warn("Anonymous browsing identity unavailable",error)}}
        else syncSaved(currentUser.uid);
      });
      $("#marketStatus").textContent = "Connecting to the live student marketplace…";
      db.ref("marketplace/listings").on("value", (snapshot) => {
        const value = snapshot.val();
        listings = Object.entries(value || {}).map(([id,item]) => ({id,...item})).filter((item) => item.status !== "removed" && item.status !== "sold");
        $("#marketStatus").textContent = "Live marketplace · Showing genuine student-submitted listings only.";
        render();
      }, (error) => { console.warn("ESUTRADE database read failed:", error); $("#marketStatus").textContent = "Marketplace connection failed. Please check Firebase database rules."; toast("Could not sync marketplace listings."); });
    } catch (error) {
      console.error("Firebase setup error:", error);
    }
  }

  if(!firebaseConfigured) { listings = JSON.parse(localStorage.getItem("esutrade_local_listings") || "[]").map((item,i)=>({...item,id:"local-"+i})); $("#marketStatus").textContent = "Open access · browse freely and post locally. Public cross-device listings activate when Firebase configuration is connected."; }
  render();
  const launchScreen = $("#esutradeBoot");
  if (launchScreen) setTimeout(() => launchScreen.classList.add("is-hidden"), 1300);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();