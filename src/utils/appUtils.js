class AppUtils {
	static getAppMetaTags() {
		let tags = [];
		tags.push({
			name: 'twitter:card',
			content: 'app',
		});
		tags.push({
			name: 'twitter:site',
			content: '@headout',
		});
		tags.push({
			name: 'twitter:description',
			content:
				'Headout Inc. is an on-demand mobile concierge service that helps travelers and natives to discover and book tours, local experiences and various other activities on the go.', // eslint-disable-line max-len,
		});
		tags.push({
			name: 'twitter:app:id:iphone',
			content: '899327000',
		});
		tags.push({
			name: 'twitter:app:id:googleplay',
			content: 'com.tourlandish.chronos',
		});
		tags.push({
			name: 'twitter:app:id:ipad',
			content: '899327000',
		});
		return tags;
	}
}

export default AppUtils;
