document.addEventListener('DOMContentLoaded', () => {
    const page = window.location.pathname.split("/").pop();

    if (page === 'index.html' || page === '') {
        loadTopDeals();
    } else if (page === 'buscar.html') {
        document.getElementById('search-button').addEventListener('click', searchGameDeals);
    } else if (page === 'tiendas.html') {
        loadStores();
    }
});

const API_BASE_URL = 'https://www.cheapshark.com/api/1.0';

// Función para cargar las mejores ofertas en la página de inicio
async function loadTopDeals() {
    const dealsContainer = document.getElementById('deals-container');
    try {
        const response = await fetch(`${API_BASE_URL}/deals?storeID=1&upperPrice=15&pageSize=12`);
        const deals = await response.json();
        
        dealsContainer.innerHTML = ''; // Limpiar mensaje de "cargando"
        deals.forEach(deal => {
            const card = createDealCard(deal);
            dealsContainer.appendChild(card);
        });
    } catch (error) {
        dealsContainer.innerHTML = '<p>No se pudieron cargar las ofertas. Intenta más tarde.</p>';
        console.error('Error fetching deals:', error);
    }
}

// Función para buscar ofertas de un juego específico
async function searchGameDeals() {
    const title = document.getElementById('game-title-input').value;
    const resultsContainer = document.getElementById('search-results-container');
    
    if (!title) return;

    resultsContainer.innerHTML = '<p class="loading">Buscando...</p>';
    try {
        const response = await fetch(`${API_BASE_URL}/games?title=${encodeURIComponent(title)}&limit=12`);
        const games = await response.json();
        
        resultsContainer.innerHTML = '';
        if (games.length === 0) {
            resultsContainer.innerHTML = '<p>No se encontraron juegos con ese título.</p>';
            return;
        }
        
        games.forEach(game => {
            const card = createDealCard({
                title: game.external,
                thumb: game.thumb,
                salePrice: game.cheapest,
                normalPrice: 'N/A' // La búsqueda básica no devuelve precio normal
            });
            resultsContainer.appendChild(card);
        });

    } catch (error) {
        resultsContainer.innerHTML = '<p>Error en la búsqueda. Intenta más tarde.</p>';
        console.error('Error searching games:', error);
    }
}

// Función para cargar la lista de tiendas
async function loadStores() {
    const storesContainer = document.getElementById('stores-container');
    try {
        const response = await fetch(`${API_BASE_URL}/stores`);
        const stores = await response.json();

        storesContainer.innerHTML = '';
        stores.forEach(store => {
            if (store.isActive) {
                const storeElement = document.createElement('div');
                storeElement.className = 'card store-card';
                storeElement.innerHTML = `
                    <img src="https://www.cheapshark.com${store.images.logo}" alt="${store.storeName}">
                    <h3>${store.storeName}</h3>
                `;
                storesContainer.appendChild(storeElement);
            }
        });
    } catch (error) {
        storesContainer.innerHTML = '<p>No se pudieron cargar las tiendas.</p>';
        console.error('Error fetching stores:', error);
    }
}

// Función auxiliar para crear las tarjetas de ofertas
function createDealCard(deal) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <img src="${deal.thumb}" alt="${deal.title}">
        <div class="card-content">
            <h3>${deal.title}</h3>
            <div class="prices">
                <span class="original-price">$${deal.normalPrice}</span>
                <span class="sale-price">$${deal.salePrice}</span>
            </div>
        </div>
    `;
    return card;
}