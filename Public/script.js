document.addEventListener('DOMContentLoaded', () => {
    // Run on all pages
    updateHeader();
    updateCartButton();

    // Page-specific setup
    if (document.getElementById('product-grid-container')) loadProducts();
    if (document.querySelector('.cart-page')) displayCart();
    if (document.querySelector('.checkout-page')) setupCheckoutPage();
    if (document.getElementById('signup-form')) setupSignupForm();
    if (document.getElementById('login-form')) setupLoginForm();
    if (document.getElementById('add-product-form')) setupAddProductForm();
    if (document.getElementById('products-table')) setupManageProductsPage();
    if (document.getElementById('orders-table')) setupManageOrdersPage();
    if (document.getElementById('my-orders-table')) setupMyOrdersPage();
});

// --- HEADER AND AUTH LOGIC (Updated to show Admin link) ---
async function updateHeader() {
    try {
        const response = await fetch('/api/check-auth');
        const data = await response.json();
        const nav = document.querySelector('nav');
        
        if (data.loggedIn) {
            let adminLink = '';
            // Check if the isAdmin flag is true
            if (data.isAdmin) {
                adminLink = `<a href="admin.html" style="color: yellow; font-weight: bold;">Admin Panel</a>`;
            }

            nav.innerHTML = `
                ${adminLink}
                <a href="my-orders.html">My Orders</a>
                <a href="#">Welcome, ${data.user.username}</a>
                <a href="#" id="logout-btn">Logout</a>
                <a href="cart.html" class="cart-button">Cart</a>
            `;
            document.getElementById('logout-btn').addEventListener('click', async () => {
                await fetch('/api/logout', { method: 'POST' });
                window.location.href = 'index.html';
            });
        } else {
            nav.innerHTML = `
                <a href="login.html">Login</a>
                <a href="cart.html" class="cart-button">Cart</a>
            `;
        }
        updateCartButton();
    } catch (error) {
        console.error('Error checking auth status:', error);
    }
}


// --- All other functions are unchanged ---
async function setupMyOrdersPage(){const tableBody=document.getElementById("my-orders-table-body");try{const response=await fetch("/api/my-orders");if(!response.ok){window.location.href="login.html";return}const orders=await response.json();if(orders.length===0){tableBody.innerHTML='<tr><td colspan="4" style="text-align: center;">You have not placed any orders yet.</td></tr>';return}tableBody.innerHTML="";orders.forEach(order=>{const row=document.createElement("tr");const orderDate=(new Date(order.createdAt)).toLocaleDateString();const statusClass=`status-${order.status.toLowerCase()}`;row.innerHTML=`
                <td>${order._id}</td>
                <td>${orderDate}</td>
                <td>$${order.totalAmount.toFixed(2)}</td>
                <td class="${statusClass}">${order.status}</td>
            `;tableBody.appendChild(row)})}catch(err){console.error("Error fetching my orders:",err)}}
async function setupManageOrdersPage(){const tableBody=document.getElementById("orders-table-body");const response=await fetch("/api/orders");const orders=await response.json();tableBody.innerHTML="";orders.forEach(order=>{const row=document.createElement("tr");const orderDate=(new Date(order.createdAt)).toLocaleDateString();row.innerHTML=`
            <td>${order._id}</td>
            <td>${order.user.email}</td>
            <td>${orderDate}</td>
            <td>$${order.totalAmount.toFixed(2)}</td>
            <td>
                <select class="status-select" data-id="${order._id}">
                    <option value="Pending" ${order.status==="Pending"?"selected":""}>Pending</option>
                    <option value="Shipped" ${order.status==="Shipped"?"selected":""}>Shipped</option>
                    <option value="Delivered" ${order.status==="Delivered"?"selected":""}>Delivered</option>
                    <option value="Cancelled" ${order.status==="Cancelled"?"selected":""}>Cancelled</option>
                </select>
            </td>
        `;tableBody.appendChild(row)});tableBody.addEventListener("change",async e=>{if(e.target.classList.contains("status-select")){const orderId=e.target.dataset.id;const newStatus=e.target.value;try{const res=await fetch(`/api/orders/${orderId}/status`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:newStatus})});if(res.ok){alert("Order status updated!")}else{alert("Failed to update status.")}}catch(err){alert("An error occurred.")}}})}
async function setupManageProductsPage(){const tableBody=document.getElementById("products-table-body");const response=await fetch("/api/products");const products=await response.json();tableBody.innerHTML="";products.forEach(product=>{const row=document.createElement("tr");row.innerHTML=`
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td>
                <button class="delete-btn" data-id="${product._id}">Delete</button>
            </td>
        `;tableBody.appendChild(row)});tableBody.addEventListener("click",async e=>{if(e.target.classList.contains("delete-btn")){const productId=e.target.dataset.id;if(confirm("Are you sure you want to delete this product?")){try{const res=await fetch(`/api/products/${productId}`,{method:"DELETE"});if(res.ok){alert("Product deleted!");e.target.closest("tr").remove()}else{alert("Failed to delete product.")}}catch(err){alert("An error occurred.")}}}})}
function setupAddProductForm(){const form=document.getElementById("add-product-form");form.addEventListener("submit",async e=>{e.preventDefault();const productData={name:document.getElementById("product-name").value,price:document.getElementById("product-price").value,image:document.getElementById("product-image").value,category:document.getElementById("product-category").value};try{const response=await fetch("/api/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(productData)});const result=await response.json();if(response.ok){alert("Product added successfully!");form.reset()}else{alert(`Error: ${result.message}`)}}catch(err){alert("An error occurred. Please try again.")}})}
function setupLoginForm(){const form=document.getElementById("login-form");form.addEventListener("submit",async e=>{e.preventDefault();const email=document.getElementById("email").value;const password=document.getElementById("password").value;try{const response=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const result=await response.json();if(response.ok){alert("Login successful!");const params=new URLSearchParams(window.location.search);const redirectUrl=params.get("redirect");window.location.href=redirectUrl||"index.html"}else{alert(`Error: ${result.message}`)}}catch(err){alert("An error occurred. Please try again.")}})}
function setupSignupForm(){const form=document.getElementById("signup-form");form.addEventListener("submit",async e=>{e.preventDefault();const username=document.getElementById("username").value;const email=document.getElementById("email").value;const password=document.getElementById("password").value;try{const response=await fetch("/api/signup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,email,password})});const result=await response.json();if(response.ok){alert("Signup successful! Please login.");window.location.href="login.html"}else{alert(`Error: ${result.message}`)}}catch(err){alert("An error occurred. Please try again.")}})}
async function loadProducts(){try{const params=new URLSearchParams(window.location.search);const category=params.get("category");let apiUrl="/api/products";if(category){apiUrl=`/api/products?category=${category}`;document.querySelector(".products h2").textContent=category}const response=await fetch(apiUrl);const products=await response.json();const productGrid=document.getElementById("product-grid-container");productGrid.innerHTML="";if(products.length===0){productGrid.innerHTML="<p>No products found in this category.</p>";return}products.forEach(product=>{const productCardHTML=`
                <div class="product-card">
                    <img src="${product.image}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p class="price">$${product.price.toFixed(2)}</p>
                    <div class="card-actions">
                        <button class="add-to-cart-btn">Add to Cart</button>
                        <div class="quantity-controls hidden">
                            <button class="quantity-btn minus-btn">-</button>
                            <input type="text" value="1" readonly>
                            <button class="quantity-btn plus-btn">+</button>
                        </div>
                    </div>
                </div>
            `;productGrid.innerHTML+=productCardHTML});setupProductPage()}catch(error){console.error("Failed to load products:",error)}}
function getCart(){return JSON.parse(localStorage.getItem("nikksShopCart"))||[]}
function saveCart(cart){localStorage.setItem("nikksShopCart",JSON.stringify(cart));updateCartButton()}
function setupProductPage(){const productCards=document.querySelectorAll(".product-card");const cart=getCart();productCards.forEach(card=>{const productName=card.querySelector("h3").innerText;const addToCartBtn=card.querySelector(".add-to-cart-btn");const quantityControls=card.querySelector(".quantity-controls");const quantityInput=card.querySelector("input");const plusBtn=card.querySelector(".plus-btn");const minusBtn=card.querySelector(".minus-btn");const productInCart=cart.find(p=>p.name===productName);if(productInCart){addToCartBtn.classList.add("hidden");quantityControls.classList.remove("hidden");quantityInput.value=productInCart.quantity}addToCartBtn.addEventListener("click",()=>{addToCartBtn.classList.add("hidden");quantityControls.classList.remove("hidden");quantityInput.value=1;updateProductInCart(productName,1)});plusBtn.addEventListener("click",()=>{let newQuantity=parseInt(quantityInput.value)+1;quantityInput.value=newQuantity;updateProductInCart(productName,newQuantity)});minusBtn.addEventListener("click",()=>{let newQuantity=parseInt(quantityInput.value)-1;if(newQuantity>0){quantityInput.value=newQuantity;updateProductInCart(productName,newQuantity)}else{quantityControls.classList.add("hidden");addToCartBtn.classList.remove("hidden");removeProductFromCart(productName)}})})}
function updateProductInCart(productName,quantity){let cart=getCart();let product=cart.find(p=>p.name===productName);if(product){product.quantity=quantity}else{const card=[...document.querySelectorAll(".product-card")].find(c=>c.querySelector("h3").innerText===productName);const productPriceText=card.querySelector(".price").innerText;const productImage=card.querySelector("img").src;const price=parseFloat(productPriceText.replace(/[^0-9.-]+/g,""));cart.push({name:productName,price:price,image:productImage,quantity:quantity})}saveCart(cart);if(document.querySelector(".cart-page"))displayCart();if(document.querySelector(".checkout-page"))setupCheckoutPage()}
function removeProductFromCart(productName){let cart=getCart();const updatedCart=cart.filter(p=>p.name!==productName);saveCart(updatedCart);if(document.querySelector(".cart-page"))displayCart();if(document.querySelector(".checkout-page"))setupCheckoutPage()}
function displayCart(){const cartItemsContainer=document.getElementById("cart-items-container");if(!cartItemsContainer)return;const cart=getCart();updateTotals(cart);if(cart.length===0){cartItemsContainer.innerHTML="<p>Your cart is empty.</p>";return}cartItemsContainer.innerHTML="";cart.forEach(product=>{const price=typeof product.price==="number"?product.price.toFixed(2):product.price;const cartItemHTML=`
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">
                <div class="item-details">
                    <h3>${product.name}</h3>
                    <p class="price">$${price}</p>
                    <button class="remove-btn" data-name="${product.name}">Remove</button>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn minus-btn" data-name="${product.name}">-</button>
                    <input type="text" value="${product.quantity}" readonly>
                    <button class="quantity-btn plus-btn" data-name="${product.name}">+</button>
                </div>
            </div>
        `;cartItemsContainer.innerHTML+=cartItemHTML});addCartEventListeners()}
function addCartEventListeners(){const cartItemsContainer=document.getElementById("cart-items-container");if(!cartItemsContainer)return;cartItemsContainer.addEventListener("click",e=>{const target=e.target;const productName=target.dataset.name;if(!productName)return;let product=getCart().find(p=>p.name===productName);if(!product)return;if(target.classList.contains("plus-btn"))updateProductInCart(productName,product.quantity+1);else if(target.classList.contains("minus-btn")){if(product.quantity>1)updateProductInCart(productName,product.quantity-1);else removeProductFromCart(productName)}else if(target.classList.contains("remove-btn"))removeProductFromCart(productName)})}
function updateTotals(cart){const subtotalEl=document.getElementById("subtotal-price");const totalEl=document.getElementById("total-price");const shippingCost=50;let subtotal=0;cart.forEach(product=>{const price=typeof product.price==="number"?product.price:parseFloat(product.price.replace(/[^0-9.-]+/g,""));subtotal+=price*product.quantity});if(subtotalEl)subtotalEl.innerText=`$${subtotal.toFixed(2)}`;if(totalEl)totalEl.innerText=`$${(subtotal+shippingCost).toFixed(2)}`;if(cart.length===0){if(subtotalEl)subtotalEl.innerText=`$0.00`;if(totalEl)totalEl.innerText=`$0.00`}}
function updateCartButton(){const cart=getCart();const totalItems=cart.reduce((sum,product)=>sum+product.quantity,0);const cartButton=document.querySelector(".cart-button");if(cartButton){cartButton.innerText=totalItems>0?`Cart (${totalItems})`:"Cart"}}
async function setupCheckoutPage(){const authResponse=await fetch("/api/check-auth");const authData=await authResponse.json();if(!authData.loggedIn){alert("You must be logged in to proceed to checkout.");window.location.href=`login.html?redirect=checkout.html`;return}const summaryContainer=document.getElementById("checkout-items-summary");const totalEl=document.getElementById("checkout-total-price");const form=document.getElementById("shipping-form");const placeOrderBtn=document.getElementById("place-order-btn");const cart=getCart();const shippingCost=50;let subtotal=0;summaryContainer.innerHTML="";cart.forEach(product=>{const price=typeof product.price==="number"?product.price:parseFloat(product.price);subtotal+=price*product.quantity;const itemHTML=`
            <div class="checkout-item-line">
                <span class="name">${product.name} (x${product.quantity})</span>
                <span class="price">$${(price*product.quantity).toFixed(2)}</span>
            </div>
        `;summaryContainer.innerHTML+=itemHTML});const total=subtotal+shippingCost;totalEl.innerText=cart.length>0?`$${total.toFixed(2)}`:"$0.00";placeOrderBtn.addEventListener("click",async()=>{if(cart.length===0)return alert("Your cart is empty!");const address={fullName:form.elements[0].value,address:form.elements[1].value,city:form.elements[2].value,pincode:form.elements[3].value,mobile:form.elements[4].value};if(!address.fullName||!address.address||!address.city||!address.pincode||!address.mobile){return alert("Please fill out all address fields.")}try{const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({cart:cart,address:address,totalAmount:total})});const result=await response.json();if(response.ok){saveCart([]);window.location.href="thankyou.html"}else{alert(`Error: ${result.message}`)}}catch(err){alert("An error occurred while placing your order.")}})}