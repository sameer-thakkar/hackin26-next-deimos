import { DEVICE_TYPE } from 'Constants/constants';
import PlatformUtils from 'Utils/platformUtils';

const deviceTypeFromRequest = req => {
	if (req.headers['cloudfront-is-mobile-viewer'] === 'true') {
		PlatformUtils.ua =
			'Mozilla/5.0 (iPhone; CPU iPhone OS 11_0 like Mac OS X) AppleWebKit/604.1.38 (KHTML, like Gecko) Version/11.0 Mobile/15A372 Safari/604.1';
		return DEVICE_TYPE.MOBILE;
	}
	if (req.headers['cloudfront-is-desktop-viewer'] === 'true') {
		PlatformUtils.ua =
			'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/65.0.3325.181 Safari/537.36';
		return DEVICE_TYPE.DESKTOP;
	}
	return PlatformUtils.detectDevice(req.headers['user-agent']);
};

export default deviceTypeFromRequest;
