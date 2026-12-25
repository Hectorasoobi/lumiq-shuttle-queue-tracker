-- Creates the login the API uses. Replace the password before running,
-- and put the same value in backend/.env (never commit that file).
USE master;
GO

IF NOT EXISTS (SELECT 1 FROM sys.sql_logins WHERE name = N'lumiq_app')
    CREATE LOGIN lumiq_app WITH PASSWORD = N'<choose-a-strong-password>';
GO

USE LumiQ;
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'lumiq_app')
    CREATE USER lumiq_app FOR LOGIN lumiq_app;
GO

ALTER ROLE db_datareader ADD MEMBER lumiq_app;
ALTER ROLE db_datawriter ADD MEMBER lumiq_app;
GO
