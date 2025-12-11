using Microsoft.AspNetCore.Mvc;

namespace derste.Controllers
{
    public class FavoriteController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
