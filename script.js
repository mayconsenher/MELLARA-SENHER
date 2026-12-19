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

// SACOLA
const cartPanel = document.getElementById("cartPanel");
const cartBackdrop = document.getElementById("cartBackdrop");
const openCart = document.getElementById("openCart");
const closeCart = document.getElementById("closeCart");

function showCart() {
  cartPanel?.classList.add("open");
  cartBackdrop?.classList.add("show");
  cartPanel?.setAttribute("aria-hidden", "false");
}

function hideCart() {
  cartPanel?.classList.remove("open");
  cartBackdrop?.classList.remove("show");
  cartPanel?.setAttribute("aria-hidden", "true");
}

openCart?.addEventListener("click", showCart);
closeCart?.addEventListener("click", hideCart);
cartBackdrop?.addEventListener("click", hideCart);

const cart = [];
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function formatPrice(value) {
  return (Number(value) || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// ADICIONAR À SACOLA
function addToCart(product) {
  const existing = cart.find(
    item => String(item.id) === String(product.id)
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      ...product,
      price: Number(product.price) || 0,
      quantity: 1
    });
  }

  renderCart();
}

// REMOVER DA SACOLA
function removeFromCart(id) {
  const index = cart.findIndex(
    item => String(item.id) === String(id)
  );

  if (index !== -1) cart.splice(index, 1);

  renderCart();
}

// ATUALIZAR SACOLA
function renderCart() {
  const quantity = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  if (cartCount) cartCount.textContent = quantity;
  if (cartTotal) cartTotal.textContent = formatPrice(total);

  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Sua sacola está vazia.</p>";
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-product">
      <div>
        <strong>${escapeHTML(item.name)}</strong>
        <p>${item.quantity} x ${formatPrice(item.price)}</p>
      </div>
      <button data-remove="${escapeHTML(item.id)}"
        aria-label="Remover produto">✕</button>
    </div>
  `).join("");

  cartItems.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      removeFromCart(button.dataset.remove);
    });
  });
}

// FINALIZAR COMPRA
document.getElementById("checkoutButton")?.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Sua sacola está vazia.");
    return;
  }

  alert("A sacola está funcionando. O checkout será configurado na próxima etapa.");
});

// MOSTRAR PRODUTOS
function displayProducts(products) {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  grid.innerHTML = products.map(product => {
    const image = product.image_url || "";
    const description = product.description || "";
    const price = Number(product.price) || 0;
    const stock = Number(product.stock) || 0;

    return `
      <article class="product-card">
        ${
          image
            ? `<img
                src="${escapeHTML(image)}"
                alt="${escapeHTML(product.name)}"
                loading="lazy"
                onerror="this.style.display='none'"
              >`
            : `<div class="product-image-placeholder">
                Imagem indisponível
              </div>`
        }

        <div class="product-info">
          <span class="eyebrow">
            ${escapeHTML(product.category || "MELLARA SENHER")}
          </span>

          <h3>${escapeHTML(product.name)}</h3>

          <p class="product-description">
            ${escapeHTML(description)}
          </p>

          <p class="product-price">
            ${formatPrice(price)}
          </p>

          <p class="product-stock">
            ${stock > 0 ? `${stock} unidades disponíveis` : "Produto indisponível"}
          </p>

          <button
            class="gold-button"
            data-add="${escapeHTML(product.id)}"
            ${stock <= 0 ? "disabled" : ""}
          >
            ${stock > 0 ? "ADICIONAR À SACOLA" : "ESGOTADO"}
          </button>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(
        item => String(item.id) === String(button.dataset.add)
      );

      if (product) {
        addToCart(product);
        showCart();
      }
    });
  });
}

// CARREGAR PRODUTOS DO SUPABASE
async function loadProductsFromSupabase() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  grid.innerHTML = "<p>Carregando nossa coleção...</p>";

  try {
    if (!window.supabaseClient) {
      throw new Error("Conexão com Supabase não encontrada.");
    }

    const { data, error } = await window.supabaseClient
      .from("products")
      .select("id, name, description, image_url, category, price, stock")
      .eq("active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      grid.innerHTML = `
        <p style="color:#aaa;grid-column:1/-1;text-align:center">
          Nossa coleção está sendo preparada.
          Em breve teremos novidades!
        </p>
      `;
      return;
    }

    displayProducts(data);

  } catch (error) {
    console.error("Erro ao carregar produtos:", error);

    grid.innerHTML = `
      <p style="color:#aaa;grid-column:1/-1;text-align:center">
        Não foi possível carregar os produtos.
        Verifique a conexão com a loja.
      </p>
    `;
  }
}

// INICIALIZAÇÃO
renderCart();
loadProductsFromSupabase();
