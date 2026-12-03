/* =========================================================
   analytics-config.js: the ONLY file to edit to switch tracking on. analytics.js reads it.
   Leave an ID empty ('') and that tool is not loaded at all (no request, no cookie).
   Where to find the IDs:
     ga4        Google Analytics > Admin > Data streams > your web stream > "Measurement ID"      looks like G-ABCD123456
     metaPixel  Meta Events Manager > Data sources > your Pixel > the number under its name       digits only
     googleAds  Google Ads > Tools > Conversions: the "Conversion ID" of the tag                  looks like AW-123456789
     googleAdsPurchaseLabel  the same page, the purchase conversion's label, written                AW-123456789/AbCdEfGhIj
     clarity    Microsoft Clarity > Settings > Setup: the project id (optional, free heatmaps)     about 10 letters and digits
   Tracking only runs on the hosts in `hosts` (the real shop), so the Vercel preview, localhost and Shopify preview links never pollute the numbers.
   To test on another address, open it once with ?mm_analytics=on (turns on, with a console log), ?mm_analytics=off to stop.
   ========================================================= */
window.MM_ANALYTICS = {
  ga4: 'GT-MBNSK7PH',   // the Google tag of the old Site Kit setup (it reports into the same Google Analytics property); a G-XXXXXXXXXX Measurement ID works here too
  metaPixel: '1338024204934401',   // the Meta Pixel the old website used
  googleAds: 'AW-18359696540',   // Google Ads account tag of the old Google for WooCommerce setup
  googleAdsPurchaseLabel: '',
  clarity: '',
  currency: 'INR',
  hosts: ['magicmeals.shop', 'www.magicmeals.shop']
};
