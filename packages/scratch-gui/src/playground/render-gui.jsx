import React from 'react';
import ReactDomClient from 'react-dom/client';
import {compose} from 'redux';

import AppStateHOC from '../lib/app-state-hoc.jsx';
import GUI from '../containers/gui.jsx';
import HashParserHOC from '../lib/hash-parser-hoc.jsx';
import log from '../lib/log.js';
import {PLATFORM} from '../lib/platform.js';

// School portal: projects are served next to the editor as `<portal>/p/kadai/<ID>` (sb3 files).
// Resolved relative to this page so the portal also works when hosted under a sub-path.
const projectHost = new URL('../p/kadai', window.location.href).href;

// School portal branding and navigation. These files belong to the portal, so the site name/logo
// can change without rebuilding the editor.
const portalLogo = new URL('../site/logo.svg', window.location.href).href;

const onClickLogo = () => {
    window.location = new URL('../', window.location.href).href;
};

// The About page lists the licenses and links to this modified editor's source code (AGPL-3.0).
const onClickAbout = () => {
    window.open(new URL('../about/', window.location.href).href, '_blank');
};

// School portal: the portal passes the lesson title as `?title=...` so the project title (and the
// filename used by "Save to your computer") is the lesson name instead of "Scratch Project".
const portalProjectTitle = (() => {
    const title = (new URLSearchParams(window.location.search).get('title') || '').trim();
    return title ? title.slice(0, 100) : undefined; // eslint-disable-line no-undefined
})();

const handleTelemetryModalCancel = () => {
    log('User canceled telemetry modal');
};

const handleTelemetryModalOptIn = () => {
    log('User opted into telemetry');
};

const handleTelemetryModalOptOut = () => {
    log('User opted out of telemetry');
};

/*
 * Render the GUI playground. This is a separate function because importing anything
 * that instantiates the VM causes unsupported browsers to crash
 * {object} appTarget - the DOM element to render to
 */
export default appTarget => {
    GUI.setAppElement(appTarget);

    // note that redux's 'compose' function is just being used as a general utility to make
    // the hierarchy of HOC constructor calls clearer here; it has nothing to do with redux's
    // ability to compose reducers.
    const WrappedGui = compose(
        AppStateHOC,
        HashParserHOC
    )(GUI);

    // TODO a hack for testing the backpack, allow backpack host to be set by url param
    const backpackHostMatches = window.location.href.match(/[?&]backpack_host=([^&]*)&?/);
    const backpackHost = backpackHostMatches ? backpackHostMatches[1] : null;

    const scratchDesktopMatches = window.location.href.match(/[?&]isScratchDesktop=([^&]+)/);
    let simulateScratchDesktop;
    if (scratchDesktopMatches) {
        try {
            // parse 'true' into `true`, 'false' into `false`, etc.
            simulateScratchDesktop = JSON.parse(scratchDesktopMatches[1]);
        } catch {
            // it's not JSON so just use the string
            // note that a typo like "falsy" will be treated as true
            simulateScratchDesktop = scratchDesktopMatches[1];
        }
    }

    if (process.env.NODE_ENV === 'production' && typeof window === 'object') {
        // Warn before navigating away
        window.onbeforeunload = () => true;
    }

    const root = ReactDomClient.createRoot(appTarget);

    root.render(
        // important: this is checking whether `simulateScratchDesktop` is truthy, not just defined!
        simulateScratchDesktop ?
            <WrappedGui
                canEditTitle
                platform={PLATFORM.DESKTOP}
                showTelemetryModal
                canSave={false}
                onTelemetryModalCancel={handleTelemetryModalCancel}
                onTelemetryModalOptIn={handleTelemetryModalOptIn}
                onTelemetryModalOptOut={handleTelemetryModalOptOut}
            /> :
            <WrappedGui
                canEditTitle
                backpackHost={backpackHost}
                canSave={false}
                logo={portalLogo}
                projectHost={projectHost}
                projectTitle={portalProjectTitle}
                onClickAbout={onClickAbout}
                onClickLogo={onClickLogo}
            />
    );
};
