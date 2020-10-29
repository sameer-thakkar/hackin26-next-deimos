import React from 'react';
import {
	getGTMKey,
	getGTMAuth,
	getGTMPreview,
	getExternalGTMKey,
} from 'Utils/keyUtils';
import { initializeGTM } from 'Server/initializeTrackingScripts';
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
