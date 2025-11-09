const PUZZLES = 4;
const pieceSize = 60; // px

  
const map = L.map('map').setView([52, 20], 5);
// L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
// L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      attribution: '© Esri, Maxar, Earthstar Geographics, and the GIS User Community'
    }
  ).addTo(map);
  
let marker = null;
document.getElementById('locationBtn').onclick = () => {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      map.setView([latitude, longitude], 12);
      if (marker) map.removeLayer(marker);
      marker = L.marker([latitude, longitude]).addTo(map);

      map.invalidateSize();

      alert(`Twoja lokalizacja: ${latitude}, ${longitude}`);
    });
  } else {
    alert('Brak geolokalizacji');
  }
};
// Poproś o zgodę na powiadomienia od razu po załadowaniu, jeśli jeszcze jej nie ma
document.addEventListener('DOMContentLoaded', function() {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
      setTimeout(() => {
    map.invalidateSize();
  }, 300);
  });
  
// Funkcja - pobierz mapę i podziel na puzzle
// document.getElementById('mapExportBtn').onclick = () => {
//   html2canvas(document.getElementById('map')).then(canvas => {
//     // wrzuć raster w prawy górny canvas
//     const rasterCanvas = document.getElementById('raster-canvas');
//     rasterCanvas.getContext('2d').drawImage(canvas, 0, 0, rasterCanvas.width, rasterCanvas.height);
//     // podziel raster na puzzle i rozłóż
//     createPuzzlePieces(rasterCanvas);
//   });
// };
document.getElementById('mapExportBtn').onclick = () => {
    leafletImage(map, function(err, canvas) {
      if (err) {
        console.error('Błąd przy generowaniu obrazu mapy:', err);
        alert('Nie udało się pobrać mapy ');
        return;
      }
  
      const rasterCanvas = document.getElementById('raster-canvas');
      const ctx = rasterCanvas.getContext('2d');
  
      // wyczyść i narysuj mapę na kanwie
      ctx.clearRect(0, 0, rasterCanvas.width, rasterCanvas.height);
      ctx.drawImage(canvas, 0, 0, rasterCanvas.width, rasterCanvas.height);
  
      createPuzzlePieces(rasterCanvas);
    });
  };
  
// Przy starcie stwórz sloty (puste tło) na puzzle i na planszę
function makeEmptySlots(containerId){
  const area = document.getElementById(containerId);
  area.innerHTML = "";
  for(let i=0;i<PUZZLES*PUZZLES;i++){
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.dataset.pos = i;
    area.appendChild(slot);
  }
}
makeEmptySlots('puzzle-table');
makeEmptySlots('puzzle-board');

// Puzzle – podział
function createPuzzlePieces(rasterCanvas){
  const area = document.getElementById('puzzle-table');
  area.innerHTML = "";
  let pieces = [];
  const w = rasterCanvas.width / PUZZLES, h = rasterCanvas.height / PUZZLES;
  for(let y=0;y<PUZZLES;y++){
    for(let x=0;x<PUZZLES;x++){
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(
        rasterCanvas, x*w, y*h, w, h, 0, 0, w, h
      );
      c.className = 'puzzle-piece';
      c.draggable = true;
      c.dataset.x = x;
      c.dataset.y = y;
      pieces.push(c);
    }
  }
  // wymieszaj
  for(const c of shuffle(pieces)) area.appendChild(c);

  setDrags(pieces);

  fillPuzzleBoardWithSlots();
}

function setDrags(pieces){
  pieces.forEach(piece => {
    piece.addEventListener('dragstart', ev =>
      ev.dataTransfer.setData('piece-x', piece.dataset.x)
    );
    piece.addEventListener('dragstart', ev =>
      ev.dataTransfer.setData('piece-y', piece.dataset.y)
    );
  });

  // Dla slotów w planszy
  const slots = document.querySelectorAll('#puzzle-board .slot');
  slots.forEach(slot => {
    slot.ondragover = ev => ev.preventDefault();
    slot.ondrop = function(ev) {
      ev.preventDefault();
      if (slot.children.length) return;

      const px = ev.dataTransfer.getData('piece-x');
      const py = ev.dataTransfer.getData('piece-y');
      const found = Array.from(document.querySelectorAll('.puzzle-piece'))
        .find(pc => pc.dataset.x==px && pc.dataset.y==py);
      if(!found) return;
      slot.appendChild(found);
      checkCompleted();
    }
  });
}

// plansza do układania – zawsze 16 slotów, nawet pustych!
function fillPuzzleBoardWithSlots(){
  const area = document.getElementById('puzzle-board');
  area.innerHTML = "";
  for(let y=0;y<PUZZLES;y++){
    for(let x=0;x<PUZZLES;x++){
      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.dataset.x = x;
      slot.dataset.y = y;
      area.appendChild(slot);
    }
  }
  // enable drag'n'drop
  setDrags(Array.from(document.querySelectorAll('#puzzle-table .puzzle-piece')));
}

// Fisher-Yates shuffle
function shuffle(a){
  let arr = a.slice();
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Sprawdź czy układanka jest ułożona
function checkCompleted(){
  let correct=0;
  document.querySelectorAll('#puzzle-board .slot').forEach(slot=>{
    const pc = slot.querySelector('.puzzle-piece');
    if(pc && slot.dataset.x==pc.dataset.x && slot.dataset.y==pc.dataset.y)
      correct++;
  });
  if(correct===PUZZLES*PUZZLES){
    console.log('Układanka ułożona poprawnie!');
    notifyWin();
  }
}

// Powiadomienie systemowe po ułożeniu!
// function notifyWin(){
//   if (Notification.permission === "granted") {
//     new Notification("Brawo! Puzzle ułożone.");
//   } else if (Notification.permission !== "denied") {
//     Notification.requestPermission().then(permission => {
//       if (permission === "granted") new Notification("Brawo! Puzzle ułożone.");
//     });
//   }
// }
function notifyWin() {
    // Jeśli przeglądarka nie obsługuje Notification API
    if (!("Notification" in window)) {
      alert("Brawo! Puzzle ułożone poprawnie!");
      return;
    }
  
    // Jeśli już mamy zgodę – pokaż powiadomienie
    if (Notification.permission === "granted") {
      new Notification("Brawo! Puzzle ułożone poprawnie!");
    } 
    // Jeśli zgoda nie została jeszcze nadana – poproś użytkownika
    else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          new Notification("Brawo! Puzzle ułożone poprawnie!");
        } else {
          alert("Brawo! Puzzle ułożone poprawnie");
        }
      });
    } 
    // Jeśli użytkownik odrzucił powiadomienia
    else {
      alert("Brawo! Puzzle ułożone poprawnie!");
    }
  }
  
// Odśwież sloty na starcie
fillPuzzleBoardWithSlots();
