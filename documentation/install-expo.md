# Reclaim InApp SDK

This guide explains how to install and set up the Reclaim InApp SDK for React Native **Expo** projects.

## Prerequisites

- A backend that creates verification sessions with your organization secret
  (`RECLAIM_ORG_SECRET`) from [Reclaim Builder](https://build.reclaimprotocol.org).
  The secret stays on your backend; the app never needs it.
- The ID of the provider to verify.
- React Native 0.75 or later on iOS. The SDK installs the
  [Reclaim iOS SDK](https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk) with
  Swift Package Manager, which needs React Native 0.75 or later.

## Example

- See the [Reclaim Example - React Native Expo](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/tree/main/samples/example_expo) for a complete example of how to use the SDK in a React Native Expo application.

## Installation

```sh
npx expo install @reclaimprotocol/inapp-rn-sdk
```

## Setup

Expo users can skip the native configuration changes by adding the Reclaim InApp Config Plugin. To do so merge the following code to the plugins section of your `app.json`, `app.config.js`, or `app.config.ts` file:

```diff
{
  // .. other plugin options (removed for brevity)
  "plugins": [
    "expo-router",
    // Add the following in the plugins section:
+   "@reclaimprotocol/inapp-rn-sdk",
    [
      "expo-splash-screen",
      {
        "image": "./assets/images/splash-icon.png",
        "imageWidth": 200,
        "resizeMode": "contain",
        "backgroundColor": "#ffffff"
      }
    ]
    // ... other plugins (removed for brevity)
  ],
  // .. other options (removed for brevity)
}
```

Note: This module contains custom native code which is NOT supported by Expo Go

If you're using Expo without EAS, run the following commands:

```
# For iOS
npx expo prebuild
npx expo run:ios

# For Android
npx expo prebuild
npx expo run:android
```

If you're using Expo with EAS, create a new build:

```
# For online builds
npx eas-cli build --profile development

# For local builds
npx eas-cli build --profile development --local
```

### IOS XCScheme Configuration

Update Environment Variables for XCScheme

1. Open your iOS project (*.xcworkspace) in Xcode.
2. Click on the project target.
3. Click on the **Scheme** dropdown.

<img src="https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk/blob/83f23570a47828d011b713679852053acdba89c1/Screenshots/Install/10.png?raw=true" alt="Edit current xcscheme in Xcode" width="500">

4. Click on the **Edit Scheme** button.
5. Click on the **Run** tab.
6. Click on the **Arguments** tab and check the **Environment Variables** section.

<img src="https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk/blob/83f23570a47828d011b713679852053acdba89c1/Screenshots/Install/12.png?raw=true" alt="Enable Debug executable in Xcode" width="500">

7. Add the following environment variable:
    - Key: `GODEBUG`
    - Value: `asyncpreemptoff=1`
8. Click on the **Close** button in the dialog and build the project.
9. Run the app on a physical device.

#### If you face performance issue when running on a physical iOS device when using XCode version 26 or above

1. Open your project in Xcode.
2. Click on the project target.
3. Click on the **Scheme** dropdown.

<img src="https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk/raw/53a19f88c8d90df485a60dc20190f740cd9fd108/Screenshots/Install/10.png" alt="Edit current xcscheme in Xcode" width="500">

4. Click on the **Edit Scheme** button.
5. Click on the **Run** tab.
6. Uncheck the **Debug executable** checkbox.

<img src="https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk/raw/53a19f88c8d90df485a60dc20190f740cd9fd108/Screenshots/Install/11.png" alt="Disable Debug executable in Xcode" width="500">

7. Try running the project again on a physical iOS device

Now your React Native Expo project is ready to use the Reclaim InApp SDK. You can follow the [usage documentation](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/README.md#usage) to learn how to integrate the SDK into your application.

## Troubleshooting

### Compatibility Notice: expo-dev-client on iOS

Please be aware of a known incompatibility between ReclaimInAppSdk and the [`expo-dev-client`](https://www.npmjs.com/package/expo-dev-client) package on the iOS platform.

When both packages are present in your iOS application, critical network requests from ReclaimInAppSdk may fail with a request timeout error (i.e `Http failed. Checking if we can retry..\nNSErrorClientException: The request timed out.`).

Our team is investigating this issue to find a solution. In the meantime, we recommend temporarily removing expo-dev-client from your project when you need to test or use ReclaimInAppSdk functionality on iOS.

### Cronet errors on android without play services

On android devices which don't have play services, you may get following errors in Android logs: `java.lang.RuntimeException: All available Cronet providers are disabled. A provider should be enabled before it can be used.`, `Google-Play-Services-Cronet-Provider is unavailable.`. This is because the Reclaim InApp SDK depends on cronet for making http requests.

To fix this, you need to use embedded cronet in your android app by adding the following dependency in your build.gradle dependencies block: 

```gradle
dependencies {
    // ... other dependencies (not shown for brevity)
    // Use embedded cronet
    implementation("org.chromium.net:cronet-embedded:143.7445.0")
}
```

Use **143.7445.0 or newer**. Do not downgrade this to a 141.x release: in 141 the `cronet-embedded`, `cronet-shared`, and `cronet-common` artifacts all declare the same `org.chromium.net` manifest namespace, which fails the build on AGP 9 (see the next section). 143.7445.0 gives each artifact its own namespace.

### Duplicate namespace 'org.chromium.net' on AGP 9

On AGP 9 you may see `:app:processDebugMainManifest` fail with:

```
Namespace 'org.chromium.net' is used in multiple modules and/or libraries:
org.chromium.net:cronet-api:141.7340.3, org.chromium.net:cronet-shared:141.7340.3.
Please ensure that all modules and libraries have a unique namespace.
```

Cronet 141 split `cronet-shared` out of `cronet-api` but shipped both AARs with the same `org.chromium.net` manifest namespace. AGP derives a library's namespace from that attribute, so two libraries end up claiming one namespace and the manifest merger's uniqueness check rejects it. Cronet fixed this in 143.7445.0.

The SDK constrains Cronet to 143.7445.0 from version 0.43.0 onward, so upgrading `@reclaimprotocol/inapp-rn-sdk` is the preferred fix. If you are pinned to an older version, add the same constraint in your app's `build.gradle`:

```gradle
dependencies {
    constraints {
        implementation("org.chromium.net:cronet-api:143.7445.0")
        implementation("org.chromium.net:cronet-shared:143.7445.0")
    }
}
```

Prefer this over `android.uniquePackageNames=false` in `gradle.properties`. That flag only downgrades the check to a warning, and AGP 10.0 stops honouring it.

### iOS build issues

The Reclaim iOS SDK is a Swift package. `pod install` adds it to your Pods
project, and adds a `[Reclaim] Embed Swift Package Frameworks` build phase to
your app target to embed the SDK's frameworks. You don't need to add the SDK to
your `Podfile`.

- If Xcode fails to resolve the `reclaim-inapp-ios-sdk` package, or still uses
  an old SDK version, choose **File > Packages > Reset Package Caches** in Xcode,
  then build again.
- If your app crashes at launch with `Library not loaded: @rpath/Flutter.framework`,
  run `pod install` again so that it adds the embed build phase.
- Remove any `pod 'ReclaimInAppSdk'` line from your `Podfile`. CocoaPods trunk is
  read-only, so the pod no longer receives updates.
