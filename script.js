document.addEventListener('DOMContentLoaded', async () => {
    // --- Verificar y actualizar estado de sesión en el menú ---
    const currentUserStr = localStorage.getItem('currentUser');
    if (currentUserStr) {
        try {
            const user = JSON.parse(currentUserStr);
            const logoutBtn = document.getElementById('logout-btn');
            const userAvatar = document.getElementById('user-avatar');
            const adminLink = document.querySelector('a[href="login.html"]');
            
            if (adminLink) {
                if (user.rol === 'admin') {
                    adminLink.href = 'admin.html';
                    adminLink.style.display = 'flex';
                } else {
                    adminLink.style.display = 'none';
                }
            }
            
            if (logoutBtn) {
                logoutBtn.style.display = 'none';
            }
            
            if (userAvatar) {
                const initials = user.nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                userAvatar.textContent = initials;
                userAvatar.style.display = 'flex';
                userAvatar.style.justifyContent = 'center';
                userAvatar.style.alignItems = 'center';
                userAvatar.style.width = '40px';
                userAvatar.style.height = '40px';
                userAvatar.style.borderRadius = '50%';
                userAvatar.style.backgroundColor = 'var(--accent-color)';
                userAvatar.style.color = 'white';
                userAvatar.style.fontSize = '14px';
                userAvatar.style.fontWeight = '600';
                userAvatar.style.margin = '0 auto 8px auto';
                userAvatar.style.cursor = 'pointer';
                userAvatar.title = 'Ver perfil';
                
                userAvatar.addEventListener('click', (e) => {
                    e.stopPropagation();
                    closeUserMenu();
                    const menu = document.getElementById('user-menu');
                    if (menu) {
                        menu.remove();
                    }
                    
                    const newMenu = document.createElement('div');
                    newMenu.id = 'user-menu';
                    newMenu.style.position = 'fixed';
                    const rect = userAvatar.getBoundingClientRect();
                    newMenu.style.top = rect.top + 'px';
                    newMenu.style.left = (rect.right + 5) + 'px';
                    newMenu.style.background = '#1c1c1e';
                    newMenu.style.border = '1px solid rgba(255,255,255,0.1)';
                    newMenu.style.borderRadius = '12px';
                    newMenu.style.padding = '8px 0';
                    newMenu.style.minWidth = '180px';
                    newMenu.style.zIndex = '9999';
                    newMenu.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
                    
                    newMenu.innerHTML = `
                        <div style="padding: 8px 16px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 4px;">
                            <div style="color: white; font-weight: 600; font-size: 14px;">${user.nombre}</div>
                            <div style="color: var(--text-muted); font-size: 12px; text-transform: capitalize;">${user.rol}</div>
                        </div>
                        <div class="user-menu-item" data-action="profile" style="padding: 10px 16px; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 14px;">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                            Perfil
                        </div>
                        <div class="user-menu-item" data-action="logout" style="padding: 10px 16px; color: #ff3b30; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 14px;">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
                            Cerrar sesión
                        </div>
                    `;
                    
                    document.body.appendChild(newMenu);
                    
                    newMenu.querySelectorAll('.user-menu-item').forEach(item => {
                        item.addEventListener('mouseenter', () => item.style.background = 'rgba(255,255,255,0.1)');
                        item.addEventListener('mouseleave', () => item.style.background = 'transparent');
                        item.addEventListener('click', () => {
                            const action = item.dataset.action;
                            if (action === 'logout') {
                                if (confirm('¿Cerrar sesión?')) {
                                    localStorage.removeItem('currentUser');
                                    window.location.href = 'login.html';
                                }
                            } else if (action === 'profile') {
                                alert('Perfil: ' + user.nombre + '\nEmail: ' + user.email + '\nDepartamento: ' + user.departamento + '\nRol: ' + user.rol);
                            }
                            closeUserMenu();
                        });
                    });
                });
            }
        } catch (e) {
            console.error('Error parsing user:', e);
        }
    }

    document.addEventListener('click', closeUserMenu);
    
    function closeUserMenu() {
        const menu = document.getElementById('user-menu');
        if (menu) {
            menu.remove();
        }
    }

    // --- Detect Current View ---
    const currentView = document.body.dataset.view || 'home';

    // --- Shared UI Elements ---
    const clockElement = document.getElementById('clock');
    const weekDisplay = document.getElementById('week-display');
    const cardsGrid = document.getElementById('cards-grid');

    // --- Data (load from JSON files) ---
    let allLinks = [];
    let allVehicles = [];
    let allReservations = [];

    try {
        const [linksRes, vehiclesRes, reservationsRes] = await Promise.all([
            fetch('links.json'),
            fetch('vehicles.json'),
            fetch('reservations.json')
        ]);
        allLinks = await linksRes.json();
        allVehicles = await vehiclesRes.json();
        allReservations = await reservationsRes.json();
    } catch (e) {
        console.error('Error loading JSON data:', e);
    }

    // Add status to vehicles if not present
    allVehicles = allVehicles.map((v, i) => ({
        ...v,
        status: v.status || (i % 3 === 0 ? 'ocupado' : (i % 3 === 1 ? 'no disponible' : 'libre'))
    }));

    // --- Helper Function: Create Card ---
    function createCard(item, size, type = 'link') {
        const card = document.createElement(type === 'link' ? 'a' : 'div');
        if (type === 'link') {
            card.href = item.url;
            card.target = "_blank";
        }
        card.className = `card card-${size}`;
        if (size === 'small') card.classList.add('horizontal-small-card');
        if (type === 'vehicle') card.classList.add('vehicle-horizontal-card');

        // Generate gradient from color for vehicles
        if (type === 'vehicle' && item.color) {
            const hex = item.color.replace('#', '');
            const r = parseInt(hex.substr(0, 2), 16);
            const g = parseInt(hex.substr(2, 2), 16);
            const b = parseInt(hex.substr(4, 2), 16);
            card.style.background = `linear-gradient(135deg, rgba(${r}, ${g}, ${b}, 0.35), rgba(0, 0, 0, 0.7))`;
        } else if (item.name === 'Spotify' || item.bg) {
            card.style.background = item.bg || "linear-gradient(135deg, rgba(29, 185, 84, 0.2), rgba(0, 0, 0, 0.6))";
        }

        const iconSrc = item.logo || item.image;
        const title = item.name || `${item.brand} ${item.model}`;
        const desc = item.desc || item.description || 'Acceso Directo';

if (type === 'vehicle') {
            const statusColor = item.status === 'libre' ? '#34c759' : (item.status === 'ocupado' ? '#ffcc00' : '#ff3b30');
            card.innerHTML = `
                <div class="card-status-dot" style="background-color: ${statusColor};"></div>
                <div class="vehicle-card-content">
                    <img src="${iconSrc}" alt="${title}" class="vehicle-card-img">
                    <div class="vehicle-card-info">
                        <div class="card-title">${title}</div>
                        <div class="card-desc">VIN: ${item.vin}</div>
                        <div class="vehicle-card-ecu-sw">
                            SW: 0019:${item.ecu_0019} | 0075:${item.ecu_0075} | 005F:${item.ecu_005F}
                        </div>
                    </div>
                </div>
            `;
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => showVehicleDetails(item));
        } else {
            if (size === 'small') card.classList.add('horizontal-small-card');
            const iconStyle = size === 'large' ? 'style="width: 5rem; height: 5rem;"' : '';
            const titleStyle = size === 'large' ? 'style="font-size: 1.5rem;"' : '';

            card.innerHTML = `
                <div class="card-main-content">
                    <img src="${iconSrc}" alt="${title}" class="card-icon-img" ${iconStyle}>
                    <div class="card-text-content">
                        <div class="card-title" ${titleStyle}>${title}</div>
                        <div class="card-desc">${desc}</div>
                    </div>
                </div>
            `;
        }
        return card;
    }

    // --- Modal Logic (Catalog only) ---
    const detailModal = document.getElementById('detail-modal');
    const modalBody = document.getElementById('modal-body');
    const closeDetailModal = document.querySelector('.close-detail-modal');
    const successModal = document.getElementById('success-modal');
    const closeSuccessModal = document.querySelector('.close-success-modal');

    // Only run modal logic if detailModal exists (catalog page)
    if (detailModal) {
        function openSuccessModal(vehicle, startTime, endTime) {
            const successContent = document.getElementById('reservation-success-content');
            successContent.innerHTML = `
                <div class="reservation-details">
                    <p><strong>Vehículo:</strong> ${vehicle.brand} ${vehicle.model}</p>
                    <p><strong>Horario:</strong> ${startTime} - ${endTime}</p>
                </div>
                <div class="usage-norms">
                    <h3>Normas de uso del vehículo</h3>
                    <ul>
                        <li>El vehículo debe ser utilizado exclusivamente para pruebas técnicas.</li>
                        <li>Está prohibido fumar dentro del vehículo.</li>
                        <li>El conductor debe poseer el permiso de conducción vigente.</li>
                        <li>Antes de iniciar la marcha, revisar el estado de los neumáticos y fluidos.</li>
                        <li>En caso de incidencia, contactar inmediatamente con el responsable.</li>
                        <li>Devolver el vehículo en las mismas condiciones en que se recibió.</li>
                        <li>Respetar los límites de velocidad establecidos en cada zona.</li>
                        <li>No dejar objetos de valor dentro del vehículo.</li>
                    </ul>
                </div>
            `;
            
            detailModal.style.display = 'none';
            successModal.style.display = 'flex';
        }
        
        if (closeSuccessModal) {
            closeSuccessModal.addEventListener('click', () => successModal.style.display = 'none');
            window.addEventListener('click', (e) => { if (e.target == successModal) successModal.style.display = 'none'; });
        }
        
        function showVehicleDetails(v) {
            if (!modalBody || !detailModal) return;
            modalBody.innerHTML = `
                <div class="vehicle-detail-wrapper">
                    <img src="${v.image}" class="detail-img">
                    <div class="detail-info">
                        <h2>${v.brand} ${v.model}</h2>
                        <p style="display:flex;align-items:center;gap:0.5rem;">
                            <strong>VIN:</strong> ${v.vin} 
                            <button class="copy-vin-btn" data-vin="${v.vin}" style="background:none;border:none;color:var(--text-muted);cursor:pointer;padding:0.2rem;font-size:1rem;" title="Copiar VIN">📋</button>
                        </p>
                        <p>${v.description}</p>
                        <h3>Software ECUs</h3>
                        <div class="ecu-block">
                            <span class="ecu-badge">ECU 0019: ${v.ecu_0019}</span>
                            <span class="ecu-badge">ECU 0075: ${v.ecu_0075}</span>
                            <span class="ecu-badge">ECU 005F: ${v.ecu_005F}</span>
                        </div>
                    </div>
                    <div class="timeline-container">
                        <h3>Seleccionar Fecha y Horario</h3>
                        <div class="date-picker-single">
                            <div class="date-input-group">
                                <label>Fecha:</label>
                                <input type="date" id="reservation-date-select" class="date-input">
                            </div>
                        </div>
                        <p class="timeline-hint">Selecciona el rango de tiempo para tu reserva (7:00 - 18:00)</p>
                        <div class="timeline-slots" id="timeline-slots"></div>
                        <div class="timeline-selection">
                            <span>Inicio: <strong id="start-time">--:--</strong></span>
                            <span>Fin: <strong id="end-time">--:--</strong></span>
                            <span>Duración: <strong id="duration">0h</strong></span>
                        </div>
                    </div>
                    <button class="btn-book btn-open-reservation" data-vehicle='${JSON.stringify(v).replace(/'/g, "&apos;")}' data-has-timeline="true">Realizar Reserva</button>
                </div>
            `;
            
            const vehicleReservations = allReservations.filter(r => r.vehicleId === v.id);
            initTimeline(vehicleReservations);
            
            document.querySelector('.btn-open-reservation').addEventListener('click', function() {
                const vehicleData = JSON.parse(this.dataset.vehicle.replace(/&apos;/g, "'"));
                const startTime = this.dataset.startTime || '';
                const endTime = this.dataset.endTime || '';
                
                if (!startTime || !endTime) {
                    alert('Por favor, selecciona un rango de horario.');
                    return;
                }
                
                openSuccessModal(vehicleData, startTime, endTime);
            });
            
            detailModal.style.display = 'flex';
        }

        if (closeDetailModal) {
            closeDetailModal.addEventListener('click', () => detailModal.style.display = 'none');
            window.addEventListener('click', (e) => { if (e.target == detailModal) detailModal.style.display = 'none'; });
        }
    }

    // --- Shared Functionality: Clock & Accent Color ---
    function getWeekInfo() {
        const now = new Date();
        const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
        d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        const dayNo = now.getDay() || 7;
        return `KW${String(weekNo).padStart(2, '0')}.${dayNo}`;
    }

    function updateSharedClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        if (clockElement) clockElement.textContent = `${hours}:${minutes}`;
        if (weekDisplay) weekDisplay.textContent = getWeekInfo();
    }
    updateSharedClock();
    setInterval(updateSharedClock, 10000);

    const colorSquares = document.querySelectorAll('.color-square');
    function setAccentColor(color) {
        if (color.startsWith('gradient-')) {
            const gradients = {
                'gradient-cobre': { gradient: 'linear-gradient(135deg, #b87333, #cd7f32)', solid: '#cd7f32' },
                'gradient-lima': { gradient: 'linear-gradient(135deg, #32cd32, #7fff00)', solid: '#7fff00' },
                'gradient-azulgrana': { gradient: 'linear-gradient(135deg, #ff0000, #0000ff)', solid: '#ff0000' }
            };
            const selected = gradients[color];
            document.documentElement.style.setProperty('--accent-color', selected.solid);
            document.documentElement.style.setProperty('--accent-gradient', selected.gradient);
            const rgbMatch = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(selected.solid);
            if (rgbMatch) {
                const rgbStr = `${parseInt(rgbMatch[1], 16)}, ${parseInt(rgbMatch[2], 16)}, ${parseInt(rgbMatch[3], 16)}`;
                document.documentElement.style.setProperty('--accent-color-rgb', rgbStr);
            }
        } else {
            document.documentElement.style.setProperty('--accent-color', color);
            document.documentElement.style.setProperty('--accent-gradient', color);
            const rgbMatch = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
            if (rgbMatch) {
                const rgbStr = `${parseInt(rgbMatch[1], 16)}, ${parseInt(rgbMatch[2], 16)}, ${parseInt(rgbMatch[3], 16)}`;
                document.documentElement.style.setProperty('--accent-color-rgb', rgbStr);
            }
        }
        colorSquares.forEach(sq => sq.classList.toggle('active', sq.dataset.color === color));
        localStorage.setItem('launcher-accent-color', color);
    }
    colorSquares.forEach(sq => sq.addEventListener('click', () => setAccentColor(sq.dataset.color)));
    const savedColor = localStorage.getItem('launcher-accent-color') || '#007aff';
    setAccentColor(savedColor);

    // --- View Specific Initialization ---
    if (currentView === 'home') {
        const weather = document.getElementById('template-weather');
        const radio = document.getElementById('template-radio');
        
        // Get saved configuration (array of 9 items, each can be null or link object)
        let savedConfig = [];
        try {
            savedConfig = JSON.parse(localStorage.getItem('landing-links')) || [];
        } catch(e) {}
        
        // Ensure we have 9 slots
        while (savedConfig.length < 10) savedConfig.push(null);
        
        const isConfigured = savedConfig.some(s => s !== null);
        
        // Function to create empty card with +
        function createEmptyCard(index) {
            const card = document.createElement('div');
            card.className = 'card card-small horizontal-small-card';
            card.dataset.index = index;
            
            card.innerHTML = `<svg class="empty-plus" viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>`;
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => openLinkSelector(index));
            return card;
        }
        
        // Function to create filled card
        function createFilledCard(link, index) {
            const card = document.createElement('a');
            card.href = link.url;
            card.target = "_blank";
            card.className = 'card card-small horizontal-small-card';
            card.dataset.index = index;
            card.dataset.link = JSON.stringify(link);
            
            const menuBtn = `
                <div class="card-menu-btn" data-index="${index}">
                    <span class="menu-dots">⋯</span>
                </div>
            `;
            
            card.innerHTML = `
                ${menuBtn}
                <div class="card-main-content" data-index="${index}">
                    <img src="${link.logo}" alt="${link.name}" class="card-icon-img">
                    <div class="card-text-content">
                        <div class="card-title">${link.name}</div>
                        <div class="card-desc">${link.desc}</div>
                    </div>
                </div>
                <div class="card-delete-content" data-index="${index}" style="display:none;">
                    <svg class="delete-btn" viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                    </svg>
                </div>
            `;
            
            // Add click event to menu button
            const btn = card.querySelector('.card-menu-btn');
            const cardContent = card.querySelector('.card-main-content');
            const deleteContent = card.querySelector('.card-delete-content');
            const dots = btn.querySelector('.menu-dots');
            
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                if (cardContent.style.display === 'none') {
                    // Cancel delete mode - restore content
                    dots.style.display = 'block';
                    cardContent.style.display = 'flex';
                    deleteContent.style.display = 'none';
                    card.href = link.url;
                } else {
                    // Show delete mode
                    dots.style.display = 'block';
                    cardContent.style.display = 'none';
                    deleteContent.style.display = 'flex';
                    card.href = '#';
                    card.target = '_self';
                }
            });
            
            // Add click event to delete button
            const deleteBtn = card.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                deleteCard(index);
            });
            
            return card;
        }
        
        // Function to delete card
        window.deleteCard = function(index) {
            savedConfig[index] = null;
            localStorage.setItem('launcherConfig', JSON.stringify(savedConfig));
            renderHomeCards();
        };
        
        // Function to open link selector modal
        function openLinkSelector(index) {
            const existingModal = document.getElementById('link-selector-modal');
            if (existingModal) existingModal.remove();
            
            const modal = document.createElement('div');
            modal.id = 'link-selector-modal';
            modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.85);z-index:9999;display:flex;flex-direction:column;align-items:center;overflow-y:auto;padding:2rem;';
            
            const categories = [
                "Portales y accesos",
                "Gestion de recursos",
                "Validación y desarrollo",
                "Herramientas"
            ];
            
            let modalContent = `
                <div style="background:rgba(30,30,30,0.95);border-radius:1.5rem;padding:1.5rem;max-width:800px;width:100%;max-height:85vh;display:flex;flex-direction:column;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                        <h2 style="color:white;margin:0;">Selecciona un enlace</h2>
                        <button id="close-selector" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer;padding:0.5rem;">✕</button>
                    </div>
                    <div style="flex:1;overflow-y:auto;column-count:3;column-gap:1rem;">
            `;
            
            categories.forEach(cat => {
                const catLinks = allLinks.filter(l => l.category === cat);
                if (catLinks.length > 0) {
                    modalContent += `<div style="break-inside:avoid;margin-bottom:1rem;">
                        <h3 style="color:#007aff;font-size:0.9rem;margin-bottom:0.5rem;text-transform:uppercase;">${cat}</h3>`;
                    catLinks.forEach(link => {
                        modalContent += `
                        <div class="link-option" data-index="${index}" data-link='${JSON.stringify(link).replace(/'/g, "&#39;")}' 
                            style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem;background:rgba(255,255,255,0.05);border-radius:0.5rem;margin-bottom:0.3rem;cursor:pointer;transition:0.2s;">
                            <img src="${link.logo}" style="width:24px;height:24px;border-radius:4px;">
                            <span style="color:white;font-size:0.9rem;">${link.name}</span>
                        </div>`;
                    });
                    modalContent += '</div>';
                }
            });
            
            modalContent += `
                    </div>
                </div>
            `;
            
            modal.innerHTML = modalContent;
            document.body.appendChild(modal);
            
            document.getElementById('close-selector').addEventListener('click', () => modal.remove());
            modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
            
            document.querySelectorAll('.link-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    const linkData = JSON.parse(opt.dataset.link);
                    savedConfig[index] = linkData;
                    localStorage.setItem('landing-links', JSON.stringify(savedConfig));
                    localStorage.setItem('landing-configured', 'true');
                    modal.remove();
                    renderHomeCards();
                });
            });
        }
        
        // Render all cards
        function renderHomeCards() {
            if (!cardsGrid) return;
            cardsGrid.innerHTML = '';
            
            // Create Google Maps card (always at bottom left, same size as radio)
            const mapsCard = document.createElement('a');
            mapsCard.href = 'https://maps.google.com';
            mapsCard.target = '_blank';
            mapsCard.className = 'card card-large';
            mapsCard.style.gridColumn = '1 / 3';
            mapsCard.style.gridRow = '4';
            mapsCard.style.background = 'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.7)), url(img/mapa.webp) center/cover';
            mapsCard.innerHTML = `
                <div class="card-main-content">
                    <img src="https://www.google.com/s2/favicons?domain=maps.google.com&sz=128" alt="Google Maps" class="card-icon-img" style="width: 5rem; height: 5rem;">
                    <div class="card-text-content">
                        <div class="card-title" style="font-size: 1.5rem;">Google Maps</div>
                        <div class="card-desc">Navegación</div>
                    </div>
                </div>
            `;
            
            // Radio card positioning (bottom right)
            if (radio) {
                radio.style.gridColumn = '3 / 5';
                radio.style.gridRow = '4';
            }
            
            // Weather positioning (top right)
            if (weather) {
                weather.style.gridColumn = '3 / 5';
                weather.style.gridRow = '1';
            }
            
            // Render 8 configurable cards with explicit grid positions
            // Layout: 4 columns
            // Row 1: [0:col1] [1:col2] [weather:col3-4]
            // Row 2: [2:col1] [3:col2] [4:col3] [5:col4]
            // Row 3: [6:col1] [7:col2] [8:col3] [9:col4]
            // Row 4: maps, radio
            const positions = [
                { col: '1', row: '1' },       // 0: small
                { col: '2', row: '1' },       // 1: small
                { col: '1', row: '2' },       // 2: small
                { col: '2', row: '2' },       // 3: small
                { col: '3', row: '2' },       // 4: small
                { col: '4', row: '2' },       // 5: small
                { col: '1', row: '3' },       // 6: small
                { col: '2', row: '3' },       // 7: small
                { col: '3', row: '3' },       // 8: small
                { col: '4', row: '3' },       // 9: small
            ];
            
            // Render first 10 configurable cards
            savedConfig.slice(0, 10).forEach((link, i) => {
                let card;
                if (link) {
                    card = createFilledCard(link, i);
                } else {
                    card = createEmptyCard(i);
                }
                
                card.style.gridColumn = positions[i].col;
                card.style.gridRow = positions[i].row;
                cardsGrid.appendChild(card);
            });
            
            if (weather) cardsGrid.appendChild(weather);
            cardsGrid.appendChild(mapsCard);
            if (radio) cardsGrid.appendChild(radio);
        }
        
        renderHomeCards();

        // Weather
        const weatherClock = document.getElementById('weather-clock');
        const weatherTemp = document.getElementById('weather-temp');
        const weatherDesc = document.getElementById('weather-desc');
        const weatherLocation = document.getElementById('weather-location');
        function updateWeatherClock() {
            const now = new Date();
            if (weatherClock) weatherClock.textContent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        }
        setInterval(updateWeatherClock, 1000);
        updateWeatherClock();

        async function fetchWeather(lat, lon) {
            try {
                const geoResp = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`);
                const geoData = await geoResp.json();
                if (weatherLocation) weatherLocation.textContent = geoData.city || geoData.locality || "Ubicación actual";
                const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                const data = await response.json();
                if (weatherTemp) weatherTemp.textContent = `${Math.round(data.current_weather.temperature)}°C`;
                
                const weatherCode = data.current_weather.weathercode;
                const isDay = data.current_weather.is_day === 1;
                const weatherCard = document.getElementById('template-weather');
                
                // Map weather codes to backgrounds and descriptions
                let bgImage = '';
                let weatherDescText = '';
                
                const prefix = isDay ? '' : 'noche_';
                const suffix = isDay ? '' : ' (noche)';
                const horizontalOverlay = 'linear-gradient(to right, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 100%)';
                
                if (weatherCode === 0) {
                    bgImage = `url(img/${prefix}sol.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = isDay ? '☀️ Despejado' : '🌙 Despejado' + suffix;
                } else if (weatherCode >= 1 && weatherCode <= 3) {
                    bgImage = `url(img/${prefix}nubes.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = isDay ? '⛅ Parcialmente nublado' : '☁️ Nublado' + suffix;
                } else if (weatherCode >= 45 && weatherCode <= 48) {
                    bgImage = `url(img/${prefix}niebla.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = '🌫️ Niebla' + suffix;
                } else if (weatherCode >= 51 && weatherCode <= 67) {
                    bgImage = `url(img/${prefix}lluvia.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = '🌧️ Lluvia' + suffix;
                } else if (weatherCode >= 71 && weatherCode <= 77) {
                    bgImage = `url(img/${prefix}nieve.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = '❄️ Nieve' + suffix;
                } else if (weatherCode >= 80 && weatherCode <= 82) {
                    bgImage = `url(img/${prefix}lluvia.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = '🌧️ Chubascos' + suffix;
                } else if (weatherCode >= 95) {
                    bgImage = `url(img/${prefix}tormenta.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = '⛈️ Tormenta' + suffix;
                } else {
                    bgImage = `url(img/${prefix}nubes.webp) center/cover, ${horizontalOverlay}`;
                    weatherDescText = '⛅ Nublado' + suffix;
                }
                
                if (weatherCard) weatherCard.style.background = bgImage;
                if (weatherDesc) weatherDesc.textContent = weatherDescText;
            } catch (e) {
                if (weatherLocation) weatherLocation.textContent = "Barcelona";
                if (weatherTemp) weatherTemp.textContent = "12°C";
                if (weatherDesc) weatherDesc.textContent = "🌤️ Despejado";
            }
        }
        fetchWeather(41.3888, 2.1590);

        // Radio
        const audioPlayer = document.getElementById('web-radio-player');
        const playBtn = document.getElementById('radio-play-btn');
        const stationNameDisplay = document.getElementById('radio-station-name');
        const radioLogo = document.getElementById('radio-logo');
        const stations = [
            { name: 'Los40', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40.mp3', logo: 'https://www.google.com/s2/favicons?domain=los40.com&sz=128' },
            { name: 'FIP Radio', url: 'https://icecast.radiofrance.fr/fip-midfi.mp3', logo: 'https://www.google.com/s2/favicons?domain=radiofrance.fr&sz=128' },
            { name: 'Radio Paradise', url: 'https://stream.radioparadise.com/aac-320', logo: 'https://www.google.com/s2/favicons?domain=radioparadise.com&sz=128' },
            { name: 'KEXP Seattle', url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3', logo: 'https://www.google.com/s2/favicons?domain=kexp.org&sz=128' },
            { name: 'Radio Swiss Jazz', url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128', logo: 'https://www.google.com/s2/favicons?domain=swissinfo.ch&sz=128' }
        ];
        
        // Load saved station and volume
        let curStationIdx = parseInt(localStorage.getItem('radio-station')) || 0;
        let savedVolume = parseFloat(localStorage.getItem('radio-volume')) || 0.5;
        let isPlaying = false;
        
        function playStation() {
            const s = stations[curStationIdx];
            if (stationNameDisplay) stationNameDisplay.textContent = s.name;
            if (radioLogo) radioLogo.src = s.logo;
            if (audioPlayer) {
                audioPlayer.src = s.url;
                audioPlayer.volume = savedVolume;
                if (isPlaying) audioPlayer.play();
            }
            localStorage.setItem('radio-station', curStationIdx);
        }
        
        if (playBtn) {
            playBtn.textContent = '▶';
            playStation();
            
            playBtn.addEventListener('click', () => {
                if (isPlaying) { audioPlayer.pause(); playBtn.textContent = '▶'; }
                else { audioPlayer.play(); playBtn.textContent = '⏸'; }
                isPlaying = !isPlaying;
            });
            document.getElementById('radio-prev-btn').addEventListener('click', () => { curStationIdx = (curStationIdx - 1 + stations.length) % stations.length; playStation(); });
            document.getElementById('radio-next-btn').addEventListener('click', () => { curStationIdx = (curStationIdx + 1) % stations.length; playStation(); });
            
            // Volume control
            const volumeSlider = document.getElementById('radio-volume');
            if (volumeSlider) {
                volumeSlider.value = savedVolume;
                audioPlayer.volume = savedVolume;
                volumeSlider.addEventListener('input', (e) => {
                    savedVolume = e.target.value;
                    audioPlayer.volume = savedVolume;
                    localStorage.setItem('radio-volume', savedVolume);
                });
            }
        }
    } else if (currentView === 'navigator') {
        const navigatorContent = document.getElementById('navigator-content');
        const searchInput = document.getElementById('search-navigator');
        
        const categories = [
            "Portales y accesos",
            "Gestion de recursos",
            "Validación y desarrollo",
            "Herramientas"
        ];

        function renderNavigator(filter = '') {
            if (!navigatorContent) return;
            navigatorContent.innerHTML = '';
            const searchTerm = filter.toLowerCase().trim();
            
            // Add/remove searching class
            if (searchTerm) {
                navigatorContent.classList.add('searching');
            } else {
                navigatorContent.classList.remove('searching');
            }
            
            // Show/hide column headers based on results
            const columnHeaders = document.querySelectorAll('.col-header');
            const categoriesWithResults = [];
            
            categories.forEach(cat => {
                let catLinks = allLinks.filter(l => l.category === cat);
                
                // Filter by search term
                if (searchTerm) {
                    catLinks = catLinks.filter(l => 
                        l.name.toLowerCase().includes(searchTerm)
                    );
                }
                
                if (catLinks.length > 0) {
                    categoriesWithResults.push(cat);
                }
            });
            
            // Update column headers visibility
            columnHeaders.forEach(header => {
                const cat = header.dataset.category;
                if (categoriesWithResults.includes(cat)) {
                    header.style.display = '';
                } else {
                    header.style.display = 'none';
                }
            });
            
            categories.forEach(cat => {
                let catLinks = allLinks.filter(l => l.category === cat);
                
                // Filter by search term
                if (searchTerm) {
                    catLinks = catLinks.filter(l => 
                        l.name.toLowerCase().includes(searchTerm)
                    );
                }
                
                if (catLinks.length > 0) {
                    // Create section wrapper for each category
                    const section = document.createElement('div');
                    section.className = 'category-section';
                    
                    // Add category header
                    const header = document.createElement('div');
                    header.className = 'category-header';
                    header.textContent = cat;
                    section.appendChild(header);
                    
                    // Add links as cards
                    catLinks.forEach(link => {
                        const card = createCard(link, 'small');
                        section.appendChild(card);
                    });
                    
                    navigatorContent.appendChild(section);
                }
            });
        }
        
        // Initial render
        renderNavigator();
        
        // Search functionality
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                renderNavigator(e.target.value);
            });
        }
    } else if (currentView === 'catalog') {
        const modelF = document.getElementById('filter-model');
        const vinF = document.getElementById('filter-vin');
        const ecuF = document.getElementById('filter-ecu');
        function applyFilters() {
            const modelVal = modelF ? modelF.value.toLowerCase() : "";
            const vinVal = vinF ? vinF.value.toLowerCase() : "";
            const ecuVal = ecuF ? ecuF.value : "";
            const filtered = allVehicles.filter(v => {
                const matchModel = v.model.toLowerCase().includes(modelVal) || v.brand.toLowerCase().includes(modelVal);
                const matchVin = v.vin.toLowerCase().includes(vinVal);
                const matchEcu = !ecuVal || v.ecu_0019 === ecuVal || v.ecu_0075 === ecuVal || v.ecu_005F === ecuVal;
                return matchModel && matchVin && matchEcu;
            });
            if (cardsGrid) {
                cardsGrid.innerHTML = '';
                filtered.forEach(v => cardsGrid.appendChild(createCard(v, 'medium', 'vehicle')));
            }
        }
        if (modelF) modelF.addEventListener('input', applyFilters);
        if (vinF) vinF.addEventListener('input', applyFilters);
        if (ecuF) ecuF.addEventListener('input', applyFilters);
        applyFilters();
        
        // Copy VIN functionality
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('copy-vin-btn')) {
                const vin = e.target.dataset.vin;
                navigator.clipboard.writeText(vin).then(() => {
                    e.target.textContent = '✓';
                    setTimeout(() => { e.target.textContent = '📋'; }, 1500);
                });
            }
        });

        function initTimeline(vehicleReservations = []) {
            const slotsContainer = document.getElementById('timeline-slots');
            const dateInput = document.getElementById('reservation-date-select');
            if (!slotsContainer) return;
            
            const today = new Date().toISOString().split('T')[0];
            if (dateInput) {
                dateInput.min = today;
                dateInput.value = today;
            }
            
            const startHour = 7;
            const endHour = 18;
            const totalSlots = (endHour - startHour) * 2;
            
            let selectedStart = null;
            let selectedEnd = null;
            
            const formatTime = (idx) => {
                const h = startHour + Math.floor(idx / 2);
                const m = (idx % 2) * 30;
                return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            };
            
            const getSlotIndex = (time) => {
                const [h, m] = time.split(':').map(Number);
                return (h - startHour) * 2 + (m === 30 ? 1 : 0);
            };
            
            const getReservationsForDate = (date) => {
                return vehicleReservations.filter(r => r.date === date);
            };
            
            const updateReservedSlots = () => {
                const selectedDate = dateInput ? dateInput.value : today;
                const reservations = getReservationsForDate(selectedDate);
                
                const reserved = {};
                reservations.forEach(res => {
                    const startIdx = getSlotIndex(res.startTime);
                    const endIdx = getSlotIndex(res.endTime);
                    for (let i = startIdx; i <= endIdx; i++) {
                        reserved[i] = res.user;
                    }
                });
                return reserved;
            };
            
            let reservedSlots = updateReservedSlots();
            
            slotsContainer.innerHTML = '';
            
            const renderSlots = () => {
                reservedSlots = updateReservedSlots();
                document.querySelectorAll('.timeline-slot').forEach((slot, i) => {
                    slot.classList.remove('reserved');
                    slot.title = '';
                    if (reservedSlots[i]) {
                        slot.classList.add('reserved');
                        slot.title = `Reservado por: ${reservedSlots[i]}`;
                    }
                });
            };
            
            if (dateInput) {
                dateInput.addEventListener('change', () => {
                    renderSlots();
                    selectedStart = null;
                    selectedEnd = null;
                    document.getElementById('start-time').textContent = '--:--';
                    document.getElementById('end-time').textContent = '--:--';
                    document.getElementById('duration').textContent = '0h';
                    document.querySelectorAll('.timeline-slot').forEach(s => {
                        s.classList.remove('selected', 'in-range', 'start', 'end');
                    });
                });
            }
            
            for (let i = 0; i < totalSlots; i++) {
                const slot = document.createElement('div');
                slot.className = 'timeline-slot';
                slot.dataset.time = formatTime(i);
                slot.dataset.index = i;
                slot.textContent = formatTime(i);
                
                if (reservedSlots[i]) {
                    slot.classList.add('reserved');
                    slot.title = `Reservado por: ${reservedSlots[i]}`;
                }
                
                slotsContainer.appendChild(slot);
            }
            
            slotsContainer.addEventListener('click', function(e) {
                const slot = e.target.closest('.timeline-slot');
                if (!slot || slot.classList.contains('reserved')) return;
                
                const index = parseInt(slot.dataset.index);
                
                if (selectedStart === null || (selectedStart !== null && selectedEnd !== null)) {
                    selectedStart = index;
                    selectedEnd = null;
                } else {
                    if (index < selectedStart) {
                        selectedStart = index;
                        selectedEnd = null;
                    } else {
                        let hasConflict = false;
                        for (let i = selectedStart + 1; i < index; i++) {
                            if (reservedSlots[i]) {
                                hasConflict = true;
                                break;
                            }
                        }
                        if (hasConflict) {
                            selectedStart = index;
                            selectedEnd = null;
                        } else {
                            selectedEnd = index;
                        }
                    }
                }
                
                document.getElementById('start-time').textContent = formatTime(selectedStart);
                document.getElementById('end-time').textContent = selectedEnd !== null ? formatTime(selectedEnd) : '--:--';
                
                if (selectedEnd !== null) {
                    const duration = (selectedEnd - selectedStart) * 30;
                    const hours = Math.floor(duration / 60);
                    const mins = duration % 60;
                    document.getElementById('duration').textContent = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
                } else {
                    document.getElementById('duration').textContent = '0h';
                }
                
                document.querySelectorAll('.timeline-slot').forEach((s, idx) => {
                    s.classList.remove('selected', 'in-range', 'start', 'end');
                    if (selectedStart !== null) {
                        if (selectedEnd !== null) {
                            if (idx >= selectedStart && idx <= selectedEnd) {
                                s.classList.add('in-range');
                            }
                            if (idx === selectedStart) s.classList.add('start');
                            if (idx === selectedEnd) s.classList.add('end');
                        } else {
                            if (idx === selectedStart) s.classList.add('selected');
                        }
                    }
                });
                
                const btn = document.querySelector('.btn-open-reservation');
                btn.dataset.startTime = formatTime(selectedStart);
                btn.dataset.endTime = selectedEnd !== null ? formatTime(selectedEnd) : '';
            });
        }
    }
});
