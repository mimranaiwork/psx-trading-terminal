using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using PSX.Core.Interfaces;

namespace PSX.API.Hubs;

[Authorize]
public class TradingHub : Hub
{
    private readonly IMarketDataService _marketData;
    private readonly IAISignalService _aiSignal;
    private readonly ILogger<TradingHub> _logger;

    public TradingHub(IMarketDataService marketData, IAISignalService aiSignal, ILogger<TradingHub> logger)
    {
        _marketData = marketData;
        _aiSignal = aiSignal;
        _logger = logger;
    }

    public override async Task OnConnectedAsync()
    {
        _logger.LogInformation("Client connected: {ConnectionId}", Context.ConnectionId);
        await Groups.AddToGroupAsync(Context.ConnectionId, "MarketData");
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "MarketData");
        await base.OnDisconnectedAsync(exception);
    }

    // Client can subscribe to specific symbols
    public async Task SubscribeToSymbol(string symbol)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"Symbol_{symbol.ToUpper()}");
        _logger.LogInformation("{ConnectionId} subscribed to {Symbol}", Context.ConnectionId, symbol);

        // Send initial data immediately
        var stock = await _marketData.GetStockAsync(symbol);
        if (stock != null)
            await Clients.Caller.SendAsync("StockUpdate", stock);

        var orderBook = await _marketData.GetOrderBookAsync(symbol);
        await Clients.Caller.SendAsync("OrderBookUpdate", orderBook);
    }

    public async Task UnsubscribeFromSymbol(string symbol)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Symbol_{symbol.ToUpper()}");
    }

    public async Task RequestAISignal(string symbol)
    {
        var signal = await _aiSignal.GetSignalAsync(symbol);
        await Clients.Caller.SendAsync("AISignalUpdate", signal);
    }

    public async Task RequestOrderBook(string symbol)
    {
        var orderBook = await _marketData.GetOrderBookAsync(symbol);
        await Clients.Caller.SendAsync("OrderBookUpdate", orderBook);
    }
}

// Background service that broadcasts market data updates
public class MarketDataBroadcastService : BackgroundService
{
    private readonly IHubContext<TradingHub> _hubContext;
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<MarketDataBroadcastService> _logger;
    private readonly Random _rng = new();

    public MarketDataBroadcastService(
        IHubContext<TradingHub> hubContext,
        IServiceProvider serviceProvider,
        ILogger<MarketDataBroadcastService> logger)
    {
        _hubContext = hubContext;
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Market data broadcast service started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await BroadcastMarketUpdatesAsync();
                await Task.Delay(1500, stoppingToken); // Broadcast every 1.5s
            }
            catch (TaskCanceledException) { break; }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error broadcasting market data");
                await Task.Delay(5000, stoppingToken);
            }
        }
    }

    private async Task BroadcastMarketUpdatesAsync()
    {
        using var scope = _serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<PSX.Infrastructure.Data.PSXDbContext>();

        var stocks = db.Stocks.ToList();
        var updates = stocks.Select(s =>
        {
            var delta = (decimal)(_rng.NextDouble() - 0.5) * s.LastPrice * 0.002m;
            return new
            {
                s.Symbol,
                Price = Math.Round(s.LastPrice + delta, 2),
                Change = Math.Round(s.Change + delta, 2),
                ChangePct = Math.Round(s.ChangePct + (delta / s.LastPrice * 100), 2),
                s.Volume,
                Timestamp = DateTime.UtcNow
            };
        }).ToList();

        await _hubContext.Clients.Group("MarketData").SendAsync("MarketUpdate", updates);
    }
}
