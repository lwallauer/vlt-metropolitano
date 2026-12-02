document.addEventListener('DOMContentLoaded', () => {
    // 1. Carrossel da Marina
    let currentSlideIndex = 0;
    const slides = document.querySelectorAll('.carousel-slide');
    let carouselInterval;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        if (index >= slides.length) {
            currentSlideIndex = 0;
        } else if (index < 0) {
            currentSlideIndex = slides.length - 1;
        } else {
            currentSlideIndex = index;
        }
        slides[currentSlideIndex].classList.add('active');
    }

    function startCarousel() {
        if (slides.length === 0) return;
        carouselInterval = setInterval(() => {
            showSlide(currentSlideIndex + 1);
        }, 3000);
    }

    function resetCarousel() {
        clearInterval(carouselInterval);
        startCarousel();
    }

    window.moveSlide = function (step) {
        showSlide(currentSlideIndex + step);
        resetCarousel();
    };

    if (slides.length > 0) {
        showSlide(0);
        startCarousel();
    }

    // 3. Calculadora de Custo Cidadão
    const hoursPerDayInput = document.getElementById('hoursPerDay');
    const monthlyIncomeInput = document.getElementById('monthlyIncome');
    const hoursVal = document.getElementById('hoursVal');
    const incomeVal = document.getElementById('incomeVal');
    const resPersonalHours = document.getElementById('resPersonalHours');
    const resMoneyLost = document.getElementById('resMoneyLost');

    function updateCalculator() {
        if (!hoursPerDayInput || !monthlyIncomeInput) return;

        const hours = parseFloat(hoursPerDayInput.value);
        const income = parseFloat(monthlyIncomeInput.value);

        hoursVal.textContent = `${hours} horas/dia`;
        incomeVal.textContent = `R$ ${income.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        // Consider 240 working days per year
        const hoursPerYear = hours * 240;

        // Hourly rate (standard 220 hours per month)
        const hourlyRate = income / 220;

        const moneyLost = hoursPerYear * hourlyRate;

        resPersonalHours.textContent = `${Math.round(hoursPerYear)} h`;
        resMoneyLost.textContent = `R$ ${moneyLost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    if (hoursPerDayInput && monthlyIncomeInput) {
        hoursPerDayInput.addEventListener('input', updateCalculator);
        monthlyIncomeInput.addEventListener('input', updateCalculator);
        updateCalculator(); // init
    }

    // 4. Gráfico Preditivo (Chart.js)
    const ctx = document.getElementById('economyChart');
    if (ctx && typeof Chart !== 'undefined') {
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Economia (US$ Milhões)'],
                datasets: [
                    {
                        label: 'Projeção Original (2015)',
                        data: [52.3],
                        backgroundColor: '#64748b'
                    },
                    {
                        label: 'Projeção Reajustada (2026)',
                        data: [52.3 * (3.33) * 1.767 * 1.28], // ~393.8 M
                        backgroundColor: '#10b981'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' },
                    title: { display: true, text: 'Comparativo de Economia (Anual)' }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Milhões (R$)' }
                    }
                }
            }
        });
    }

    // 5. Gráfico: Custo da Inércia — Evolução da Perda Acumulada (2014–2026)
    const ctxDeficit = document.getElementById('deficitChart');
    if (ctxDeficit && typeof Chart !== 'undefined') {
        // Gradiente vermelho elegante
        const gradientRed = ctxDeficit.getContext('2d').createLinearGradient(0, 0, 0, 300);
        gradientRed.addColorStop(0, 'rgba(239, 68, 68, 0.5)');
        gradientRed.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

        new Chart(ctxDeficit.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['2014', '2017', '2020', '2023', '2026'],
                datasets: [{
                    label: 'Perda Acumulada (Bilhões R$)',
                    data: [0, 0.85, 1.70, 2.55, 3.40],
                    borderColor: '#ef4444',
                    backgroundColor: gradientRed,
                    borderWidth: 3,
                    pointBackgroundColor: '#ef4444',
                    pointBorderColor: '#fff',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => `R$ ${context.raw.toFixed(2)} Bilhões`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { callback: (value) => 'R$ ' + value + ' Bi' }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    }
});

// =====================================================================
// FORMULÁRIO DE APOIO — envio direto ao Supabase REST API.
// =====================================================================
const SUPABASE_URL = 'https://uosglindcnlmhaycustc.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_h3lKLZiQbxpoLtvSql7wNw_mPMV9TC9';

const formApoio = document.getElementById('form-apoio');
if (formApoio) {
    formApoio.addEventListener('submit', async function (e) {
        e.preventDefault();

        const feedback = document.getElementById('apoio-feedback');
        const botao = formApoio.querySelector('button[type=submit]');
        feedback.className = 'apoio-feedback';
        feedback.textContent = '';

        if (!formApoio.reportValidity()) return;

        const dados = new FormData(formApoio);

        // Campo honeypot: descarta envios automatizados sem gravá-los.
        if (dados.get('_gotcha')) return;

        const registro = {
            nome: String(dados.get('nome') || '').trim(),
            email: String(dados.get('email') || '').trim().toLowerCase(),
            cidade: String(dados.get('cidade') || '').trim(),
            mensagem: String(dados.get('mensagem') || '').trim() || null,
            apoio: String(dados.get('apoio') || '') === 'Sim',
            consentimento_lgpd: String(dados.get('consentimento_lgpd') || '') === 'Sim'
        };

        botao.disabled = true;

        try {
            if (SUPABASE_URL.includes('SEU-PROJETO') || SUPABASE_PUBLISHABLE_KEY.includes('SUA_CHAVE')) {
                throw new Error('Configuração do Supabase não preenchida.');
            }

            const resposta = await fetch(`${SUPABASE_URL}/rest/v1/apoios`, {
                method: 'POST',
                headers: {
                    apikey: SUPABASE_PUBLISHABLE_KEY,
                    'Content-Type': 'application/json',
                    Prefer: 'return=minimal'
                },
                body: JSON.stringify(registro)
            });

            if (!resposta.ok) {
                const erro = await resposta.json().catch(() => ({}));
                if (resposta.status === 409 || erro.code === '23505') {
                    feedback.textContent = 'Este e-mail já foi usado para registrar um apoio.';
                    feedback.classList.add('err');
                    return;
                }
                throw new Error(`Supabase HTTP ${resposta.status}`);
            }

            formApoio.innerHTML = `
                <div class="apoio-confirmacao" role="status" aria-live="polite">
                    <span class="apoio-confirmacao-icone-wrap" aria-hidden="true">
                        <img class="apoio-confirmacao-icone" src="img/apoio-confirmado.png" alt="">
                    </span>
                    <p class="apoio-confirmacao-texto">
                        <strong>Assinatura registrada — obrigado por apoiar o VLT Metropolitano!</strong>
                        <span>Seu nome fará parte da manifestação oficial aos gestores.</span>
                    </p>
                </div>`;
        } catch (erro) {
            feedback.textContent = '❌ Não foi possível registrar agora. Verifique sua conexão e tente novamente.';
            feedback.classList.add('err');
        } finally {
            if (formApoio.contains(botao)) botao.disabled = false;
        }
    });
}
// Modal de Informação (Calculadora)
window.openInfoModal = function () {
    const modal = document.getElementById('infoModal');
    if (modal) modal.style.display = 'flex';
};

window.closeInfoModal = function () {
    const modal = document.getElementById('infoModal');
    if (modal) modal.style.display = 'none';
};

// Fechar o modal de informação ao clicar fora dele
window.onclick = function (event) {
    const infoModal = document.getElementById('infoModal');

    if (event.target === infoModal) {
        window.closeInfoModal();
    }
};

window.copyForInstagram = function () {
    const textToCopy = "A Grande Florianópolis exige mobilidade de verdade. Gestores, conheçam e apoiem a viabilidade do VLT Metropolitano: https://vltmetropolitano.netlify.app";
    navigator.clipboard.writeText(textToCopy).then(() => {
        alert("Mensagem e link copiados! Abra o seu Instagram e cole o texto no seu Story (usando a figurinha de Link) ou na sua Bio para apoiar o projeto.");
    }).catch(err => {
        alert("Erro ao copiar o texto. Por favor, tente novamente.");
    });
};