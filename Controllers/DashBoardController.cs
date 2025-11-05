using Microsoft.AspNetCore.Mvc;
using RelatoriosCondominio.Models;

namespace RelatoriosCondominio.Controllers
{
    public class DashboardController : Controller
    {
        public IActionResult Index()
        {
            var dados = new DashBoardData
            {
                PeriodoSelecionado = "Último Mês",
                PagamentosDia = 11,
                TotalPagamentosDia = 12,
                AvisosLidos = 8,
                TotalAvisos = 10,
                AcessosMes = 24,
                ReservasAtivas = 1,
                PagamentosUltimos7Dias = new int[] { 5, 8, 7, 10, 12, 4, 3 },
                UnidadesOcupadas = 55,
                TotalUnidades = 56,
                EngajamentoPercentual = 78
            };

            return View(dados);
        }
    }
}
