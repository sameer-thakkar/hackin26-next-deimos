import { DEVICE_TYPE } from 'Constants/constants';

import PlatformUtils from './platformUtils';

const MOBILE_UA =
	'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const DESKTOP_UA =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

describe('PlatformUtils.cdnDetectDevice', () => {
	afterEach(() => {
		PlatformUtils.ua = null;
		PlatformUtils.resetDeviceCache();
	});

	it('does not reuse a previous mobile UA for server requests without UA headers', () => {
		expect(
			PlatformUtils.cdnDetectDevice({
				headers: { 'user-agent': MOBILE_UA },
			}),
		).toBe(DEVICE_TYPE.MOBILE);

		expect(PlatformUtils.cdnDetectDevice({ headers: {} })).toBe(
			DEVICE_TYPE.DESKTOP,
		);
	});

	it('detects desktop from the current request UA', () => {
		expect(
			PlatformUtils.cdnDetectDevice({
				headers: { 'user-agent': DESKTOP_UA },
			}),
		).toBe(DEVICE_TYPE.DESKTOP);
	});
});
