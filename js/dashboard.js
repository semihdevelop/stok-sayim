// LOADING
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        document.getElementById('loading').style.opacity = '0';
        setTimeout(() => { document.getElementById('loading').style.display = 'none'; }, 500);
        document.querySelector('.app').style.display = 'flex';
    }, 500);
});

// USER MENU
function toggleUserMenu(e) {
    e.stopPropagation();
    document.getElementById("userMenu").classList.toggle("show");
}
document.addEventListener("click", () => { document.getElementById("userMenu").classList.remove("show"); });

// NAVIGATION
function navigate(page, event) {
    document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
    document.getElementById(page).classList.remove("hidden");
    document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
    if (event) event.currentTarget.classList.add("active");
    document.getElementById("title").innerText = event ? event.currentTarget.innerText.trim() : page;
}

// USERS & ROLES
const users = [
    { u: "admin", p: "1234", name: "Admin", role: "admin" },
    { u: "manager", p: "1234", name: "Manager", role: "manager" },
    { u: "user", p: "1234", name: "Kullanıcı", role: "user" }
];
let currentRole = "admin";

// LOGIN
function login() {
    let u = document.getElementById("u").value;
    let p = document.getElementById("p").value;
    let user = users.find(x => x.u === u && x.p === p);
    if(!user){ Swal.fire("Hata","Kullanıcı veya şifre yanlış","error"); return; }
    document.getElementById("currentUser").innerText = user.name;
    currentRole = user.role;
    closeLogin();
    Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer)
            toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
    }).fire({
        icon: "success",
        title: "Giriş Başarılı"
    });
    updateAdminUI();
}
function openLogin() { document.getElementById("loginModal").classList.add("show"); }
function closeLogin() { document.getElementById("loginModal").classList.remove("show"); }

// LOGOUT
function logout() {
    Swal.fire({
        title: 'Çıkış Yapmak İstiyor musunuz?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Evet, çıkış yap!',
        cancelButtonText: 'İptal'
    }).then((result) => {
        if(result.isConfirmed) window.location.href='index.html';
    });
}

// ADMIN UI
function updateAdminUI() {
    document.querySelectorAll(".admin-only").forEach(el=>{
        el.style.display = currentRole==="admin" ? "inline" : "none";
    });
}

// DEPO
let depoList = [];
function addDepo() {
    if(currentRole!=="admin"){ Swal.fire("Hata","Yetkiniz yok","error"); return; }
    let name = document.getElementById("depoName").value.trim();
    let loc = document.getElementById("depoLocation").value.trim();
    if(!name){ Swal.fire("Hata","Depo adı gerekli","error"); return; }
    const depo = { id: depoList.length+1, name, location: loc, date: new Date().toLocaleDateString() };
    depoList.push(depo);
    renderDepo();
    document.getElementById("depoName").value="";
    document.getElementById("depoLocation").value="";
    updateProductDepoDropdown();
}
function renderDepo() {
    let tbody = document.getElementById("depoList");
    tbody.innerHTML="";
    depoList.forEach(d=>{
        let tr = document.createElement("tr");
        tr.innerHTML = `<td>${d.id}</td><td>${d.name}</td><td>${d.location}</td><td>${d.date}</td>
        <td class="admin-only"><button class="delete" onclick="confirmDeleteDepo(${d.id})">Sil</button></td>`;
        tbody.appendChild(tr);
    });
    document.getElementById("totalDepo").innerText = depoList.length;
}
function confirmDeleteDepo(id){
    Swal.fire({
        title: 'Bu depoyu silmek istediğinize emin misiniz?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Evet, sil',
        cancelButtonText: 'İptal'
    }).then(result=>{
        if(result.isConfirmed) deleteDepo(id);
    });
}
function deleteDepo(id){ depoList = depoList.filter(d=>d.id!==id); renderDepo(); updateProductDepoDropdown(); }

// PRODUCT
let productList = [];
function updateProductDepoDropdown() {
    const sel = document.getElementById("productDepo");
    sel.innerHTML = "<option value=''>Depo Seç</option>";
    depoList.forEach(d=>sel.innerHTML+=`<option value='${d.name}'>${d.name}</option>`);
}
function addProduct() {
    let name = document.getElementById("productName").value.trim();
    let qty = parseInt(document.getElementById("productQty").value);
    let price = parseFloat(document.getElementById("productPrice").value);
    let depo = document.getElementById("productDepo").value;
    if(!name || !qty || !price || !depo){ Swal.fire("Hata","Tüm alanları doldurun","error"); return; }
    const product = { name, qty, price, depo };
    productList.push(product);
    renderProducts();
    document.getElementById("productName").value="";
    document.getElementById("productQty").value="";
    document.getElementById("productPrice").value="";
    document.getElementById("productDepo").value="";
}
function renderProducts() {
    const tbody = document.getElementById("productList");
    tbody.innerHTML="";
    let totalValue = 0;
    productList.forEach((p,i)=>{
        const total = p.qty*p.price;
        totalValue+=total;
        let tr = document.createElement("tr");
        tr.innerHTML=`<td>${p.name}</td><td>${p.qty}</td><td>${p.price.toFixed(2)}</td><td>${total.toFixed(2)}</td><td>${p.depo}</td>
        <td class="admin-only"><button class="delete" onclick="confirmDeleteProduct(${i})">Sil</button></td>`;
        tbody.appendChild(tr);
    });
    document.getElementById("totalProducts").innerText = productList.length;
    document.getElementById("totalValue").innerText = totalValue.toFixed(2);
}
function confirmDeleteProduct(index){
    Swal.fire({
        title: 'Bu ürünü silmek istediğinize emin misiniz?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Evet, sil',
        cancelButtonText: 'İptal'
    }).then(result=>{
        if(result.isConfirmed) deleteProduct(index);
    });
}
function deleteProduct(index){ productList.splice(index,1); renderProducts(); }

// FILTER
function filterProduct() {
    const term = document.getElementById("productSearch").value.toLowerCase();
    document.querySelectorAll("#productList tr").forEach(tr=>{
        tr.style.display = tr.children[0].innerText.toLowerCase().includes(term) || tr.children[4].innerText.toLowerCase().includes(term) ? "" : "none";
    });
}
function filterDepo() {
    const term = document.getElementById("depoSearch").value.toLowerCase();
    document.querySelectorAll("#depoList tr").forEach(tr=>{
        tr.style.display = tr.children[1].innerText.toLowerCase().includes(term) ? "" : "none";
    });
}

// SETTINGS
function saveSettings() {
    const name = document.getElementById("systemName").value.trim();
    const theme = document.getElementById("themeSelect").value;
    if(name) document.getElementById("systemNameDisplay").innerText = name;
    document.body.className = theme==="dark" ? "dark" : "";
    Swal.fire({icon:"success",title:"Ayarlar kaydedildi",toast:true,position:"top-end",timer:2000,showConfirmButton:false});
}

// INITIAL
updateAdminUI();