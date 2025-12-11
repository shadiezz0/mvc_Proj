using Microsoft.EntityFrameworkCore;
using derste.Models;

var builder = WebApplication.CreateBuilder(args);

// =======================
// 1. Services (ﬂ· Õ«Ã… „—… Ê«Õœ… ›ﬁÿ)
// =======================

// MVC
builder.Services.AddControllersWithViews();

// ﬁ«⁄œ… «·»Ì«‰« 
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Session + Cache („—… Ê«Õœ… »”!)
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(60); // 60 œﬁÌﬁ… √Õ”‰ „‰ 30
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.Cookie.Name = ".MySite.Session";
});

// ⁄‘«‰  ” Œœ„ IHttpContextAccessor ›Ì «·‹ Controllers
builder.Services.AddHttpContextAccessor();

// ·Ê Â ” Œœ„ Identity ›Ì «·„” ﬁ»· («Œ Ì«—Ì œ·Êﬁ Ì)
// builder.Services.AddDefaultIdentity<IdentityUser>(options => options.SignIn.RequireConfirmedAccount = false)
//     .AddEntityFrameworkStores<ApplicationDbContext>();

var app = builder.Build();

// =======================
// 2. Middleware Pipeline (»«· — Ì» «·’ÕÌÕ Ãœ«)
// =======================

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}
else
{
    app.UseDeveloperExceptionPage(); // √Õ”‰ ›Ì «· ÿÊÌ—
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

// „Â„ Ãœ«: Session ·«“„ ÌÌÃÌ ﬁ»· UseAuthorization
app.UseSession();

app.UseAuthentication(); // ·Ê Â ” Œœ„ Identity ÷Ì› œÂ
app.UseAuthorization();

// =======================
// 3. Routes (Ã„Ì·… Ê„‰Ÿ„…)
// =======================

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.MapControllerRoute(
    name: "products",
    pattern: "urunler/{action=Index}/{id?}",
    defaults: new { controller = "Products" });

app.MapControllerRoute(
    name: "cart",
    pattern: "sepet/{action=Index}/{id?}",
    defaults: new { controller = "Cart" });

app.MapControllerRoute(
    name: "orders",
    pattern: "siparisler/{action=Index}/{id?}",
    defaults: new { controller = "Orders" });

app.MapControllerRoute(
    name: "account",
    pattern: "hesap/{action=Login}/{id?}",
    defaults: new { controller = "Account" });

app.Run();