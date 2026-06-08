import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import { fetchTourGroupBasicInfoById } from 'Services/products/fetchTourGroupBasicInfoById';

import withPageError from 'HOC/withPageError';

import { TTD_GRID_REVIEWS_LIMIT } from 'Containers/common/ttdGridPage/constants';
import type {
	TTDGridPageProps,
	TTDPageProps,
} from 'Containers/common/ttdGridPage/types';

import { BrandLoader } from 'Components/common/brandLoader';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import {
	getTTDCityCode,
	getTTDGridHelmetData,
	getTTDGridProducts,
} from 'Utils/ttdUtils';
import type { TTourGroupBasicInfo } from 'Utils/ttdUtils/types';
import { getCurrentUrl } from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { fetchReviewsByCity } from 'Thunks/review';
import { changePage } from 'Actions/page';

import {
	DEVICE_TYPE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
} from 'Constants/constants';

const TTDGridPage = dynamic(
	() =>
		import(
			/* webpackChunkName: "TTDGridPage" */ 'Containers/common/ttdGridPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const TTDPage = ({ helmetFunctions, ...gridProps }: TTDPageProps) => (
	<>
		<HelmetUtilities {...helmetFunctions} />
		<TTDGridPage {...(gridProps as TTDGridPageProps)} />
	</>
);

TTDPage.displayName = 'TTDPage';

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const { query, req, res } = ctx;
		const context = initServerContext(ctx, store);

		if (context.redirect) {
			return {
				redirect: {
					destination: context.redirect.destination,
					permanent: false,
				},
			};
		}

		const productId = Number(query.id);
		if (!Number.isInteger(productId) || productId <= 0) {
			return { notFound: true };
		}

		store.dispatch(changePage(PAGE_TYPE.TTD_LANDING_PAGE));
		const commonDataPromise = loadCommonData(context, store);

		let tourGroupBasicInfo: TTourGroupBasicInfo | undefined;
		try {
			[, tourGroupBasicInfo] = await Promise.all([
				commonDataPromise,
				fetchTourGroupBasicInfoById({
					tourGroupId: String(productId),
					state: store.getState(),
				}),
			]);
		} catch (err: any) {
			const statusCode = err?.status || 500;
			res.statusCode = statusCode;

			sendCoralogixLog({
				title: '[TTDPage] tour group basic info fetch failed',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getServerSideProps',
				metaData: {
					productId,
					status: statusCode,
					error: err?.message || err,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});

			await commonDataPromise.catch(() => undefined);

			return {
				props: {
					...getAppCommonPageProps(getCommonProps(context)),
					statusCode,
				},
			};
		}

		if (!tourGroupBasicInfo) {
			return { notFound: true };
		}

		const common = getCommonProps(context);
		const { zStore, asPath, pathname, lang } = common;
		const cityCode = getTTDCityCode(tourGroupBasicInfo);
		const currency = getCurrentCurrency(store.getState());

		if (cityCode) {
			await zStore.getState().changeCity?.({
				cityCode,
				context: { query, req, res, asPath, pathname },
				language: lang,
				loadDetail: false,
			});
		}

		let products: TTDGridPageProps['products'] = [];
		let highlightedProductId = productId;

		try {
			[{ products, highlightedProductId }] = await Promise.all([
				getTTDGridProducts({
					productId,
					lang,
					currency,
					state: store.getState(),
					queryProductId: query.product_id,
					utmSource: query.utm_source,
					utmMedium: query.utm_medium,
				}),
				cityCode
					? store
							.dispatch(
								fetchReviewsByCity({
									city: cityCode,
									limit: TTD_GRID_REVIEWS_LIMIT,
								}),
							)
							.catch(() => undefined)
					: Promise.resolve(),
			]);
		} catch (err: any) {
			sendCoralogixLog({
				title: '[TTDPage] grid products fetch failed',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getServerSideProps',
				metaData: {
					productId,
					cityCode,
					error: err?.message || err,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
		}

		const currentUrl = getCurrentUrl(req);

		return {
			props: {
				...getAppCommonPageProps(common),
				products,
				highlightedProductId,
				cityCode,
				lang,
				isMobile: common.deviceType === DEVICE_TYPE.MOBILE,
				isBot: common.isBot,
				currency,
				clusterId: (query.clusterId as string) ?? null,
				helmetFunctions: getTTDGridHelmetData({
					zStore,
					lang,
					currentUrl,
				}),
			},
		};
	},
);

export default withPageError(TTDPage);
