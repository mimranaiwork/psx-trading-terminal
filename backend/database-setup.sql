-- PSX Trading Terminal — Initial Database Setup
-- Run this if using raw SQL instead of EF Core migrations

CREATE DATABASE PSXTradingDB;
GO

USE PSXTradingDB;
GO

-- Stocks table
CREATE TABLE Stocks (
    Id          INT IDENTITY PRIMARY KEY,
    Symbol      NVARCHAR(10)  NOT NULL UNIQUE,
    Name        NVARCHAR(100) NOT NULL,
    Sector      NVARCHAR(50)  NOT NULL,
    LastPrice   DECIMAL(18,4) NOT NULL DEFAULT 0,
    Change      DECIMAL(18,4) NOT NULL DEFAULT 0,
    ChangePct   DECIMAL(18,4) NOT NULL DEFAULT 0,
    Volume      BIGINT        NOT NULL DEFAULT 0,
    High        DECIMAL(18,4) NOT NULL DEFAULT 0,
    Low         DECIMAL(18,4) NOT NULL DEFAULT 0,
    [Open]      DECIMAL(18,4) NOT NULL DEFAULT 0,
    UpdatedAt   DATETIME2     NOT NULL DEFAULT GETUTCDATE()
);

-- Users table
CREATE TABLE Users (
    Id           NVARCHAR(36)  PRIMARY KEY,
    Username     NVARCHAR(100) NOT NULL UNIQUE,
    Email        NVARCHAR(200) NOT NULL,
    PasswordHash NVARCHAR(500) NOT NULL,
    Role         NVARCHAR(50)  NOT NULL DEFAULT 'Trader',
    CreatedAt    DATETIME2     NOT NULL DEFAULT GETUTCDATE()
);

-- Orders table
CREATE TABLE Orders (
    Id                  INT IDENTITY PRIMARY KEY,
    OrderId             NVARCHAR(20)  NOT NULL UNIQUE,
    UserId              NVARCHAR(36)  NOT NULL,
    Symbol              NVARCHAR(10)  NOT NULL,
    Side                INT           NOT NULL,  -- 0=Buy, 1=Sell
    [Type]              INT           NOT NULL,  -- 0=Market, 1=Limit, 2=Stop
    Quantity            DECIMAL(18,4) NOT NULL,
    Price               DECIMAL(18,4) NOT NULL,
    StopPrice           DECIMAL(18,4) NULL,
    SlippageTolerance   DECIMAL(18,4) NOT NULL DEFAULT 0.5,
    Status              INT           NOT NULL DEFAULT 0,  -- 0=Pending
    FilledQuantity      DECIMAL(18,4) NOT NULL DEFAULT 0,
    AverageFilledPrice  DECIMAL(18,4) NOT NULL DEFAULT 0,
    RejectionReason     NVARCHAR(500) NULL,
    CreatedAt           DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    FilledAt            DATETIME2     NULL,
    INDEX IX_Orders_UserId (UserId),
    INDEX IX_Orders_Symbol (Symbol)
);

-- Positions table
CREATE TABLE Positions (
    Id                INT IDENTITY PRIMARY KEY,
    UserId            NVARCHAR(36)  NOT NULL,
    Symbol            NVARCHAR(10)  NOT NULL,
    Quantity          DECIMAL(18,4) NOT NULL,
    AveragePrice      DECIMAL(18,4) NOT NULL,
    CurrentPrice      DECIMAL(18,4) NOT NULL DEFAULT 0,
    UnrealizedPnL     DECIMAL(18,4) NOT NULL DEFAULT 0,
    UnrealizedPnLPct  DECIMAL(18,4) NOT NULL DEFAULT 0,
    OpenedAt          DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt         DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT UQ_Position UNIQUE (UserId, Symbol)
);

-- Portfolios table
CREATE TABLE Portfolios (
    Id           INT IDENTITY PRIMARY KEY,
    UserId       NVARCHAR(36)  NOT NULL UNIQUE,
    TotalEquity  DECIMAL(18,4) NOT NULL DEFAULT 0,
    Cash         DECIMAL(18,4) NOT NULL DEFAULT 0,
    DailyPnL     DECIMAL(18,4) NOT NULL DEFAULT 0,
    UnrealizedPnL DECIMAL(18,4) NOT NULL DEFAULT 0,
    ExposurePct  DECIMAL(18,4) NOT NULL DEFAULT 0,
    VaR1Day      DECIMAL(18,4) NOT NULL DEFAULT 0,
    MaxDrawdown  DECIMAL(18,4) NOT NULL DEFAULT 0,
    SharpeRatio  DECIMAL(18,4) NOT NULL DEFAULT 0,
    Beta         DECIMAL(18,4) NOT NULL DEFAULT 1,
    UpdatedAt    DATETIME2     NOT NULL DEFAULT GETUTCDATE()
);

-- Candles table
CREATE TABLE Candles (
    Id        INT IDENTITY PRIMARY KEY,
    Symbol    NVARCHAR(10)  NOT NULL,
    Interval  NVARCHAR(5)   NOT NULL DEFAULT '5m',
    [Timestamp] DATETIME2   NOT NULL,
    [Open]    DECIMAL(18,4) NOT NULL,
    High      DECIMAL(18,4) NOT NULL,
    Low       DECIMAL(18,4) NOT NULL,
    [Close]   DECIMAL(18,4) NOT NULL,
    Volume    BIGINT        NOT NULL,
    INDEX IX_Candles_Symbol_Interval_Timestamp (Symbol, Interval, [Timestamp])
);

-- Seed PSX stocks
INSERT INTO Stocks (Symbol, Name, Sector, LastPrice, Change, ChangePct, Volume)
VALUES
    ('OGDC',   'Oil & Gas Development Co',   'Oil',        120.50,  2.30,   1.95,  2450000),
    ('PPL',    'Pakistan Petroleum Ltd',      'Oil',         98.75, -1.25,  -1.25,  1820000),
    ('HBL',    'Habib Bank Ltd',              'Banks',      145.30,  3.10,   2.18,  3100000),
    ('UBL',    'United Bank Ltd',             'Banks',      187.60, -0.90,  -0.48,   980000),
    ('MCB',    'MCB Bank Ltd',                'Banks',      210.40,  4.50,   2.19,  1560000),
    ('LUCK',   'Lucky Cement Ltd',            'Cement',     542.80, -8.20,  -1.49,   450000),
    ('ENGRO',  'Engro Corporation',           'Fertilizer', 315.25,  6.75,   2.19,   875000),
    ('PSO',    'Pakistan State Oil',          'Oil',        245.60,  1.40,   0.57,  2100000),
    ('HUBC',   'Hub Power Company',           'Power',       88.30, -2.10,  -2.32,  3400000),
    ('NESTLE', 'Nestle Pakistan Ltd',         'FMCG',      6250.00,125.00,   2.04,    45000);

-- Seed demo user (password: demo123 — replace hash in production)
INSERT INTO Users (Id, Username, Email, PasswordHash, Role)
VALUES ('00000000-0000-0000-0000-000000000001', 'trader1', 'trader1@psxterminal.com', 'DEMO_HASH', 'Trader');

-- Seed demo portfolio
INSERT INTO Portfolios (UserId, TotalEquity, Cash, DailyPnL, UnrealizedPnL, ExposurePct, SharpeRatio, Beta)
VALUES ('00000000-0000-0000-0000-000000000001', 10500000, 3200000, 125430, 287650, 68.5, 1.87, 0.94);
GO
