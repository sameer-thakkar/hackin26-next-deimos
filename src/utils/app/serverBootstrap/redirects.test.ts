import { handleLanguageRedirects } from './redirects';

jest.mock('Actions/language', () => ({
	changeLanguage: ({ code }: { code: string }) => ({
		code,
		type: 'CHANGE_LANGUAGE',
	}),
}));

const createRedirectArgs = ({
	asPath = '/adsklndasd/erlebnisse-city-naples/?foo=bar',
	cookieLang,
	paramLang = 'adsklndasd',
}: {
	asPath?: string;
	cookieLang?: string;
	paramLang?: string;
}) => {
	const dispatch = jest.fn();
	const res = {
		end: jest.fn(),
		setHeader: jest.fn(),
		statusCode: 200,
	};

	return {
		args: {
			store: { dispatch } as any,
			ctx: {} as any,
			res,
			host: 'www.headout.com',
			location: {
				asPath,
				pathname: asPath.split('?')[0],
			},
			query: {},
			paramLang,
			cookieLang,
			isAffiliateTraffic: false,
			isRewriteFallbackLang: true,
			assignMessages: jest.fn(),
			getInvalidLanguageResponse: {
				domainConfigLoader: jest.fn(),
				render: jest.fn(),
			},
		},
		dispatch,
		res,
	};
};

describe('serverBootstrap redirects', () => {
	it('redirects invalid language prefixes to the cookie language variant', async () => {
		const { args, dispatch, res } = createRedirectArgs({
			cookieLang: 'de',
		});

		await handleLanguageRedirects(args as any);

		expect(dispatch).toHaveBeenCalledWith({
			code: 'de',
			type: 'CHANGE_LANGUAGE',
		});
		expect(res.setHeader).toHaveBeenCalledWith(
			'Location',
			'/de/erlebnisse-city-naples/?foo=bar',
		);
		expect(res.end).toHaveBeenCalled();
	});

	it('redirects invalid language prefixes to English and sets the language state when no valid cookie exists', async () => {
		const { args, dispatch, res } = createRedirectArgs({
			cookieLang: 'not-active',
		});

		await handleLanguageRedirects(args as any);

		expect(dispatch).toHaveBeenCalledWith({
			code: 'en',
			type: 'CHANGE_LANGUAGE',
		});
		expect(res.setHeader).toHaveBeenCalledWith(
			'Location',
			'/erlebnisse-city-naples/?foo=bar',
		);
		expect(res.end).toHaveBeenCalled();
	});
});
