using derste.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace derste.Controllers
{
    public class OrdersController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public OrdersController(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        // GET: قائمة طلبات المستخدم
        public async Task<IActionResult> Index()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Where(o => o.UserID == userId)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return View(orders);
        }

        // GET: تفاصيل الطلب
        public async Task<IActionResult> Details(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.OrderID == id);

            if (order == null)
            {
                return NotFound();
            }

            return View(order);
        }

        // GET: إنشاء طلب جديد (الدفع)
        public async Task<IActionResult> Checkout()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var cart = await _context.Carts
                .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
                .FirstOrDefaultAsync(c => c.UserID == userId && c.IsActive);

            if (cart == null || !cart.CartItems.Any())
            {
                return RedirectToAction("Index", "Cart");
            }

            var user = await _context.Users.FindAsync(userId);

            var model = new CheckoutViewModel
            {
                CartItems = cart.CartItems.ToList(),
                TotalAmount = cart.CartItems.Sum(ci => ci.Quantity * ci.Product.Price),
                ShippingAddress = "",
                PaymentMethod = "creditcard"
            };

            return View(model);
        }

        // POST: إنشاء الطلب
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Checkout(CheckoutViewModel model)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return RedirectToAction("Login", "Account");
            }

            if (ModelState.IsValid)
            {
                try
                {
                    var cart = await _context.Carts
                        .Include(c => c.CartItems)
                        .ThenInclude(ci => ci.Product)
                        .FirstOrDefaultAsync(c => c.UserID == userId && c.IsActive);

                    if (cart == null || !cart.CartItems.Any())
                    {
                        ModelState.AddModelError("", "Sepetiniz boş.");
                        return View(model);
                    }

                    // إنشاء رقم طلب فريد
                    var orderNumber = GenerateOrderNumber();

                    // إنشاء الطلب
                    var order = new Order
                    {
                        OrderNumber = orderNumber,
                        UserID = userId.Value,
                        TotalAmount = cart.CartItems.Sum(ci => ci.Quantity * ci.Product.Price),
                        OrderStatus = "Pending",
                        PaymentMethod = model.PaymentMethod,
                        ShippingAddress = model.ShippingAddress,
                        ShippingCity = model.ShippingCity,
                        ShippingPostCode = model.ShippingPostCode,
                        OrderDate = DateTime.Now
                    };

                    _context.Orders.Add(order);
                    await _context.SaveChangesAsync();

                    // إضافة عناصر الطلب
                    foreach (var cartItem in cart.CartItems)
                    {
                        var orderItem = new OrderItem
                        {
                            OrderID = order.OrderID,
                            ProductID = cartItem.ProductID,
                            Quantity = cartItem.Quantity,
                            UnitPrice = cartItem.Product.Price,
                            TotalPrice = cartItem.Quantity * cartItem.Product.Price
                        };
                        _context.OrderItems.Add(orderItem);

                        // تحديث المخزون
                        var product = await _context.Products.FindAsync(cartItem.ProductID);
                        if (product != null)
                        {
                            product.StockQuantity -= cartItem.Quantity;
                        }
                    }

                    // إغلاق السلة
                    cart.IsActive = false;
                    cart.UpdatedDate = DateTime.Now;

                    await _context.SaveChangesAsync();

                    // إرسال بريد إلكتروني (يمكن تنفيذه لاحقاً)
                    // await SendOrderConfirmationEmail(order.OrderID);

                    return RedirectToAction("OrderSuccess", new { id = order.OrderID });
                }
                catch (Exception ex)
                {
                    ModelState.AddModelError("", $"Sipariş oluşturulurken hata: {ex.Message}");
                }
            }

            return View(model);
        }

        // GET: نجاح الطلب
        public async Task<IActionResult> OrderSuccess(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.OrderID == id);

            if (order == null)
            {
                return NotFound();
            }

            return View(order);
        }

        // مساعدة: توليد رقم طلب فريد
        private string GenerateOrderNumber()
        {
            return "ORD-" + DateTime.Now.ToString("yyyyMMdd") + "-" + Guid.NewGuid().ToString().Substring(0, 8).ToUpper();
        }

        private int? GetCurrentUserId()
        {
            return _httpContextAccessor.HttpContext?.Session.GetInt32("UserId");
        }
    }

    // نموذج للدفع
    public class CheckoutViewModel
    {
        [Required(ErrorMessage = "Teslimat adresi gereklidir")]
        [Display(Name = "Teslimat Adresi")]
        public string ShippingAddress { get; set; }

        [Required(ErrorMessage = "Şehir gereklidir")]
        [Display(Name = "Şehir")]
        public string ShippingCity { get; set; }

        [Required(ErrorMessage = "Posta kodu gereklidir")]
        [Display(Name = "Posta Kodu")]
        public string ShippingPostCode { get; set; }

        [Required(ErrorMessage = "Ödeme yöntemi seçmelisiniz")]
        [Display(Name = "Ödeme Yöntemi")]
        public string PaymentMethod { get; set; }

        public List<CartItem> CartItems { get; set; }
        public decimal TotalAmount { get; set; }
    }
}