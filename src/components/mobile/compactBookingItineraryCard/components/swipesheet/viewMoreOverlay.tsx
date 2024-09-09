/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import RenderOneOf from 'Components/common/renderOneOf';

import { PointerDown, PointerUp } from 'Assets/svg/checkout/pointerIcon';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Layout = styled.div<{ $showViewMore: boolean }>`
	position: absolute;
	z-index: 1;
	width: 100%;
	bottom: ${({ $showViewMore }) => ($showViewMore ? '60px' : '131px')};
`;

const Container = styled.button`
	display: grid;
	grid-template-columns: auto 1fr;
	column-gap: 4px;
	align-items: baseline;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	color: #60c;
	background-color: ${colors.PURPS_LEVEL[10]};
	box-shadow: 0px 4px 148px 0px rgba(0, 0, 0, 0.14),
		0px 0.501px 18.532px 0px rgba(0, 0, 0, 0.07);

	padding: 0.5rem 0.75rem;
	border-radius: 26px;
	border: 1px solid ${colors.PURPS_LEVEL['15']};
	margin: 0 auto;
	width: max-content;
`;

export const ViewMoreOverlay = ({
	showViewMore,
	showViewLess,
	scrollToTopOfContainer,
	scrollToBottomOfContainer,
}: {
	showViewMore: boolean;
	showViewLess: boolean;
	scrollToTopOfContainer: () => void;
	scrollToBottomOfContainer: () => void;
}) => {
	const handleClick = () => {
		if (showViewMore) {
			scrollToBottomOfContainer();
		} else {
			scrollToTopOfContainer();
		}
	};

	return (
		<Layout $showViewMore={showViewMore}>
			<Container onClick={handleClick}>
				<RenderOneOf
					positionalConditions={[showViewMore, showViewLess]}
				>
					<>
						<PointerDown />
						<div>{strings.MWEB_CHECKOUT_PAGE.VIEW_MORE}</div>
					</>
					<>
						<PointerUp />
						<div>{strings.MWEB_CHECKOUT_PAGE.VIEW_LESS}</div>
					</>
				</RenderOneOf>
			</Container>
		</Layout>
	);
};
