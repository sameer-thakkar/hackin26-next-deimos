import {
	getGTMKey,
	getGTMAuth,
	getGTMPreview,
	// getAmplitudeKey,
	getExternalGTMKey,
} from 'Utils/keyUtils';

import {
	// initializeAmplitude,
	initializeGTM,
} from 'Server/initializeTrackingScripts';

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
			{/* {initializeAmplitude(getAmplitudeKey())} */}
		</>
	);
};

export default Analytics;
