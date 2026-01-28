const {
  mergeContents,
} = require("@expo/config-plugins/build/utils/generateCode");
const dedent = require("dedent");
const {
  withAndroidManifest,
  withMainActivity,
  withGradleProperties,
} = require("expo/config-plugins");

const withPip = (_config) => {
  _config = withAndroidManifest(_config, async (config) => {
    const activity = config.modResults.manifest.application
      .at(0)
      .activity.at(0);
    activity.$["android:supportsPictureInPicture"] = "true";
    activity.$["android:resizeableActivity"] = "true";
    activity.$["android:launchMode"] = "singleTask";
    const configChanges = activity.$["android:configChanges"] || "";
    if (!configChanges.includes("screenSize")) {
      activity.$["android:configChanges"] = `${configChanges}|screenSize`;
    }
    if (!configChanges.includes("smallestScreenSize")) {
      activity.$["android:configChanges"] =
        `${configChanges}|smallestScreenSize`;
    }
    return config;
  });

  _config = withMainActivity(_config, async (config) => {
    const resultImports = mergeContents({
      tag: "pip-imports",
      src: config.modResults.contents,
      newSrc: dedent`
        import android.content.Intent;
        import android.content.res.Configuration;
      `,
      anchor: /class MainActivity : ReactActivity/,
      offset: -1,
      comment: "//",
    });
    config.modResults.contents = resultImports.contents;

    const resultMethods = mergeContents({
      tag: "pip-methods",
      src: config.modResults.contents,
      newSrc: dedent`
        override fun onUserLeaveHint() {
          // Notify the app is backgrounded in case the user taps home or back, and
          // the app needs to transition to PiP automatically.
          this.sendBroadcast(Intent("onUserLeaveHint"))
          super.onUserLeaveHint()
        }

        override fun onPictureInPictureModeChanged(
            isInPictureInPictureMode: Boolean,
            newConfig: Configuration
        ) {
            // Notify that the app is changing its picture-in-picture mode.
            super.onPictureInPictureModeChanged(isInPictureInPictureMode, newConfig)
            val intent = Intent("onPictureInPictureModeChanged")
            intent.putExtra("isInPictureInPictureMode", isInPictureInPictureMode)
            this.sendBroadcast(intent)
        }

        override fun onPictureInPictureModeChanged(isInPictureInPictureMode: Boolean) {
            // Android 12+ / 13+ deprecates the Configuration overload and may call this overload instead.
            // We must broadcast here as well so native PiP exit is propagated to THEO.
            super.onPictureInPictureModeChanged(isInPictureInPictureMode)
            val intent = Intent("onPictureInPictureModeChanged")
            intent.putExtra("isInPictureInPictureMode", isInPictureInPictureMode)
            this.sendBroadcast(intent)
        }
      `,
      anchor: /super.onCreate/,
      offset: 2,
      comment: "//",
    });
    config.modResults.contents = resultMethods.contents;
    return config;
  });

  _config = withGradleProperties(_config, async (config) => {
    config.modResults.push(
      {
        type: "property",
        key: "THEOplayer_reparent_on_fullscreen",
        value: "true",
      },
      {
        type: "property",
        key: "THEOplayer_reparent_on_PiP",
        value: "true",
      },
    );

    return config;
  });

  return _config;
};

module.exports = withPip;
