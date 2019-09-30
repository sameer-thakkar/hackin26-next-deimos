import KeyUtils from './keyUtils';
import EnvUtils from './envUtils';

export const reloadFbSDK = () => {
	if (window.FB) {
		window.FB.init({
			version: 'v2.6',
			appId: KeyUtils.getFBAppId(),
			xfbml: true,
		});
	}
};

export const getFBAppSecret = () => {
	if (EnvUtils.isProductionEnvironment()) {
		return 'bce86d7c027b811a566b5d0d766a2ecd';
	} else if (EnvUtils.isTestingEnvironment()) {
		return 'f3b15b4a6b4cd1b2b7e2926701d53add';
	}
	return 'b7b04aee718918c78b108acdaeead3d8';
};

export const getFBPageAccessToken = () => {
	/* eslint-disable max-len */
	if (EnvUtils.isProductionEnvironment()) {
		return 'EAAHUAGL1R38BAMCESR3uk3b4X6jBN70cCuZBYC5tGnWHo0VeLP5WgVsW3VXzZAdnQeCYZAGZAScuxwiPZAKI7cRopOtf1gNEfg0vWZARgriKCezrrZC3EiWPiM6QKAbpxlS6604XFr8sBEVS1FY7bZASjq9rkYyFBl7DosMMDddRmmXh7eGzNd3q';
	} else if (EnvUtils.isTestingEnvironment()) {
		return 'EAACDEO48wEIBAEIJAE0bfiGmRVdYkZCWLARRfD4xMFJ3oDBMNUwViFWZBIv3QfFExjDLuYku27z0jWV9FUDxibCuvsUv68HQa2tHhp8OPHv4ETM8ub7UFKnvdSh6CoLMZCeo77A1GBXA9a7InC27j6ZBaXqJyo3aGnwtcc9l7UYiBqJ0LGwh';
	}
	return 'EAACDEO48wEIBAEIJAE0bfiGmRVdYkZCWLARRfD4xMFJ3oDBMNUwViFWZBIv3QfFExjDLuYku27z0jWV9FUDxibCuvsUv68HQa2tHhp8OPHv4ETM8ub7UFKnvdSh6CoLMZCeo77A1GBXA9a7InC27j6ZBaXqJyo3aGnwtcc9l7UYiBqJ0LGwh';
	/* eslint-enable max-len */
};

export const getValidationToken = () => 'unable-to-verify';
