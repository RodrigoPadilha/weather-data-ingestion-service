-- CreateTable
CREATE TABLE "WeatherMeasurement" (
    "id" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "temperature_c" DOUBLE PRECISION NOT NULL,
    "wind_speed_ms" DOUBLE PRECISION NOT NULL,
    "humidity" DOUBLE PRECISION NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeatherMeasurement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WeatherMeasurement_city_timestamp_key" ON "WeatherMeasurement"("city", "timestamp");
