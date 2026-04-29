import Head from 'next/head';

import { CreatorsCampaign } from 'Containers/common/creatorsCampaign';
import {
	SWIPESHEET_DUPLICATE_URL,
	SWIPESHEET_ERROR_URL,
	SWIPESHEET_SUCCESS_URL,
} from 'Containers/common/creatorsCampaign/constants';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import HelmetUtilities from 'Utils/helmetUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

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
};

const CreatorsCampaignPage = ({
	campaignId,
	isSlotAvailable,
	deepLink,
}: TCreatorsCampaignPageProps) => (
	<>
		<Head>
			<link rel='prefetch' href={SWIPESHEET_SUCCESS_URL} as='image' />
			<link rel='prefetch' href={SWIPESHEET_DUPLICATE_URL} as='image' />
			<link rel='prefetch' href={SWIPESHEET_ERROR_URL} as='image' />
		</Head>
		<HelmetUtilities
			// @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is not assignable to type 'IntrinsicAttributes & Omit<any, string | number | symbol>'.
			title='Headout Creators Campaign'
			isNoIndex={true}
		/>
		<CreatorsCampaign
			campaignId={campaignId}
			isSlotAvailable={isSlotAvailable}
			deepLink={deepLink}
		/>
	</>
);

CreatorsCampaignPage.getInitialProps = async (ctx: any) => {
	const { store, query } = ctx;

	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.CREATORS_CAMPAIGN)),
		store.dispatch(
			fetchProductListByTag({
				cityCode: GLOBAL_CITY_CODE,
				params: `${QUERY_PARAM.SORT_TYPE}=${GLOBAL_HEADOUT_PICKS_TAG}`,
				tag: GLOBAL_HEADOUT_PICKS_TAG,
				limit: COLLECTIONS_LIMIT.GLOBAL_HOMEPAGE,
			}),
		),
	]);

	const { campaignId } = query ?? {};

	let isSlotAvailable = true;
	let deepLink: string | undefined;
	const campaignIdValue =
		typeof campaignId === 'string'
			? campaignId
			: Array.isArray(campaignId)
			? campaignId[0]
			: undefined;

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
			}
		} catch (error) {
			sendCoralogixLog({
				title: `[Creators Campaign] Error fetching campaign status for campaignId: ${campaignIdValue}`,
				severity: 'ERROR',
				methodName: 'CreatorsCampaignPage.getInitialProps',
				metaData: error,
				category: 'CREATORS_CAMPAIGN',
			});
		}
	}

	return {
		campaignId: campaignIdValue,
		isSlotAvailable,
		deepLink,
	};
};

export default CreatorsCampaignPage;
