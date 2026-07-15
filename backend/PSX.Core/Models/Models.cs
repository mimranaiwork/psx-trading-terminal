namespace PSX.Core.Models;

public class Stock
{
    public int Id { get; set; }
    public string Symbol { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Sector { get; set; } = string.Empty;
    public decimal LastPrice { get; set; }
    public decimal Change { get; set; }
    public decimal ChangePct { get; set; }
    public long Volume { get; set; }
    public decimal High { get; set; }
    public decimal Low { get; set; }
    public decimal Open { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Order
{
    public int Id { get; set; }
    public string OrderId { get; set; } = Guid.NewGuid().ToString("N")[..8].ToUpper();
    public string UserId { get; set; } = string.Empty;
    public string Symbol { get; set; } = string.Empty;
    public OrderSide Side { get; set; }
    public OrderType Type { get; set; }
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal? StopPrice { get; set; }
    public decimal SlippageTolerance { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public decimal FilledQuantity { get; set; }
    public decimal AverageFilledPrice { get; set; }
    public string? RejectionReason { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? FilledAt { get; set; }
}

public enum OrderSide { Buy, Sell }
public enum OrderType { Market, Limit, Stop }
public enum OrderStatus { Pending, PartialFill, Filled, Rejected, Cancelled }

public class Position
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string Symbol { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal AveragePrice { get; set; }
    public decimal CurrentPrice { get; set; }
    public decimal UnrealizedPnL { get; set; }
    public decimal UnrealizedPnLPct { get; set; }
    public DateTime OpenedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Portfolio
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public decimal TotalEquity { get; set; }
    public decimal Cash { get; set; }
    public decimal DailyPnL { get; set; }
    public decimal UnrealizedPnL { get; set; }
    public decimal ExposurePct { get; set; }
    public decimal VaR1Day { get; set; }
    public decimal MaxDrawdown { get; set; }
    public decimal SharpeRatio { get; set; }
    public decimal Beta { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Candle
{
    public int Id { get; set; }
    public string Symbol { get; set; } = string.Empty;
    public string Interval { get; set; } = "5m";
    public DateTime Timestamp { get; set; }
    public decimal Open { get; set; }
    public decimal High { get; set; }
    public decimal Low { get; set; }
    public decimal Close { get; set; }
    public long Volume { get; set; }
}

public class OrderBookEntry
{
    public decimal Price { get; set; }
    public long Volume { get; set; }
    public decimal Total { get; set; }
}

public class OrderBook
{
    public string Symbol { get; set; } = string.Empty;
    public List<OrderBookEntry> Bids { get; set; } = new();
    public List<OrderBookEntry> Asks { get; set; } = new();
    public decimal Spread { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class AISignal
{
    public string Symbol { get; set; } = string.Empty;
    public string Signal { get; set; } = "HOLD"; // BUY, SELL, HOLD
    public decimal Confidence { get; set; }
    public decimal MLScore { get; set; }
    public decimal RLScore { get; set; }
    public decimal MomentumScore { get; set; }
    public List<string> Reasons { get; set; } = new();
    public Dictionary<string, decimal> Indicators { get; set; } = new();
    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
}

public class ApplicationUser
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Trader";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// DTOs
public record LoginRequest(string Username, string Password);
public record LoginResponse(string Token, string Username, string Role, DateTime ExpiresAt);
public record PlaceOrderRequest(
    string Symbol,
    string Side,
    string OrderType,
    decimal Quantity,
    decimal Price,
    decimal? StopPrice,
    decimal SlippageTolerance
);
public record MarketDataUpdate(string Symbol, decimal Price, decimal Change, decimal ChangePct, long Volume, DateTime Timestamp);
