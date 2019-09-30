class AppUtils {
	static getAppMetaTags() {
		const tags = [
			'<meta name="twitter:card" content="app" />',
			'<meta name="twitter:site" content="@Headout_App" />',
			'<meta name="twitter:description" content="Headout Inc. is an on-demand mobile concierge service that helps travelers and natives to discover and book tours, local experiences and various other activities on the go." />', // eslint-disable-line max-len,
			'<meta name="twitter:app:id:iphone" content="899327000" />',
			'<meta name="twitter:app:id:ipad" content="899327000" />',
			'<meta name="twitter:app:id:googleplay" content="com.tourlandish.chronos" />',
		];
		return tags.reduce((tag, allTags) => `${allTags} \n ${tag}`, '');
	}
}

export default AppUtils;
