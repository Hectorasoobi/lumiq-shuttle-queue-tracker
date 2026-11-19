package com.lumiq.queue;

/**
 * Estimates campus shuttle boarding wait times and capacity turns
 * from live camera queue counts and active dispatch intervals.
 */
public class QueueDensityEstimator {
    private final int shuttleSeatCapacity;
    private final int dispatchIntervalMinutes;

    public QueueDensityEstimator(int shuttleSeatCapacity, int dispatchIntervalMinutes) {
        this.shuttleSeatCapacity = Math.max(1, shuttleSeatCapacity);
        this.dispatchIntervalMinutes = Math.max(1, dispatchIntervalMinutes);
    }

    public int estimateCapacityTurns(int cameraQueueCount) {
        if (cameraQueueCount <= 0) {
            return 0;
        }
        return (int) Math.ceil((double) cameraQueueCount / shuttleSeatCapacity);
    }

    public int estimateWaitMinutes(int cameraQueueCount, int minutesToNextArrival) {
        int turns = estimateCapacityTurns(cameraQueueCount);
        if (turns == 0) {
            return Math.max(0, minutesToNextArrival);
        }
        return Math.max(0, minutesToNextArrival) + (turns - 1) * dispatchIntervalMinutes;
    }

    public String classifyCongestion(int cameraQueueCount) {
        double loadRatio = (double) cameraQueueCount / shuttleSeatCapacity;
        if (loadRatio < 0.6) {
            return "LOW";
        }
        if (loadRatio <= 1.2) {
            return "MODERATE";
        }
        return "HIGH";
    }

    public static void main(String[] args) {
        QueueDensityEstimator estimator = new QueueDensityEstimator(28, 12);
        int queued = 42;
        int nextArrival = 4;
        System.out.printf("Queue=%d | Turns=%d | Wait=%d min | Status=%s%n",
                queued,
                estimator.estimateCapacityTurns(queued),
                estimator.estimateWaitMinutes(queued, nextArrival),
                estimator.classifyCongestion(queued));
    }
}
