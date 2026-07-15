using Microsoft.EntityFrameworkCore;
using PSX.Core.Models;

namespace PSX.Infrastructure.Data;

public class PSXDbContext : DbContext
{
    public PSXDbContext(DbContextOptions<PSXDbContext> options) : base(options) { }

    public DbSet<Stock> Stocks { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<Position> Positions { get; set; }
    public DbSet<Portfolio> Portfolios { get; set; }
    public DbSet<Candle> Candles { get; set; }
    public DbSet<ApplicationUser> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Stock>(e =>
        {
            e.HasKey(s => s.Id);
            e.HasIndex(s => s.Symbol).IsUnique();
            e.Property(s => s.LastPrice).HasPrecision(18, 4);
            e.Property(s => s.Change).HasPrecision(18, 4);
            e.Property(s => s.ChangePct).HasPrecision(18, 4);
        });

        modelBuilder.Entity<Order>(e =>
        {
            e.HasKey(o => o.Id);
            e.HasIndex(o => o.OrderId).IsUnique();
            e.HasIndex(o => o.UserId);
            e.Property(o => o.Quantity).HasPrecision(18, 4);
            e.Property(o => o.Price).HasPrecision(18, 4);
            e.Property(o => o.AverageFilledPrice).HasPrecision(18, 4);
        });

        modelBuilder.Entity<Position>(e =>
        {
            e.HasKey(p => p.Id);
            e.HasIndex(p => new { p.UserId, p.Symbol }).IsUnique();
            e.Property(p => p.Quantity).HasPrecision(18, 4);
            e.Property(p => p.AveragePrice).HasPrecision(18, 4);
            e.Property(p => p.UnrealizedPnL).HasPrecision(18, 4);
        });

        modelBuilder.Entity<Portfolio>(e =>
        {
            e.HasKey(p => p.Id);
            e.HasIndex(p => p.UserId).IsUnique();
            e.Property(p => p.TotalEquity).HasPrecision(18, 4);
            e.Property(p => p.DailyPnL).HasPrecision(18, 4);
        });

        modelBuilder.Entity<Candle>(e =>
        {
            e.HasKey(c => c.Id);
            e.HasIndex(c => new { c.Symbol, c.Interval, c.Timestamp });
            e.Property(c => c.Open).HasPrecision(18, 4);
            e.Property(c => c.High).HasPrecision(18, 4);
            e.Property(c => c.Low).HasPrecision(18, 4);
            e.Property(c => c.Close).HasPrecision(18, 4);
        });

        // Seed data
        modelBuilder.Entity<Stock>().HasData(
            new Stock { Id = 1, Symbol = "OGDC", Name = "Oil & Gas Development Co", Sector = "Oil", LastPrice = 120.50m, Change = 2.30m, ChangePct = 1.95m, Volume = 2450000 },
            new Stock { Id = 2, Symbol = "PPL", Name = "Pakistan Petroleum", Sector = "Oil", LastPrice = 98.75m, Change = -1.25m, ChangePct = -1.25m, Volume = 1820000 },
            new Stock { Id = 3, Symbol = "HBL", Name = "Habib Bank Ltd", Sector = "Banks", LastPrice = 145.30m, Change = 3.10m, ChangePct = 2.18m, Volume = 3100000 },
            new Stock { Id = 4, Symbol = "UBL", Name = "United Bank Ltd", Sector = "Banks", LastPrice = 187.60m, Change = -0.90m, ChangePct = -0.48m, Volume = 980000 },
            new Stock { Id = 5, Symbol = "MCB", Name = "MCB Bank", Sector = "Banks", LastPrice = 210.40m, Change = 4.50m, ChangePct = 2.19m, Volume = 1560000 },
            new Stock { Id = 6, Symbol = "LUCK", Name = "Lucky Cement", Sector = "Cement", LastPrice = 542.80m, Change = -8.20m, ChangePct = -1.49m, Volume = 450000 },
            new Stock { Id = 7, Symbol = "ENGRO", Name = "Engro Corp", Sector = "Fertilizer", LastPrice = 315.25m, Change = 6.75m, ChangePct = 2.19m, Volume = 875000 },
            new Stock { Id = 8, Symbol = "PSO", Name = "Pak State Oil", Sector = "Oil", LastPrice = 245.60m, Change = 1.40m, ChangePct = 0.57m, Volume = 2100000 }
        );
    }
}
