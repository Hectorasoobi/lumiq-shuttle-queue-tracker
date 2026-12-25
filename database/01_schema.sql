IF DB_ID(N'LumiQ') IS NULL
    CREATE DATABASE LumiQ;
GO

USE LumiQ;
GO

CREATE TABLE STOPS (
    stop_id     INT           NOT NULL IDENTITY(1,1),
    stop_name   NVARCHAR(150) NOT NULL,
    latitude    FLOAT         NULL,
    longitude   FLOAT         NULL,
    campus_zone NVARCHAR(50)  NULL,
    CONSTRAINT PK_STOPS PRIMARY KEY (stop_id)
);
GO

CREATE TABLE ROUTES (
    route_id               INT           NOT NULL IDENTITY(1,1),
    route_name             NVARCHAR(100) NOT NULL,
    start_stop_id          INT           NOT NULL,
    end_stop_id            INT           NOT NULL,
    estimated_duration_min INT           NULL,
    CONSTRAINT PK_ROUTES PRIMARY KEY (route_id),
    CONSTRAINT FK_ROUTES_Start FOREIGN KEY (start_stop_id) REFERENCES STOPS(stop_id),
    CONSTRAINT FK_ROUTES_End   FOREIGN KEY (end_stop_id)   REFERENCES STOPS(stop_id)
);
GO

CREATE TABLE SHUTTLES (
    shuttle_id   INT           NOT NULL IDENTITY(1,1),
    shuttle_name NVARCHAR(50)  NOT NULL,
    plate_number NVARCHAR(20)  NOT NULL,
    capacity     INT           NOT NULL DEFAULT 45,
    is_paid      BIT           NOT NULL DEFAULT 0,
    status       NVARCHAR(30)  NOT NULL DEFAULT 'active',
    route_id     INT           NULL,
    CONSTRAINT PK_SHUTTLES PRIMARY KEY (shuttle_id),
    CONSTRAINT UQ_SHUTTLES_Plate UNIQUE (plate_number),
    CONSTRAINT FK_SHUTTLES_Route FOREIGN KEY (route_id) REFERENCES ROUTES(route_id)
);
GO

CREATE TABLE CAMERAS (
    camera_id   INT           NOT NULL IDENTITY(1,1),
    location    NVARCHAR(200) NOT NULL,
    stop_id     INT           NOT NULL,
    camera_type NVARCHAR(30)  NOT NULL,
    model       NVARCHAR(100) NULL,
    status      NVARCHAR(20)  NOT NULL DEFAULT 'active',
    CONSTRAINT PK_CAMERAS PRIMARY KEY (camera_id),
    CONSTRAINT FK_CAMERAS_Stop FOREIGN KEY (stop_id) REFERENCES STOPS(stop_id)
);
GO

CREATE TABLE SENSORS (
    sensor_id    INT           NOT NULL IDENTITY(1,1),
    sensor_type  NVARCHAR(50)  NOT NULL,
    stop_id      INT           NOT NULL,
    installed_at DATETIME      NOT NULL DEFAULT GETDATE(),
    status       NVARCHAR(20)  NOT NULL DEFAULT 'active',
    CONSTRAINT PK_SENSORS PRIMARY KEY (sensor_id),
    CONSTRAINT FK_SENSORS_Stop FOREIGN KEY (stop_id) REFERENCES STOPS(stop_id)
);
GO

CREATE TABLE USERS (
    user_id        INT           NOT NULL IDENTITY(1,1),
    student_number NVARCHAR(20)  NULL,
    full_name      NVARCHAR(150) NOT NULL,
    email          NVARCHAR(150) NOT NULL,
    role           NVARCHAR(20)  NOT NULL DEFAULT 'student',
    password_hash  NVARCHAR(255) NULL,
    phone_number   NVARCHAR(20)  NULL,
    email_verified BIT           NOT NULL DEFAULT 0,
    phone_verified BIT           NOT NULL DEFAULT 0,
    created_at     DATETIME      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_USERS PRIMARY KEY (user_id),
    CONSTRAINT UQ_USERS_Email UNIQUE (email)
);
GO

CREATE TABLE USER_FEEDBACK (
    feedback_id    INT           NOT NULL IDENTITY(1,1),
    user_id        INT           NOT NULL,
    shuttle_id     INT           NOT NULL,
    stop_id        INT           NULL,
    reported_count INT           NOT NULL DEFAULT 0,
    comment        NVARCHAR(500) NULL,
    submitted_at   DATETIME      NOT NULL DEFAULT GETDATE(),
    verified       BIT           NOT NULL DEFAULT 0,
    CONSTRAINT PK_USER_FEEDBACK PRIMARY KEY (feedback_id),
    CONSTRAINT FK_UF_User    FOREIGN KEY (user_id)    REFERENCES USERS(user_id),
    CONSTRAINT FK_UF_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id),
    CONSTRAINT FK_UF_Stop    FOREIGN KEY (stop_id)    REFERENCES STOPS(stop_id)
);
GO

CREATE TABLE CAMERA_DATA (
    cam_data_id    INT           NOT NULL IDENTITY(1,1),
    camera_id      INT           NOT NULL,
    shuttle_id     INT           NULL,
    plate_detected NVARCHAR(20)  NULL,
    detected_count INT           NULL,
    density_level  FLOAT         NULL,
    captured_at    DATETIME      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_CAMERA_DATA PRIMARY KEY (cam_data_id),
    CONSTRAINT FK_CD_Camera  FOREIGN KEY (camera_id)  REFERENCES CAMERAS(camera_id),
    CONSTRAINT FK_CD_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id)
);
GO

CREATE TABLE SENSOR_DATA (
    sens_data_id   INT      NOT NULL IDENTITY(1,1),
    sensor_id      INT      NOT NULL,
    queue_count    INT      NOT NULL DEFAULT 0,
    dwell_time_sec INT      NULL,
    confidence     FLOAT    NOT NULL DEFAULT 1.0,
    recorded_at    DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_SENSOR_DATA PRIMARY KEY (sens_data_id),
    CONSTRAINT FK_SD_Sensor FOREIGN KEY (sensor_id) REFERENCES SENSORS(sensor_id)
);
GO

CREATE TABLE LIVE_STATUS (
    status_id       INT          NOT NULL IDENTITY(1,1),
    shuttle_id      INT          NOT NULL,
    queue_count     INT          NOT NULL DEFAULT 0,
    available_seats INT          NOT NULL DEFAULT 0,
    density_state   NVARCHAR(20) NOT NULL DEFAULT 'unknown',
    updated_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_LIVE_STATUS PRIMARY KEY (status_id),
    CONSTRAINT FK_LS_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id),
    CONSTRAINT UQ_LS_Shuttle UNIQUE (shuttle_id)
);
GO

CREATE TABLE HISTORICAL_DATA (
    history_id    INT          NOT NULL IDENTITY(1,1),
    shuttle_id    INT          NOT NULL,
    stop_id       INT          NULL,
    route_id      INT          NULL,
    avg_queue     FLOAT        NOT NULL DEFAULT 0,
    peak_hour     NVARCHAR(10) NULL,
    time_slot     NVARCHAR(20) NULL,
    day_type      NVARCHAR(20) NULL,
    date_recorded DATE         NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    CONSTRAINT PK_HISTORICAL_DATA PRIMARY KEY (history_id),
    CONSTRAINT FK_HD_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id),
    CONSTRAINT FK_HD_Stop    FOREIGN KEY (stop_id)    REFERENCES STOPS(stop_id),
    CONSTRAINT FK_HD_Route   FOREIGN KEY (route_id)   REFERENCES ROUTES(route_id)
);
GO

CREATE TABLE ERRORS (
    error_id    INT           NOT NULL IDENTITY(1,1),
    source      NVARCHAR(50)  NOT NULL,
    message     NVARCHAR(500) NOT NULL,
    severity    NVARCHAR(20)  NOT NULL DEFAULT 'warning',
    occurred_at DATETIME      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_ERRORS PRIMARY KEY (error_id)
);
GO

CREATE TABLE NOTIFICATIONS (
    notif_id   INT           NOT NULL IDENTITY(1,1),
    user_id    INT           NULL,
    shuttle_id INT           NULL,
    message    NVARCHAR(500) NOT NULL,
    sent_at    DATETIME      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_NOTIFICATIONS PRIMARY KEY (notif_id),
    CONSTRAINT FK_NOTIF_User    FOREIGN KEY (user_id)    REFERENCES USERS(user_id),
    CONSTRAINT FK_NOTIF_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id)
);
GO

CREATE TABLE USER_RATINGS (
    rating_id    INT           NOT NULL IDENTITY(1,1),
    user_id      INT           NOT NULL,
    shuttle_id   INT           NOT NULL,
    score        INT           NOT NULL,
    comment      NVARCHAR(500) NULL,
    submitted_at DATETIME      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_USER_RATINGS PRIMARY KEY (rating_id),
    CONSTRAINT FK_UR_User    FOREIGN KEY (user_id)    REFERENCES USERS(user_id),
    CONSTRAINT FK_UR_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id),
    CONSTRAINT CK_USER_RATINGS_Score CHECK (score BETWEEN 1 AND 5)
);
GO

CREATE TABLE SCHEDULES (
    schedule_id    INT          NOT NULL IDENTITY(1,1),
    shuttle_id     INT          NOT NULL,
    route_id       INT          NOT NULL,
    departure_time TIME         NOT NULL,
    days_active    NVARCHAR(20) NOT NULL DEFAULT 'Mon-Fri',
    is_active      BIT          NOT NULL DEFAULT 1,
    CONSTRAINT PK_SCHEDULES PRIMARY KEY (schedule_id),
    CONSTRAINT FK_SCH_Shuttle FOREIGN KEY (shuttle_id) REFERENCES SHUTTLES(shuttle_id),
    CONSTRAINT FK_SCH_Route   FOREIGN KEY (route_id)   REFERENCES ROUTES(route_id)
);
GO
