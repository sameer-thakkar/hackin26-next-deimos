import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import RoutesSection from 'Containers/common/hohoExperiencePage/routesSection';

import Conditional from 'Components/common/conditional';
import HopOnHopOffDetailsSection from 'Components/common/hopOnHopOff/contentSections/details';
import HopOnHopOffInclusionsSection from 'Components/common/hopOnHopOff/contentSections/inclusions';
import HopOnHopOffReviewsSection from 'Components/common/hopOnHopOff/contentSections/reviews';
import ScrollableTabs from 'Components/common/scrollableTabs';
import { TabNamesWrapper } from 'Components/common/scrollableTabs/style';

import { trackEvent } from 'Utils/analytics';
import { getItineraries, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const ContentSection = styled.div`
	width: 44.625rem;

	${TabNamesWrapper} {
		position: sticky;
		align-self: flex-start;
		top: 4.25rem;
	}
`;

const HopOnHopOffContentSection = () => {
	const { query } = useRouter();
	const { id } = query;

	const { itineraries: routes } = useSelector(
		state => getItineraries(state, id) ?? {},
	);

	let TABS = [
		strings.HOHO.CONTENT_TABS.Inclusions,
		strings.HOHO.CONTENT_TABS.Routes,
		strings.HOHO.CONTENT_TABS.Details,
		strings.HOHO.CONTENT_TABS.Reviews,
	];
	const product = useSelector(state => getProduct(state, id));
	const { reviewsDetails, topReviews } = product;
	const { showRatings } = reviewsDetails;

	if (!(showRatings && topReviews && topReviews.length > 0)) {
		TABS = TABS.filter(tab => tab !== strings.HOHO.CONTENT_TABS.Reviews);
	}
	if (!routes || !routes.length) {
		TABS = TABS.filter(tab => tab !== strings.HOHO.CONTENT_TABS.Routes);
	}

	const onTabClicked = (tabName: string, index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.INFORMATION_TAB_CLICKED,
			[ANALYTICS_PROPERTIES.INFORMATION_HEADING]: tabName,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	return (
		<ContentSection>
			<ScrollableTabs
				tabNames={TABS}
				isMobile={false}
				onClickCallback={onTabClicked}
			>
				<HopOnHopOffInclusionsSection tgid={Number(id)} />
				{routes?.length > 0 ? <RoutesSection /> : null}
				<HopOnHopOffDetailsSection tgid={Number(id)} />
				<HopOnHopOffReviewsSection tgid={Number(id)} />
			</ScrollableTabs>
		</ContentSection>
	);
};

export default HopOnHopOffContentSection;
