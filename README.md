This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

>**Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

## Step 1: Start the Metro Server

First, you will need to start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
# using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Start your Application

Let Metro Bundler run in its _own_ terminal. Open a _new_ terminal from the _root_ of your React Native project. Run the following command to start your _Android_ or _iOS_ app:

### For Android

```bash
# using npm
npm run android

# OR using Yarn
yarn android
```

### For iOS

```bash
# using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up _correctly_, you should see your new app running in your _Android Emulator_ or _iOS Simulator_ shortly provided you have set up your emulator/simulator correctly.

This is one way to run your app — you can also run it directly from within Android Studio and Xcode respectively.

## Step 3: Modifying your App

Now that you have successfully run the app, let's modify it.

1. Open `App.tsx` in your text editor of choice and edit some lines.
2. For **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Developer Menu** (<kbd>Ctrl</kbd> + <kbd>M</kbd> (on Window and Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (on macOS)) to see your changes!

   For **iOS**: Hit <kbd>Cmd ⌘</kbd> + <kbd>R</kbd> in your iOS Simulator to reload the app and see your changes!

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [Introduction to React Native](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you can't get this to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

---

# Deploying via Wireless Debugging (CLI/WSL)

If you are running in WSL 2 or cannot use a USB cable, use Wireless Debugging (Android 11+).

### 1. Prepare the Phone
1.  Ensure your phone and computer are on the **same Wi-Fi network**.
2.  Go to **Settings > Developer options > Wireless debugging**.
3.  Toggle it **ON** and tap "Allow".
4.  Tap **"Wireless debugging"** (the text itself) to enter the menu.

### 2. Pair the Device (First Time Only)
1.  On the phone, tap **"Pair device with pairing code"**. Note the `IP Address`, `Port`, and `Pairing Code` (e.g., `192.168.1.5:12345`).
2.  Run this command on your computer:
    ```bash
    ~/android_sdk/platform-tools/adb pair IP_ADDRESS:PORT
    ```
3.  Enter the 6-digit Wi-Fi Pairing Code when prompted.

### 3. Connect to ADB
1.  On the phone's Wireless Debugging screen, note the "IP address & Port" (this port is different from the pairing port).
2.  Run:
    ```bash
    ~/android_sdk/platform-tools/adb connect IP_ADDRESS:PORT
    ```
3.  Verify connection:
    ```bash
    ~/android_sdk/platform-tools/adb devices
    ```

### 4. Install & Configure
1.  Install the APK:
    ```bash
    ~/android_sdk/platform-tools/adb install android/app/build/outputs/apk/debug/app-debug.apk
    ```
2.  **Enable the Service:** On your phone, go to **Settings > Accessibility > Installed apps > KeyTee** and toggle it **ON**.