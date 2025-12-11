using Microsoft.EntityFrameworkCore;

namespace derste.Models
{
    public static class SeedData
    {
        public static void Initialize(IServiceProvider serviceProvider)
        {
            using (var context = new ApplicationDbContext(
                serviceProvider.GetRequiredService<DbContextOptions<ApplicationDbContext>>()))
            {
                // التحقق من وجود منتجات
                if (context.Products.Any())
                {
                    return; // قاعدة البيانات تم تهيئتها
                }

                // إضافة منتجات تجريبية
                context.Products.AddRange(
                    new Product
                    {
                        ProductCode = "MG001",
                        Name = "Tesettür Elbise - Kahverengi",
                        Description = "Zarif tasarım, modern kesim",
                        Price = 900.00m,
                        Category = "Elbise",
                        SubCategory = "Tesettür",
                        ImageURL = "https://fns.modanisa.com/r/pro2/2025/09/27/n-elenor-balon-kol-elbise-kahverengi-8524732-17.jpg",
                        StockQuantity = 50,
                        DiscountPercent = 10,
                        ShippingBadge = "24 Saatte Kargoda"
                    }
                    // أضف المزيد من المنتجات...
                );

                context.SaveChanges();
            }
        }
    }
}