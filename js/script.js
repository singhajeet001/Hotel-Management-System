/* Demo data & utilities */
const rooms = [
    {id:'r1',title:'Standard Room',price:3500,people:2,imgs:['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBh-WvNq23IuIJbG54c85nWvHxNxULRuBZHp6pTipSeMzACP8QCnqJzixj6RuOx8jAb_U&usqp=CAU'],amen:['WiFi','Breakfast','AC']},
    {id:'r2',title:'Deluxe Room',price:5200,people:3,imgs:['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=60'],amen:['WiFi','Breakfast','Pool']},
    {id:'r3',title:'Suite',price:9800,people:4,imgs:['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=60'],amen:['WiFi','Breakfast','Jacuzzi']}
  ];
  
  // localStorage helpers for demo bookings
  function loadBookings(){
    const json = localStorage.getItem('demo_bookings');
    return json ? JSON.parse(json) : [];
  }
  function saveBookings(arr){ localStorage.setItem('demo_bookings', JSON.stringify(arr)); }
  
  function uid(){ return 'b'+Math.random().toString(36).slice(2,9); }
  
  /* Render rooms */
  const roomsList = document.getElementById('roomsList');
  function renderRooms(){
    roomsList.innerHTML='';
    rooms.forEach(r=>{
      const el = document.createElement('div'); el.className='room';
      el.innerHTML = `
        <img src="${r.imgs[0]}" alt="${r.title}">
        <h3>${r.title}</h3>
        <div class="muted">Capacity: ${r.people} · ₹${r.price}/night</div>
        <div class="amenities">${r.amen.map(a=>`<div class="chip small" style="background:#f1f5f9">${a}</div>`).join('')}</div>
        <div class="price-row">
          <div style="font-weight:700">₹${r.price}</div>
          <div><button class="cta" onclick="openBooking('${r.id}')">Book Now</button></div>
        </div>
      `;
      roomsList.appendChild(el);
    });
  }
  renderRooms();
  
  /* Modal logic */
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalContent = document.getElementById('modalContent');
  
  function openModal(html){ modalContent.innerHTML = html; modalBackdrop.style.display='flex'; }
  function closeModal(){ modalBackdrop.style.display='none'; modalContent.innerHTML=''; }
  
  document.getElementById('modalBackdrop').addEventListener('click', (e)=>{ if(e.target===modalBackdrop) closeModal(); });
  
  window.openBooking = function(roomId){
    const room = rooms.find(r=>r.id===roomId);
    openModal(`
      <h3>Book — ${room.title}</h3>
      <p class="muted">Price: ₹${room.price}/night · Capacity: ${room.people}</p>
      <div class="booking-form">
        <label>Check-in</label>
        <input type="date" id="bCheckIn">
        <label>Check-out</label>
        <input type="date" id="bCheckOut">
        <div class="form-row">
          <select id="bGuests"><option>1</option><option>2</option><option>3</option><option>4</option></select>
          <select id="bExtras"><option value="0">No extras</option><option value="500">Airport pickup - ₹500</option><option value="350">Breakfast for 2 - ₹350</option></select>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">
          <button class="secondary" onclick="closeModal()">Cancel</button>
          <button class="cta" onclick="confirmBooking('${room.id}')">Confirm & Pay</button>
        </div>
      </div>
    `);
  };
  
  window.confirmBooking = function(roomId){
    const checkIn = document.getElementById('bCheckIn').value;
    const checkOut = document.getElementById('bCheckOut').value;
    if(!checkIn || !checkOut){ alert('Please select dates'); return; }
    const nights = (new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24);
    if(nights<=0){ alert('Check-out must be after check-in'); return; }
    const room = rooms.find(r=>r.id===roomId);
    const extras = Number(document.getElementById('bExtras').value);
    const amount = room.price * nights + extras;
  
    const bookings = loadBookings();
    const booking = {id:uid(),room:room.title,checkIn,checkOut,nights,amount,status:'Confirmed',guest:localStorage.getItem('demo_user') || 'Guest'};
    bookings.push(booking); saveBookings(bookings);
    closeModal();
    alert('Booking confirmed! (Demo) — Booking ID: ' + booking.id + '\nAmount: ₹' + amount);
    renderBookingsTable();
    renderCustomerBookings();
  };
  
  /* Admin demo functions */
  function renderBookingsTable(){
    const tbody = document.querySelector('#bookingsTable tbody');
    const bookings = loadBookings();
    tbody.innerHTML = '';
    bookings.forEach(b=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${b.id}</td><td>${b.guest}</td><td>${b.room}</td><td>${b.checkIn} → ${b.checkOut}</td><td>₹${b.amount}</td><td>${b.status}</td>`;
      tbody.appendChild(tr);
    });
  }
  document.getElementById('loadBookings').addEventListener('click', ()=>renderBookingsTable());
  document.getElementById('clearBookings').addEventListener('click', ()=>{ if(confirm('Clear demo bookings?')){ localStorage.removeItem('demo_bookings'); renderBookingsTable(); } });
  
  /* Quick search & CTAs */
  document.getElementById('quickSearch').addEventListener('click', ()=>{ document.getElementById('rooms').scrollIntoView({behavior:'smooth'}); });
  document.getElementById('bookNowTop').addEventListener('click', ()=>{ document.getElementById('rooms').scrollIntoView({behavior:'smooth'}); });
  document.getElementById('bookOffer').addEventListener('click', ()=>{ openBooking('r2'); });
  document.getElementById('viewRooms').addEventListener('click', ()=>{ document.getElementById('rooms').scrollIntoView({behavior:'smooth'}); });
  
  /* Auth (simple demo) */
  document.getElementById('loginBtn').addEventListener('click', ()=>{
    openModal(`
      <h3>Login / Register (Demo)</h3>
      <input placeholder="Email" id="authEmail" type="email">
      <input placeholder="Name" id="authName" style="margin-top:8px">
      <div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">
        <button class="secondary" onclick="closeModal()">Close</button>
        <button class="cta" onclick="doLogin()">Save</button>
      </div>
    `);
  });
  
  function doLogin(){
    const email = document.getElementById('authEmail').value;
    const name = document.getElementById('authName').value || 'Guest';
    if(!email){ alert('Please provide an email (demo)'); return; }
    localStorage.setItem('demo_user', name);
    closeModal();
    document.getElementById('customerArea').innerHTML = `<div><strong>Welcome, ${name}</strong><p class="muted">You can view your bookings below.</p><div id="custBookings"></div></div>`;
    renderCustomerBookings();
  }
  
  function renderCustomerBookings(){
    const user = localStorage.getItem('demo_user');
    const all = loadBookings();
    const mine = all.filter(b=>b.guest===user || user==='Guest');
    const container = document.getElementById('custBookings');
    if(!container) return;
    container.innerHTML = '';
    mine.forEach(b=>{
      const d = document.createElement('div'); d.style.padding='8px'; d.style.marginTop='8px'; d.style.background='#fff'; d.style.borderRadius='8px';
      d.innerHTML = `<div><strong>${b.room}</strong></div><div class="muted">${b.checkIn} → ${b.checkOut} · ₹${b.amount} · ${b.status}</div>`;
      container.appendChild(d);
    });
  }
  
  // If already logged in on page load
  if(localStorage.getItem('demo_user')){ document.getElementById('customerArea').innerHTML = `<div><strong>Welcome, ${localStorage.getItem('demo_user')}</strong><p class="muted">You can view your bookings below.</p><div id="custBookings"></div></div>`; renderCustomerBookings(); }
  
  /* Contact form (demo) */
  document.getElementById('contactForm').addEventListener('submit', (e)=>{
    e.preventDefault(); alert('Thanks! We received your message (demo).'); e.target.reset();
  });
  
  /* Initial render of bookings table (if any) */
  renderBookingsTable();
  