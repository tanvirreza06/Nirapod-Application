package com.nirapod.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import java.util.ArrayList;

public class ShakeService extends Service implements SensorEventListener {
    static volatile boolean running = false;

    private static final String CHANNEL_ON = "shake_on";
    private static final String CHANNEL_ALERT = "shake_alert";
    private static final int ID_ON = 1;
    private static final int ID_ALERT = 2;
    private static final double SHAKE_LIMIT = 25;
    private static final int SHAKES_NEEDED = 3;
    private static final long WINDOW_MS = 1500;
    private static final long MIN_GAP_MS = 150;
    private static final long COOLDOWN_MS = 15000;

    private SensorManager sensorManager;
    private PowerManager.WakeLock wakeLock;
    private final ArrayList<Long> shakes = new ArrayList<>();
    private long lastTrigger = 0;

    @Override
    public void onCreate() {
        super.onCreate();
        createChannels();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Intent open = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(
                this, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification n = new NotificationCompat.Builder(this, CHANNEL_ON)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("Nirapod shake protection is on")
                .setContentText("Shake your phone 3 times to start an SOS countdown")
                .setOngoing(true)
                .setContentIntent(pi)
                .build();

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(ID_ON, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(ID_ON, n);
        }

        if (!running) {
            sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
            Sensor accel = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            if (accel != null) {
                sensorManager.registerListener(this, accel, SensorManager.SENSOR_DELAY_GAME);
            }
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "nirapod:shake");
            wakeLock.acquire();
            running = true;
        }

        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (sensorManager != null) sensorManager.unregisterListener(this);
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        running = false;
        super.onDestroy();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        float x = event.values[0];
        float y = event.values[1];
        float z = event.values[2];
        double force = Math.sqrt(x * x + y * y + z * z);
        if (force < SHAKE_LIMIT) return;

        long now = System.currentTimeMillis();
        if (!shakes.isEmpty() && now - shakes.get(shakes.size() - 1) < MIN_GAP_MS) return;

        for (int i = shakes.size() - 1; i >= 0; i--) {
            if (now - shakes.get(i) >= WINDOW_MS) shakes.remove(i);
        }
        shakes.add(now);

        if (shakes.size() >= SHAKES_NEEDED && now - lastTrigger > COOLDOWN_MS) {
            shakes.clear();
            lastTrigger = now;
            onShake();
        }
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    private void onShake() {
        Intent open = new Intent(this, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        open.putExtra("shake", true);

        PendingIntent pi = PendingIntent.getActivity(
                this, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification n = new NotificationCompat.Builder(this, CHANNEL_ALERT)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("Shake detected")
                .setContentText("Open Nirapod now to cancel the SOS with your PIN")
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setFullScreenIntent(pi, true)
                .setContentIntent(pi)
                .setAutoCancel(true)
                .build();

        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(ID_ALERT, n);

        try {
            startActivity(open);
        } catch (Exception ignored) {
            // Android may block this from the background, the notification still opens the app
        }
    }

    private void createChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);

        NotificationChannel on = new NotificationChannel(
                CHANNEL_ON, "Shake protection", NotificationManager.IMPORTANCE_LOW);
        nm.createNotificationChannel(on);

        NotificationChannel alert = new NotificationChannel(
                CHANNEL_ALERT, "Shake alerts", NotificationManager.IMPORTANCE_HIGH);
        alert.enableVibration(true);
        alert.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(alert);
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}