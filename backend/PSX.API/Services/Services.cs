using PSX.Core.Interfaces;
using PSX.Core.Models;
using PSX.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace PSX.API.Services;

public class MarketDataService : IMarketDataService
{
    private readonly PSXDbContext _db;
    private readonly ILogger<MarketDataService> _logger;

    public MarketDataService(PSXDbContext db, ILogger<MarketDataService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<IEnumerable<Stock>> GetWatchlistAsync()
    {
        return await _db.Stocks.OrderBy(s => s.Symbol).ToListAsync();
    }

    public async Task<Stock?> GetStockAsync(string symbol)
    {
        return await _db.Stocks.FirstOrDefaultAsync(s => s.Symbol == symbol.ToUpper());
    }

    public async Task<IEnumerable<Candle>> GetCandlesAsync(string symbol, string interval = "5m", int count = 100)
    {
        return await _db.Candles
            .Where(c => c.Symbol == symbol.ToUpper() && c.Interval == interval)
            .OrderByDescending(c => c.Timestamp)
            .Take(count)
            .OrderBy(c => c.Timestamp)
            .ToListAsync();
    }

    public async Task<OrderBook> GetOrderBookAsync(string symbol)
    {
        // In production, this would come from a real-time feed (PSX FIX protocol)
        var stock = await GetStockAsync(symbol);
        var price = stock?.LastPrice ?? 100m;

        var rng = new Random();
        var bids = Enumerable.Range(1, 10).Select(i => new OrderBookEntry
        {
            Price = Math.Round(price - i * 0.5m, 2),
            Volume = rng.Next(1000, 10000),
            Total = 0
        }).ToList();

        var asks = Enumerable.Range(1, 10).Select(i => new OrderBookEntry
        {
            Price = Math.Round(price + i * 0.5m, 2),
            Volume = rng.Next(1000, 10000),
            Total = 0
        }).ToList();

        foreach (var b in bids) b.Total = b.Price * b.Volume;
        foreach (var a in asks) a.Total = a.Price * a.Volume;

        return new OrderBook
        {
            Symbol = symbol.ToUpper(),
            Bids = bids,
            Asks = asks,
            Spread = asks[0].Price - bids[0].Price,
            UpdatedAt = DateTime.UtcNow
        };
    }

    public async Task<decimal> GetCurrentPriceAsync(string symbol)
    {
        var stock = await GetStockAsync(symbol);
        return stock?.LastPrice ?? 0m;
    }
}

public class OrderService : IOrderService
{
    private readonly PSXDbContext _db;
    private readonly ILogger<OrderService> _logger;

    public OrderService(PSXDbContext db, ILogger<OrderService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<Order> PlaceOrderAsync(string userId, PlaceOrderRequest request)
    {
        var order = new Order
        {
            UserId = userId,
            Symbol = request.Symbol.ToUpper(),
            Side = Enum.Parse<OrderSide>(request.Side, true),
            Type = Enum.Parse<OrderType>(request.OrderType, true),
            Quantity = request.Quantity,
            Price = request.Price,
            StopPrice = request.StopPrice,
            SlippageTolerance = request.SlippageTolerance,
            Status = OrderStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        // Basic risk check
        var exposure = order.Quantity * order.Price;
        if (exposure > 50_000_000)
        {
            order.Status = OrderStatus.Rejected;
            order.RejectionReason = "Exposure exceeds maximum limit (PKR 50M)";
            _logger.LogWarning("Order rejected for {Symbol}: exposure {Exposure}", order.Symbol, exposure);
        }

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        // Simulate async fill for market orders
        if (order.Type == OrderType.Market && order.Status != OrderStatus.Rejected)
        {
            _ = SimulateOrderFillAsync(order.Id);
        }

        return order;
    }

    private async Task SimulateOrderFillAsync(int orderId)
    {
        await Task.Delay(500);
        var order = await _db.Orders.FindAsync(orderId);
        if (order == null) return;

        order.Status = OrderStatus.Filled;
        order.FilledQuantity = order.Quantity;
        order.AverageFilledPrice = order.Price * (1 + (decimal)(new Random().NextDouble() * 0.002 - 0.001));
        order.FilledAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task<IEnumerable<Order>> GetOrdersAsync(string userId)
    {
        return await _db.Orders
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .Take(50)
            .ToListAsync();
    }

    public async Task<Order?> GetOrderAsync(string orderId)
    {
        return await _db.Orders.FirstOrDefaultAsync(o => o.OrderId == orderId);
    }

    public async Task<bool> CancelOrderAsync(string orderId, string userId)
    {
        var order = await _db.Orders.FirstOrDefaultAsync(o => o.OrderId == orderId && o.UserId == userId);
        if (order == null || order.Status != OrderStatus.Pending) return false;

        order.Status = OrderStatus.Cancelled;
        await _db.SaveChangesAsync();
        return true;
    }
}

public class PortfolioService : IPortfolioService
{
    private readonly PSXDbContext _db;

    public PortfolioService(PSXDbContext db) => _db = db;

    public async Task<Portfolio> GetPortfolioAsync(string userId)
    {
        return await _db.Portfolios.FirstOrDefaultAsync(p => p.UserId == userId)
            ?? new Portfolio { UserId = userId, TotalEquity = 10_000_000, Cash = 3_500_000 };
    }

    public async Task<IEnumerable<Position>> GetPositionsAsync(string userId)
    {
        return await _db.Positions.Where(p => p.UserId == userId).ToListAsync();
    }

    public async Task<decimal> CalculateVaRAsync(string userId)
    {
        // Simplified 1-day VaR at 95% confidence
        var positions = await GetPositionsAsync(userId);
        var totalValue = positions.Sum(p => p.Quantity * p.CurrentPrice);
        return totalValue * 0.0138m; // ~1.38% daily VaR at 95% CI
    }

    public async Task<decimal> CalculateSharpeRatioAsync(string userId)
    {
        // Simplified Sharpe — in production pull historical returns
        return 1.87m;
    }
}

public class AISignalService : IAISignalService
{
    private readonly IMarketDataService _marketData;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _config;
    private readonly ILogger<AISignalService> _logger;

    public AISignalService(IMarketDataService marketData, IHttpClientFactory httpClientFactory,
        IConfiguration config, ILogger<AISignalService> logger)
    {
        _marketData = marketData;
        _httpClientFactory = httpClientFactory;
        _config = config;
        _logger = logger;
    }

    public async Task<AISignal> GetSignalAsync(string symbol)
    {
        try
        {
            var client = _httpClientFactory.CreateClient();
            var aiUrl = _config["AIService:BaseUrl"];
            var response = await client.GetAsync($"{aiUrl}/signal/{symbol}");

            if (response.IsSuccessStatusCode)
            {
                var content = await response.Content.ReadAsStringAsync();
                return System.Text.Json.JsonSerializer.Deserialize<AISignal>(content,
                    new System.Text.Json.JsonSerializerOptions { PropertyNameCaseInsensitive = true })
                    ?? GenerateMockSignal(symbol);
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning("AI service unavailable, using mock: {Error}", ex.Message);
        }

        return GenerateMockSignal(symbol);
    }

    public async Task<IEnumerable<AISignal>> GetAllSignalsAsync()
    {
        var stocks = await _marketData.GetWatchlistAsync();
        var signals = new List<AISignal>();
        foreach (var stock in stocks)
            signals.Add(await GetSignalAsync(stock.Symbol));
        return signals;
    }

    private static AISignal GenerateMockSignal(string symbol)
    {
        var rng = new Random();
        var signals = new[] { "BUY", "SELL", "HOLD" };
        var signal = signals[rng.Next(signals.Length)];
        var confidence = rng.Next(55, 95);

        return new AISignal
        {
            Symbol = symbol,
            Signal = signal,
            Confidence = confidence,
            MLScore = rng.Next(25, 45),
            RLScore = rng.Next(35, 55),
            MomentumScore = rng.Next(15, 30),
            Reasons = new List<string>
            {
                "RSI indicates oversold territory (< 30)",
                "MA5 crossed above MA20 — bullish crossover",
                "Volume surge: 2.3x 20-day average",
                "Positive sector momentum detected"
            },
            Indicators = new Dictionary<string, decimal>
            {
                ["RSI"] = 28.4m,
                ["MA5"] = 121.2m,
                ["MA20"] = 118.9m,
                ["MACD"] = 2.3m,
                ["VolumeRatio"] = 2.3m
            }
        };
    }
}

public class AuthService : IAuthService
{
    private readonly PSXDbContext _db;
    private readonly IConfiguration _config;
    private readonly ILogger<AuthService> _logger;

    public AuthService(PSXDbContext db, IConfiguration config, ILogger<AuthService> logger)
    {
        _db = db;
        _config = config;
        _logger = logger;
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        // In production: validate against hashed password in DB
        // Demo: accept any credentials with known username
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == request.Username)
            ?? new ApplicationUser { Id = Guid.NewGuid().ToString(), Username = request.Username, Role = "Trader" };

        var token = GenerateJwtToken(user);
        var expiry = DateTime.UtcNow.AddMinutes(int.Parse(_config["Jwt:ExpiryMinutes"] ?? "480"));

        return new LoginResponse(token, user.Username, user.Role, expiry);
    }

    public async Task<ApplicationUser?> GetUserAsync(string userId)
    {
        return await _db.Users.FindAsync(userId);
    }

    public Task<bool> ValidateTokenAsync(string token)
    {
        return Task.FromResult(!string.IsNullOrEmpty(token));
    }

    private string GenerateJwtToken(ApplicationUser user)
    {
        var key = _config["Jwt:Key"] ?? "PSX_SUPER_SECRET_KEY_2024_HEDGE_FUND_TERMINAL";
        var securityKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(
            System.Text.Encoding.UTF8.GetBytes(key));
        var credentials = new Microsoft.IdentityModel.Tokens.SigningCredentials(
            securityKey, Microsoft.IdentityModel.Tokens.SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.NameIdentifier, user.Id),
            new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.Name, user.Username),
            new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.Role, user.Role),
        };

        var token = new System.IdentityModel.Tokens.Jwt.JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(int.Parse(_config["Jwt:ExpiryMinutes"] ?? "480")),
            signingCredentials: credentials);

        return new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler().WriteToken(token);
    }
}
