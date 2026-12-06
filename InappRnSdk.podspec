require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

# React Native's `spm_dependency` links the Reclaim iOS SDK's Swift package into
# this pod. The SDK's frameworks (Flutter, App, and others) are dynamic, but
# Xcode only embeds a package's frameworks in an app target that depends on the
# package itself, and adding the package to the app target would link the SDK
# twice. So after React Native adds the package (`react_native_post_install`),
# this adds a build phase to each app target that uses InappRnSdk. The phase
# embeds and signs the package's dynamic frameworks, as CocoaPods does for pod
# frameworks.
unless defined?(ReclaimInAppSdkEmbedFrameworks)
  module ReclaimInAppSdkEmbedFrameworks
    PHASE_NAME = "[Reclaim] Embed Swift Package Frameworks"
    SCRIPT = <<~'SH'
      # Added by InappRnSdk.podspec on `pod install`. Embeds the dynamic
      # frameworks of the Reclaim iOS SDK Swift package. Some aren't linked but
      # loaded at runtime (App.framework, Dart native assets), so this embeds
      # every framework of the package's binary targets.
      set -euo pipefail

      destination="${TARGET_BUILD_DIR}/${FRAMEWORKS_FOLDER_PATH}"
      artifacts="${BUILD_DIR%/Build/*}/SourcePackages/artifacts/reclaim-inapp-ios-sdk"
      mkdir -p "$destination"

      for source in "${BUILT_PRODUCTS_DIR}"/*.framework; do
        [ -d "$source" ] || continue
        name="$(basename "$source" .framework)"
        # Xcode copies Swift package binary targets to the top of the build
        # products; CocoaPods builds and embeds its frameworks separately. If
        # the package's artifacts aren't in the default location, embed every
        # framework there.
        if [ -d "$artifacts" ] && [ -z "$(find "$artifacts" -maxdepth 2 -name "${name}.xcframework" -print -quit)" ]; then
          continue
        fi
        # Static frameworks are linked into the app and aren't embedded.
        file -b "${source}/${name}" | grep -q "dynamically linked shared library" || continue

        echo "Embedding ${name}.framework"
        rsync -a --delete --exclude Headers --exclude PrivateHeaders --exclude Modules "${source}/" "${destination}/${name}.framework/"
        if [ "${CODE_SIGNING_ALLOWED:-NO}" = "YES" ] && [ -n "${EXPANDED_CODE_SIGN_IDENTITY:-}" ]; then
          codesign --force --sign "$EXPANDED_CODE_SIGN_IDENTITY" ${OTHER_CODE_SIGN_FLAGS:-} --preserve-metadata=identifier,entitlements "${destination}/${name}.framework"
        fi
      done

      # Xcode processes the package's xcframeworks for both the package and the
      # InappRnSdk pod, which builds into its own directory, and records each
      # xcframework's signature in both places. Archiving copies every record
      # into the archive's Signatures folder and fails on the second one ("an
      # item with the same name already exists"), so keep only the package's.
      for signature in "${BUILT_PRODUCTS_DIR}"/InappRnSdk/*.xcframework-*.signature; do
        [ -f "$signature" ] || continue
        if [ -f "${BUILT_PRODUCTS_DIR}/$(basename "$signature")" ]; then
          rm -f "$signature"
        fi
      done
    SH

    def apply_on_post_install(installer)
      super
      ReclaimInAppSdkEmbedFrameworks.add_build_phase(installer)
    end

    def self.add_build_phase(installer)
      installer.aggregate_targets.each do |aggregate_target|
        next unless aggregate_target.pod_targets.any? { |pod_target| pod_target.name == "InappRnSdk" }

        project = aggregate_target.user_project
        aggregate_target.user_targets.each do |target|
          phase = target.shell_script_build_phases.find { |p| p.name == PHASE_NAME }
          unless phase
            Pod::UI.puts "[Reclaim] Adding #{PHASE_NAME} build phase to #{target.name}"
            phase = target.new_shell_script_build_phase(PHASE_NAME)
          end
          phase.shell_path = "/bin/bash"
          phase.shell_script = SCRIPT
          phase.always_out_of_date = "1"
          # Run after the app is linked and CocoaPods embeds its frameworks.
          target.build_phases.move(phase, target.build_phases.count - 1)
        end
        project.save
      end
    end
  end

  SPMManager.prepend(ReclaimInAppSdkEmbedFrameworks) if defined?(SPMManager)
end

Pod::Spec.new do |s|
  s.name         = "InappRnSdk"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :git => "https://github.com/reclaimprotocol/reclaim-inapp-reactnative-sdk.git", :tag => "#{s.version}" }

  s.source_files = "ios/**/*.{h,m,mm,swift,cpp}"
  s.private_header_files = "ios/**/*.h"

  # The Reclaim iOS SDK is distributed only as a Swift package: CocoaPods trunk
  # is read-only. React Native 0.75 and newer can add Swift package dependencies
  # to a pod.
  unless defined?(spm_dependency) && defined?(SPMManager)
    raise "InappRnSdk requires React Native 0.75 or newer to install the Reclaim iOS SDK with Swift Package Manager."
  end
  spm_dependency(s,
    url: "https://github.com/reclaimprotocol/reclaim-inapp-ios-sdk.git",
    requirement: { kind: "upToNextMinorVersion", minimumVersion: "0.46.1" },
    products: ["ReclaimInAppSdk"]
  )

  install_modules_dependencies(s)
end
