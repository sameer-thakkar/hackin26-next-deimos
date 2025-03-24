export const deviceActions = {
	SET_USER_AGENT: 'SET_USER_AGENT',
	SET_HOST: 'SET_HOST',
	SET_CLOUDFRONT_COUNTRY: 'SET_CLOUDFRONT_COUNTRY',
};

export const setUserAgent = ({
	userAgent,
	host,
	deviceType,
	countryCode,
	isUABot,
	channel,
}: any) => ({
	deviceType,
	userAgent,
	host,
	countryCode,
	isUABot,
	channel,
	type: deviceActions.SET_USER_AGENT,
});

export const setCloudFrontCountry = (cloudFrontCountry: string) => ({
	cloudFrontCountry,
	type: deviceActions.SET_CLOUDFRONT_COUNTRY,
});
