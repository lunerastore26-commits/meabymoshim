(()=>{
"use strict";
const $=s=>document.querySelector(s);
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN");
const note=(s,t)=>{const e=$(s);if(e)e.textContent=t};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||"null")??fallback}catch(_){return fallback}};
const authBox=$("#checkout-auth"),content=$("#checkout-content"),summary=$("#checkout-summary");
let items=[],total=0,isBuyNow=false,submitting=false;
function escapeHTML(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function buildItems(){
 const products=read("meaProducts",[]);
 const buyNow=read("meaBuyNow",null);
 const bag=read("moshimBag",[]);
 isBuyNow=new URLSearchParams(location.search).get("mode")==="buy-now"&&!!buyNow;
 if(isBuyNow){
  const p=products.find(x=>String(x.id)===String(buyNow.id));
  items=[{...buyNow,name:buyNow.name||p?.name||"MEA item",price:Number(buyNow.price??p?.price??0),image:buyNow.image||(p?.colorImages&&p.colorImages[buyNow.color])||p?.image||"",qty:Math.max(1,Number(buyNow.qty)||1)}];
 }else{
  items=bag.map(x=>{
   const p=products.find(y=>String(y.id)===String(x.id));
   if(!p)return null;
   return {...x,name:p.name,price:Number(p.price)||0,image:(p.colorImages&&p.colorImages[x.color])||p.image||"",qty:Math.max(1,Number(x.qty??x.quantity)||1)};
  }).filter(Boolean);
 }
 total=items.reduce((n,x)=>n+(Number(x.price)||0)*(Number(x.qty)||1),0);
 if(summary){
  summary.innerHTML=items.length?items.map(x=>'<div class="checkout-line"><span>'+escapeHTML(x.name)+' · '+escapeHTML(x.color||"")+' · '+escapeHTML(x.size||"")+' × '+x.qty+'</span><strong>'+money(x.price*x.qty)+'</strong></div>').join("")+'<div class="checkout-line"><strong>Order total</strong><strong>'+money(total)+'</strong></div>':'<p class="checkout-empty">Your bag is empty or the product details could not be loaded. <a href="collection.html">Continue shopping</a></p>';
 }
 const place=$("#place-order");if(place){const button=place.querySelector('button[type="submit"]');if(button)button.disabled=!items.length}
 if(!items.length&&authBox){authBox.hidden=true;if(content)content.hidden=false;note("#order-note","Your bag is empty. Please add a product before checkout.");}
}
function showCustomer(user){
 if(!items.length)return;
 if(authBox)authBox.hidden=true;
 if(content)content.hidden=false;
 const f=$("#place-order");
 if(f){
  if(!f.elements.fullName.value)f.elements.fullName.value=user.displayName||"";
  if(!f.elements.phone.value&&user.phoneNumber)f.elements.phone.value=user.phoneNumber;
 }
}
function init(){const user=window.MEACLOUD?.currentCustomer?.();if(user)showCustomer(user)}
async function prepare(){
 note("#checkout-auth-note","Loading your secure checkout…");
 try{if(window.MEACLOUD?.refresh)await MEACLOUD.refresh()}catch(err){console.warn("MEA catalogue refresh:",err)}
 buildItems();
 if(items.length){note("#checkout-auth-note","Sign in or create an account to place and track your order.");init()}
}
$("#checkout-login")?.addEventListener("submit",async e=>{
 e.preventDefault();const f=e.currentTarget,b=f.querySelector('button[type="submit"]');b.disabled=true;
 try{await MEACLOUD.customerSignIn(f.elements.email.value.trim(),f.elements.password.value);init();note("#checkout-auth-note","Signed in successfully.")}
 catch(err){note("#checkout-auth-note",err.message||"Unable to sign in. Please try again.")}
 finally{b.disabled=false}
});
$("#checkout-signup")?.addEventListener("submit",async e=>{
 e.preventDefault();const f=e.currentTarget,b=f.querySelector('button[type="submit"]');b.disabled=true;
 try{await MEACLOUD.customerSignUp(f.elements.name.value.trim(),f.elements.email.value.trim(),f.elements.password.value,f.elements.phone.value.trim());init();const pf=$("#place-order");if(pf&&!pf.elements.phone.value)pf.elements.phone.value=f.elements.phone.value.trim();note("#checkout-auth-note","Account created successfully.")}
 catch(err){note("#checkout-auth-note",err.message||"Unable to create account. Please try again.")}
 finally{b.disabled=false}
});
$("#place-order")?.addEventListener("submit",async e=>{
 e.preventDefault();if(submitting)return;
 if(!items.length){note("#order-note","Your bag is empty. Please add a product first.");return}
 const f=e.currentTarget,b=f.querySelector('button[type="submit"]');
 const customer={name:f.elements.fullName.value.trim(),phone:f.elements.phone.value.trim(),address:f.elements.address.value.trim(),city:f.elements.city.value.trim(),pincode:f.elements.pincode.value.trim(),state:f.elements.state.value.trim()};
 if(!customer.name||!customer.phone||!customer.address||!customer.city||!customer.pincode||!customer.state){note("#order-note","Please complete all delivery details.");return}
 if(!/^[0-9]{6}$/.test(customer.pincode)){note("#order-note","Enter a valid 6-digit PIN code.");f.elements.pincode.focus();return}
 if(!/^[+0-9()\-\s]{10,16}$/.test(customer.phone)){note("#order-note","Enter a valid phone number.");f.elements.phone.focus();return}
 submitting=true;b.disabled=true;b.textContent="PLACING ORDER…";
 try{
  const order={items:items.map(x=>({productId:x.id??null,name:String(x.name),size:String(x.size||""),color:String(x.color||""),quantity:Number(x.qty)||1,unitPrice:Number(x.price)||0,image:String(x.image||"")})),total,customer,currency:"INR"};
  const id=await MEACLOUD.createOrder(order);
  localStorage.removeItem("meaBuyNow");if(!isBuyNow)localStorage.removeItem("moshimBag");
  note("#order-note","Order placed successfully. Your order ID is "+id+". You can track it in My Account.");
  b.textContent="ORDER PLACED ✓";b.disabled=true;
  f.querySelectorAll("input,textarea").forEach(el=>el.disabled=true);
 }catch(err){
  note("#order-note",err.message||"Order could not be placed. Please check your connection and try again.");
  b.textContent="PLACE COD ORDER ↗";b.disabled=false;submitting=false;
 }
});
if(window.MEACLOUD?.onCustomerChange)MEACLOUD.onCustomerChange(user=>{if(user)showCustomer(user)});
prepare().catch(err=>{console.error(err);note("#checkout-auth-note","Checkout could not load. Please refresh the page.")});
})();