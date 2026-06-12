import Head from 'next/head';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';

import { CreatorsCampaign } from 'Containers/common/creatorsCampaign';
import {
	SWIPESHEET_DUPLICATE_URL,
	SWIPESHEET_ERROR_URL,
	SWIPESHEET_SUCCESS_URL,
} from 'Containers/common/creatorsCampaign/constants';
import type { TCampaignMetadata } from 'Containers/common/creatorsCampaign/types';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import HelmetUtilities from 'Utils/helmetUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { fetchProductListByTag } from 'Thunks/productList';
import { changePage } from 'Actions/page';

import {
	COLLECTIONS_LIMIT,
	CREATORS_CAMPAIGN_API_PATH,
	GLOBAL_CITY_CODE,
	GLOBAL_HEADOUT_PICKS_TAG,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

type TCreatorsCampaignPageProps = {
	campaignId?: string;
	isSlotAvailable?: boolean;
	deepLink?: string;
	creditAmount?: number;
	skipMinCartCheck?: boolean;
	metadata?: TCampaignMetadata;
};

const CreatorsCampaignPage = ({
	campaignId,
	isSlotAvailable,
	deepLink,
	creditAmount,
	skipMinCartCheck,
	metadata,
}: TCreatorsCampaignPageProps) => (
	<>
		<Head>
			<link rel='prefetch' href={SWIPESHEET_SUCCESS_URL} as='image' />
			<link rel='prefetch' href={SWIPESHEET_DUPLICATE_URL} as='image' />
			<link rel='prefetch' href={SWIPESHEET_ERROR_URL} as='image' />
		</Head>
		<HelmetUtilities title='Headout Creators Campaign' isNoIndex={true} />
		<CreatorsCampaign
			campaignId={campaignId}
			isSlotAvailable={isSlotAvailable}
			deepLink={deepLink}
			creditAmount={creditAmount}
			skipMinCartCheck={skipMinCartCheck}
			metadata={metadata}
		/>
	</>
);

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const commonDataPromise = loadCommonData(context, store);
		const { campaignId } = ctx.query ?? {};
		const campaignIdValue =
			typeof campaignId === 'string'
				? campaignId
				: Array.isArray(campaignId)
				? campaignId[0]
				: undefined;

		const pageDataPromise = Promise.all([
			store.dispatch(changePage(PAGE_TYPE.CREATORS_CAMPAIGN)),
			store.dispatch(
				fetchProductListByTag({
					cityCode: GLOBAL_CITY_CODE,
					params: `${QUERY_PARAM.SORT_TYPE}=${GLOBAL_HEADOUT_PICKS_TAG}`,
					tag: GLOBAL_HEADOUT_PICKS_TAG,
					limit: COLLECTIONS_LIMIT.GLOBAL_HOMEPAGE,
					lang: context.lang,
					req: ctx.req,
				}),
			),
		]);

		let isSlotAvailable = true;
		let deepLink: string | undefined;
		let creditAmount: number | undefined;
		let skipMinCartCheck: boolean | undefined;
		let metadata: TCampaignMetadata | undefined;

		if (campaignIdValue) {
			try {
				const res = await fetch(
					`${getApiBaseUrl()}${CREATORS_CAMPAIGN_API_PATH}/${encodeURIComponent(
						campaignIdValue,
					)}`,
				);
				if (res.ok) {
					const data = await res.json();
					isSlotAvailable = data.status === 'ACTIVE';
					deepLink = data.deepLink ?? undefined;
					creditAmount = data.creditAmount ?? undefined;
					skipMinCartCheck = data.skipMinCartCheck ?? undefined;
					metadata = data.metadata ?? undefined;
				}
			} catch (error) {
				sendCoralogixLog({
					title: `[Creators Campaign] Error fetching campaign status for campaignId: ${campaignIdValue}`,
					severity: 'ERROR',
					methodName: 'CreatorsCampaignPage.getServerSideProps',
					metaData: error,
					category: 'CREATORS_CAMPAIGN',
				});
			}
		}

		await Promise.all([commonDataPromise, pageDataPromise]);

		const common = getCommonProps(context);

		return {
			props: {
				...getAppCommonPageProps(common),
				campaignId: campaignIdValue,
				isSlotAvailable,
				...(deepLink !== undefined ? { deepLink } : {}),
				...(creditAmount !== undefined ? { creditAmount } : {}),
				...(skipMinCartCheck !== undefined ? { skipMinCartCheck } : {}),
				...(metadata !== undefined ? { metadata } : {}),
			},
		};
	},
);

export default CreatorsCampaignPage;
