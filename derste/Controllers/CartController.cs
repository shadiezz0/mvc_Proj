using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using derste.Models;


namespace derste.Controllers
{
    public class CartController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public CartController(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        // GET: عرض محتويات السلة
        public async Task<IActionResult> Index()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var cart = await GetOrCreateCartAsync(userId.Value);
            var cartItems = await _context.CartItems
                .Include(ci => ci.Product)
                .Where(ci => ci.CartID == cart.CartID)
                .ToListAsync();

            return View(cartItems);
        }

        // POST: إضافة منتج إلى السلة
        [HttpPost]
        public async Task<IActionResult> AddToCart(int productId, int quantity = 1)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Json(new { success = false, message = "Lütfen önce giriş yapın." });
            }

            try
            {
                var cart = await GetOrCreateCartAsync(userId.Value);
                var product = await _context.Products.FindAsync(productId);

                if (product == null)
                {
                    return Json(new { success = false, message = "Ürün bulunamadı." });
                }

                // التحقق من وجود المنتج في السلة
                var cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(ci => ci.CartID == cart.CartID && ci.ProductID == productId);

                if (cartItem != null)
                {
                    // تحديث الكمية
                    cartItem.Quantity += quantity;
                }
                else
                {
                    // إضافة جديد
                    cartItem = new CartItem
                    {
                        CartID = cart.CartID,
                        ProductID = productId,
                        Quantity = quantity,
                        AddedDate = DateTime.Now
                    };
                    _context.CartItems.Add(cartItem);
                }

                await _context.SaveChangesAsync();

                // حساب إجمالي العناصر في السلة
                var totalItems = await _context.CartItems
                    .Where(ci => ci.CartID == cart.CartID)
                    .SumAsync(ci => ci.Quantity);

                return Json(new
                {
                    success = true,
                    message = $"{product.Name} sepete eklendi.",
                    cartCount = totalItems
                });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Hata: " + ex.Message });
            }
        }

        // POST: تحديث كمية المنتج
        [HttpPost]
        public async Task<IActionResult> UpdateQuantity(int cartItemId, int quantity)
        {
            try
            {
                var cartItem = await _context.CartItems
                    .Include(ci => ci.Product)
                    .FirstOrDefaultAsync(ci => ci.CartItemID == cartItemId);

                if (cartItem == null)
                {
                    return Json(new { success = false, message = "Ürün bulunamadı." });
                }

                if (quantity <= 0)
                {
                    _context.CartItems.Remove(cartItem);
                }
                else
                {
                    cartItem.Quantity = quantity;
                }

                await _context.SaveChangesAsync();

                // إعادة حساب المجموع
                var cart = await _context.Carts.FindAsync(cartItem.CartID);
                var cartItems = await _context.CartItems
                    .Include(ci => ci.Product)
                    .Where(ci => ci.CartID == cart.CartID)
                    .ToListAsync();

                var total = cartItems.Sum(ci => ci.Quantity * ci.Product.Price);
                var totalItems = cartItems.Sum(ci => ci.Quantity);

                return Json(new
                {
                    success = true,
                    itemTotal = cartItem.Quantity * cartItem.Product.Price,
                    cartTotal = total,
                    cartCount = totalItems
                });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        // POST: إزالة منتج من السلة
        [HttpPost]
        public async Task<IActionResult> RemoveFromCart(int cartItemId)
        {
            try
            {
                var cartItem = await _context.CartItems
                    .Include(ci => ci.Product)
                    .FirstOrDefaultAsync(ci => ci.CartItemID == cartItemId);

                if (cartItem != null)
                {
                    _context.CartItems.Remove(cartItem);
                    await _context.SaveChangesAsync();

                    return Json(new
                    {
                        success = true,
                        message = $"{cartItem.Product.Name} sepetten kaldırıldı."
                    });
                }

                return Json(new { success = false, message = "Ürün bulunamadı." });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        // GET: ملخص السلة للجزء العلوي
        [HttpGet]
        public async Task<IActionResult> GetCartSummary()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Json(new { count = 0, total = 0 });
            }

            var cart = await GetOrCreateCartAsync(userId.Value);
            var cartItems = await _context.CartItems
                .Include(ci => ci.Product)
                .Where(ci => ci.CartID == cart.CartID)
                .ToListAsync();

            var count = cartItems.Sum(ci => ci.Quantity);
            var total = cartItems.Sum(ci => ci.Quantity * ci.Product.Price);

            return Json(new { count, total });
        }

        // الدوال المساعدة
        private int? GetCurrentUserId()
        {
            return _httpContextAccessor.HttpContext?.Session.GetInt32("UserId");
        }

        private async Task<Cart> GetOrCreateCartAsync(int userId)
        {
            var cart = await _context.Carts
                .Include(c => c.CartItems)
                .FirstOrDefaultAsync(c => c.UserID == userId && c.IsActive);

            if (cart == null)
            {
                cart = new Cart
                {
                    UserID = userId,
                    CreatedDate = DateTime.Now,
                    IsActive = true
                };
                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
            }

            return cart;
        }
    }
}