using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using PSX.Core.Interfaces;
using PSX.Core.Models;
using System.Security.Claims;

namespace PSX.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);
        if (result == null) return Unauthorized(new { message = "Invalid credentials" });
        return Ok(result);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MarketController : ControllerBase
{
    private readonly IMarketDataService _marketData;

    public MarketController(IMarketDataService marketData) => _marketData = marketData;

    [HttpGet("stocks")]
    public async Task<IActionResult> GetStocks()
    {
        var stocks = await _marketData.GetWatchlistAsync();
        return Ok(stocks);
    }

    [HttpGet("stocks/{symbol}")]
    public async Task<IActionResult> GetStock(string symbol)
    {
        var stock = await _marketData.GetStockAsync(symbol);
        if (stock == null) return NotFound();
        return Ok(stock);
    }

    [HttpGet("candles/{symbol}")]
    public async Task<IActionResult> GetCandles(string symbol, [FromQuery] string interval = "5m", [FromQuery] int count = 100)
    {
        var candles = await _marketData.GetCandlesAsync(symbol, interval, count);
        return Ok(candles);
    }

    [HttpGet("orderbook/{symbol}")]
    public async Task<IActionResult> GetOrderBook(string symbol)
    {
        var book = await _marketData.GetOrderBookAsync(symbol);
        return Ok(book);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService) => _orderService = orderService;

    [HttpPost]
    public async Task<IActionResult> PlaceOrder([FromBody] PlaceOrderRequest request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
        var order = await _orderService.PlaceOrderAsync(userId, request);
        return order.Status == OrderStatus.Rejected
            ? BadRequest(new { message = order.RejectionReason, order })
            : Ok(order);
    }

    [HttpGet]
    public async Task<IActionResult> GetOrders()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
        var orders = await _orderService.GetOrdersAsync(userId);
        return Ok(orders);
    }

    [HttpGet("{orderId}")]
    public async Task<IActionResult> GetOrder(string orderId)
    {
        var order = await _orderService.GetOrderAsync(orderId);
        if (order == null) return NotFound();
        return Ok(order);
    }

    [HttpDelete("{orderId}")]
    public async Task<IActionResult> CancelOrder(string orderId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
        var success = await _orderService.CancelOrderAsync(orderId, userId);
        return success ? Ok(new { message = "Order cancelled" }) : BadRequest(new { message = "Cannot cancel order" });
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PortfolioController : ControllerBase
{
    private readonly IPortfolioService _portfolioService;

    public PortfolioController(IPortfolioService portfolioService) => _portfolioService = portfolioService;

    [HttpGet]
    public async Task<IActionResult> GetPortfolio()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
        var portfolio = await _portfolioService.GetPortfolioAsync(userId);
        return Ok(portfolio);
    }

    [HttpGet("positions")]
    public async Task<IActionResult> GetPositions()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
        var positions = await _portfolioService.GetPositionsAsync(userId);
        return Ok(positions);
    }

    [HttpGet("var")]
    public async Task<IActionResult> GetVaR()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
        var var1Day = await _portfolioService.CalculateVaRAsync(userId);
        return Ok(new { var1Day });
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AIController : ControllerBase
{
    private readonly IAISignalService _aiSignal;

    public AIController(IAISignalService aiSignal) => _aiSignal = aiSignal;

    [HttpGet("signal/{symbol}")]
    public async Task<IActionResult> GetSignal(string symbol)
    {
        var signal = await _aiSignal.GetSignalAsync(symbol);
        return Ok(signal);
    }

    [HttpGet("signals")]
    public async Task<IActionResult> GetAllSignals()
    {
        var signals = await _aiSignal.GetAllSignalsAsync();
        return Ok(signals);
    }
}

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Health() => Ok(new { status = "healthy", timestamp = DateTime.UtcNow, service = "PSX Trading Terminal API" });
}
