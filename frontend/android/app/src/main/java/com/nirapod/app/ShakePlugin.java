package com.nirapod.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NirapodShake")
public class ShakePlugin extends Plugin {
    static ShakePlugin instance;
    static volatile boolean pending = false;

    @Override
    public void load() {
        instance = this;
    }

    static void fire() {
        pending = true;
        if (instance != null) {
            instance.notifyListeners("shake", new JSObject());
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33
                && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    getActivity(), new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1001);
        }
        ContextCompat.startForegroundService(getContext(), new Intent(getContext(), ShakeService.class));
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), ShakeService.class));
        call.resolve();
    }

    @PluginMethod
    public void isRunning(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("running", ShakeService.running);
        call.resolve(ret);
    }

    @PluginMethod
    public void consumePending(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("pending", pending);
        pending = false;
        call.resolve(ret);
    }
}