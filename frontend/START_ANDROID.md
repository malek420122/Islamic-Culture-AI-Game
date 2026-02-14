# How to Run App on Android

## Step 1: Start Android Emulator

### Option A: Using Android Studio (Easiest)
1. Open **Android Studio**
2. Click **Device Manager** (phone icon on the right sidebar)
3. Click ▶ **Play** button on any AVD device
4. Wait for emulator to fully boot (shows home screen)

### Option B: Command Line
```powershell
# List available emulators
C:\Users\ASUS\AppData\Local\Android\Sdk\emulator\emulator.exe -list-avds

# Start an emulator (replace <avd-name> with actual name)
C:\Users\ASUS\AppData\Local\Android\Sdk\emulator\emulator.exe -avd <avd-name>
```

## Step 2: Build and Install App

Once your emulator is running, open PowerShell in the frontend directory and run:

```powershell
cd C:\Users\ASUS\Downloads\Islamic-Culture-AI-Game-main\frontend
npx expo run:android
```

This will:
- Build a native Android APK
- Install it on your running emulator
- Launch the app automatically

## Troubleshooting

### If you get "no devices found":
- Make sure emulator is fully booted
- Run: `C:\Users\ASUS\AppData\Local\Android\Sdk\platform-tools\adb.exe devices`

### If build fails:
- Install missing SDK components in Android Studio
- Make sure ANDROID_HOME is set: `echo $env:ANDROID_HOME`

## Using Physical Device

1. Enable **Developer Options** on your Android phone
2. Enable **USB Debugging**
3. Connect phone via USB
4. Run: `npx expo run:android`
