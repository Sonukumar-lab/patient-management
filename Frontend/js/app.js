// frontend/js/app.js
const API = "http://localhost:8080/api";

function showMsg(msg){
  const el = document.getElementById('msg'); 
  if(el){ 
    el.textContent = msg; 
    setTimeout(()=>el.textContent='', 3000);
  }
}

/* ---------- Auth ---------- */
async function login(){
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  try{
    const res = await fetch(API + '/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({username,password})
    });
    const data = await res.json();
    if(!res.ok){ showMsg(data.error || 'Login failed'); return; }
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('username', username);
    window.location.href = 'dashboard.html';
  } catch(e){ showMsg('Network error'); }
}

async function signup(){
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;
  try{
    const res = await fetch(API + '/auth/signup', {
      method:'POST', 
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({username,password,role})
    });
    const data = await res.json();
    if(!res.ok){ showMsg(data.error || 'Signup failed'); return; }
    showMsg('Account created. Go to login.');
    setTimeout(()=>window.location.href='index.html', 1200);
  } catch(e){ showMsg('Network error'); }
}

/* ---------- Dashboard ---------- */
if(window.location.pathname.endsWith('dashboard.html')){
  const token = localStorage.getItem('token');
  if(!token) window.location.href='index.html';

  const role = localStorage.getItem('role');
  const who = document.getElementById('who');
  who.textContent = localStorage.getItem('username') + ' ('+role+')';

  // Show/Hide Add Patient button based on role
  const addBtn = document.getElementById('addBtn');
  if(role === "ADMIN") {
    addBtn.style.display = "none"; // Admin ke liye hide
  } else {
    addBtn.style.display = "inline-block"; // User ke liye dikhaye
  }

  const totalEl = document.getElementById('totalPatients'); // Add <span id="totalPatients"></span> in HTML

  document.getElementById('logoutBtn').addEventListener('click', ()=>{
    if(confirm("Are you sure you want to logout?")) {
      localStorage.clear(); 
      location.href='index.html';
    }
  });

  document.getElementById('refreshBtn').addEventListener('click', loadPatients);
  addBtn.addEventListener('click', ()=>openModal());

  const modal = document.getElementById('modal');
  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelBtn');

  cancelBtn.addEventListener('click', ()=> modal.classList.add('hidden'));
  saveBtn.addEventListener('click', savePatient);

  loadPatients();
}

/* ---------- Load Patients ---------- */
async function loadPatients(){
  const tbody = document.querySelector('#patientsTable tbody');
  tbody.innerHTML = '<tr><td colspan="8">Loading...</td></tr>';
  const token = localStorage.getItem('token');
  try{
    const res = await fetch(API + '/patients', { headers: { Authorization: 'Bearer '+token }});
    if(!res.ok){ tbody.innerHTML='<tr><td colspan="8">Error loading</td></tr>'; return; }
    const list = await res.json();
    tbody.innerHTML = '';

    const totalEl = document.getElementById('totalPatients');
    if(totalEl) totalEl.textContent = list.length;

    list.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${p.id}</td>
        <td>${p.name || ''}</td>
        <td>${p.age || ''}</td>
        <td>${p.gender || ''}</td>
        <td>${p.diagnosis || ''}</td>
        <td>${p.phone || ''}</td>
        <td>${p.address || ''}</td>
        <td>
          <button class="small" onclick="editPatient(${p.id})">Edit</button>
          <button class="small" onclick="deletePatient(${p.id})">Delete</button>
        </td>`;
      tbody.appendChild(tr);
    });
  } catch(e){ console.error(e); }
}

/* ---------- Modal ---------- */
function openModal(patient = null){
  const modal = document.getElementById('modal');
  modal.classList.remove('hidden');
  document.getElementById('modalTitle').textContent = patient ? 'Edit Patient' : 'Add Patient';
  document.getElementById('pname').value = patient?.name || '';
  document.getElementById('page').value = patient?.age || '';
  document.getElementById('pgender').value = patient?.gender || 'Male';
  document.getElementById('pdiagnosis').value = patient?.diagnosis || '';
  document.getElementById('pphone').value = patient?.phone || '';
  document.getElementById('paddress').value = patient?.address || '';
  modal.dataset.editId = patient?.id || '';
}

/* ---------- Save Patient ---------- */
async function savePatient(){
  const modal = document.getElementById('modal');
  const id = modal.dataset.editId;
  const payload = {
    name: document.getElementById('pname').value,
    age: parseInt(document.getElementById('page').value) || null,
    gender: document.getElementById('pgender').value,
    diagnosis: document.getElementById('pdiagnosis').value,
    phone: document.getElementById('pphone').value,
    address: document.getElementById('paddress').value
  };
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  try{
    let res;
    if(id){
      if(role !== "ADMIN"){  
        alert("Only Admin can edit patients!");
        return;
      }
      res = await fetch(API + '/patients/' + id, {
        method:'PUT', headers:{'Content-Type':'application/json', 'Authorization':'Bearer '+token},
        body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(API + '/patients', {
        method:'POST', headers:{'Content-Type':'application/json', 'Authorization':'Bearer '+token},
        body: JSON.stringify(payload)
      });
    }

    if(!res.ok){
      if(res.status === 403){ alert("Only Admin can perform this action!"); return; }
      const err = await res.json();
      alert(err.error || 'Operation failed');
    } else {
      document.getElementById('modal').classList.add('hidden');
      alert(id ? "Patient updated successfully!" : "Patient added successfully!");
      loadPatients();
    }
  } catch(e){ alert('Network error'); }
}

/* ---------- Edit Patient ---------- */
async function editPatient(id){
  const role = localStorage.getItem('role');
  if(role !== "ADMIN"){  
    alert("Only Admin can edit patients!");
    return;
  }
  const token = localStorage.getItem('token');
  const res = await fetch(API + '/patients/' + id, { headers:{ Authorization: 'Bearer '+token}});
  if(res.ok){
    const p = await res.json();
    openModal(p);
  } else alert('Cannot fetch patient');
}

/* ---------- Delete Patient ---------- */
async function deletePatient(id){
  const role = localStorage.getItem('role');
  if(role !== "ADMIN"){  
    alert("Only Admin can delete patients!");
    return;
  }
  if(!confirm('Delete patient?')) return;
  const token = localStorage.getItem('token');
  const res = await fetch(API + '/patients/' + id, { method:'DELETE', headers:{ Authorization: 'Bearer '+token}});
  if(res.ok){ 
    alert("Patient deleted successfully!");
    loadPatients(); 
  } else {
    if(res.status === 403){ alert("Only Admin can delete patients!"); }
    else { alert('Delete failed'); }
  }
}

/* Expose login/signup to window for pages */
window.login = login;
window.signup = signup;
window.editPatient = editPatient;
window.deletePatient = deletePatient;
window.openModal = openModal;
