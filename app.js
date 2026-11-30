(() => {
  const $ = (s) => document.querySelector(s);
  const grid = $("#listingGrid"), empty = $("#emptyState"), modal = $("#modalBackdrop"), modalContent = $("#modalContent");
  const DB_URL = "https://passcode-3de5f-default-rtdb.firebaseio.com";
  const demoListings = [
    {id:"demo1",title:"Classic campus backpack",description:"Spacious everyday backpack. Great for lectures and everyday use.",price:12500,category:"Fashion",sellerName:"Ada N.",createdAt:Date.now()-3600000,emoji:"🎒"},
    {id:"demo2",title:"Wireless earbuds",description:"Compact wireless earbuds for music, calls and study sessions.",price:8500,category:"Electronics",sellerName:"Chuka O.",createdAt:Date.now()-7200000,emoji:"🎧"},
    {id:"demo3",title:"Fresh lunch packs",description:"Affordable homemade meals. Pre-order for pickup around campus.",price:2500,category:"Food",sellerName:"Nkem Foods",createdAt:Date.now()-10800000,emoji:"🍱",business:true},
    {id:"demo4",title:"Graphics & flyer design",description:"Clean flyers, logos and social media designs for student brands.",price:5000,category:"Services",sellerName:"Pixel Studio",createdAt:Date.now()-14400000,emoji:"🎨",business:true},
    {id:"demo5",title:"First-year course materials",description:"Neat study materials and recommended texts. Ask for course list.",price:4000,category:"Books",sellerName:"Emeka I.",createdAt:Date.now()-18000000,emoji:"📚"},
    {id:"demo6",title:"Braids & beauty bookings",description:"Student-friendly beauty services. Book a convenient time.",price:7000,category:"Beauty",sellerName:"Glow by U.",createdAt:Date.now()-22000000,emoji:"✨",business:true},
    {id:"demo7",title:"Scientific calculator",description:"A reliable calculator for calculations and class work.",price:6500,category:"Electronics",sellerName:"Ifeanyi K.",createdAt:Date.now()-26000000,emoji:"🧮"},
    {id:"demo8",title:"Laundry pickup service",description:"Laundry assistance with scheduled pickup and drop-off.",price:2000,category:"Services",sellerName:"CleanStart",createdAt:Date.now()-30000000,emoji:"🧺",business:true}
  ];
  let listings = [...demoListings], activeCategory = "All", query = "", sort = "newest", user = null, db = null, auth = null, cloudReady = false, saved = new Set(JSON.parse(localStorage.getItem("esutrade_saved") || "[]"));
  const config = window.ESUTRADE_FIREBASE_CONFIG || {};
  const configured = config.apiKey && !config.apiKey.startsWith("PASTE_") && config.authDomain && !config.authDomain.startsWith("PASTE_") && window.firebase;
  if (configured) {
    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
      auth = firebase.auth(); db = firebase.database(); cloudReady = true;
      auth.onAuthStateChanged(u => { user = u; $("#accountBtn").textContent = u ? (u.displayName || "My account").split(" ")[0] : "Sign in"; });
      db.ref("marketplace/listings").on("value", snap => {
        const value = snap.val();
        if (value) { listings = Object.entries(value).map(([id,v]) => ({id,...v})).filter(x => x.status !== "removed"); render(); }
        else render();
      }, err => { console.warn("ESUTRADE read:",err); toast("Could not sync listings. Check Firebase rules."); });
    } catch(e) { console.error(e); cloudReady = false; }
  }
  const restrictedListingPattern = /\\b(gun|firearm|ammunition|explosive|knife|machete|pepper spray|taser|cannabis|marijuana|cocaine|heroin|vape|cigarette|alcohol|beer|liquor|betting|sportsbook|casino|gambling)\\b/i;\n  function money(v) { return "₦" + Number(v || 0).toLocaleString("en-NG"); }
  function toast(msg) { const el=$("#toast"); el.textContent=msg; el.classList.add("show"); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove("show"),2600); }
  function escapeHTML(v="") { return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function render() {
    let items = listings.filter(x => (activeCategory==="All" || x.category===activeCategory) && (String(x.title+" "+x.description+" "+x.category+" "+x.sellerName).toLowerCase().includes(query)));
    items.sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:(b.createdAt||0)-(a.createdAt||0));
    $("#resultCount").textContent = items.length + (items.length===1?" listing":" listings");
    grid.innerHTML = items.map(x => {
      const isSaved=saved.has(x.id), emoji=x.emoji || "🛍️";
      return '<article class="listing-card"><div class="listing-photo">'+(x.imageURL?'<img src="'+escapeHTML(x.imageURL)+'" alt="'+escapeHTML(x.title)+'" loading="lazy">':'<span class="photo-placeholder">'+emoji+'</span>')+'<span class="listing-badge">'+(x.business?"STUDENT BUSINESS":escapeHTML(x.category||"ITEM"))+'</span><button class="save-card '+(isSaved?"saved":"")+'" data-save="'+escapeHTML(x.id)+'" aria-label="Save listing">'+(isSaved?"♥":"♡")+'</button></div><div class="listing-info"><span class="listing-category">'+escapeHTML(x.category||"Other")+'</span><h3>'+escapeHTML(x.title)+'</h3><p class="listing-desc">'+escapeHTML(x.description)+'</p><div class="listing-bottom"><strong class="price">'+money(x.price)+'</strong><button class="contact-btn" data-contact="'+escapeHTML(x.id)+'">View details</button></div><div class="seller"><span class="seller-dot">'+escapeHTML((x.sellerName||"E").charAt(0).toUpperCase())+'</span>'+escapeHTML(x.sellerName||"ESUT seller")+'</div></div></article>';
    }).join("");
    empty.classList.toggle("hidden",items.length>0); grid.classList.toggle("hidden",items.length===0);
  }
  function showModal(html) { modalContent.innerHTML=html; modal.classList.remove("hidden"); document.body.style.overflow="hidden"; }
  function closeModal() { modal.classList.add("hidden"); document.body.style.overflow=""; }
  function listingForm() {
    showModal('<span class="eyebrow green">SELL ON ESUTRADE</span><h2 id="modalTitle">Post a listing</h2><p class="sub">Show the campus what you have. Clear details help buyers make better decisions.</p><form id="listingForm"><label class="form-field"><span>What are you offering? *</span><input name="title" maxlength="70" required placeholder="e.g. Wireless earbuds"></label><div class="form-row"><label class="form-field"><span>Category *</span><select name="category" required><option value="">Choose category</option>'+["Fashion","Electronics","Food","Services","Beauty","Books","Housing","Other"].map(c=>'<option>'+c+'</option>').join("")+'</select></label><label class="form-field"><span>Price (₦) *</span><input name="price" type="number" min="0" max="100000000" required placeholder="e.g. 5000"></label></div><label class="form-field"><span>Description *</span><textarea name="description" maxlength="500" required placeholder="Describe the item or service, condition, pickup details..."></textarea></label><label class="form-field"><span>Your display name *</span><input name="sellerName" maxlength="35" required value="'+escapeHTML(user?.displayName||"")+'" placeholder="Name buyers will see"></label><label class="form-field"><span>Image URL (optional for now)</span><input name="imageURL" type="url" placeholder="https://..."></label><label class="form-field"><span><input type="checkbox" name="business" style="width:auto;margin-right:7px">This is an advertisement for my student business</span></label><div class="form-note">Safety first: don't publish private contact details, passwords or sensitive personal information. Arrange exchanges in a safe, public campus location.</div><button class="primary-btn" type="submit">Publish listing</button></form>');
    $("#listingForm").addEventListener("submit", async e => {
      e.preventDefault(); const f=new FormData(e.currentTarget);
      const item={title:String(f.get("title")).trim(),category:f.get("category"),price:Number(f.get("price")),description:String(f.get("description")).trim(),sellerName:String(f.get("sellerName")).trim(),imageURL:String(f.get("imageURL")||"").trim(),business:f.get("business")==="on",createdAt:Date.now(),status:"available",sellerUid:user?.uid||"local-demo"};
      if(!item.title||!item.description||!item.sellerName||!Number.isFinite(item.price)||item.price<0){toast("Please check the listing details.");return;}\n      if(restrictedListingPattern.test(item.title+" "+item.description+" "+item.category)){toast("This type of listing is not permitted on ESUTRADE.");return;}
      if(db && user){try{await db.ref("marketplace/listings").push(item);toast("Your listing is now live.");}catch(err){console.error(err);toast("Could not publish. Check Firebase security rules.");return;}}
      else {item.id="local-"+Date.now();listings.unshift(item);localStorage.setItem("esutrade_local_listings",JSON.stringify(listings.filter(x=>!String(x.id).startsWith("demo"))));toast("Listing saved on this device. Connect Firebase to publish it online.");}
      closeModal();render();
    });
  }
  function accountModal() {
    if(user){showModal('<span class="eyebrow green">YOUR ESUTRADE ACCOUNT</span><h2>Welcome, '+escapeHTML(user.displayName||"student")+'</h2><p class="sub">Signed in as '+escapeHTML(user.email||"")+'.</p><button class="primary-btn" id="signOutBtn">Sign out</button>');$("#signOutBtn").onclick=()=>auth.signOut().then(()=>{closeModal();toast("Signed out.");});return;}
    if(!cloudReady){showModal('<span class="eyebrow green">ACCOUNT SETUP</span><h2>Join the ESUT community</h2><p class="sub">Cloud sign-in is prepared, but this project still needs the Firebase Web App configuration from the project owner.</p><div class="form-note">The database URL is already connected in the project settings. Add the Web App config values in firebase-config.js and enable an authentication provider in Firebase Console to activate accounts and cross-device sync.</div><button class="primary-btn" id="accountClose">Got it</button>');$("#accountClose").onclick=closeModal;return;}
    showModal('<span class="eyebrow green">WELCOME TO ESUTRADE</span><h2>Sign in to continue</h2><p class="sub">Use your Google account to create your student marketplace profile.</p><button class="primary-btn" id="googleSignIn">Continue with Google</button>');
    $("#googleSignIn").onclick=async()=>{try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());closeModal();toast("Welcome to ESUTRADE.");}catch(e){console.error(e);toast("Sign-in could not be completed.");}};
  }
  function detail(id) { const x=listings.find(v=>v.id===id);if(!x)return;showModal('<span class="eyebrow green">'+escapeHTML(x.category||"LISTING")+'</span><h2>'+escapeHTML(x.title)+'</h2><p class="sub">'+escapeHTML(x.description)+'</p><div class="form-note"><b>'+money(x.price)+'</b><br>Posted by '+escapeHTML(x.sellerName||"ESUT seller")+(x.business?" · Student business":"")+'</div><p class="sub">Before buying, ask questions, inspect the item and agree on a safe public meeting point. Never send passwords or verification codes.</p><button class="primary-btn" id="detailClose">Close details</button>');$("#detailClose").onclick=closeModal; }
  function savedModal(){const arr=listings.filter(x=>saved.has(x.id));showModal('<span class="eyebrow green">YOUR SHORTLIST</span><h2>Saved listings</h2><p class="sub">'+(arr.length?arr.map(x=>escapeHTML(x.title)+" — "+money(x.price)).join("<br>"):"You haven't saved any listings yet.")+'</p><button class="primary-btn" id="savedClose">Continue exploring</button>');$("#savedClose").onclick=closeModal;}
  document.addEventListener("click",e=>{
    const save=e.target.closest("[data-save]");if(save){const id=save.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);localStorage.setItem("esutrade_saved",JSON.stringify([...saved]));render();return;}
    const contact=e.target.closest("[data-contact]");if(contact){detail(contact.dataset.contact);return;}
    const cat=e.target.closest("[data-category]");if(cat){activeCategory=cat.dataset.category;document.querySelectorAll(".cat-tile").forEach(b=>b.classList.toggle("active",b===cat));render();}
  });
  $("#searchInput").addEventListener("input",e=>{query=e.target.value.toLowerCase().trim();render();});
  $("#sortSelect").addEventListener("change",e=>{sort=e.target.value;render();});
  $("#clearFilters").onclick=()=>{query="";activeCategory="All";$("#searchInput").value="";$("#sortSelect").value="newest";document.querySelectorAll(".cat-tile").forEach(b=>b.classList.toggle("active",b.dataset.category==="All"));render();};
  ["sellHero","sellTop","mobileSell","emptySell"].forEach(id=>$("#"+id).onclick=listingForm);
  ["accountBtn","mobileAccount"].forEach(id=>$("#"+id).onclick=accountModal);
  ["savedBtn","mobileSaved"].forEach(id=>$("#"+id).onclick=savedModal);
  $("#businessBtn").onclick=listingForm;
  $("#modalClose").onclick=closeModal;modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
  $("#year").textContent=new Date().getFullYear();
  const local=JSON.parse(localStorage.getItem("esutrade_local_listings")||"[]");if(local.length)listings=[...local,...listings];
  render();
  if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();