import MagicShowsIcon from '@headout/onix/web/category/entertainment/MagicShows';
import MailIcon from '@headout/onix/web/ui/stroke/Mail';
import FoundedByIcon from '@headout/onix/web/ui/stroke/miscellaneous/FoundedBy';

import { strings } from 'Constants/strings';

import type { TStepItem } from './types';

export const getSteps = (): TStepItem[] => [
	{
		Icon: MailIcon,
		step: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_1,
		title: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_1_TITLE,
		description: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_1_DESCRIPTION,
	},
	{
		Icon: FoundedByIcon,
		step: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_2,
		title: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_2_TITLE,
		description: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_2_DESCRIPTION,
	},
	{
		Icon: MagicShowsIcon,
		step: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_3,
		title: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_3_TITLE,
		description: strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_3_DESCRIPTION,
	},
];
