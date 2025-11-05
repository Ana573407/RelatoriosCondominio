document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.period-selector .btn');
    const tabs = document.querySelectorAll('.tab');
    const contentSections = document.querySelectorAll('.content');

    // --- Atualiza barras de progresso ---
    function atualizarBarrasMoradores(data) {
        const proprietariosBar = document.querySelector('.barra-proprietarios');
        const locatariosBar = document.querySelector('.barra-locatarios');
        const blocoBar = document.querySelector('.barra-bloco');

        if (proprietariosBar) {
            proprietariosBar.style.width = `${data.proprietarios}%`;
            proprietariosBar.nextElementSibling.textContent = `${data.proprietarios}%`;
        }
        if (locatariosBar) {
            locatariosBar.style.width = `${data.locatarios}%`;
            locatariosBar.nextElementSibling.textContent = `${data.locatarios}%`;
        }
        if (blocoBar) {
            blocoBar.style.width = `${data.ocupacaoBlocos}%`;
            blocoBar.nextElementSibling.textContent = `${data.ocupacaoBlocos}%`;
        }
    }

    // --- Carrega dados da aba Moradores apenas quando ela estiver visível ---
    function carregarDadosMoradores() {
        fetch('/Dashboard/ObterDadosMoradores')
            .then(response => response.json())
            .then(data => {
                // Atualiza gráficos e barras apenas depois da aba ser exibida
                requestAnimationFrame(() => {
                    atualizarBarrasMoradores(data);
                    atualizarGraficoMoradores(data);
                    atualizarGraficoBlocos(data);
                });
            })
            .catch(error => console.error('Erro ao carregar dados de moradores:', error));
    }

    // --- Troca de abas ---
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            contentSections.forEach(section => section.style.display = 'none');
            tabs.forEach(t => t.classList.remove('selected'));

            const tabId = tab.getAttribute('data-tab');
            const contentToShow = document.querySelector(`#${tabId}Content`);
            if (contentToShow) {
                contentToShow.style.display = 'block';
            }
            tab.classList.add('selected');

            // Carrega os gráficos da aba "moradores" somente quando a aba for aberta
            if (tabId === 'moradores') {
                carregarDadosMoradores();
            }
        });
    });

    // --- Inicializa aba padrão ---
    const abaInicial = document.querySelector('.tab.selected') || tabs[0];
    if (abaInicial) abaInicial.click();

    // --- Botões de período ---
    buttons.forEach(button => {
        button.addEventListener('click', (event) => {
            buttons.forEach(btn => btn.classList.remove('selected'));
            event.target.classList.add('selected');

            const periodoSelecionado = event.target.textContent.trim();
            fetch(`/Dashboard/ObterDadosPorPeriodo?periodo=${periodoSelecionado}`)
                .then(response => response.json())
                .then(data => {
                    atualizarCards(data);
                    atualizarGraficoGeral(data);
                })
                .catch(error => console.error('Erro ao carregar os dados:', error));
        });
    });

    // --- Atualiza cards ---
    function atualizarCards(data) {
        document.querySelector('.card.green p').textContent = `${data.PagamentosDia}/${data.TotalPagamentosDia}`;
        document.querySelector('.card.blue p').textContent = `${data.AvisosLidos}/${data.TotalAvisos}`;
        document.querySelector('.card.purple p').textContent = `${data.AcessosMes}`;
        document.querySelector('.card.orange p').textContent = `${data.ReservasAtivas}`;
        document.querySelector('.bottom-cards .card.white:nth-child(1) p').textContent = `${data.UnidadesOcupadas}/${data.TotalUnidades} unidades`;
        document.querySelector('.bottom-cards .card.white:nth-child(2) p').textContent = `${data.EngajamentoPercentual}% Moradores ativos`;
    }

    // --- Atualiza gráfico geral ---
    function atualizarGraficoGeral(data) {
        const ctx = document.getElementById('pagamentosChart')?.getContext('2d');
        if (!ctx) return;
        if (window.pagamentosChart) window.pagamentosChart.destroy();

        window.pagamentosChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
                datasets: [{
                    label: 'Pagamentos',
                    data: data.PagamentosUltimos7Dias,
                    backgroundColor: '#00c853'
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } }
        });
    }

    // --- Atualiza gráfico de moradores ---
    function atualizarGraficoMoradores(data) {
        const ctx = document.getElementById('graficoMoradores')?.getContext('2d');
        if (!ctx) return;
        if (window.graficoMoradores) window.graficoMoradores.destroy();

        window.graficoMoradores = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Proprietários', 'Locatários'],
                datasets: [{ label: 'Distribuição de Moradores', data: [data.proprietarios, data.locatarios], backgroundColor: ['#4CAF50', '#9C27B0'] }]
            },
            options: { indexAxis: 'y', responsive: true, scales: { x: { beginAtZero: true, max: 100 } } }
        });
    }

    // --- Atualiza gráfico de blocos ---
    function atualizarGraficoBlocos(data) {
        const ctx = document.getElementById('graficoBlocos')?.getContext('2d');
        if (!ctx) return;
        if (window.graficoBlocos) window.graficoBlocos.destroy();

        window.graficoBlocos = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Bloco A', 'Bloco B', 'Bloco C', 'Bloco D'],
                datasets: [{ label: 'Ocupação por Bloco', data: [data.blocoA, data.blocoB, data.blocoC, data.blocoD], backgroundColor: '#00c853' }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } }
        });
    }

    // --- Inicializa gráfico geral na primeira carga ---
    const canvas = document.getElementById('pagamentosChart');
    if (canvas && canvas.dataset.pagamentos) {
        const initialData = JSON.parse(canvas.dataset.pagamentos);
        atualizarGraficoGeral({ PagamentosUltimos7Dias: initialData });
    }
});
