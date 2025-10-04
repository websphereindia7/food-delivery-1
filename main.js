var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#next",
    prevEl: "#previous",
  },
});

const header = document.querySelector("header");
const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cardList = document.querySelector('.card-list');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const cartValue = document.querySelector('.cart-value');
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const bars = hamburger.querySelector('i');
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.scrollY > 50) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});

window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    backToTop.classList.add("show");
  } else {
    backToTop.classList.remove("show");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

if (cartIcon && cartTab && closeBtn) {
  cartIcon.addEventListener('click', () => cartTab.classList.add('cart-tab-active'));
  closeBtn.addEventListener('click', () => cartTab.classList.remove('cart-tab-active'));
}
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('mobile-menu-active');
  bars.classList.toggle('fa-bars');
  bars.classList.toggle('fa-xmark');
});

let productList = [];
let cartProduct = [];

const updateTotals = () => {
  let totalPrice = 0;
  let totalQuantity = 0;

  document.querySelectorAll('.item').forEach(item => {
    // Use data attribute instead of parsing messy text
    const price = parseFloat(item.dataset.price) || 0;

    const quantity = parseInt(item.querySelector('.quantity-value').textContent);

    totalPrice += price;

    totalQuantity += quantity;
  });

  if (cartTotal) {
    cartTotal.textContent = `Rs. ${totalPrice}/-`; // no decimal needed for Rs.
  }

  cartValue.textContent = totalQuantity;
};

// ---------------- SHOW PRODUCT CARDS ----------------
const showCards = () => {
  if (!cardList) return; // prevent error if cardList is missing

  cardList.innerHTML = ""; // clear old cards before appending

  productList.forEach(product => {
    const orderCard = document.createElement('div');
    orderCard.classList.add('order-card');

    orderCard.innerHTML = `
      <div class="card-image">
        <img src="${product.image}">
      </div>
      <h4>${product.name}</h4>
      <h4 class="price">${product.price}</h4>                   
      <a href="#" class="btn card-btn">Add to Cart</a>
    `;

    cardList.appendChild(orderCard);

    const cardBtn = orderCard.querySelector('.card-btn');
    cardBtn.addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(product);
    });
  });
}

// ---------------- ADD TO CART ----------------
const addToCart = (product) => {
  const existingProduct = cartProduct.find(item => item.id === product.id);
  if (existingProduct) {
    alert('Item already in your cart!');
    return;
  }

  cartProduct.push({ ...product, quantity: 1 });

  let quantity = 1;
  let unitPrice = parseFloat(
    product.price.replace("Rs.", "").replace("/-", "").trim()
  ); // ✅ FIXED for Indian price format

  const cartItem = document.createElement('div');
cartItem.classList.add('item');

// store price for totals
cartItem.dataset.price = unitPrice * quantity;

cartItem.innerHTML = `
  <div class="item-image">
    <img src="${product.image}">
  </div>
  <div class="detail">
    <h4>${product.name}</h4>
    <h4 class="item-total">Rs.${unitPrice}/-</h4>
  </div>
  <div class="flex">
    <a href="#" class="quantity-btn minus"><i class="fa-solid fa-minus"></i></a>
    <h4 class="quantity-value">${quantity}</h4>
    <a href="#" class="quantity-btn plus"><i class="fa-solid fa-plus"></i></a>
  </div>
`;


  cartList.appendChild(cartItem);
  updateTotals();

  const plusBtn = cartItem.querySelector('.plus');
  const minusBtn = cartItem.querySelector('.minus');
  const quantityValue = cartItem.querySelector('.quantity-value');
  const itemTotal = cartItem.querySelector('.item-total');

 plusBtn.addEventListener('click', (e) => {
  e.preventDefault();
  quantity++;
  quantityValue.textContent = quantity;
  const total = unitPrice * quantity;
  itemTotal.textContent = `Rs.${total}/-`;
  cartItem.dataset.price = total;   // ✅ update dataset
  updateTotals();
});

minusBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (quantity > 1) {
    quantity--;
    quantityValue.textContent = quantity;
    const total = unitPrice * quantity;
    itemTotal.textContent = `Rs.${total}/-`;
    cartItem.dataset.price = total; // ✅ update dataset
    updateTotals();
  } else {
    cartItem.classList.add('slide-out');
    setTimeout(() => {
      cartItem.remove();
      cartProduct = cartProduct.filter(item => item.id !== product.id);
      updateTotals();
    }, 300);
  }
});
 

};

// Newsletter Form Handling
const newsletterForm = document.getElementById("newsletterForm");
const emailInput = document.getElementById("email");
const newsletterMsg = document.getElementById("newsletterMsg");

if (newsletterForm) {
  newsletterForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    newsletterMsg.textContent = ""; // clear old message
    newsletterMsg.className = "para m-auto"; // reset classes

    const email = emailInput.value.trim();

    // Simple email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      newsletterMsg.textContent = "❌ Please enter a valid email address.";
      newsletterMsg.classList.add("error");
      hideMessageAfterDelay();
      return;
    }

    try {
      // Send form data to Formspree
      const response = await fetch(newsletterForm.action, {
        method: "POST",
        body: new FormData(newsletterForm),
        headers: { "Accept": "application/json" }
      });

      if (response.ok) {
        newsletterMsg.textContent = "✅ Email successfully added to the newsletter list!";
        newsletterMsg.classList.add("success");
        emailInput.value = ""; // clear input
      } else {
        newsletterMsg.textContent = "⚠️ Something went wrong. Please try again.";
        newsletterMsg.classList.add("error");
      }
    } catch (err) {
      newsletterMsg.textContent = "⚠️ Unable to connect. Please try again later.";
      newsletterMsg.classList.add("error");
    }

    // Hide message after 5 seconds
    hideMessageAfterDelay();
  });
}

// Helper function to hide message after 5s
function hideMessageAfterDelay() {
  setTimeout(() => {
    newsletterMsg.classList.add("hidden"); // fade out
    setTimeout(() => {
      newsletterMsg.textContent = "";
      newsletterMsg.className = "para m-auto"; // reset completely
    }, 500); // wait for fade animation to finish
  }, 3000); // wait 5s before starting fade
}



// ---------------- INIT APP ----------------
const initApp = () => {
  fetch('products.json')
    .then(response => response.json())
    .then(data => {
      productList = data;
      showCards();
    })
    .catch(err => console.error("Error loading products.json:", err));
}

initApp();
