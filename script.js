
const KEY = "diary-entries-v1";
let entries = JSON.parse(localStorage.getItem(KEY) || "[]");

function saveData() {
  localStorage.setItem(KEY, JSON.stringify(entries));
}

function initDiary() {
  const ids = ["today", "theme", "date", "moods", "title", "text", "save", "del", "status", "q", "list", "tabs", "p-write", "p-year", "p-list", "ylabel", "stats", "months", "legend", "prev", "next"];
  if (ids.some(id => !document.getElementById(id))) {
    console.error("Diary HTML elements missing");
    return;
  }

  const $ = id => document.getElementById(id);
  let currentId = null;
  let mood = "";
  let year = new Date().getFullYear();
  const moods = ["😊", "😌", "😐", "😢", "😠", "😴"];

  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };

  const safe = s => String(s || "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);

  function status(message) {
    $("status").textContent = message;
  }

  function drawMoods() {
    $("moods").innerHTML = moods.map(m =>
      `<button type="button" data-mood="${m}" aria-pressed="${m===mood}">${m}</button>`
    ).join("");
  }

  function drawList() {
    const q = $("q").value.toLowerCase();
    const filtered = [...entries].sort((a,b) => b.date.localeCompare(a.date))
      .filter(e => `${e.title} ${e.text}`.toLowerCase().includes(q));

    $("list").innerHTML = filtered.length ? filtered.map(e => `
      <button type="button" class="entry" data-id="${safe(e.id)}">
        <b>${safe(e.date)} ${safe(e.mood)}</b>
        <div>${safe(e.title || "My Diary")}</div>
        <p>${safe(e.text)}</p>
      </button>`).join("") : "<p>No diary entries found.</p>";
  }

  function drawYear() {
    $("ylabel").textContent = year;
    const list = entries.filter(e => e.date.startsWith(year + "-"));
    $("stats").textContent = list.length + " entries this year";

    const names = ["January","February","March","April","May","June","July","August","September","October","November","December"];

    $("months").innerHTML = names.map((name,m) => {
      const first = new Date(year,m,1).getDay();
      const total = new Date(year,m+1,0).getDate();
      let html = `<section class="month"><h3>${name}</h3><div class="grid">`;
      ["S","M","T","W","T","F","S"].forEach(d => html += `<span>${d}</span>`);
      for(let i=0;i<first;i++) html += "<span></span>";
      for(let d=1;d<=total;d++) {
        const date = `${year}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        const has = list.some(e => e.date===date);
        html += `<button type="button" data-date="${date}" class="${has?"has":""}">${d}</button>`;
      }
      return html + "</div></section>";
    }).join("");
  }

  function blank(date=today()) {
    currentId = null;
    mood = "";
    $("date").value = date;
    $("title").value = "";
    $("text").value = "";
    $("del").hidden = true;
    drawMoods();
  }

  function openEntry(e) {
    currentId = e.id;
    mood = e.mood || "";
    $("date").value = e.date;
    $("title").value = e.title || "";
    $("text").value = e.text || "";
    $("del").hidden = false;
    drawMoods();
    showTab("write");
  }

  function showTab(tab) {
    ["write","year","list"].forEach(t => {
      $("p-"+t).hidden = t !== tab;
      document.querySelectorAll(".tab").forEach(b =>
        b.setAttribute("aria-selected", String(b.dataset.tab===t))
      );
    });
    if(tab==="year") drawYear();
    if(tab==="list") drawList();
  }

  $("moods").addEventListener("click", e => {
    const b=e.target.closest("[data-mood]");
    if(!b) return;
    mood = mood===b.dataset.mood ? "" : b.dataset.mood;
    drawMoods();
  });

  $("save").addEventListener("click", () => {
    const text=$("text").value.trim();
    const title=$("title").value.trim();
    if(!text && !title) return status("Please write something first.");

    const date=$("date").value || today();
    if(currentId) {
      entries=entries.map(e=>e.id===currentId ? {...e,date,title,text,mood} : e);
    } else {
      currentId=Date.now().toString();
      entries.push({id:currentId,date,title,text,mood});
    }
    saveData();
    $("del").hidden=false;
    drawList();
    drawYear();
    status("Entry saved successfully!");
  });

  $("del").addEventListener("click", () => {
    if(!currentId) return;
    if(!confirm("Delete this diary entry?")) return;
    entries=entries.filter(e=>e.id!==currentId);
    saveData();
    blank();
    drawList();
    drawYear();
    status("Entry deleted.");
  });

  $("tabs").addEventListener("click",e=>{
    const b=e.target.closest("[data-tab]");
    if(b) showTab(b.dataset.tab);
  });

  $("list").addEventListener("click",e=>{
    const b=e.target.closest("[data-id]");
    if(b) {
      const entry=entries.find(x=>x.id===b.dataset.id);
      if(entry) openEntry(entry);
    }
  });

  $("q").addEventListener("input",drawList);

  $("months").addEventListener("click",e=>{
    const b=e.target.closest("[data-date]");
    if(!b) return;
    const entry=entries.find(x=>x.date===b.dataset.date);
    if(entry) openEntry(entry);
    else {
      blank(b.dataset.date);
      showTab("write");
    }
  });

  $("prev").addEventListener("click",()=>{year--;drawYear();});
  $("next").addEventListener("click",()=>{year++;drawYear();});

  $("theme").addEventListener("click",()=>{
    const dark=document.documentElement.getAttribute("data-theme")==="dark";
    document.documentElement.setAttribute("data-theme",dark?"light":"dark");
    $("theme").textContent=dark?"Dark mode":"Light mode";
  });

  $("today").textContent=today();
  drawMoods();
  drawList();
  drawYear();
  blank();
  showTab("write");
}

if(document.readyState==="loading") {
  document.addEventListener("DOMContentLoaded",initDiary);
} else {
  initDiary();
                                      }
