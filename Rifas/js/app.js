// ==========================================
// RIFAS VENEZUELA - APP PRINCIPAL
// ==========================================

// ==========================================
// VARIABLES GLOBALES
// ==========================================
let currentRifa = {
    name: '',
    price: 0,
    id: '',
    numbers: [],
    quantity: 1
};

let selectedPayment = '';
let usedNumbers = {};  // Almacena números usados por rifa

// Tasa BCV simulada (en producción se obtendría de una API)
const TASA_BCV = 52.50;

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    initMobileMenu();
    initCounterAnimation();
    initScrollAnimations();
    initProgressBars();
    loadUsedNumbers();
}

// ==========================================
// MENÚ MÓVIL
// ==========================================
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Cerrar menú al hacer clic en un enlace
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });
}

// ==========================================
// ANIMACIÓN DE CONTADORES
// ==========================================
function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 80;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = formatNumber(target);
            clearInterval(timer);
        } else {
            element.textContent = formatNumber(Math.floor(current));
        }
    }, 20);
}

function formatNumber(num) {
    if (num >= 1000) {
        return num.toLocaleString('es-VE');
    }
    return num.toString();
}

// ==========================================
// ANIMACIONES DE SCROLL
// ==========================================
function initScrollAnimations() {
    const animElements = document.querySelectorAll(
        '.rifa-card, .step-card, .payment-card, .winner-card'
    );
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    animElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        observer.observe(el);
    });
}

// ==========================================
// BARRAS DE PROGRESO ANIMADAS
// ==========================================
function initProgressBars() {
    const progressBars = document.querySelectorAll('.progress-fill');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const width = bar.style.width;
                bar.style.width = '0%';
                setTimeout(() => {
                    bar.style.width = width;
                }, 200);
                observer.unobserve(bar);
            }
        });
    }, { threshold: 0.5 });

    progressBars.forEach(bar => observer.observe(bar));
}

// ==========================================
// SISTEMA DE NÚMEROS ALEATORIOS (10,000)
// ==========================================
function loadUsedNumbers() {
    const stored = localStorage.getItem('rifas_used_numbers');
    if (stored) {
        usedNumbers = JSON.parse(stored);
    }
}

function saveUsedNumbers() {
    localStorage.setItem('rifas_used_numbers', JSON.stringify(usedNumbers));
}

function generateUniqueNumber(rifaId) {
    // Inicializar array para esta rifa si no existe
    if (!usedNumbers[rifaId]) {
        usedNumbers[rifaId] = [];
    }

    // Verificar si quedan números disponibles
    if (usedNumbers[rifaId].length >= 10000) {
        showToast('¡Esta rifa está agotada! No quedan números disponibles.');
        return null;
    }

    let number;
    do {
        // Generar número aleatorio entre 1 y 10000
        number = Math.floor(Math.random() * 10000) + 1;
    } while (usedNumbers[rifaId].includes(number));

    return number;
}

function formatTicketNumber(num) {
    return num.toString().padStart(4, '0');
}

function generateMultipleNumbers(rifaId, quantity) {
    const numbers = [];
    for (let i = 0; i < quantity; i++) {
        const num = generateUniqueNumber(rifaId);
        if (num === null) break;
        numbers.push(num);
        usedNumbers[rifaId].push(num);
    }
    saveUsedNumbers();
    return numbers;
}

// ==========================================
// MODAL DE COMPRA
// ==========================================
function openPurchaseModal(rifaName, price, rifaId) {
    currentRifa = {
        name: rifaName,
        price: price,
        id: rifaId,
        numbers: [],
        quantity: 1
    };

    // Reset modal
    document.getElementById('step1').classList.remove('hidden');
    document.getElementById('step2').classList.add('hidden');
    document.getElementById('step3').classList.add('hidden');

    // Actualizar info
    document.getElementById('modalRifaName').textContent = rifaName;
    document.getElementById('ticketQuantity').textContent = '1';
    updateTotalPrice();

    // Generar primer número
    regenerateNumber();

    // Limpiar formulario
    document.getElementById('buyerName').value = '';
    document.getElementById('buyerEmail').value = '';
    document.getElementById('buyerPhone').value = '';
    document.getElementById('buyerCedula').value = '';
    document.getElementById('paymentRef').value = '';

    // Reset payment selection
    selectedPayment = '';
    document.querySelectorAll('.payment-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.querySelectorAll('.payment-detail').forEach(detail => {
        detail.classList.add('hidden');
    });

    // Mostrar modal
    document.getElementById('purchaseModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('purchaseModal').classList.remove('active');
    document.body.style.overflow = '';
}

function regenerateNumber() {
    const num = generateUniqueNumber(currentRifa.id);
    if (num) {
        const display = document.getElementById('assignedNumber');
        display.textContent = formatTicketNumber(num);
        currentRifa.numbers = [num];
        
        // Animación
        display.style.transform = 'scale(1.2)';
        display.style.transition = 'transform 0.3s ease';
        setTimeout(() => {
            display.style.transform = 'scale(1)';
        }, 300);
    }
}

// ==========================================
// SELECTOR DE CANTIDAD
// ==========================================
function changeQuantity(delta) {
    let qty = parseInt(document.getElementById('ticketQuantity').textContent);
    qty += delta;
    
    if (qty < 1) qty = 1;
    if (qty > 20) qty = 20; // Máximo 20 por compra

    currentRifa.quantity = qty;
    document.getElementById('ticketQuantity').textContent = qty;
    updateTotalPrice();
}

function updateTotalPrice() {
    const total = (currentRifa.price * currentRifa.quantity).toFixed(2);
    document.getElementById('totalPrice').textContent = total;
}

// ==========================================
// NAVEGACIÓN DE PASOS
// ==========================================
function goToStep(step) {
    if (step === 2) {
        // Validar paso 1
        const name = document.getElementById('buyerName').value.trim();
        const email = document.getElementById('buyerEmail').value.trim();
        const phone = document.getElementById('buyerPhone').value.trim();
        const cedula = document.getElementById('buyerCedula').value.trim();

        if (!name || !email || !phone || !cedula) {
            showToast('⚠️ Por favor completa todos los campos');
            return;
        }

        if (!isValidEmail(email)) {
            showToast('⚠️ Por favor ingresa un correo válido');
            return;
        }

        // Generar todos los números para la cantidad seleccionada
        // Restaurar el primer número si fue regenerado
        if (usedNumbers[currentRifa.id]) {
            // Remover números temporales
            currentRifa.numbers.forEach(n => {
                const idx = usedNumbers[currentRifa.id].indexOf(n);
                if (idx > -1) usedNumbers[currentRifa.id].splice(idx, 1);
            });
        }
        
        currentRifa.numbers = generateMultipleNumbers(currentRifa.id, currentRifa.quantity);

        // Actualizar montos de pago
        const totalUSD = (currentRifa.price * currentRifa.quantity).toFixed(2);
        const totalBs = (totalUSD * TASA_BCV).toFixed(2);

        document.getElementById('montoBs').textContent = `Bs. ${formatCurrency(totalBs)}`;
        document.getElementById('montoUsdt').textContent = `$${totalUSD} USDT`;
        document.getElementById('montoPaypal').textContent = `$${totalUSD} USD`;

        // Mostrar paso 2
        document.getElementById('step1').classList.add('hidden');
        document.getElementById('step2').classList.remove('hidden');
        document.getElementById('step3').classList.add('hidden');
    }

    if (step === 1) {
        document.getElementById('step1').classList.remove('hidden');
        document.getElementById('step2').classList.add('hidden');
        document.getElementById('step3').classList.add('hidden');
    }

    if (step === 3) {
        if (!selectedPayment) {
            showToast('⚠️ Por favor selecciona un método de pago');
            return;
        }

        // Procesar compra
        processPurchase();
    }

    // Scroll modal al top
    document.querySelector('.modal').scrollTop = 0;
}

// ==========================================
// SELECCIÓN DE PAGO
// ==========================================
function selectPayment(method) {
    selectedPayment = method;

    // Actualizar selección visual
    document.querySelectorAll('.payment-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.getElementById(`opt-${method}`).classList.add('selected');

    // Mostrar detalles del método seleccionado
    document.querySelectorAll('.payment-detail').forEach(detail => {
        detail.classList.add('hidden');
    });
    document.getElementById(`detail-${method}`).classList.remove('hidden');
}

// ==========================================
// PROCESAR COMPRA
// ==========================================
function processPurchase() {
    const name = document.getElementById('buyerName').value.trim();
    const email = document.getElementById('buyerEmail').value.trim();
    const totalUSD = (currentRifa.price * currentRifa.quantity).toFixed(2);

    // Mostrar confirmación
    const numbersContainer = document.getElementById('confirmationNumbers');
    numbersContainer.innerHTML = currentRifa.numbers.map(n => 
        `<div class="conf-number">#${formatTicketNumber(n)}</div>`
    ).join('');

    document.getElementById('confRifa').textContent = currentRifa.name;
    document.getElementById('confName').textContent = name;
    document.getElementById('confEmail').textContent = email;
    document.getElementById('confTotal').textContent = `$${totalUSD} USD`;
    document.getElementById('confEmailNotice').textContent = email;

    const methodNames = {
        'pago-movil': '📱 Pago Móvil',
        'cripto': '₿ Cripto Binance',
        'paypal': '💳 PayPal'
    };
    document.getElementById('confMethod').textContent = methodNames[selectedPayment];

    // Simular envío de correo
    sendConfirmationEmail(email, name);

    // Guardar en localStorage (simulando base de datos)
    savePurchase(name, email, totalUSD);

    // Mostrar paso 3
    document.getElementById('step1').classList.add('hidden');
    document.getElementById('step2').classList.add('hidden');
    document.getElementById('step3').classList.remove('hidden');
}

// ==========================================
// SIMULACIÓN DE ENVÍO DE EMAIL
// ==========================================
function sendConfirmationEmail(email, name) {
    // En producción, esto se haría con un backend (Node.js, PHP, etc.)
    // usando servicios como SendGrid, Mailgun, o SMTP

    const emailData = {
        to: email,
        subject: `🎫 RifasVenezuela - Confirmación de Compra`,
        body: generateEmailHTML(name)
    };

    console.log('📧 EMAIL ENVIADO (simulación):');
    console.log('Para:', email);
    console.log('Asunto:', emailData.subject);
    console.log('Números:', currentRifa.numbers.map(n => formatTicketNumber(n)));
    console.log('Rifa:', currentRifa.name);
    console.log('---');

    // Mostrar en consola el contenido del email
    console.log('Contenido del email:');
    console.log(`
    ========================================
    🎫 RIFAS VENEZUELA - TICKET DE COMPRA
    ========================================
    
    Hola ${name}! 👋
    
    Tu compra ha sido registrada exitosamente.
    
    📋 DETALLES:
    • Rifa: ${currentRifa.name}
    • Números asignados: ${currentRifa.numbers.map(n => '#' + formatTicketNumber(n)).join(', ')}
    • Cantidad: ${currentRifa.quantity} número(s)
    • Total: $${(currentRifa.price * currentRifa.quantity).toFixed(2)} USD
    • Método de pago: ${selectedPayment}
    • Fecha: ${new Date().toLocaleString('es-VE')}
    
    ⏳ Tu pago será verificado en las próximas 2 horas.
    
    📱 Si tienes dudas, contáctanos:
    • WhatsApp: +58 412-1234567
    • Instagram: @RifasVenezuela
    
    ¡Buena suerte! 🍀
    ========================================
    `);

    showToast('📧 Correo de confirmación enviado a ' + email);
}

function generateEmailHTML(name) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a1a; color: #e0e0ff; padding: 30px; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #6c5ce7;">🎫 RifasVenezuela</h1>
            <h2>¡Compra Confirmada!</h2>
        </div>
        <p>Hola <strong>${name}</strong>,</p>
        <p>Tu participación ha sido registrada. Aquí están tus datos:</p>
        <div style="background: #1a1a3e; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <p><strong>Rifa:</strong> ${currentRifa.name}</p>
            <p><strong>Número(s):</strong></p>
            <div style="text-align: center; margin: 15px 0;">
                ${currentRifa.numbers.map(n => 
                    `<span style="background: linear-gradient(135deg, #6c5ce7, #a29bfe); padding: 10px 20px; border-radius: 8px; font-size: 24px; font-weight: bold; margin: 5px; display: inline-block; color: white;">#${formatTicketNumber(n)}</span>`
                ).join('')}
            </div>
            <p><strong>Total:</strong> $${(currentRifa.price * currentRifa.quantity).toFixed(2)} USD</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleString('es-VE')}</p>
        </div>
        <p style="color: #fdcb6e;">⏳ Tu pago será verificado en las próximas 2 horas.</p>
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #252552;">
            <p style="color: #8888aa;">📱 WhatsApp: +58 412-1234567</p>
            <p style="color: #8888aa;">📸 Instagram: @RifasVenezuela</p>
        </div>
    </div>`;
}

// ==========================================
// GUARDAR COMPRA (localStorage)
// ==========================================
function savePurchase(name, email, total) {
    const purchases = JSON.parse(localStorage.getItem('rifas_purchases') || '[]');
    
    purchases.push({
        id: 'PUR-' + Date.now(),
        rifa: currentRifa.name,
        rifaId: currentRifa.id,
        numbers: currentRifa.numbers.map(n => formatTicketNumber(n)),
        name: name,
        email: email,
        phone: document.getElementById('buyerPhone').value.trim(),
        cedula: document.getElementById('buyerCedula').value.trim(),
        total: total,
        paymentMethod: selectedPayment,
        paymentRef: document.getElementById('paymentRef').value.trim(),
        date: new Date().toISOString(),
        status: 'pending'
    });

    localStorage.setItem('rifas_purchases', JSON.stringify(purchases));
    console.log('💾 Compra guardada:', purchases[purchases.length - 1]);
}

// ==========================================
// VERIFICAR NÚMEROS
// ==========================================
function verifyNumbers() {
    const email = document.getElementById('verifyEmail').value.trim();
    const resultDiv = document.getElementById('verifyResult');

    if (!email || !isValidEmail(email)) {
        resultDiv.innerHTML = '<p style="color: #e17055;">⚠️ Por favor ingresa un correo válido</p>';
        return;
    }

    const purchases = JSON.parse(localStorage.getItem('rifas_purchases') || '[]');
    const userPurchases = purchases.filter(p => p.email.toLowerCase() === email.toLowerCase());

    if (userPurchases.length === 0) {
        resultDiv.innerHTML = `
            <div style="background: rgba(225,112,85,0.1); border: 1px solid rgba(225,112,85,0.3); padding: 15px; border-radius: 10px; margin-top: 15px;">
                <p style="color: #e17055;">😕 No encontramos números asociados a este correo.</p>
            </div>
        `;
        return;
    }

    let html = '<div style="margin-top: 15px;">';
    userPurchases.forEach(purchase => {
        html += `
            <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; margin-bottom: 10px; text-align: left;">
                <p style="font-weight: 700; color: white; margin-bottom: 8px;">🎯 ${purchase.rifa}</p>
                <p>Números: <strong style="color: #a29bfe;">${purchase.numbers.map(n => '#' + n).join(', ')}</strong></p>
                <p style="font-size: 0.85rem; color: #8888aa;">Fecha: ${new Date(purchase.date).toLocaleString('es-VE')}</p>
                <p style="font-size: 0.85rem; color: ${purchase.status === 'pending' ? '#fdcb6e' : '#00b894'};">
                    Estado: ${purchase.status === 'pending' ? '⏳ Pendiente de verificación' : '✅ Confirmado'}
                </p>
            </div>
        `;
    });
    html += '</div>';
    
    resultDiv.innerHTML = html;
}

// ==========================================
// UTILIDADES
// ==========================================
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function formatCurrency(amount) {
    return parseFloat(amount).toLocaleString('es-VE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function copyText(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Copiado al portapapeles');
    }).catch(() => {
        // Fallback para navegadores sin clipboard API
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('📋 Copiado al portapapeles');
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

function handleContact(event) {
    event.preventDefault();
    showToast('✅ Mensaje enviado correctamente');
    event.target.reset();
}

// ==========================================
// HEADER SCROLL EFFECT
// ==========================================
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.style.background = 'rgba(10, 10, 26, 0.95)';
        header.style.boxShadow = '0 5px 20px rgba(0,0,0,0.3)';
    } else {
        header.style.background = 'rgba(10, 10, 26, 0.85)';
        header.style.boxShadow = 'none';
    }
});

// ==========================================
// CERRAR MODAL CON ESC
// ==========================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// ==========================================
// CERRAR MODAL CLICK FUERA
// ==========================================
document.getElementById('purchaseModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeModal();
    }
});