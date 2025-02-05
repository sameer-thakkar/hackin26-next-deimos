import { useRef, useState } from 'react';
import { CSSTransition } from 'react-transition-group';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import { NoteSVG } from 'Assets/svg/airportTransfers/sharedAirportTransfersSelectPage';

import { truncateWithEllipsis } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import type { ITour } from 'Utils/sharedAirportTransfer/types';

import {
	TRIP_TYPE_OPTIONS,
	VARIANT_INFO_FIRST_LINE_REGEX,
} from 'Constants/sharedAirportTransfers';

import fonts from 'Static/typography/fonts';

const transitionTimeout = {
	appear: 250,
	enter: 50,
	exit: 300,
};

const READ_MORE_LIMIT_MWEB = 83;

const READ_MORE_LIMIT_DESKTOP = 150;

export const RoundTripValidityBanner = ({
	isVisible,
	tours,
}: {
	isVisible: boolean;
	tours: ITour[];
}) => {
	const [isExpanded, setIsExpanded] = useState(false);

	const nodeRef = useRef(null);

	const roundTripTourVariantInfo =
		tours
			?.filter(t =>
				t.additionalPropertiesV2.find(
					p => p.value === TRIP_TYPE_OPTIONS.ROUND_TRIP,
				),
			)
			.map(t => t.variantInfo)?.[0]
			?.match(VARIANT_INFO_FIRST_LINE_REGEX)?.[0] // match the first hyphen and everything after it until a comma or a new line
			?.slice(1) ?? ''; // remove the leading hyphen

	if (!roundTripTourVariantInfo) {
		return null;
	}

	const readMoreLimit = PlatformUtils.isDesktop()
		? READ_MORE_LIMIT_DESKTOP
		: READ_MORE_LIMIT_MWEB;

	const isTextLong = roundTripTourVariantInfo.length > readMoreLimit;

	const truncatedText =
		isTextLong && !isExpanded
			? truncateWithEllipsis({
					text: roundTripTourVariantInfo,
					limit: readMoreLimit,
			  })
			: roundTripTourVariantInfo;

	return (
		<CSSTransition
			in={isVisible}
			timeout={transitionTimeout}
			classNames='slide'
			nodeRef={nodeRef}
			unmountOnExit
			mountOnEnter
			appear={true}
		>
			<Container ref={nodeRef} onClick={() => setIsExpanded(!isExpanded)}>
				<NoteSVG />
				<div className='info-text'>
					{truncatedText}
					{isTextLong ? (
						<span className='read-more'>
							{!isExpanded
								? strings.READ_MORE
								: strings.SHARED_AIRPORT_TRANSFER.READ_LESS}
						</span>
					) : null}
				</div>
			</Container>
		</CSSTransition>
	);
};

const Container = styled.div`
	background-color: ${COLORS.JOY_MUSTARD.LIGHT_TONE_3};
	width: 100%;

	position: relative;
	top: -1rem;
	z-index: 0;
	max-height: 0;
	padding-inline: 1.25rem;
	padding-top: 0;
	padding-bottom: 0;
	margin-bottom: 0;

	overflow: hidden;

	display: flex;
	align-items: center;
	gap: 0.5313rem;

	font-family: ${fonts.HALYARD.TEXT};
	font-style: normal;
	font-weight: 300;
	font-size: 0.875rem;
	line-height: 20px;
	color: ${COLORS.GRAY.G2};

	border-radius: 0 0 0.625rem 0.625rem;

	transition-property: max-height, transform, padding, margin;
	transition-duration: 0.3s;
	transition-timing-function: cubic-bezier(0.7, 0, 0.3, 1);
	transform: translateY(-100%);

	box-sizing: border-box;

	&.slide-enter-done,
	&.slide-appear,
	&.slide-appear-done {
		transform: translateY(0);
		max-height: 500px;
		padding-top: 1.5rem;
		padding-bottom: 0.75rem;
		margin-bottom: -1rem;

		@media (max-width: 768px) {
			padding-top: 1.75rem;
		}
	}

	&.slide-exit-done {
		transform: translateY(-100%);
		max-height: 0;
		padding-block: 0;
		margin-bottom: 0;
	}

	svg {
		flex-shrink: 0;
		align-self: start;
		width: 1.375rem;
		grid-row: span 2;
	}

	.read-more {
		display: initial;
		margin-left: 0.3125rem;
		font-size: 0.7813rem;
		text-decoration: underline;
	}

	@media (max-width: 768px) {
		padding-inline: 0.75rem;

		svg {
			margin-top: 0.375rem;
		}
	}
`;
