import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import { SmallSearchIconSvg } from 'Assets/svg/feedPage/SmallSearchIconSvg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { trackEvent } from 'Utils/analytics';
import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { useRouter } from 'next/router';

const StyledSearchInputWrapper = styled.div`
	position: relative;
	width: 100%;
	max-width: 100%;
	height: 52px;
	background-color: ${colors.WHITE};
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 8px;
	overflow: hidden;
	z-index: 10;
	display: flex;
	input {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		color: ${colors.GREY_DS.G4a};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		padding: 0 1.6rem;
	}
	svg {
		position: absolute;
		right: 1.6rem;
		top: 50%;
		transform: translateY(-50%);
		width: 20px;
		height: 20px;
	}
`;
const DummySearchBox = ({ searchLocation, placeholder }) => {
	const router = useRouter();
	const onSearchClick = () => {
		const {
			query: { lang },
		} = router;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: searchLocation,
		});
		router.push(
			`${lang ? '/[lang]' : ''}/search`,
			`${lang ? `/${lang}` : ''}/search`,
		);
		return;
	};

	return (
		<StyledSearchInputWrapper onClick={onSearchClick}>
			<input type='text' placeholder={placeholder || 'Search'} />
			<SmallSearchIconSvg className={'location-pin-icon'} />
		</StyledSearchInputWrapper>
	);
};

export default DummySearchBox;
