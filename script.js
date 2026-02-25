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
        const GRID_COLS = 4;
        const GRID_ROWS = 5;
        const TOTAL_CELLS = GRID_COLS * GRID_ROWS;

        const WIDGET_TYPES = {
            weather: { width: 2, height: 1, name: 'El Tiempo' },
            maps: { width: 2, height: 2, name: 'Google Maps' },
            radio: { width: 2, height: 2, name: 'Radio' }
        };

        let savedConfig = [];
        try {
            savedConfig = JSON.parse(localStorage.getItem('landing-links')) || [];
        } catch(e) {}

        while (savedConfig.length < TOTAL_CELLS) savedConfig.push(null);

        function getCellPosition(index) {
            return {
                col: (index % GRID_COLS) + 1,
                row: Math.floor(index / GRID_COLS) + 1
            };
        }

        function canPlaceWidget(index, width, height) {
            const pos = getCellPosition(index);
            if (pos.col + width - 1 > GRID_COLS) return false;
            if (pos.row + height - 1 > GRID_ROWS) return false;

            const coveredCells = getCoveredCells(index);

            for (let r = 0; r < height; r++) {
                for (let c = 0; c < width; c++) {
                    const cellIndex = (pos.row - 1 + r) * GRID_COLS + (pos.col - 1 + c);
                    if (coveredCells.has(cellIndex) || (savedConfig[cellIndex] && savedConfig[cellIndex].type === 'link')) {
                        return false;
                    }
                }
            }
            return true;
        }

        function createEmptyCard(index) {
            const card = document.createElement('div');
            card.className = 'card card-small horizontal-small-card empty-cell';
            card.dataset.index = index;

            card.innerHTML = `<svg class="empty-plus" viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>`;
            card.style.cursor = 'pointer';

            const pos = getCellPosition(index);
            card.style.gridColumn = pos.col;
            card.style.gridRow = pos.row;

            card.addEventListener('click', () => openItemSelector(index));
            return card;
        }

        function createFilledCard(link, index) {
            const card = document.createElement('a');
            card.href = link.url;
            card.target = "_blank";
            card.className = 'card card-small horizontal-small-card';
            card.dataset.index = index;
            card.dataset.link = JSON.stringify(link);

            const pos = getCellPosition(index);
            card.style.gridColumn = pos.col;
            card.style.gridRow = pos.row;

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

            const btn = card.querySelector('.card-menu-btn');
            const cardContent = card.querySelector('.card-main-content');
            const deleteContent = card.querySelector('.card-delete-content');
            const dots = btn.querySelector('.menu-dots');

            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                if (cardContent.style.display === 'none') {
                    dots.style.display = 'block';
                    cardContent.style.display = 'flex';
                    deleteContent.style.display = 'none';
                    card.href = link.url;
                } else {
                    dots.style.display = 'block';
                    cardContent.style.display = 'none';
                    deleteContent.style.display = 'flex';
                    card.href = '#';
                    card.target = '_self';
                }
            });

            const deleteBtn = card.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                deleteCard(index);
            });

            return card;
        }

        function createWidgetCard(widgetType, index) {
            const template = document.getElementById(`template-${widgetType}`);
            if (!template) return null;

            const widget = template.cloneNode(true);
            widget.id = `widget-${index}`;
            widget.style.display = '';
            widget.classList.remove('hidden');

            const pos = getCellPosition(index);
            const wInfo = WIDGET_TYPES[widgetType];
            widget.style.gridColumn = `${pos.col} / span ${wInfo.width}`;
            widget.style.gridRow = `${pos.row} / span ${wInfo.height}`;

            if (widgetType === 'maps') {
                widget.addEventListener('click', (e) => {
                    const deleteContent = widget.querySelector('.widget-delete-content');
                    if (deleteContent && deleteContent.style.display === 'flex') return;
                    if (!e.target.closest('.widget-menu-btn')) {
                        window.open('https://maps.google.com', '_blank');
                    }
                });
                widget.style.cursor = 'pointer';
            }

            if (widgetType === 'weather') {
                updateWeatherWidget(widget, index);
            }

            if (widgetType === 'radio') {
                initRadioWidget(widget, `radio-${index}`, index);
            }

            const menuBtn = widget.querySelector('.widget-menu-btn');
            
            if (menuBtn) {
                menuBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    let deleteContent = widget.querySelector('.widget-delete-content');
                    
                    if (!deleteContent) {
                        const isWeather = widgetType === 'weather';
                        const iconsHtml = isWeather ? `
                            <svg class="delete-btn" viewBox="0 0 24 24" width="28" height="28" fill="currentColor" style="cursor:pointer;opacity:0.8;">
                                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                            </svg>
                            <svg class="edit-btn" viewBox="0 0 24 24" width="28" height="28" fill="currentColor" style="cursor:pointer;opacity:0.8;">
                                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                            </svg>
                        ` : `
                            <svg class="delete-btn" viewBox="0 0 24 24" width="32" height="32" fill="currentColor" style="cursor:pointer;opacity:0.8;">
                                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                            </svg>
                        `;
                        
                        const deleteDiv = document.createElement('div');
                        deleteDiv.className = 'widget-delete-content';
                        deleteDiv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;display:none;align-items:center;justify-content:center;gap:1.5rem;background:rgba(0,0,0,0.8);border-radius:1.2rem;z-index:25;';
                        deleteDiv.innerHTML = iconsHtml;
                        widget.appendChild(deleteDiv);
                        deleteContent = deleteDiv;
                        
                        deleteDiv.querySelector('.delete-btn').addEventListener('click', function(ev) {
                            ev.preventDefault();
                            ev.stopPropagation();
                            deleteWidget(index);
                        });
                        
                        if (isWeather) {
                            deleteDiv.querySelector('.edit-btn').addEventListener('click', function(ev) {
                                ev.preventDefault();
                                ev.stopPropagation();
                                localStorage.removeItem(`weather-location-${index}`);
                                const weatherContent = widget.querySelector('.weather-content');
                                const weatherInputWrapper = widget.querySelector('.weather-input-container');
                                if (weatherContent && weatherInputWrapper) {
                                    weatherInputWrapper.style.display = 'flex';
                                    weatherContent.style.display = 'none';
                                    weatherInputWrapper.querySelector('input').value = '';
                                }
                                deleteContent.style.display = 'none';
                                widget.classList.remove('showing-delete');
                            });
                        }
                    }
                    
                    const isShowingDelete = deleteContent.style.display === 'flex';
                    
                    if (isShowingDelete) {
                        deleteContent.style.display = 'none';
                        widget.classList.remove('showing-delete');
                    } else {
                        deleteContent.style.display = 'flex';
                        widget.classList.add('showing-delete');
                    }
                });
            }

            return widget;
        }

        function updateWeatherWidget(widget, index) {
            const weatherContent = widget.querySelector('.weather-content');
            const weatherInputWrapper = widget.querySelector('.weather-input-wrapper');
            const locationInput = widget.querySelector('.weather-location-input');
            const autocomplete = widget.querySelector('.weather-autocomplete');
            const clockEl = widget.querySelector('.weather-time');
            const tempEl = widget.querySelector('.weather-temp');
            const descEl = widget.querySelector('.weather-desc');
            const locationEl = widget.querySelector('.weather-location');

            const savedLocation = localStorage.getItem(`weather-location-${index}`);
            const savedCoords = savedLocation ? JSON.parse(savedLocation) : null;

            function updateClock() {
                const now = new Date();
                if (clockEl) clockEl.textContent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            }
            updateClock();
            setInterval(updateClock, 1000);

            async function fetchWeatherData(lat, lon, locationName) {
                try {
                    if (locationEl) locationEl.textContent = locationName || "Ubicación";
                    
                    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                    const data = await response.json();
                    if (tempEl) tempEl.textContent = `${Math.round(data.current_weather.temperature)}°C`;
                    
                    const weatherCode = data.current_weather.weathercode;
                    const isDay = data.current_weather.is_day === 1;
                    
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
                    
                    widget.style.background = bgImage;
                    if (descEl) descEl.textContent = weatherDescText;
                } catch (e) {
                    if (locationEl) locationEl.textContent = "Error";
                    if (tempEl) tempEl.textContent = "--°C";
                    if (descEl) descEl.textContent = "🌤️ Despejado";
                }
            }

            async function searchLocations(query) {
                if (!query || query.length < 3) {
                    autocomplete.style.display = 'none';
                    return;
                }
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)},+España&countrycodes=es&limit=8`);
                    const data = await response.json();
                    
                    if (data && data.length > 0) {
                        autocomplete.innerHTML = '';
                        data.forEach(place => {
                            const div = document.createElement('div');
                            div.style.cssText = 'padding:0.5rem;cursor:pointer;color:white;font-size:0.85rem;';
                            div.textContent = place.display_name.split(',').slice(0, 3).join(', ');
                            div.addEventListener('click', () => {
                                const coords = { lat: parseFloat(place.lat), lon: parseFloat(place.lon), name: place.display_name.split(',')[0] };
                                localStorage.setItem(`weather-location-${index}`, JSON.stringify(coords));
                                locationInput.value = coords.name;
                                autocomplete.style.display = 'none';
                                weatherInputWrapper.style.display = 'none';
                                weatherContent.style.display = 'flex';
                                fetchWeatherData(coords.lat, coords.lon, coords.name);
                            });
                            autocomplete.appendChild(div);
                        });
                        autocomplete.style.display = 'block';
                    } else {
                        autocomplete.style.display = 'none';
                    }
                } catch (e) {
                    autocomplete.style.display = 'none';
                }
            }

            let debounceTimer;
            locationInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    searchLocations(e.target.value);
                }, 300);
            });

            locationInput.addEventListener('blur', () => {
                setTimeout(() => autocomplete.style.display = 'none', 200);
            });

            if (savedCoords) {
                locationInput.value = savedCoords.name;
                weatherInputWrapper.style.display = 'none';
                weatherContent.style.display = 'flex';
                fetchWeatherData(savedCoords.lat, savedCoords.lon, savedCoords.name);
            } else {
                weatherInputWrapper.style.display = 'flex';
                weatherContent.style.display = 'none';
            }
        }

        function initRadioWidget(widget, widgetId, index) {
            const stations = [
                { name: 'Los40', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40.mp3', logo: 'https://www.google.com/s2/favicons?domain=los40.com&sz=128' },
                { name: 'FIP Radio', url: 'https://icecast.radiofrance.fr/fip-midfi.mp3', logo: 'https://www.google.com/s2/favicons?domain=radiofrance.fr&sz=128' },
                { name: 'Radio Paradise', url: 'https://stream.radioparadise.com/aac-320', logo: 'https://www.google.com/s2/favicons?domain=radioparadise.com&sz=128' },
                { name: 'KEXP Seattle', url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3', logo: 'https://www.google.com/s2/favicons?domain=kexp.org&sz=128' },
                { name: 'Radio Swiss Jazz', url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128', logo: 'https://www.google.com/s2/favicons?domain=swissinfo.ch&sz=128' }
            ];

            let curStationIdx = parseInt(localStorage.getItem(`radio-station-${index}`)) || 0;
            let savedVolume = parseFloat(localStorage.getItem(`radio-volume-${index}`)) || 0.5;
            let isPlaying = false;

            const audioPlayer = widget.querySelector('audio');
            const playBtn = widget.querySelector('.ctrl-btn');
            const stationNameDisplay = widget.querySelector('.radio-title');
            const radioLogo = widget.querySelector('.radio-icon-img');
            const prevBtn = widget.querySelector('.zapping-btn');
            const allZappingBtns = widget.querySelectorAll('.zapping-btn');
            const nextBtn = allZappingBtns.length > 1 ? allZappingBtns[1] : null;
            const volumeSlider = widget.querySelector('input[type="range"]');

            function playStation() {
                const s = stations[curStationIdx];
                if (stationNameDisplay) stationNameDisplay.textContent = s.name;
                if (radioLogo) radioLogo.src = s.logo;
                if (audioPlayer) {
                    audioPlayer.src = s.url;
                    audioPlayer.volume = savedVolume;
                    if (isPlaying) audioPlayer.play();
                }
                localStorage.setItem(`radio-station-${index}`, curStationIdx);
            }

            if (playBtn) {
                playBtn.textContent = '▶';
                playStation();
                
                playBtn.addEventListener('click', () => {
                    if (isPlaying) { 
                        audioPlayer.pause(); 
                        playBtn.textContent = '▶'; 
                    } else { 
                        audioPlayer.play(); 
                        playBtn.textContent = '⏸'; 
                    }
                    isPlaying = !isPlaying;
                });
            }

            if (prevBtn) {
                prevBtn.addEventListener('click', () => { 
                    curStationIdx = (curStationIdx - 1 + stations.length) % stations.length; 
                    playStation(); 
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener('click', () => { 
                    curStationIdx = (curStationIdx + 1) % stations.length; 
                    playStation(); 
                });
            }

            if (volumeSlider) {
                volumeSlider.value = savedVolume;
                if (audioPlayer) audioPlayer.volume = savedVolume;
                volumeSlider.addEventListener('input', (e) => {
                    savedVolume = e.target.value;
                    if (audioPlayer) audioPlayer.volume = savedVolume;
                    localStorage.setItem(`radio-volume-${index}`, savedVolume);
                });
            }
        }

        function showWidgetMenu(index, widgetType, btnElement) {
            const existingMenu = document.querySelector('.widget-menu-dropdown');
            if (existingMenu) existingMenu.remove();

            const dropdown = document.createElement('div');
            dropdown.className = 'card-menu-dropdown widget-menu-dropdown';
            dropdown.innerHTML = `
                <div class="card-menu-item" data-action="reconfigure">Reconfigurar</div>
                <div class="card-menu-item" data-action="delete" style="color: #ff3b30;">Eliminar</div>
            `;

            const rect = btnElement.getBoundingClientRect();
            dropdown.style.top = '2rem';
            dropdown.style.right = '0';

            btnElement.parentElement.appendChild(dropdown);

            dropdown.querySelectorAll('.card-menu-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const action = item.dataset.action;
                    if (action === 'delete') {
                        deleteWidget(index);
                    } else if (action === 'reconfigure') {
                        openItemSelector(index, true);
                    }
                    dropdown.remove();
                });
            });

            document.addEventListener('click', function closeDropdown(e) {
                if (!dropdown.contains(e.target)) {
                    dropdown.remove();
                    document.removeEventListener('click', closeDropdown);
                }
            });
        }

        function deleteWidget(index) {
            savedConfig[index] = null;
            localStorage.setItem('landing-links', JSON.stringify(savedConfig));
            renderHomeCards();
        }

        window.deleteCard = function(index) {
            savedConfig[index] = null;
            localStorage.setItem('landing-links', JSON.stringify(savedConfig));
            renderHomeCards();
        };

        function openItemSelector(index, isReconfiguring = false) {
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

            let widgetSectionHtml = `
                <div style="margin-bottom: 1.5rem;">
                    <h3 style="color:#007aff;font-size:0.9rem;margin-bottom:0.5rem;text-transform:uppercase;">Widgets</h3>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            `;

            const widgetIcons = {
                weather: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/></svg>',
                maps: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/></svg>',
                radio: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M3.24 6.15C2.51 6.43 2 7.17 2 8v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8c0-1.11-.89-2-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm12-8h-8v8H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z"/></svg>'
            };
            
            Object.entries(WIDGET_TYPES).forEach(([type, info]) => {
                const canPlace = canPlaceWidget(index, info.width, info.height);
                const disabledStyle = canPlace ? '' : 'opacity:0.4;cursor:not-allowed;';
                const title = canPlace ? '' : 'title="No cabe en esta posición"';
                widgetSectionHtml += `
                    <div class="widget-option" data-index="${index}" data-widget-type="${type}" 
                        style="display:flex;align-items:center;gap:0.5rem;padding:0.75rem 1rem;background:rgba(255,255,255,0.05);border-radius:0.5rem;cursor:pointer;transition:0.2s;${disabledStyle}" ${title}>
                        <span style="color:var(--text-muted);">${widgetIcons[type] || ''}</span>
                        <div style="display:flex;flex-direction:column;">
                            <span style="color:white;font-size:0.9rem;">${info.name}</span>
                            <span style="color:var(--text-muted);font-size:0.7rem;">${info.width}x${info.height}</span>
                        </div>
                    </div>
                `;
            });
            widgetSectionHtml += `</div></div>`;

            let modalContent = `
                <div style="background:rgba(30,30,30,0.95);border-radius:1.5rem;padding:1.5rem;max-width:800px;width:100%;max-height:85vh;display:flex;flex-direction:column;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                        <h2 style="color:white;margin:0;">${isReconfiguring ? 'Cambiar' : 'Selecciona'} elemento</h2>
                        <button id="close-selector" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer;padding:0.5rem;">✕</button>
                    </div>
                    <div style="flex:1;overflow-y:auto;">
                        ${widgetSectionHtml}
                        <h3 style="color:#007aff;font-size:0.9rem;margin:1rem 0 0.5rem;text-transform:uppercase;">Enlaces</h3>
                        <div style="column-count:3;column-gap:1rem;">
            `;

            categories.forEach(cat => {
                const catLinks = allLinks.filter(l => l.category === cat);
                if (catLinks.length > 0) {
                    modalContent += `<div style="break-inside:avoid;margin-bottom:1rem;">
                        <h4 style="color:#888;font-size:0.8rem;margin-bottom:0.5rem;">${cat}</h4>`;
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
                </div>
            `;

            modal.innerHTML = modalContent;
            document.body.appendChild(modal);

            document.getElementById('close-selector').addEventListener('click', () => modal.remove());
            modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

            document.querySelectorAll('.widget-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    const widgetType = opt.dataset.widgetType;
                    const wInfo = WIDGET_TYPES[widgetType];
                    if (!canPlaceWidget(index, wInfo.width, wInfo.height)) {
                        alert('El widget no cabe en esta posición');
                        return;
                    }
                    savedConfig[index] = { type: 'widget', widgetType: widgetType };
                    localStorage.setItem('landing-links', JSON.stringify(savedConfig));
                    modal.remove();
                    renderHomeCards();
                });
            });

            document.querySelectorAll('.link-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    const coveredCells = getCoveredCells();
                    if (coveredCells.has(index)) {
                        alert('Esta celda está cubierta por un widget');
                        return;
                    }
                    const linkData = JSON.parse(opt.dataset.link);
                    savedConfig[index] = { type: 'link', ...linkData };
                    localStorage.setItem('landing-links', JSON.stringify(savedConfig));
                    localStorage.setItem('landing-configured', 'true');
                    modal.remove();
                    renderHomeCards();
                });
            });
        }

        function getCoveredCells(exceptIndex = -1) {
            const covered = new Set();
            for (let i = 0; i < TOTAL_CELLS; i++) {
                if (i === exceptIndex) continue;
                if (savedConfig[i] && savedConfig[i].type === 'widget') {
                    const pos = getCellPosition(i);
                    const wInfo = WIDGET_TYPES[savedConfig[i].widgetType];
                    for (let r = 0; r < wInfo.height; r++) {
                        for (let c = 0; c < wInfo.width; c++) {
                            const cellIndex = (pos.row - 1 + r) * GRID_COLS + (pos.col - 1 + c);
                            covered.add(cellIndex);
                        }
                    }
                }
            }
            return covered;
        }

        function renderHomeCards() {
            if (!cardsGrid) return;
            cardsGrid.innerHTML = '';

            for (let i = 0; i < TOTAL_CELLS; i++) {
                const item = savedConfig[i];
                
                if (item && item.type === 'widget') {
                    const widgetCard = createWidgetCard(item.widgetType, i);
                    if (widgetCard) cardsGrid.appendChild(widgetCard);
                } else {
                    const coveredCells = getCoveredCells();
                    if (coveredCells.has(i)) continue;

                    if (item && item.type === 'link') {
                        const card = createFilledCard(item, i);
                        cardsGrid.appendChild(card);
                    } else {
                        const card = createEmptyCard(i);
                        cardsGrid.appendChild(card);
                    }
                }
            }
        }

        renderHomeCards();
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
