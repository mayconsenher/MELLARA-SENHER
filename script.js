const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    navigation.classList.toggle("active");
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
    });
  });
}

const cartPanel = document.getElementById("cartPanel");
const cartBackdrop = document.getElementById("cartBackdrop");
const openCart = document.getElementById("openCart");
const closeCart = document.getElementById("closeCart");

function showCart() {
  cartPanel.classList.add("open");
  cartBackdrop.classList.add("show");
  cartPanel.setAttribute("aria-hidden", "false");
}

function hideCart() {
  cartPanel.classList.remove("open");
  cartBackdrop.classList.remove("show");
  cartPanel.setAttribute("aria-hidden", "true");
}

openCart?.addEventListener("click", showCart);
closeCart?.addEventListener("click", hideCart);
cartBackdrop?.addEventListener("click", hideCart);

const cart = [];
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function formatPrice(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
}

function removeFromCart(id) {
  const index = cart.findIndex(item => item.id === id);

  if (index !== -1) {
    cart.splice(index, 1);
  }

  renderCart();
}

function renderCart() {
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  cartCount.textContent = quantity;
  cartTotal.textContent = formatPrice(total);

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Sua sacola está vazia.</p>";
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-product">
      <div>
        <strong>${item.name}</strong>
        <p>${item.quantity} x ${formatPrice(item.price)}</p>
      </div>
      <button data-remove="${item.id}" aria-label="Remover produto">✕</button>
    </div>
  `).join("");

  cartItems.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      removeFromCart(button.dataset.remove);
    });
  });
}

document.getElementById("checkoutButton")?.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Sua sacola está vazia.");
    return;
  }

  alert("A sacola está funcionando. O checkout será configurado na próxima etapa.");
});

// Esta função permitirá inserir produtos na vitrine.
function displayProducts(products) {
  const grid = document.getElementById("productGrid");

  if (!grid) return;

  grid.innerHTML = products.map(product => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}">
      <div class="product-info">
        <span class="eyebrow">${product.category || "MELLARA SENHER"}</span>
        <h3>${product.name}</h3>
        <p>${formatPrice(product.price)}</p>
        <button class="gold-button" data-add="${product.id}">
          ADICIONAR À SACOLA
        </button>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(
        item => item.id === button.dataset.add
      );

      if (product) {
        addToCart(product);
        showCart();
      }
    });
  });
}

renderCart();
async function loadProductsFromSupabase() {
  const grid = document.getElementById("productGrid");

  try {
    const { data, error } = await window.supabaseClient
      .from("products")
      .select("id, name, description, image_url, category, price, stock")
      .eq("active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      grid.innerHTML = `
        <p style="color:#aaa;grid-column:1/-1;text-align:center">
          Nossa coleção está sendo preparada. Em breve teremos novidades!
        </p>`;
      return;
    }

    displayProducts(data.map(product => ({
      ...product,
      image: product.image_url,
      price: Number(product.price)
    })));

  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
    grid.innerHTML = `
      <p style="color:#aaa;grid-column:1/-1;text-align:center">
        Não foi possível carregar os produtos. Tente novamente.
      </p>`;
  }
}

loadProductsFromSupabase();
