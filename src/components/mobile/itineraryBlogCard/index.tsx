import { useSelector } from 'react-redux';

import GradientBackgroundLayer from 'Components/common/bgGradientLayer';

import { trackEvent } from 'Utils/analytics';
import { getCurrentCityCode, getCurrentLanguageCode } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { itinerariesBlogCardStyles } from './styles';
import type { TProps } from './types';

const ItinerariesBlogCard = ({
	daysCount = 3,
	bagIcon: BagIcon,
	pageTurnIcon: PageTurnIcon,
	fontColor,
	url,
	index,
	...rest
}: TProps) => {
	const styles = itinerariesBlogCardStyles();

	const { currentCityCode, currentLang } = useSelector(state => ({
		currentCityCode: getCurrentCityCode(state),
		currentLang: getCurrentLanguageCode(state),
	}));

	const trackClickEvent = () => {
		trackEvent({
			eventName: 'Itinerary Card Clicked',
			Section: 'Handpicked itineraries',
			City: currentCityCode,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: daysCount + ' Day Plan',
			...(index && { Ranking: index + 1 }),
		});
	};

	const dayPlanText =
		currentLang === 'en'
			? strings.DAY_PLAN
			: daysCount === 1
			? // @ts-ignore-next-line. To be fixed by the code owner
			  strings.DAY
			: // @ts-ignore-next-line. To be fixed by the code owner
			  strings.DAYS;

	return (
		<a
			href={url}
			target='_blank'
			rel='noopener noreferrer'
			className={styles.container}
			onClick={trackClickEvent}
		>
			<div className={styles.cardTitle} style={{ color: fontColor }}>
				<div className={styles.cardTitleDaysCount}>0{daysCount}</div>
				{dayPlanText}
			</div>
			<GradientBackgroundLayer {...rest} />

			<BagIcon className={styles.bagIcon} />
			<PageTurnIcon className={styles.pageTurnIcon} />
		</a>
	);
};
export default ItinerariesBlogCard;
