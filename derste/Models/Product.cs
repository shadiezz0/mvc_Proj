// Models/Product.cs
using System.ComponentModel.DataAnnotations;

namespace derste.Models
{
    public class Product
    {
        public int ProductID { get; set; }

        [Required] public string ProductCode { get; set; } = "";
        [Required(ErrorMessage = "Ürün adı gereklidir")]
        public string Name { get; set; } = "";

        public string? Description { get; set; }

        [Required, Range(0.01, double.MaxValue)]
        public decimal Price { get; set; }

        public string? Category { get; set; }
        public string? SubCategory { get; set; }
        public string? ImageURL { get; set; }
        public int StockQuantity { get; set; } = 0;
        public DateTime CreatedDate { get; set; } = DateTime.Now;
        public bool IsActive { get; set; } = true;
        public int DiscountPercent { get; set; } = 0;
        public string? ShippingBadge { get; set; }
    }
}