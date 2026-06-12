import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { isCreatorsCampaignRoute } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { HOW_IT_WORKS_SECTION_ID } from 'Constants/constants';

type HeaderExperimentLinksProps = {
	isAtTop: boolean | undefined;
};

const howItWorksStyle = css({
	fontSize: 'font.size.18',
	fontWeight: 'font.weight.600',
	lineHeight: 'lh.24',
	letterSpacing: 'ls.0',
	color: 'semantic.text.grey.2',
	cursor: 'pointer',
	position: 'absolute',
	right: 0,
	marginRight: 'max(0px, calc((100vw - 75rem) / 2))',
	'&:hover': { opacity: 0.8 },
});

/**
 * Renders experiment-specific links in the desktop header.
 * Currently shows a "How it works" scroll link on the creators campaign page
 * once the user has scrolled past the top of the page.
 *
 * Route is read internally via useRouter. `isAtTop` is passed from the
 * header's existing scroll state to avoid duplicating the scroll listener.
 * Add new experiment links here to keep header.tsx free of one-off logic.
 */
export const HeaderExperimentLinks = ({
	isAtTop,
}: HeaderExperimentLinksProps) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const isCreatorsCampaignPage = isCreatorsCampaignRoute(router);

	const shouldShowHowItWorks =
		isCreatorsCampaignPage &&
		!isAtTop &&
		typeof document !== 'undefined' &&
		!!document.getElementById(HOW_IT_WORKS_SECTION_ID);

	return (
		<Conditional if={shouldShowHowItWorks}>
			<Text
				className={howItWorksStyle}
				onClick={() =>
					document
						.getElementById(HOW_IT_WORKS_SECTION_ID)
						?.scrollIntoView({ behavior: 'smooth' })
				}
			>
				{intl.t('CREATORS_CAMPAIGN.HERO.HOW_IT_WORKS')}
			</Text>
		</Conditional>
	);
};
