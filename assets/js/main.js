document.addEventListener('DOMContentLoaded', function() {
    const header = document.querySelector('.header');
    const burger = document.querySelector('.burger');
    const mobileMenuItems = document.querySelectorAll('.mobile-menu__item');
    
    let isScrolled = false;
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset;
        
        if (scrollTop > 100 && !isScrolled) {
            header.classList.add('header--scrolled');
            isScrolled = true;
        } else if (scrollTop <= 50 && isScrolled) {
            header.classList.remove('header--scrolled');
            isScrolled = false;
        }
    });
    
    burger?.addEventListener('click', function() {
        header.classList.toggle('mobile-menu-open');
    });
    
    mobileMenuItems.forEach(item => {
        item.addEventListener('click', function() {
            header.classList.remove('mobile-menu-open');
        });
    });
    
    const calculatorButtons = document.querySelectorAll('.calc-btn, [data-action="calculate"]');
    calculatorButtons.forEach(button => {
        button.addEventListener('click', function() {
            document.querySelector('#cost').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    });
    
    const mapButtons = document.querySelectorAll('.map-btn');
    mapButtons.forEach(button => {
        button.addEventListener('click', function() {
            document.querySelector('#area').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    });
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    function initCountdown() {
        const countdownElement = document.getElementById('countdown');
        if (!countdownElement) return;
        
        let timeLeft = 90 * 60;
        
        function updateCountdown() {
            const hours = Math.floor(timeLeft / 3600);
            const minutes = Math.floor((timeLeft % 3600) / 60);
            const seconds = timeLeft % 60;
            
            const display = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            countdownElement.textContent = display;
            
            if (timeLeft > 0) {
                timeLeft--;
            } else {
                timeLeft = 90 * 60;
            }
        }
        
        updateCountdown();
        setInterval(updateCountdown, 1000);
    }
    
    function initCalculator() {
        const vehicleTypeSelect = document.getElementById('vehicleType');
        const storageDaysSlider = document.getElementById('storageDays');
        const daysValueDisplay = document.getElementById('daysValue');
        const checkboxes = document.querySelectorAll('.calculator__checkbox');
        const totalPriceDisplay = document.getElementById('totalPrice');
        const form = document.getElementById('calculatorForm');
        
        if (!vehicleTypeSelect || !storageDaysSlider) return;
        
        function calculateTotal() {
            const vehicleOption = vehicleTypeSelect.options[vehicleTypeSelect.selectedIndex];
            const vehiclePrice = parseInt(vehicleOption.dataset.price);
            const days = parseInt(storageDaysSlider.value);
            
            let basePrice = vehiclePrice * days;
            let servicesPrice = 0;
            
            checkboxes.forEach(checkbox => {
                if (checkbox.checked) {
                    servicesPrice += parseInt(checkbox.dataset.price);
                }
            });
            
            let total = basePrice + servicesPrice;
            
            if (days >= 30) {
                total = total * 0.9;
            }
            
            totalPriceDisplay.textContent = `${Math.round(total).toLocaleString()} ₽`;
        }
        
        storageDaysSlider.addEventListener('input', function() {
            daysValueDisplay.textContent = this.value;
            calculateTotal();
        });
        
        vehicleTypeSelect.addEventListener('change', calculateTotal);
        
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', calculateTotal);
        });
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const agreementCheckbox = document.querySelector('.calculator__agreement-checkbox');
            
            if (!agreementCheckbox.checked) {
                alert('Необходимо согласие на обработку персональных данных');
                return;
            }
            
            const formData = {
                type: 'booking',
                vehicleType: vehicleTypeSelect.options[vehicleTypeSelect.selectedIndex].text,
                days: storageDaysSlider.value,
                services: Array.from(checkboxes)
                    .filter(cb => cb.checked)
                    .map(cb => cb.parentNode.querySelector('.calculator__service-name').textContent),
                total: totalPriceDisplay.textContent,
                phone: prompt('Введите ваш номер телефона для связи:')
            };
            
            if (!formData.phone) {
                alert('Номер телефона обязателен');
                return;
            }
            
            fetch('mail.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert(data.message);
                    this.reset();
                    calculateTotal();
                } else {
                    alert('Ошибка: ' + data.message);
                }
            })
            .catch(error => {
                alert('Ошибка отправки. Попробуйте позже.');
                console.error('Error:', error);
            });
        });
        
        calculateTotal();
    }
    
    function initCorporateForm() {
        const corporateForm = document.getElementById('corporateForm');
        
        if (!corporateForm) return;
        
        corporateForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const agreementCheckbox = this.querySelector('.corporate__agreement-checkbox');
            
            if (!agreementCheckbox.checked) {
                alert('Необходимо согласие на обработку персональных данных');
                return;
            }
            
            const formData = new FormData(this);
            const data = {
                type: 'corporate',
                name: formData.get('name') || this.querySelector('input[placeholder*="компании"]').value,
                phone: formData.get('phone') || this.querySelector('input[placeholder*="Телефон"]').value,
                email: formData.get('email') || this.querySelector('input[placeholder*="почта"]').value,
                message: formData.get('message') || this.querySelector('textarea').value
            };
            
            fetch('mail.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert(data.message);
                    this.reset();
                } else {
                    alert('Ошибка: ' + data.message);
                }
            })
            .catch(error => {
                alert('Ошибка отправки. Попробуйте позже.');
                console.error('Error:', error);
            });
        });
    }
    
    function initYandexMap() {
        if (typeof ymaps === 'undefined') return;
        
        ymaps.ready(function () {
            const map = new ymaps.Map('yandex-map', {
                center: [55.423056, 37.518333],
                zoom: 15,
                controls: ['zoomControl', 'typeSelector', 'fullscreenControl']
            });

            const placemark = new ymaps.Placemark([55.423056, 37.518333], {
                balloonContent: `
                    <div style="padding: 10px;">
                        <h4 style="margin: 0 0 8px 0; color: #1f2937;">Стоянка Подольск-Покров</h4>
                        <p style="margin: 0 0 6px 0; font-size: 14px;">село Покров, 150Б, стр. 1</p>
                        <p style="margin: 0; font-size: 13px; color: #6b7280;">Официальная стоянка ответственного хранения</p>
                    </div>
                `,
                hintContent: 'Стоянка Подольск-Покров'
            }, {
                preset: 'islands#redDotIcon',
                iconColor: '#f59e0b'
            });

            map.geoObjects.add(placemark);
            
            map.behaviors.disable('scrollZoom');
            
            map.events.add('click', function () {
                map.behaviors.enable('scrollZoom');
            });
            
            map.events.add('mouseleave', function () {
                map.behaviors.disable('scrollZoom');
            });
        });
    }
    
    initCountdown();
    initCalculator();
    initCorporateForm();
    
    if (document.getElementById('yandex-map')) {
        if (typeof ymaps !== 'undefined') {
            initYandexMap();
        } else {
            window.addEventListener('load', initYandexMap);
        }
    }
});