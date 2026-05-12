const mockContext = {
	lang: 'fr',
	messages: { hello: 'common' },
};
const mockStore = {
	dispatch: jest.fn(),
};
const mockInitServerContext = jest.fn(() => mockContext);
const mockLoadCommonData = jest.fn(async () => undefined);
const mockBuildCommonProps = jest.fn(() => mockContext);
const mockGetAppCommonPageProps = jest.fn(common => ({
	messages: common.messages,
	lang: common.lang,
}));
const mockChangePage = jest.fn(pageType => ({
	type: 'CHANGE_PAGE',
	pageType,
}));

jest.mock('Store/configureStore', () => ({
	wrapper: {
		getServerSideProps: (factory: any) => factory(mockStore),
	},
}));

jest.mock('Lib/commonServerContext', () => ({
	initServerContext: (...args: any[]) =>
		mockInitServerContext.apply(null, args),
	loadCommonData: (...args: any[]) => mockLoadCommonData.apply(null, args),
	getCommonProps: (...args: any[]) => mockBuildCommonProps.apply(null, args),
	getAppCommonPageProps: (...args: any[]) =>
		mockGetAppCommonPageProps.apply(null, args),
}));

jest.mock('Actions/page', () => ({
	changePage: (...args: any[]) => mockChangePage.apply(null, args),
}));

const {
	createLegalPolicyGetServerSideProps,
} = require('./legalPagesGetServerSideProps');

describe('createLegalPolicyGetServerSideProps', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockContext.lang = 'fr';
		mockContext.messages = { hello: 'common' };
	});

	it('passes requested message namespaces to common data loading', async () => {
		const getServerSideProps = createLegalPolicyGetServerSideProps({
			includeOptionalNamespaces: ['TERMS_OF_USE_CONTENT'],
		});

		const result = await getServerSideProps({ query: {} } as any);

		expect(mockLoadCommonData).toHaveBeenCalledWith(
			mockContext,
			mockStore,
			{
				includeOptionalNamespaces: ['TERMS_OF_USE_CONTENT'],
			},
		);
		expect(result).toEqual({
			props: {
				lang: 'fr',
				messages: { hello: 'common' },
			},
		});
	});

	it('preserves pageType dispatch and prop passthrough', async () => {
		const getServerSideProps = createLegalPolicyGetServerSideProps({
			pageType: 'PRIVACY_POLICY',
		});

		const result = await getServerSideProps({ query: {} } as any);

		expect(mockLoadCommonData).toHaveBeenCalledWith(
			mockContext,
			mockStore,
			{
				includeOptionalNamespaces: undefined,
			},
		);
		expect(mockStore.dispatch).toHaveBeenCalledWith({
			type: 'CHANGE_PAGE',
			pageType: 'PRIVACY_POLICY',
		});
		expect(result).toEqual({
			props: {
				lang: 'fr',
				messages: { hello: 'common' },
				pageType: 'PRIVACY_POLICY',
			},
		});
	});
});
