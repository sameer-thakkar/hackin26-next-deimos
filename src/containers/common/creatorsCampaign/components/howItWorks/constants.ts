import MagicShowsIcon from '@headout/onix/web/category/entertainment/MagicShows';
import MailIcon from '@headout/onix/web/ui/stroke/Mail';
import FoundedByIcon from '@headout/onix/web/ui/stroke/miscellaneous/FoundedBy';

import type { TIntlAdapter } from 'I18n/types';

import type { THowItWorksProps, TStepItem } from './types';

export const getSteps = (
	intl: TIntlAdapter,
	overrides?: THowItWorksProps,
): TStepItem[] => {
	return [
		{
			Icon: MailIcon,
			step: intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_1'),
			title: intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_1_TITLE'),
			description:
				overrides?.step1 ??
				intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_1_DESCRIPTION'),
		},
		{
			Icon: FoundedByIcon,
			step: intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_2'),
			title: intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_2_TITLE'),
			description:
				overrides?.step2 ??
				intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_2_DESCRIPTION'),
		},
		{
			Icon: MagicShowsIcon,
			step: intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_3'),
			title: intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_3_TITLE'),
			description:
				overrides?.step3 ??
				intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.STEP_3_DESCRIPTION'),
		},
	];
};
