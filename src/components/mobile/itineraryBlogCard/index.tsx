import { useSelector } from 'react-redux';

import GradientBackgroundLayer from 'Components/common/bgGradientLayer';

import { trackEvent } from 'Utils/analytics';
import { getCurrentCityCode } from 'Utils/stateUtils';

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
	const currentCityCode = useSelector(state => getCurrentCityCode(state));
	const trackClickEvent = () => {
		trackEvent({
			eventName: 'Itinerary Card Clicked',
			Section: 'Handpicked itineraries',
			City: currentCityCode,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: daysCount + ' Day Plan',
			...(index && { Ranking: index + 1 }),
		});
	};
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
				{strings.DAY_PLAN}
			</div>
			<GradientBackgroundLayer {...rest} />

			<BagIcon className={styles.bagIcon} />
			<PageTurnIcon className={styles.pageTurnIcon} />
		</a>
	);
};
export default ItinerariesBlogCard;
