# Office Expense Register

Offline register for daily office tea, snacks and food expenses. Records stay in IndexedDB on the device. There is no account, server or network requirement.

## Run on your computer

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). The app also works after `npm run build` and `npm run preview`.

To install it on an Android phone from Chrome, use the browser menu and choose **Install app** or **Add to Home screen**. The installed app works offline.

## What is stored

Database name: `office_expense_register`

- `transactions` — one IndexedDB record per expense
- `settings` — organisation name and currency

Closing the app, refreshing the page or restarting the phone does not delete these records.

## Checks

```bash
npm test
npm run build
```

## Android APK

The native project is created with Capacitor.

- Application ID: `com.office.expenseregister`
- App name: Office Expense Register
- Portrait orientation
- Navy status bar

Requirements:

- Android Studio (current stable) with Android SDK
- JDK 21, which Android Studio can install

Generate or refresh the Android project after a web build:

```bash
npm run build
npx cap add android
npx cap sync android
```

`cap add android` is only needed the first time. Later changes only need:

```bash
npm run cap:sync
```

### Build a release APK in Android Studio

1. Run `npm run cap:sync`.
2. Open the `android` folder in Android Studio (`npx cap open android`).
3. Wait for Gradle sync.
4. Use **Build → Generate Signed Bundle / APK → APK**.
5. Create or choose a keystore, then build the **release** variant.
6. Android Studio writes the signed APK under `android/app/release/`.

### Build from the command line

Create a keystore once, outside the git history:

```bash
keytool -genkeypair -v -keystore office-expense.keystore -alias expense -keyalg RSA -keysize 2048 -validity 10000
```

Create `android/keystore.properties` (this file is gitignored):

```properties
storeFile=../office-expense.keystore
storePassword=your-store-password
keyAlias=expense
keyPassword=your-key-password
```

The app module reads that file when it exists. From the `android` directory on Windows:

```bat
gradlew.bat assembleRelease
```

On macOS or Linux:

```bash
./gradlew assembleRelease
```

The signed APK is:

`android/app/build/outputs/apk/release/app-release.apk`

Without `keystore.properties`, `assembleRelease` still produces an unsigned APK at `app-release-unsigned.apk`. Sign that file before distributing it.

Install a debug build on a connected phone with:

```bat
gradlew.bat installDebug
```
