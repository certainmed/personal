/**
 * Data Management Script
 * Handles initialization of data and interaction with LocalStorage.
 */

const DUMMY_DATA = [
  {
    id: '1',
    name: 'The Whimsical Bean',
    address: '123 Pastel Lane, Sweetville',
    hours: 'Mon-Fri: 7am - 7pm',
    category: 'Cafe',
    notes: 'Try the lavender latte! It matches the decor perfectly. Great spot for reading.',
    budget: '$$',
    rating: 5
  },
  {
    id: '2',
    name: 'Sunny Side Up Market',
    address: '456 Sunshine Blvd, Brighttown',
    hours: 'Daily: 9am - 8pm',
    category: 'Shop',
    notes: 'Cute stationery and handmade gifts. A bit pricey but worth it for the unique finds.',
    budget: '$$$',
    rating: 4
  },
  {
    id: '3',
    name: 'Whispering Willow Park',
    address: '789 Nature Way, Greendale',
    hours: 'Dawn to Dusk',
    category: 'Park',
    notes: 'Perfect for picnics. The duck pond is adorable. Bring bread for the ducks!',
    budget: 'Free',
    rating: 5
  },
  {
    id: '4',
    name: 'Blue Moon Bistro',
    address: '101 Ocean Drive, Seaside',
    hours: 'Tue-Sun: 5pm - 10pm',
    category: 'Restaurant',
    notes: 'Amazing seafood pasta. The patio has a lovely view of the sunset.',
    budget: '$$',
    rating: 4
  },
  {
    id: '5',
    name: 'Peach Perfect Bakery',
    address: '22 Baker St, Foodie City',
    hours: 'Mon-Sat: 6am - 4pm',
    category: 'Cafe',
    notes: 'The peach cobbler is to die for. Early bird gets the worm!',
    budget: '$',
    rating: 5
  }
];

const STORAGE_KEY = 'myPersonalPlaces_v1';

// --- State Management ---
let places = [];

function init() {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
        places = JSON.parse(storedData);
    } else {
        places = DUMMY_DATA;
        savePlaces();
    }
    renderPlaces(places);
    setupEventListeners();
}

function savePlaces() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
}

// --- DOM Elements ---
const placesGrid = document.getElementById('places-grid');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const filterButtons = document.querySelectorAll('.filter-tag');

// Modals
const placeModal = document.getElementById('place-modal');
const deleteModal = document.getElementById('delete-modal');
const placeForm = document.getElementById('place-form');
const modalTitle = document.getElementById('modal-title');

// Buttons
const addBtn = document.getElementById('add-btn');
const cancelBtn = document.getElementById('cancel-btn');
const cancelDeleteBtn = document.getElementById('cancel-delete');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const closeModalBtns = document.querySelectorAll('.close-modal');

let placeToDeleteId = null;

// --- Rendering ---
function renderPlaces(data) {
    placesGrid.innerHTML = '';

    if (data.length === 0) {
        placesGrid.style.display = 'none';
        emptyState.classList.remove('hidden');
        return;
    }

    placesGrid.style.display = 'grid';
    emptyState.classList.add('hidden');

    data.forEach(place => {
        const card = document.createElement('div');
        // Determine category class for color
        let catClass = 'cat-other';
        const cat = place.category.toLowerCase();
        if (['cafe', 'shop', 'park', 'restaurant'].includes(cat)) {
            catClass = `cat-${cat}`;
        } else {
            catClass = 'cat-other';
        }

        card.className = `place-card ${catClass}`;

        // Generate Star Rating HTML
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
            if (i < place.rating) {
                starsHtml += '<i class="ri-star-fill"></i>';
            } else {
                starsHtml += '<i class="ri-star-line"></i>';
            }
        }

        card.innerHTML = `
            <div class="card-header">
                <div>
                    <h3 class="place-name">${place.name}</h3>
                    <span class="place-category-badge">
                        ${getCategoryIcon(place.category)} ${place.category}
                    </span>
                </div>
            </div>

            <div class="place-details">
                <div class="detail-row">
                    <i class="ri-map-pin-line"></i> <span>${place.address || 'No address'}</span>
                </div>
                <div class="detail-row">
                    <i class="ri-time-line"></i> <span>${place.hours || 'Hours not set'}</span>
                </div>
                <div class="detail-row">
                    <i class="ri-money-dollar-circle-line"></i> <span>${place.budget}</span>
                    <span style="margin: 0 5px">•</span>
                    <span class="stars">${starsHtml}</span>
                </div>
            </div>

            <div class="place-notes">
                "${place.notes}"
            </div>

            <div class="card-actions">
                <button class="btn-icon edit" onclick="openEditModal('${place.id}')" title="Edit">
                    <i class="ri-pencil-line"></i>
                </button>
                <button class="btn-icon delete" onclick="openDeleteModal('${place.id}')" title="Delete">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </div>
        `;
        placesGrid.appendChild(card);
    });
}

function getCategoryIcon(category) {
    switch(category.toLowerCase()) {
        case 'cafe': return '<i class="ri-cup-line"></i>';
        case 'shop': return '<i class="ri-shopping-bag-3-line"></i>';
        case 'park': return '<i class="ri-tree-line"></i>';
        case 'restaurant': return '<i class="ri-restaurant-2-line"></i>';
        default: return '<i class="ri-map-pin-2-line"></i>';
    }
}

// --- Event Listeners ---
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        filterPlaces(term, getCurrentCategory());
    });

    // Filter Categories
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Toggle active state
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;
            filterPlaces(searchInput.value.toLowerCase(), category);
        });
    });

    // Modal Controls
    addBtn.addEventListener('click', () => openModal());

    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(placeModal);
            closeModal(deleteModal);
        });
    });

    cancelBtn.addEventListener('click', () => closeModal(placeModal));
    cancelDeleteBtn.addEventListener('click', () => closeModal(deleteModal));

    // Form Submit
    placeForm.addEventListener('submit', handleFormSubmit);

    // Delete Confirm
    confirmDeleteBtn.addEventListener('click', executeDelete);

    // Rating Range Display
    const ratingInput = document.getElementById('place-rating');
    const ratingDisplay = document.getElementById('rating-display');
    ratingInput.addEventListener('input', (e) => {
        const val = e.target.value;
        ratingDisplay.textContent = `${val} Star${val !== '1' ? 's' : ''}`;
    });
}

// --- Filter Logic ---
function getCurrentCategory() {
    const activeBtn = document.querySelector('.filter-tag.active');
    return activeBtn ? activeBtn.dataset.category : 'All';
}

function filterPlaces(searchTerm, category) {
    const filtered = places.filter(place => {
        const matchesSearch = place.name.toLowerCase().includes(searchTerm) ||
                              place.notes.toLowerCase().includes(searchTerm) ||
                              place.address.toLowerCase().includes(searchTerm);

        const matchesCategory = category === 'All' || place.category === category;

        return matchesSearch && matchesCategory;
    });
    renderPlaces(filtered);
}

// --- Modal Logic ---
function openModal(isEdit = false) {
    placeModal.classList.remove('hidden');
    // Small delay to allow display:block to apply before opacity transition
    setTimeout(() => {
        placeModal.classList.add('active');
    }, 10);

    if (!isEdit) {
        modalTitle.textContent = 'Add New Place';
        placeForm.reset();
        document.getElementById('place-id').value = '';
        document.getElementById('rating-display').textContent = '5 Stars';
    } else {
        modalTitle.textContent = 'Edit Place';
    }
}

function closeModal(modal) {
    modal.classList.remove('active');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300); // Match CSS transition time
}

// --- CRUD Operations ---
window.openEditModal = function(id) {
    const place = places.find(p => p.id === id);
    if (!place) return;

    document.getElementById('place-id').value = place.id;
    document.getElementById('place-name').value = place.name;
    document.getElementById('place-category').value = place.category;
    document.getElementById('place-address').value = place.address;
    document.getElementById('place-hours').value = place.hours;
    document.getElementById('place-budget').value = place.budget;
    document.getElementById('place-rating').value = place.rating;
    document.getElementById('rating-display').textContent = `${place.rating} Star${place.rating !== 1 ? 's' : ''}`;
    document.getElementById('place-notes').value = place.notes;

    openModal(true);
}

window.openDeleteModal = function(id) {
    placeToDeleteId = id;
    deleteModal.classList.remove('hidden');
    setTimeout(() => deleteModal.classList.add('active'), 10);
}

function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('place-id').value;
    const name = document.getElementById('place-name').value;
    const category = document.getElementById('place-category').value;
    const address = document.getElementById('place-address').value;
    const hours = document.getElementById('place-hours').value;
    const budget = document.getElementById('place-budget').value;
    const rating = parseInt(document.getElementById('place-rating').value);
    const notes = document.getElementById('place-notes').value;

    if (id) {
        // Edit
        const index = places.findIndex(p => p.id === id);
        if (index !== -1) {
            places[index] = { id, name, category, address, hours, budget, rating, notes };
        }
    } else {
        // Add
        const newPlace = {
            id: Date.now().toString(),
            name,
            category,
            address,
            hours,
            budget,
            rating,
            notes
        };
        places.unshift(newPlace); // Add to top
    }

    savePlaces();

    // Re-apply filters
    filterPlaces(searchInput.value.toLowerCase(), getCurrentCategory());

    closeModal(placeModal);
}

function executeDelete() {
    if (placeToDeleteId) {
        places = places.filter(p => p.id !== placeToDeleteId);
        savePlaces();
        filterPlaces(searchInput.value.toLowerCase(), getCurrentCategory());
        closeModal(deleteModal);
        placeToDeleteId = null;
    }
}

// Start
init();
