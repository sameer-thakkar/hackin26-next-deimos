import {
	ABOUT_EXPERIENCES_URL,
	ABOUT_GLOBAL_REACH_URL,
	ABOUT_GUESTS_SATISFACTION_URL,
} from 'Containers/common/creatorsCampaign/constants';

import type { TIntlAdapter } from 'I18n/types';

import type { TAboutCard } from './types';

export const getAboutCards = (intl: TIntlAdapter): TAboutCard[] => {
	return [
		{
			iconUrl: ABOUT_EXPERIENCES_URL,
			title: intl.t('CREATORS_CAMPAIGN.ABOUT_HEADOUT.EXPERIENCES_TITLE'),
			description: intl.t(
				'CREATORS_CAMPAIGN.ABOUT_HEADOUT.EXPERIENCES_DESCRIPTION',
			),
		},
		{
			iconUrl: ABOUT_GLOBAL_REACH_URL,
			title: intl.t('CREATORS_CAMPAIGN.ABOUT_HEADOUT.COUNTRIES_TITLE'),
			description: intl.t(
				'CREATORS_CAMPAIGN.ABOUT_HEADOUT.COUNTRIES_DESCRIPTION',
			),
		},
		{
			iconUrl: ABOUT_GUESTS_SATISFACTION_URL,
			title: intl.t('CREATORS_CAMPAIGN.ABOUT_HEADOUT.GUESTS_TITLE'),
			description: intl.t(
				'CREATORS_CAMPAIGN.ABOUT_HEADOUT.GUESTS_DESCRIPTION',
			),
		},
	];
};
