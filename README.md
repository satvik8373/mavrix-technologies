# Mavrix Technologies

This standalone site uses static HTML, CSS, JavaScript and local media. It does not require the older Mavrix website.

## Preview and publish

Run `npm start` in this directory and open http://127.0.0.1:4183/. For hosting, publish the contents of this folder to a static host, retaining the card, media and vendor directories. No build step is needed. The card also has a standalone page at /card/. Use a local server for the editable files so that the browser can play the video and its captions.

## Edit

- index.html contains the navigation, work, services, bio, links and contact information.
- studio.css controls typography, the cream and graphite palette, the lime accent and responsive layouts.
- sculpture.js creates the 3D mark from the supplied outline. The local WebP fallback appears when WebGL is unavailable. motion.js coordinates the GSAP ScrollTrigger scenes and Lenis. Native touch scrolling is enabled.
- studio.js controls the menu, clock, contact card and keyboard navigation. The Studio illustration opens media/Mavrix.mp4 on demand. demos.js runs the product previews.
- card/ contains the interactive card, exact front and back art, varnish mask and Satvik-Patel.vcf. Update the artwork and contact file together if details change.

## Content and interactions

The four product sections are illustrative previews. The Mavrixfy and SubTrack AI phones show product screens. BioLinks adapts Ocean Haven and Retro LCD into a theme preview. Meflix uses its own wordmark with a custom remote and sample tiles. No account, playback or real financial data is involved.

Phone and email links use the visitor's device. A demo request opens an email draft. The portfolio, Google Play and social links require internet access. Contact information is visible to anyone you share the site with.

## Project sources

- Mavrix Technologies print artwork, original app images and contact details.
- Mavrixfy mobile library, history, downloads, playlist import, queue and equalizer routes. Product listing https://play.google.com/store/apps/details?id=com.mavrixfy.app
- SubTrack AI product website, reminder and invoice documentation. Product listing https://play.google.com/store/apps/details?id=com.subtrackapp.android
- BioLinks editor architecture, Ocean Haven art and Retro LCD theme configuration.
- Meflix browsing and Apple TV navigation documentation and the project's wordmark.
- Satvik's portfolio project for developer, technology and contact information.

## Libraries

The site ships with GSAP 3.15.1 and ScrollTrigger from GreenSock (https://gsap.com/standard-license) and Lenis 1.3.32 (see vendor/lenis-LICENSE.txt). Questrial license is in media/. The site's existing Grotesk font is also used.

## Design references

- [Trionn](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) studies how a signature object responds to movement. The Mavrix mark uses custom geometry and a WebGL shader.
- [Emotion Agency](https://tympanus.net/codrops/2026/12/18/emotion-agency/) describes building a continuous environment. Here, the printed line motif connects the hero, services, film and footer.
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) drives the camera, page transitions and product artwork. Visitors can scroll normally and opt out through the reduced motion setting.

The 42-second narrated company introduction includes English captions. The studio artwork is an illustration. No personal portrait is included in this version.
