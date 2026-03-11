import dynamic from 'next/dynamic';

import { CreatorsCampaign } from 'Containers/common/creatorsCampaign';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import HelmetUtilities from 'Utils/helmetUtils';
import { getDeviceType } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import {
	CREATORS_CAMPAIGN_API_PATH,
	DEVICE_TYPE,
	PAGE_TYPE,
} from 'Constants/constants';

const DesktopFallback = dynamic(() =>
	import(
		/* webpackChunkName: 'DesktopFallback' */ 'Containers/common/creatorsCampaign/components/desktopFallback'
	).then(mod => mod.DesktopFallback),
);

type TCreatorsCampaignPageProps = {
	campaignId?: string;
	isSlotAvailable?: boolean;
	isDesktop?: boolean;
};

const CreatorsCampaignPage = ({
	campaignId,
	isSlotAvailable,
	isDesktop,
}: TCreatorsCampaignPageProps) => {
	if (isDesktop) {
		return <DesktopFallback />;
	}

	return (
		<>
			<HelmetUtilities
				// @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is not assignable to type 'IntrinsicAttributes & Omit<any, string | number | symbol>'.
				title='Headout Creators Campaign'
				isNoIndex={true}
			/>
			<CreatorsCampaign
				campaignId={campaignId}
				isSlotAvailable={isSlotAvailable}
			/>
		</>
	);
};

CreatorsCampaignPage.getInitialProps = async (ctx: any) => {
	const { store, query } = ctx;

	const isDesktop = getDeviceType(store.getState()) === DEVICE_TYPE.DESKTOP;

	await store.dispatch(changePage(PAGE_TYPE.CREATORS_CAMPAIGN));

	if (isDesktop) {
		return { isDesktop };
	}

	const { campaignId } = query ?? {};

	let isSlotAvailable = true;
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
		isDesktop,
	};
};

export default CreatorsCampaignPage;
