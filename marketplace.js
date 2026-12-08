import { auth, db, uploadToCloudinary } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
 collection, addDoc, getDocs, getDoc, doc, query, where, orderBy, limit,
 updateDoc, serverTimestamp, increment
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

export const money=(n,c="USD")=>new Intl.NumberFormat(undefined,{style:"currency",currency:c,maximumFractionDigits:2}).format(Number(n||0));
export const currentUser=()=>new Promise(resolve=>{const unsub=onAuthStateChanged(auth,u=>{unsub();resolve(u)})});
export async function profile(uid){const s=await getDoc(doc(db,"users",uid));return s.exists()?s.data():null}
export async function getProducts({category=null,owner=null,max=100}={}){
 let qy=query(collection(db,"products"),where("status","==","published"),where("storeVisible","==",true),limit(500));
 const snap=await getDocs(qy); let rows=snap.docs.map(d=>({id:d.id,...d.data()}));
 if(category) rows=rows.filter(p=>p.category===category);
 if(owner) rows=rows.filter(p=>p.sellerId===owner);
 return rows.sort(()=>Math.random()-.5).slice(0,max);
}
export function card(p){
 const base=Number(p.sellerPrice||0), price=base*1.25, discount=Math.max(0,Math.min(80,Number(p.discountPercent||0)));
 const old=discount?price/(1-discount/100):0;
 return `<article class="z-product"><a class="z-product-image" href="product.html?id=${encodeURIComponent(p.id)}"><img loading="lazy" src="${esc(p.images?.[0]||'')}" alt="${esc(p.title)}">${discount?`<b class="z-discount">${discount}% OFF</b>`:''}</a><div class="z-product-body"><small>${esc(p.category||'General')}</small><a class="z-product-title" href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a><div class="z-price">${money(price,p.currency||'USD')} ${discount?`<del>${money(old,p.currency||'USD')}</del>`:''}</div><small>${esc(p.storeName||'Zongo seller')}</small></div></article>`;
}
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function shell(title,body){return `<header class="z-header"><a class="z-brand" href="index.html">ZONGO</a><nav><a href="index.html">Shop</a><a href="categories.html">Categories</a><a href="seller-dashboard.html">Seller</a><a href="affiliate-dashboard.html">Affiliate</a><a href="orders.html">My orders</a><a href="login.html">Login</a></nav></header><main class="z-wrap"><h1>${title}</h1>${body}</main><footer class="z-footer"><div class="z-footer-inner"><div><h3>ZONGO GLOBAL MARKETPLACE</h3><p>Discover products, connect with trusted sellers and grow through our affiliate community.</p></div><div><h3>Explore</h3><a href="index.html">Shop products</a><a href="categories.html">Categories</a><a href="seller-dashboard.html">Sell on Zongo</a><a href="affiliate-dashboard.html">Affiliate programme</a></div><div><h3>Help & policies</h3><a href="help-center.html">Help centre</a><a href="contact.html">Contact us</a><a href="buyer-protection.html">Buyer protection</a><a href="terms.html">Terms & conditions</a><a href="privacy.html">Privacy policy</a></div></div><div class="z-footer-bottom">© ${new Date().getFullYear()} Zongo Global Marketplace. All rights reserved. Secure payments powered by Paystack and PayPal.</div></footer>`}
export function page(content){document.body.innerHTML=content}
export async function requireRole(role){const u=await currentUser();if(!u){location.href="login.html";return null}const p=await profile(u.uid);const old=role==="seller"?"advertiser":"publisher";if(!p||![role,old].includes(p.role)){alert("This area is for "+role+" accounts.");location.href="index.html";return null}return {u,p}}
export async function renderHome(){
 const grid=document.querySelector("#productGrid"); if(!grid)return;
 try{const products=await getProducts({max:100});grid.innerHTML=products.map(card).join("")||"<p>No products listed yet. Be the first seller to upload.</p>";}
 catch(e){grid.innerHTML="<p>Products could not load. Check your connection and Firestore access.</p>";console.error(e)}
}
export async function uploadProduct(form){
 const u=await currentUser(); if(!u)throw Error("Please log in first.");
 const data=new FormData(form); const files=[...form.querySelector('[name="productImages"]').files];
 if(!files.length)throw Error("Upload at least one main product image.");
 const images=await Promise.all(files.map(uploadToCloudinary));
 const variants=[];
 for(const row of form.querySelectorAll(".variant-row")){
  const title=row.querySelector('[name="variantName"]').value.trim(); if(!title)continue;
  const f=row.querySelector('[name="variantImage"]').files[0];
  variants.push({name:title,sku:row.querySelector('[name="variantSku"]').value,price:Number(row.querySelector('[name="variantPrice"]').value||0),stock:Number(row.querySelector('[name="variantStock"]').value||0),image:f?await uploadToCloudinary(f):""});
 }
 const sellerPrice=Number(data.get("sellerPrice"));
 if(!(sellerPrice>0))throw Error("Enter a valid seller price.");
 const p=await profile(u.uid);
 return addDoc(collection(db,"products"),{
  title:data.get("title"),description:data.get("description"),category:data.get("category"),
  brand:data.get("brand"),condition:data.get("condition"),currency:data.get("currency"),
  sellerPrice,price:sellerPrice*1.25,discountPercent:Number(data.get("discountPercent")||0),
  quantity:Number(data.get("quantity")||0),sku:data.get("sku"),weight:data.get("weight"),
  shippingInfo:data.get("shippingInfo"),returnPolicy:data.get("returnPolicy"),
  tags:String(data.get("tags")||"").split(",").map(x=>x.trim()).filter(Boolean),
  images,variants,sellerId:u.uid,sellerEmail:u.email,storeName:p?.storeName||p?.displayName||"Zongo Store",
  status:"published",storeVisible:true,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),views:0,sales:0
 });
}
export async function renderSeller(){
 const root=document.querySelector("#sellerRoot");const ctx=await requireRole("seller");if(!ctx||!root)return;
 const snap=await getDocs(query(collection(db,"products"),where("sellerId","==",ctx.u.uid)));
 const products=snap.docs.map(d=>({id:d.id,...d.data()}));
 const total=products.length,active=products.filter(p=>p.storeVisible!==false).length,views=products.reduce((n,p)=>n+Number(p.views||0),0),sales=products.reduce((n,p)=>n+Number(p.sales||0),0);
 root.innerHTML=`<div class="z-stats"><div><b>${total}</b><span>Products</span></div><div><b>${active}</b><span>Visible products</span></div><div><b>${views}</b><span>Product views</span></div><div><b>${sales}</b><span>Sales</span></div></div><p><a class="z-btn" href="product-upload.html">＋ Upload product</a></p><h2>Your products</h2><div class="z-table-wrap"><table><thead><tr><th>Product</th><th>Seller price</th><th>Store price</th><th>Views</th><th>Status</th><th>Action</th></tr></thead><tbody>${products.map(p=>`<tr><td>${esc(p.title)}</td><td>${money(p.sellerPrice,p.currency)}</td><td>${money(p.sellerPrice*1.25,p.currency)}</td><td>${p.views||0}</td><td>${p.storeVisible===false?'Hidden':'Visible'}</td><td><button data-toggle="${p.id}" data-visible="${p.storeVisible!==false}">${p.storeVisible===false?'Show':'Hide'}</button> <a href="product.html?id=${p.id}">View</a></td></tr>`).join("")}</tbody></table></div>`;
 root.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"products",b.dataset.toggle),{storeVisible:b.dataset.visible!=="true",updatedAt:serverTimestamp()});renderSeller()});
}
export async function renderAffiliate(){
 const root=document.querySelector("#affiliateRoot"),ctx=await requireRole("affiliate");if(!ctx||!root)return;
 const ref=ctx.u.uid;
 if(ctx.p.affiliateStatus!=="approved"){root.innerHTML=`<div class="z-hero"><h2>Affiliate application ${ctx.p.affiliateStatus==="rejected"?"not approved":"under review"}</h2><p>${ctx.p.affiliateStatus==="rejected"?"Your application was not approved. Contact support for assistance.":"Thank you for applying. An administrator must approve your affiliate account before you can purchase products or use affiliate earning features."}</p><p>Application status: <b>${esc(ctx.p.affiliateStatus||"pending")}</b></p><a class="z-btn" href="index.html">Browse marketplace</a></div>`;return}
 const snap=await getDocs(query(collection(db,"orders"),where("affiliateId","==",ref)));
 const orders=snap.docs.map(d=>d.data());const earned=orders.filter(o=>o.status==="verified").reduce((n,o)=>n+Number(o.commission||0),0);
 root.innerHTML=`<div class="z-stats"><div><b>${orders.length}</b><span>Referred orders</span></div><div><b>${money(earned)}</b><span>Verified commission</span></div><div><b>15%</b><span>Commission rate</span></div></div><h2>Affiliate link builder</h2><p>Copy a product link with your affiliate ID to earn 15% commission on verified sales.</p><div class="z-form-row"><input id="affiliateProduct" placeholder="Product URL or product ID"><button id="makeAffiliate" class="z-btn">Create link</button></div><input id="affiliateLink" readonly placeholder="Your affiliate link appears here"><button id="copyAffiliate">Copy link</button><h2>Recent referred orders</h2><div class="z-table-wrap"><table><tr><th>Order</th><th>Status</th><th>Commission</th></tr>${orders.map(o=>`<tr><td>${esc(o.productTitle||o.id||"Order")}</td><td>${esc(o.status)}</td><td>${o.status==="verified"?money(o.commission):"Pending verification"}</td></tr>`).join("")}</table></div>`;
 root.querySelector("#makeAffiliate").onclick=()=>{let v=root.querySelector("#affiliateProduct").value.trim();if(!v)return;let url=v.startsWith("http")?new URL(v):new URL("product.html?id="+encodeURIComponent(v),location.href);url.searchParams.set("ref",ref);root.querySelector("#affiliateLink").value=url.href};
 root.querySelector("#copyAffiliate").onclick=()=>navigator.clipboard?.writeText(root.querySelector("#affiliateLink").value);
}
export async function renderProduct(){
 const id=new URLSearchParams(location.search).get("id");const root=document.querySelector("#productRoot");if(!id||!root)return;
 const s=await getDoc(doc(db,"products",id));if(!s.exists()){root.innerHTML="<p>Product not found.</p>";return}
 const p={id:s.id,...s.data()};await updateDoc(doc(db,"products",id),{views:increment(1)});
 const finalPrice=p.sellerPrice*1.25,off=Number(p.discountPercent||0),sale=off?finalPrice*(1-off/100):finalPrice;
 root.innerHTML=`<div class="z-detail"><div><img class="z-main-image" id="mainProductImage" src="${esc(p.images?.[0]||'')}" alt="${esc(p.title)}"><div class="z-thumbs">${(p.images||[]).map(im=>`<img src="${esc(im)}" data-image="${esc(im)}">`).join("")}</div></div><div><small>${esc(p.category)}</small><h1>${esc(p.title)}</h1><div class="z-price">${money(sale,p.currency)} ${off?`<del>${money(finalPrice,p.currency)}</del> <b>${off}% OFF</b>`:''}</div><p>${esc(p.description)}</p><p>Sold by <b>${esc(p.storeName)}</b></p><p>${esc(p.condition||'')}</p><label>Variant</label><select id="variantSelect"><option value="">Select option</option>${(p.variants||[]).map((v,i)=>`<option value="${i}">${esc(v.name)} ${v.price?'- '+money(v.price,p.currency):''}</option>`).join("")}</select><label>Quantity</label><input id="buyQty" type="number" min="1" max="${Math.max(1,p.quantity||1)}" value="1"><button class="z-btn" id="buyNow">Buy directly</button><p class="z-note">Purchasing is reserved for Zongo-approved affiliates. Pay securely with Paystack or PayPal. Orders are reviewed by administration before commissions are calculated.</p></div></div><section class="z-description"><h2>Product details</h2><p>${esc(p.description)}</p><h3>Shipping & returns</h3><p>${esc(p.shippingInfo||"Contact the seller for shipping details.")}</p><p>${esc(p.returnPolicy||"Ask the seller about the return policy.")}</p></section>`;
 root.querySelectorAll("[data-image]").forEach(im=>im.onclick=()=>root.querySelector("#mainProductImage").src=im.dataset.image);
 root.querySelector("#buyNow").onclick=async()=>{const u=await currentUser();if(!u){location.href="login.html";return}const buyer=await profile(u.uid);if(buyer?.role!=="affiliate"||buyer?.affiliateStatus!=="approved"){alert("Purchasing is available only to affiliates approved by Zongo administration. Apply or check your application status in your account.");location.href="affiliate-dashboard.html";return}const qty=Math.max(1,Number(root.querySelector("#buyQty").value||1));if(qty>Number(p.quantity||0)){alert("The requested quantity is not available.");return}const variant=root.querySelector("#variantSelect").value;const ref=new URLSearchParams(location.search).get("ref");const affiliateId=(ref && ref!==p.sellerId && ref!==u.uid)?ref:null;const choice=prompt("Choose payment method: type PAYSTACK or PAYPAL","PAYSTACK");if(!choice)return;const provider=choice.trim().toLowerCase();if(!["paystack","paypal"].includes(provider)){alert("Choose Paystack or PayPal.");return}const idToken=await u.getIdToken();const response=await fetch("/api/create-payment",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+idToken},body:JSON.stringify({productId:id,quantity:qty,variant:variant===""?null:p.variants[Number(variant)]?.name,affiliateId,paymentProvider:provider})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Could not start payment");if(result.authorization_url)location.href=result.authorization_url;else if(result.approval_url)location.href=result.approval_url;else throw new Error("Payment gateway did not return a checkout link.");};
}
