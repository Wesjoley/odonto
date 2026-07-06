document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. ANIMAÇÕES DE SCROLL (Intersection Observer)
    // ==========================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Dispara quando 15% do elemento estiver visível
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Opcional: descomente a linha abaixo se quiser que a animação ocorra apenas uma vez
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Seleciona todos os elementos que devem ser animados
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach(el => scrollObserver.observe(el));


    // ==========================================
    // 2. LÓGICA DO CARROSSEL (Touch e Mouse Drag Aprimorado)
    // ==========================================
    const track = document.getElementById('carouselTrack');
    const slides = Array.from(track.children);
    const nextButton = document.getElementById('nextBtn');
    const prevButton = document.getElementById('prevBtn');
    const dotsNav = document.getElementById('carouselDots');
    
    if (track && slides.length > 0) {
        const dots = Array.from(dotsNav.children);
        let currentSlideIndex = 0;
        let autoPlayInterval;

        // Variáveis para o Drag/Touch
        let isDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;
        let animationID;

        const updateSlidePosition = () => {
            currentTranslate = currentSlideIndex * -100;
            prevTranslate = currentTranslate;
            track.style.transform = `translateX(${currentTranslate}%)`;
            
            // Atualiza o estado dos pontinhos
            dots.forEach(dot => {
                dot.classList.remove('bg-brand-light', 'scale-110');
                dot.classList.add('bg-gray-200');
            });
            dots[currentSlideIndex].classList.remove('bg-gray-200');
            dots[currentSlideIndex].classList.add('bg-brand-light', 'scale-110'); // Efeito visual extra no pontinho ativo
        };

        const nextSlide = () => {
            currentSlideIndex = (currentSlideIndex === slides.length - 1) ? 0 : currentSlideIndex + 1;
            updateSlidePosition();
        };

        const prevSlide = () => {
            currentSlideIndex = (currentSlideIndex === 0) ? slides.length - 1 : currentSlideIndex - 1;
            updateSlidePosition();
        };

        // Eventos dos botões
        nextButton.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });

        prevButton.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });

        // Eventos dos Pontinhos
        dotsNav.addEventListener('click', e => {
            const targetDot = e.target.closest('button');
            if (!targetDot) return;

            currentSlideIndex = parseInt(targetDot.dataset.index);
            updateSlidePosition();
            resetAutoPlay();
        });

        // --- LÓGICA DE ARRASTE (DRAG/SWIPE) AVANÇADA ---
        const touchStart = (index) => (event) => {
            isDragging = true;
            startPos = getPositionX(event);
            animationID = requestAnimationFrame(animation);
            track.classList.add('is-dragging');
            clearInterval(autoPlayInterval);
        };

        const touchMove = (event) => {
            if (isDragging) {
                const currentPosition = getPositionX(event);
                const diff = currentPosition - startPos;
                // Converte pixels em porcentagem para mover o track (aproximado)
                const viewportWidth = track.clientWidth;
                const diffPercent = (diff / viewportWidth) * 100;
                
                // Limita o arraste para não ir muito além do primeiro e último slide
                let newTranslate = prevTranslate + diffPercent;
                if(newTranslate > 10) newTranslate = 10; // Resistência no início
                if(newTranslate < -((slides.length-1)*100) - 10) newTranslate = -((slides.length-1)*100) - 10; // Resistência no fim
                
                track.style.transform = `translateX(${newTranslate}%)`;
            }
        };

        const touchEnd = () => {
            isDragging = false;
            cancelAnimationFrame(animationID);
            track.classList.remove('is-dragging');

            // Pega o valor atual de translate diretamente do estilo
            const transformMatrix = window.getComputedStyle(track).getPropertyValue('transform');
            let currentXPos = 0;
            if (transformMatrix !== 'none') {
                currentXPos = parseInt(transformMatrix.split(',')[4].trim());
            }
            
            const viewportWidth = track.clientWidth;
            const movedByPercent = (currentXPos / viewportWidth) * 100;

            // Determina se moveu o suficiente para mudar de slide (threshold de 20%)
            const diff = movedByPercent - prevTranslate;

            if (diff < -20 && currentSlideIndex < slides.length - 1) currentSlideIndex += 1;
            if (diff > 20 && currentSlideIndex > 0) currentSlideIndex -= 1;

            updateSlidePosition();
            startAutoPlay();
        };

        const getPositionX = (event) => {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        };

        const animation = () => {
            if (isDragging) requestAnimationFrame(animation);
        };

        // Adiciona listeners para touch e mouse
        track.addEventListener('touchstart', touchStart(currentSlideIndex), {passive: true});
        track.addEventListener('touchmove', touchMove, {passive: true});
        track.addEventListener('touchend', touchEnd);
        
        track.addEventListener('mousedown', touchStart(currentSlideIndex));
        track.addEventListener('mousemove', touchMove);
        track.addEventListener('mouseup', touchEnd);
        track.addEventListener('mouseleave', () => { if(isDragging) touchEnd() });

        // Auto-play
        const startAutoPlay = () => {
            autoPlayInterval = setInterval(nextSlide, 5000); // 5 segundos é melhor para UX
        };

        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        };

        startAutoPlay();
    }


    // ==========================================
    // 3. LÓGICA DA VITRINE DE TRATAMENTOS
    // ==========================================
    const treatmentCards = document.querySelectorAll('.treatment-card');
    
    treatmentCards.forEach(card => {
        card.addEventListener('click', function() {
            // Remove destaque de todos os cards
            treatmentCards.forEach(c => c.classList.remove('selected'));

            // Adiciona destaque ao clicado
            this.classList.add('selected');

            // Pega o nome do tratamento (salvo em data-treatment ou extraído do texto)
            const treatmentName = this.dataset.treatment;
            
            const selectTratamento = document.getElementById('tratamento');
            if (selectTratamento) {
                selectTratamento.value = treatmentName;
                
                // Limpa possível erro visual anterior
                selectTratamento.classList.remove('input-error');
            }

            // Rola suavemente até o formulário
            const formSection = document.getElementById('agendar');
            if (formSection) {
                const headerHeight = 80; 
                const elementPosition = formSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Foco no nome com efeito visual
                setTimeout(() => {
                    const nomeInput = document.getElementById('nome');
                    nomeInput.focus();
                    nomeInput.classList.add('ring-2', 'ring-brand-light/50');
                    setTimeout(() => nomeInput.classList.remove('ring-2', 'ring-brand-light/50'), 1500);
                }, 600);
            }
        });
    });


    // ==========================================
    // 4. LÓGICA DO FORMULÁRIO (Validação Premium)
    // ==========================================
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        // Remove estado de erro ao digitar/mudar
        const inputs = contactForm.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                input.classList.remove('input-error');
            });
            input.addEventListener('change', () => {
                input.classList.remove('input-error');
            });
        });

        contactForm.addEventListener('submit', function(event) {
            event.preventDefault();

            const nomeInput = document.getElementById('nome');
            const tratamentoSelect = document.getElementById('tratamento');
            
            const nome = nomeInput.value.trim();
            const tratamento = tratamentoSelect.value;
            
            let hasError = false;

            // Validação Nome
            if (!nome) {
                nomeInput.classList.add('input-error');
                hasError = true;
            }

            // Validação Tratamento
            if (!tratamento) {
                tratamentoSelect.classList.add('input-error');
                hasError = true;
            }

            if (hasError) {
                // Foca no primeiro elemento com erro
                if(!nome) nomeInput.focus();
                else tratamentoSelect.focus();
                return;
            }

            // --- Sucesso - Enviar para WhatsApp ---
            const mensagemBase = `Olá! Meu nome é *${nome}* e tenho interesse no tratamento de *${tratamento}*. Gostaria de agendar uma avaliação na clínica!`;
            const encodedMessage = encodeURIComponent(mensagemBase);
            const phone = "5511999999999"; // Substituir
            
            const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodedMessage}`;
            
            // Feedback visual no botão
            const submitBtn = this.querySelector('button[type="submit"]');
            const textoOriginal = submitBtn.innerHTML;
            
            submitBtn.innerHTML = `<svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Conectando ao WhatsApp...`;
            submitBtn.classList.add('opacity-90', 'cursor-not-allowed');
            
            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
                // Reseta form após voltar
                setTimeout(() => {
                    submitBtn.innerHTML = textoOriginal;
                    submitBtn.classList.remove('opacity-90', 'cursor-not-allowed');
                    treatmentCards.forEach(c => c.classList.remove('selected'));
                    this.reset();
                }, 1000);
            }, 800);
        });
    }

});
