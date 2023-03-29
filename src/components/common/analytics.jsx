import React from 'react';

import { initializeGTM } from 'Server/initializeTrackingScripts';

import {
	getExternalGTMKey,
	getGTMAuth,
	getGTMKey,
	getGTMPreview,
} from 'Utils/keyUtils';

import { DEVICE_TYPE } from 'Constants/constants';

const Analytics = ({ host }) => {
	const externalGTMKey = getExternalGTMKey(host);
	return (
		<>
			{initializeGTM(
				getGTMKey(DEVICE_TYPE.COMMON, host),
				getGTMAuth(host),
				getGTMPreview(host),
			)}
			{externalGTMKey ? initializeGTM(externalGTMKey) : null}
		</>
	);
};

export default Analytics;
