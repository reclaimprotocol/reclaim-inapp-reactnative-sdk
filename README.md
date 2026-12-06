# Reclaim InApp React Native SDK

## @reclaimprotocol/inapp-rn-sdk

[![Reclaim React Native SDK](https://img.shields.io/github/v/tag/reclaimprotocol/reclaim-inapp-reactnative-sdk.svg)](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk)
[![Documentation](https://img.shields.io/badge/read_the-docs-blue.svg)](https://docs.reclaimprotocol.org/inapp-sdks/react-native)
[![NPM Version](https://img.shields.io/npm/v/%40reclaimprotocol%2Finapp-rn-sdk.svg)](https://www.npmjs.com/package/@reclaimprotocol/inapp-rn-sdk)

This SDK allows you to integrate Reclaim's in-app verification process into your React Native application.

[Refer Reclaim Protocol's official documentation for React Native SDK](https://docs.reclaimprotocol.org/inapp-sdks/react-native)

## Prerequisites

- A backend that creates verification sessions with your organization secret
  (`RECLAIM_ORG_SECRET`) from [Reclaim Builder](https://build.reclaimprotocol.org).
  The secret stays on your backend; the app never needs it.
- The ID of the provider to verify.
- React Native 0.75 or later on iOS. The SDK installs the
  [Reclaim iOS SDK](https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk) with
  Swift Package Manager, which needs React Native 0.75 or later.

## Example

- See the [Reclaim Example - React Native](samples/example_new_arch/README.md) for a complete example of how to use the SDK in a React Native application.
- See the [Reclaim Example - React Native Expo](samples/example_expo/README.md) for a complete example of how to use the SDK in a React Native Expo application.

## Installation

Choose the appropriate installation guide based on your project setup:

**For React Native projects without Expo:**
📖 [Installation Guide for React Native (No Framework)](documentation/install-no-framework.md)

**For React Native Expo projects:**
📖 [Installation Guide for React Native Expo](documentation/install-expo.md)

## Usage

Your backend creates a verification session, and your app opens the session's
`verificationUrl`. The app needs no app ID, app secret, or configuration.

### 1. Create the session on your backend

Create one session per verification, with `verificationClientUrl` set to the
in-app SDK's client, `https://build.reclaimprotocol.org/share/inapp-sdk`. Keep
your organization secret (`RECLAIM_ORG_SECRET`) on the backend; never ship it
in the app.

```bash
curl -X POST https://build.reclaimprotocol.org/verifications/sessions \
  -H "authorization: Bearer $RECLAIM_ORG_SECRET" \
  -H "content-type: application/json" \
  -d '{
    "providers": [{ "providerId": "<your-provider-id>" }],
    "context": { "userId": "abc" },
    "verificationClientUrl": "https://build.reclaimprotocol.org/share/inapp-sdk"
  }'
# → 201 { "id": "<sessionId>", "verificationUrl": "https://…?sessionId=<sessionId>&api=2", "status": "pending", … }
```

Or with the [`@reclaimprotocol/client`](https://www.npmjs.com/package/@reclaimprotocol/client)
package (Node.js):

```js
import { ReclaimVerification, VerificationClient } from '@reclaimprotocol/client'

const reclaim = ReclaimVerification.create({
  orgSecret: process.env.RECLAIM_ORG_SECRET,
})

const session = await reclaim.sessions.create({
  providers: [{ providerId: '<your-provider-id>' }],
  context: { userId: 'abc' },
  verificationClientUrl: VerificationClient.inAppSdk,
})
// Store session.id, then send session.verificationUrl to the app.
```

The session is bound to the Verification Client it was created for. If you
omit `verificationClientUrl`, Builder creates a Portal session, and the app's
requests fail with `403 x-reclaim-vc-id does not match this session`.

The verified result is delivered to your backend's callback subscription, not
returned by the app. Receive it with `reclaim.results.receive(...)` from the
same package.

### 2. Open it in the app

```js
import { ReclaimVerification } from '@reclaimprotocol/inapp-rn-sdk';

const reclaimVerification = new ReclaimVerification();

const verificationResult = await reclaimVerification.startVerificationFromUrl(verificationUrl);
// The claimant finished. Your backend receives the verified result.
```

Or, if your backend returns the session id instead of a link, pass it with
`api` set to `"2"` to `startVerificationFromJson`:

```js
const verificationResult = await reclaimVerification.startVerificationFromJson({
  api: '2',
  sessionId,
});
```

- `sessionId` is the `id` from the session-creation response.
- Add `diag: '1'` only if the session's `verificationUrl` contains `diag=1`.
- A Builder link or JSON without a `sessionId`, or a Builder request that
  fails, throws a `ReclaimVerificationException`. It never falls back to the
  legacy flow.

### Exception Handling

If the verification ends with an exception, the exception is thrown as a [ReclaimVerification.ReclaimVerificationException] object.

Following is an example of how to handle the exception using [error.type]:

```js
try {
  // ... start verification
} catch (error) {
  if (error instanceof ReclaimVerification.ReclaimVerificationException) {
    switch (error.type) {
      case ReclaimVerification.ExceptionType.Cancelled:
        Snackbar.show({
          text: 'Verification cancelled',
          duration: Snackbar.LENGTH_LONG,
        });
        break;
      case ReclaimVerification.ExceptionType.Dismissed:
        Snackbar.show({
          text: 'Verification dismissed',
          duration: Snackbar.LENGTH_LONG,
        });
        break;
      case ReclaimVerification.ExceptionType.SessionExpired:
        Snackbar.show({
          text: 'Verification session expired',
          duration: Snackbar.LENGTH_LONG,
        });
        break;
      case ReclaimVerification.ExceptionType.Failed:
      default:
        Snackbar.show({
          text: 'Verification failed',
          duration: Snackbar.LENGTH_LONG,
        });
    }
  } else {
    Snackbar.show({
      text: error instanceof Error ? error.message : 'An unknown verification error occurred',
      duration: Snackbar.LENGTH_LONG,
    });
  }
}
```

This error also contains `sessionId`, `reason`, and `innerError` that can be used to get more details about the occurred error.

```js
error.sessionId
error.reason
error.innerError
```

## Legacy: App ID and App Secret

Apps that integrated before Builder start verifications with an App ID and App
Secret from [Reclaim Devtools](https://dev.reclaimprotocol.org/explore). This
flow ships the App Secret inside the app. Use Builder for new integrations.

The steps are:

1. Import the `@reclaimprotocol/inapp-rn-sdk` package in your project file.

```js
import { ReclaimVerification } from '@reclaimprotocol/inapp-rn-sdk';
```

2. Initialize the `ReclaimVerification` class to create an instance.

```js
const reclaimVerification = new ReclaimVerification();
```

3. Start the verification flow by providing the app id, secret and provider id.

```js
const verificationResult = await reclaimVerification.startVerification({
    appId: config.REACT_APP_RECLAIM_APP_ID ?? '',
    secret: config.REACT_APP_RECLAIM_APP_SECRET ?? '',
    providerId: providerId,
});
```

The returned result is a [ReclaimVerification.Response] object. This object contains a response that has proofs, exception, and the sessionId if the verification is successful.

Errors are thrown as described in [Exception Handling](#exception-handling).

## Troubleshooting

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

### Compatibility Notice: expo-dev-client on iOS

Please be aware of a known incompatibility between ReclaimInAppSdk and the [`expo-dev-client`](https://www.npmjs.com/package/expo-dev-client) package on the iOS platform.

When both packages are present in your iOS application, critical network requests from ReclaimInAppSdk may fail with a request timeout error (i.e `Http failed. Checking if we can retry..\nNSErrorClientException: The request timed out.`).

Our team is investigating this issue to find a solution. In the meantime, we recommend temporarily removing expo-dev-client from your project when you need to test or use ReclaimInAppSdk functionality on iOS.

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

### Build failures for iOS in 0.7.x

- An accidental breaking change may cause 0.7.0, 0.7.1, 0.7.2 to fail with build failures for Android and iOS. Update 0.7.3 fixes this issue.

## Migration

- Migration steps for [Swift Package Manager on iOS](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#swift-package-manager-on-ios)
- Migration steps for [0.15.0](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#0150)
- Migration steps for [0.12.0](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#0120)
- Migration steps for [0.10.11](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#01011)
- Migration steps for [0.9.2](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#092)
- Migration steps for [0.9.1](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#091)
- Migration steps for [0.9.0](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#090)
- Migration steps for [0.8.3](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#083)
- Migration steps for [0.7.3](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#073)
- Migration steps for [0.6.0](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#060)
- Migration steps for [0.3.1](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#031)
- Migration steps for [0.3.0](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#030)
- Migration steps for [0.2.1](https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk/blob/main/documentation/migration.md#021)

## Advanced Usage

### Overriding SDK Config

```js
// Advanced Usage: Use ReclaimVerification.setOverrides for overriding sdk
reclaimVerification.setOverrides({
  appInfo: {
    appName: "Overriden Example",
    appImageUrl: "https://placehold.co/400x400/png"
  }
  // .. other overrides
})
```

## Contributing

See the [contributing guide](CONTRIBUTING.md) to learn how to contribute to the repository and the development workflow.

## License

MIT
