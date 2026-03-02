import { AboutExperiences } from 'Assets/svg/creatorsCampaign/mobile/AboutExperiences';
import { AboutGlobalReach } from 'Assets/svg/creatorsCampaign/mobile/AboutGlobalReach';
import { AboutGuestsSatisfaction } from 'Assets/svg/creatorsCampaign/mobile/AboutGuestsSatisfaction';

import { strings } from 'Constants/strings';

import type { TAboutCard } from './types';

export const getAboutCards = (): TAboutCard[] => [
	{
		Icon: AboutExperiences,
		title: strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.EXPERIENCES_TITLE,
		description:
			strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.EXPERIENCES_DESCRIPTION,
	},
	{
		Icon: AboutGlobalReach,
		title: strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.COUNTRIES_TITLE,
		description:
			strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.COUNTRIES_DESCRIPTION,
	},
	{
		Icon: AboutGuestsSatisfaction,
		title: strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.GUESTS_TITLE,
		description: strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.GUESTS_DESCRIPTION,
	},
];
