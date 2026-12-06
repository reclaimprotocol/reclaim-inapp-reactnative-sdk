## 0.46.1

* Update protocol library with post quantum cryptography support.
* Update build.reclaimprotocol.org support.
* Fix the first verification after app start failing with `LateInitializationError`.
* Build the iOS frameworks with Swift Package Manager (`flutter build swift-package`) instead
  of CocoaPods, whose trunk is now read-only. Plugins now ship inside a single dynamic
  `FlutterPluginRegistrant.xcframework` instead of one xcframework per plugin.
* Stop publishing the iOS SDK to CocoaPods trunk. The iOS SDK is distributed with Swift Package
  Manager only.
* Build the Android SDK for Kotlin 2.2, so apps on Kotlin 2.1 and 2.2 (React Native 0.81 and newer)
  no longer fail with "Module was compiled with an incompatible version of Kotlin".
* Fix iOS archives failing with "an item with the same name already exists" for the SDK's
  xcframework signatures.
* Document Reclaim Builder as the way to start verifications (`startVerificationFromUrl` and
  `startVerificationFromJson`); App ID and App Secret are now the legacy setup.
* Update `samples/example_new_arch` to React Native 0.88 with the UIScene life cycle, which iOS 27
  requires, and make the samples Builder-only.
* Update `@react-native-community/cli` to 20.2.0, so `run-ios` finds the Simulator in Xcode 27.

## 0.43.0

* Downgrade secure storage and permission handler to support older versions of android compile sdk requirement
* Build Android AARs against compileSdk 36 instead of 37, so published artifacts declare
  `minCompileSdk=36`. Compiling against API 37 requires AGP 9.1.1+, which no stable React
  Native release supports, making 0.42.0/0.42.1 unusable in React Native host apps.
* Pin `flutter_secure_storage` to <11 and `permission_handler` to <13; their latest majors
  build at compileSdk 37 and were forcing the AAR metadata above 36.
* Fail the Android build if any published AAR declares a `minCompileSdk` above the configured
  `COMPILE_SDK`.
* Constrain `org.chromium.net:cronet-api` and `cronet-shared` to 143.7445.0. Cronet 141 split
  `cronet-shared` out of `cronet-api` but shipped both AARs with the same `org.chromium.net`
  manifest namespace, so AGP 9 hosts failed `:app:processDebugMainManifest` with "Namespace
  'org.chromium.net' is used in multiple modules and/or libraries". 143 gives each artifact its
  own namespace, so consumers do not need `android.uniquePackageNames=false`.

## 0.42.2

* Fix LogEntry.metadata's spelling

## 0.42.1

* Upgrade flutter dependencies
* Fix fallback for CDP
* Update tee operator library

## 0.40.0

* Add API to enable metadata logging
* Add logging of session events
* Add API to change level
* Fix sanitization of url logs
* Add missing overrides for logLevel and metadata logging

## 0.39.0

* Add routerUrl in TeeUrls with updated reclaim protocol operator library
* Add fallback to HAWKEYE when injection type is CDP or something unknown
* Add attestor authentication support for tee mode
* Add USER_INTERACTED and USER_TYPED in Session status
* Add authRequest in options of request when executing a request
* Fix iOS TestFlight/App Store crash (`dlsym ... symbol not found` for `reclaim_get_version` and other native symbols) by shipping the native library as its own dynamic framework via Dart native assets (`DynamicLoadingBundled`) instead of statically linking it into the app executable
* iOS no longer requires consumers to set `STRIP_STYLE=non-global` on their Xcode targets — the native library is now stripped and codesigned independently of the consuming app's build settings
* Removed the iOS force-link shim (`reclaim_binding`/`EnforceBinding.swift`), no longer needed now that the native library isn't statically merged into the app

## 0.36.0

* Add witnesses list with tee attestation (alpha) for tee mode proofs
* Fix PII in some logs
* Update webview interaction
* Update native library

## 0.34.0

* Update [internal] analytics
* Improve performance and memory usage
* Update [internal] dependencies
* Update [internal] tests
* Update webview provider
* Fix an issue where some websites where not trusted to run in webview
* Add oprf-mpc support
* Avoid circuit initialization when using oprf-mpc
* Update operator SDK library
* Update login detection
* Add native network support for IOS
* Update login indicator event names
* Add privacy policy, terms of service and potential failure reasons from feature flags
* Sanitize diagnostic log buffer before upload — redact cookies, auth headers, tokens, JWTs, keys, secrets, proofs, request/response bodies, payloads, and emails (F-021)
* Fix upload bug where log entries were computed before size trimming
* Zero log buffer contents after successful upload (F-054)
* Add session token authentication for AI service endpoints (F-002)
* Add sessionToken to ClientSdkVerificationRequest
* Make sessionToken private in AiServiceClient
* Fix [INTERNAL] TEE service connection check log

## 0.29.0

* Add `ReclaimVerification.parseLog` to parse log entries
* Compile android library and verifier module with kotlin version 2.0.21
* Add proof submission events
* Update default TEEK & TEET URLs
* Add IS_RECLAIM_INAPPSDK in log events
* Add isInAppSdk in metadata when SessionManager.onProofSubmitted is called
* Update use of operator package
* Initialize algorithms after first page loading starts

## 0.25.1

* Make all fields in FeatureOverrides optional
* Fix `createSession` overrides

## 0.25.0

* Add options locale, and useTeeOperator when using `setVerificationOptions` method.
* Add option to use Reclaim's TEE+MPC Protocol for HTTP request claim verification & attestation.
* Mention locale in headers for requests sent to reclaim sdk backend.
* Add support for app links & deep links launch using `Reclaim.setAllowedAppLinks` API. This API can be used by provider user scripts.
* Share the exact error message from backend on errors in `ReclaimSessionExpiredException`.
* Add `Reclaim.updateUserAgent(userAgent:string)` API for updating user agent from provider user script.

## 0.24.1

* Add `addEventListener` for subscribing to `sessionIdentityUpdate` event.

## 0.24.0

* Fix use of capability access token
* Add OS & inapp sdk version to feature flag query
* Add interception options from feature flags
* Re-add rive compatibility for graphic in themes
* Add i18n support and initial en/es l10n
* Update theme to support hiding values shown for data shared
* Update theme to customize text on Verifier App's success screen
* Remove red color for status message on errors
* Update message shown on ReclaimVerificationNoActivityDetectedException

## 0.18.0

* Add log level to Log entry that's sent to logging service

## 0.17.0

* Add [WIP] dark theme support for app
* Update theme data to provide return to app text, terms & privacy policy urls
* Add support for custom verification flow theme for any reclaim devtool app
* Add a whitelist to automatically allow permissions for autoplay and protected media id when requested from webview
* Add `writeRedactionMode` in requestData for provider
* Skip and extend time for no activity error when try again is pressed
* Update loading screen messages
* Add [Breaking] `AI_PROOF_SUBMITTED` in a session status type when using overrides
* Add [Breaking] `metadata` to `ReclaimHostOverridesApi.updateSession` callback when using overrides

## 0.15.0

* Add interception of document with `pre` text in html document or the html document on DOMContentLoaded event when `disableRequestReplay` is true
* Fix an edge case where public data wasn't attached to proofs when updating public data after verification completes
* Add improvements to AI
* Fix reporting of no activity and verification requirement failure exceptions in session logs
* Add improvements to login detection when using AI
* Add support to follow redirects when parsing a url using `ClientSdkVerificationRequest.fromUrl`

## 0.12.0

* Add support to follow links when starting a session with startVerificationFromUrl
* Add support for optional response matches
* Move request matching to platform from webpage injections
* Add regex match support for http provider's requests
* Remove dependency of requestHash to prevent request matching to fail with accidental re-use of request hashes from devtools
* Add retries when loading fonts
* Update cryptography library dependencies
* Add subscribe and mapChangesStream to ObservableNotifier for firing an event on subscribe to prevent listeners from missing latest event
* Add 16kb memory page alignment support for android archive
* Upgrade android agp to 8.7.3
* Update java compatibility to version 11
* Update libgnarkprover compiled binaries with go 1.25
* Update libgnarkprover from github.com/reclaimprotocol/zk-symmetric-crypto revision af4bb82aba064350a96e87b9bfb5fc9777671459
* Fixes edge cases where initialization would get stuck
* Introduce AI flow: enables automated verification for providers with `verificationType` set to `AI`
* AI flow automatically guides users through verification steps and handles data extraction
* Add AI action controller to manage and coordinate AI-driven actions during the verification process
* Add AI flow coordinator widget to manage and coordinate AI flow
* Fix visibility of terms of service
* Add text with hyperlink when an error occurs to help users learn more about potential failures

## 0.10.13

* Add reasons on all android exception cases from verification error responses
* Fix webview re-initialization when initial attempt fails
* Update verification review screen UI
* Add handling of local client errors on attestor browser rpc message
* Fix permissions request dialog on permissions from android webview
* Fix url loading without trying app link from webview
* Add cookie `credentials` field in requests
* Fix verification review UI when oprf is enabled and real value is unavailable

## 0.10.11

* Update activity detection
* Reduce number of browser rpc clients used for value extraction and claim creation
* Lazy initialize browser rpc clients

## 0.10.10

* Update attestor client recovery
* Show a client error screen when no verification activity is detected for some time

## 0.10.9

* Replace old attestor clients before use
* Updates inapp module dependency to 0.10.9

## 0.10.8

* Update Hawkeye script
* Add login detection logging
* Fix unnecessary rebuilds of webview used for value extraction by path
* Updates inapp module dependency to 0.10.8

## 0.10.7

* Update retries during message handling for attestor browser rpc
* Handle android render process gone
* Rebuild browser rpc used for value extraction on receiving no response
* Updates inapp module dependency to 0.10.7

## 0.10.4

* Add a fix to prevent app from launching deeplinks in incognito
* Update readiness test for attestor 
* Fix fonts abrupt visual swap when required fonts are loaded
* Fix UI crash because of missing redaction

## 0.10.3

* Fix param key text overflow verification review
* Add liveliness checks of javascript calls sent to attestor webview
* Updates inapp module dependency to 0.10.3

## 0.10.2

* Add humanized summary of values shown in the verification review UI
* Add async lock around json & xml path evaluations to avoid rpc request deadlock
* Update user login interaction requirement detection
* Fix handling of requests where response selection either doesn't have match or redaction options
* Updates inapp module dependency to 0.10.2

## 0.10.1

* Add missing implementation on ios api from starting verification with json

## 0.10.0

* Bug fixes and performance improvements
* Add retries on timeout when creating claim creation request
* Throw unsupported warning for non 64 bit runtime platforms
* Add device logging id as a fallback device identifier
* Print logs to attached app debugging consoles when logs upload fails 
* Update exceptions cases
* Add check for 4xx errors when throwing ReclaimExpiredSessionException exception
* Fix attestor startup causing requests to get stuck by pre-initializing a separate single browser rpc client for json path and xpath evaluation
* Update copy for manual review, add feature flags for customizing manual review messages and prompt before manual review submission
* Updates inapp module dependency to 0.10.0

## 0.9.4-alpha.4

* Add support for expo android

## 0.9.2

* Fixing issues with incognito (regression)
* Fix manual verification
* Update verification review screen
* Fix hawkeye headers bug with a workaround
* Updates inapp module dependency to 0.9.2

## 0.9.1

* Updates inapp module dependency to 0.9.1

## 0.9.0

* Add resolvedVersion to fetch providers override
* Updates inapp module dependency to 0.9.0

## 0.8.3

* Updates inapp module dependency to 0.8.3
* Add support for versioned providers
* Update [BREAKING] session init handler for overrides
* Updates the UI with a verification review banner in the verification flow
* Remove [BREAKING] `acceptAiProviders`, and `webhookUrl` from ReclaimVerification Request

## 0.7.3

* Fix android verification
* Update android inapp module to 0.7.3

## 0.7.2

* Fix ios build failure caused by swift 6.1's formatting in Api.swift when using swift <6.1

## 0.7.1

* Fix ios build failure caused by a patch in module that broke api

## 0.7.0

* Updates inapp module dependency to 0.7.0

## 0.6.0

* Update claim creation updates UI
* Bug fixes and performance improvements
* Updates inapp module dependency to 0.6.0

## 0.3.1

* Remove exports `ReclaimVerificationApi` & `ReclaimVerificationApiType`. Any usage of `ReclaimVerificationApi`, or `ReclaimVerificationApiType` should be renamed to `ReclaimVerification`.

## 0.3.0

* Add setter for ReclaimVerificationOptions which can be used in ReclaimVerification.

## 0.2.1

* Updated breaking changes in the use of the v0.2.1 of module apis
* Add use of capability access token
* Add callback parameter to fetch provider information from the host app

## 0.1.7

* Replace getDouble with getNumber for better type safety for numbers in android library

## 0.1.6

* Fix null check exception and Double-Long conversion in android plugin code

## 0.1.5

* Updated types to include `ReclaimVerificationResponse` as the type for `ReclaimVerificationApi.Response`.
* Add `types` declaration in package.json.

## 0.1.4

* Example updates.
* Add documentation for overrides.

## 0.1.3

* Documentation updates.
* Changing published packages.

## 0.1.2

* Initial release with verification flow and overrides.
