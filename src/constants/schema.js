import UrlUtils from 'Utils/urlUtils';
import { HEADOUT_SUPPORT_LINE } from 'Constants/constants';

const schemaMetaData = [
	{
		'@context': 'http://www.schema.org',
		'@type': 'Organization',
		name: 'Headout',
		url: UrlUtils.getBaseUrl(),
		logo:
			'https://cdn-s3.headout.com/assets/images/logos/headout-zeppelin-pink-bkg-512x512.png',
		image:
			'https://cdn-s3.headout.com/assets/images/logos/headout-zeppelin-pink-bkg-512x512.png',
		description:
			'Headout Inc. is an on-demand mobile concierge service that helps travelers and natives to discover and book tours, local experiences and various other activities on the go.', // eslint-disable-line
		address: {
			'@type': 'PostalAddress',
			streetAddress: '349 5th Avenue',
			addressLocality: 'New York City',
			addressRegion: 'NY',
			postalCode: '10016',
			addressCountry: 'USA',
		},
		contactPoint: {
			'@type': 'ContactPoint',
			telephone: HEADOUT_SUPPORT_LINE,
			contactType: 'customer service',
		},
		sameAs: [
			'https://www.wikidata.org/wiki/Q24884318',
			'https://twitter.com/headout_app',
			'https://www.facebook.com/headoutapp',
			'https://www.pinterest.com/headoutapp/',
			'https://www.instagram.com/headoutApp/',
			'https://in.linkedin.com/company/tourlandish-com',
			'https://www.youtube.com/channel/UCb6JNJlk_HwKF0XWsIEIkDA',
		],
	},
	{
		'@context': 'http://www.schema.org',
		'@type': 'WebSite',
		name: 'Headout',
		url: UrlUtils.getBaseUrl(),
		potentialAction: {
			'@type': 'SearchAction',
			target: `${UrlUtils.getBaseUrl()}/search?q={search_term_string}`,
			'query-input': 'required name=search_term_string',
		},
	},
];

export default schemaMetaData;
