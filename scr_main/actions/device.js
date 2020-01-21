export const deviceActions = {
	SET_USER_AGENT: 'SET_USER_AGENT',
};

export const setUserAgent = ({ userAgent, host }) => ({
	userAgent,
	host,
	type: deviceActions.SET_USER_AGENT,
});
