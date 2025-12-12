using Microsoft.AspNetCore.Mvc;
using derste.Models;

[Route("api/[controller]")]
[ApiController]
public class AccountController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AccountController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("Register")]
    public IActionResult Register(User user)
    {
        _context.Users.Add(user);
        _context.SaveChanges();
        return Ok(new { message = "User registered" });
    }

    [HttpPost("Login")]
    public IActionResult Login(User user)
    {
        var u = _context.Users
                .FirstOrDefault(x => x.Email == user.Email && x.Password == user.Password);

        if (u == null)
            return BadRequest(new { message = "Invalid login" });

        return Ok(new { message = "Welcome", userId = u.Id });
    }
}
