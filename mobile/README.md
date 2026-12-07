# REC And STEP phone app

This is the iPhone and Android app. It opens https://rec-step-hub.netlify.app, so families still use the site password and the editor code stays on the website.

The app name is **REC And STEP**. The store id is `com.recandstep.hub`.

## Google Play

1. Create a [Google Play Console](https://play.google.com/console) account. Google charges a one-time fee.
2. On a computer with Android Studio, open `mobile/android`.
3. Use **Build > Generate Signed App Bundle** and create a new upload key. Keep that key. You cannot replace it later.
4. In Play Console, create the app and upload the `.aab` file.
5. Add the store listing, screenshots, and a privacy policy, then send it for review.

## App Store

1. Join the [Apple Developer Program](https://developer.apple.com/programs/). Apple charges a yearly fee, and the upload has to be done on a Mac.
2. Open `mobile/ios/App/App.xcodeproj` in Xcode.
3. Set your team on the App target, then **Product > Archive**.
4. Upload with the Organizer, then finish the listing in App Store Connect.

Apple sometimes rejects an app that only shows a website. If that happens, the review note will say what native feature they want added.
