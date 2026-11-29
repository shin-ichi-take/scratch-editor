import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import ReactDomClient from 'react-dom/client';
import {connect} from 'react-redux';
import {compose} from 'redux';

import Box from '../components/box/box.jsx';
import GUI from '../containers/gui.jsx';
import HashParserHOC from '../lib/hash-parser-hoc.jsx';
import AppStateHOC from '../lib/app-state-hoc.jsx';

import styles from './player.css';

// School portal: the player shows the finished version, served as `<portal>/p/kansei/<ID>` (sb3 files).
// Resolved relative to this page so the portal also works when hosted under a sub-path.
// The player never edits a project, so it does not warn before navigating away.
const projectHost = new URL('../p/kansei', window.location.href).href;

const Player = ({isPlayerOnly, projectId}) => (
    <Box className={classNames(isPlayerOnly ? styles.stageOnly : styles.editor)}>
        <GUI
            noBeforeUnloadHandler
            isPlayerOnly={isPlayerOnly}
            projectHost={projectHost}
            projectId={projectId}
        />
    </Box>
);

Player.propTypes = {
    isPlayerOnly: PropTypes.bool,
    projectId: PropTypes.string
};

const mapStateToProps = state => ({
    isPlayerOnly: state.scratchGui.mode.isPlayerOnly
});

const ConnectedPlayer = connect(
    mapStateToProps
)(Player);

// note that redux's 'compose' function is just being used as a general utility to make
// the hierarchy of HOC constructor calls clearer here; it has nothing to do with redux's
// ability to compose reducers.
const WrappedPlayer = compose(
    AppStateHOC,
    HashParserHOC
)(ConnectedPlayer);

const appTarget = document.createElement('div');
document.body.appendChild(appTarget);

const root = ReactDomClient.createRoot(appTarget);
// Start in full screen so the stage fills the window on Chromebooks and iPads.
root.render(<WrappedPlayer
    isFullScreen
    isPlayerOnly
/>);
