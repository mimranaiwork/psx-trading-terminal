using PSX.Core.Models;

namespace PSX.Core.Interfaces;

public interface IMarketDataService
{
    Task<IEnumerable<Stock>> GetWatchlistAsync();
    Task<Stock?> GetStockAsync(string symbol);
    Task<IEnumerable<Candle>> GetCandlesAsync(string symbol, string interval, int count = 100);
    Task<OrderBook> GetOrderBookAsync(string symbol);
    Task<decimal> GetCurrentPriceAsync(string symbol);
}

public interface IOrderService
{
    Task<Order> PlaceOrderAsync(string userId, PlaceOrderRequest request);
    Task<IEnumerable<Order>> GetOrdersAsync(string userId);
    Task<Order?> GetOrderAsync(string orderId);
    Task<bool> CancelOrderAsync(string orderId, string userId);
}

public interface IPortfolioService
{
    Task<Portfolio> GetPortfolioAsync(string userId);
    Task<IEnumerable<Position>> GetPositionsAsync(string userId);
    Task<decimal> CalculateVaRAsync(string userId);
    Task<decimal> CalculateSharpeRatioAsync(string userId);
}

public interface IAISignalService
{
    Task<AISignal> GetSignalAsync(string symbol);
    Task<IEnumerable<AISignal>> GetAllSignalsAsync();
}

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
    Task<ApplicationUser?> GetUserAsync(string userId);
    Task<bool> ValidateTokenAsync(string token);
}
