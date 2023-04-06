import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Drawer from 'Components/mobile/drawer';

import { InfoIconSvg } from 'Assets/svg/checkout';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import TYPE_LABELS from 'Static/typography/labels';

import Conditional from './conditional';
import Tooltip from './toolTip';

const TRIGGER_CONDITION = { CLICK: 'CLICK', HOVER: 'HOVER' };

const CashbackText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const InfoItem = styled.div`
	display: flex;
	justify-content: left;
	column-gap: 0.8rem;
	align-items: center;

	svg {
		margin-top: 0.1rem;
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const PriceBreakupItemTooltip = ({
	// @ts-expect-error TS(7031): Binding element 'tooltipType' implicitly has an 'a... Remove this comment to see the full error message
	tooltipType,
	// @ts-expect-error TS(7031): Binding element 'text' implicitly has an 'any' typ... Remove this comment to see the full error message
	text,
	position = null,
	// @ts-expect-error TS(7031): Binding element 'tooltipHTML' implicitly has an 'a... Remove this comment to see the full error message
	tooltipHTML,
	children = null,
	className = '',
	icon = null,
	heading = '',
	triggerCondition = null,
}) => {
	const [isTooltipOpen, toggleTooltip] = React.useState(false);

	const [trackedTooltipEvent, markAsTracked] = React.useState(false);

	const isMobile = React.useMemo(() => !PlatformUtils.isDesktop(), []);

	const isClickTheTrigger = triggerCondition === TRIGGER_CONDITION.CLICK; // Default is hover

	const onTooltipClick = () => {
		if (!isClickTheTrigger && !isMobile) return;

		trackTooltip();
		if (isTooltipOpen) {
			toggleTooltip(false);
			toggleCursorPointer(true);
		} else {
			toggleTooltip(true);
			toggleCursorPointer(false);
		}
	};

	const trackTooltip = () => {
		if (trackedTooltipEvent) return;

		trackEvent({
			eventName: 'Tooltip Viewed',
			...(tooltipType && { 'Tooltip Type': tooltipType }),
		});
		markAsTracked(true);
	};

	const onTooltipHover = () => {
		if (isMobile || isClickTheTrigger) return;

		trackTooltip();
		toggleTooltip(true);
		toggleCursorPointer(false);
	};

	const handleHoverOut = () => {
		if (isMobile || isClickTheTrigger) return;

		(window as any).tooltipTimer = setTimeout(() => {
			toggleTooltip(false);
			toggleCursorPointer(true);
		}, 300);
	};

	const onTooltipContentHover = () => {
		if (isMobile || isClickTheTrigger) return;

		clearTimeout((window as any).tooltipTimer);
	};

	// Note: Need to do the following to detect an external click on mobile ios Safari: https://github.com/kentor/react-click-outside/issues/4
	const toggleCursorPointer = (isCursorPointer: any) => {
		if (!isCursorPointer) {
			window.document.body.className +=
				window.document.body.className === ''
					? 'cursor-pointer'
					: ' cursor-pointer';
		} else if (isCursorPointer) {
			window.document.body.className =
				window.document.body.className.replace(
					/(?:\scursor-pointer|cursor-pointer\s|^cursor-pointer)/,
					'',
				);
		}
	};

	const renderElement = isMobile ? (
		<Drawer
			// @ts-expect-error TS(2322): Type '{ closeHandler: () => void; contents: any; i... Remove this comment to see the full error message
			closeHandler={onTooltipClick}
			contents={tooltipHTML}
			isActive={isTooltipOpen}
			heading={heading}
		/>
	) : (
		<Tooltip
			position={position || 'bc'}
			className='info-item-tooltip-container'
			show={isTooltipOpen}
			// @ts-expect-error TS(2322): Type '{ children: any; position: "bc"; className: ... Remove this comment to see the full error message
			onMouseEnter={onTooltipContentHover}
		>
			{tooltipHTML}
		</Tooltip>
	);

	return (
		<div
			className={`info-item-wrapper cursor-pointer ${className}`}
			onMouseEnter={onTooltipHover}
			onMouseLeave={handleHoverOut}
		>
			<InfoItem className='cursor-pointer' onClick={onTooltipClick}>
				{icon}
				<CashbackText>{text || children}</CashbackText>

				<Conditional if={isMobile}>
					<InfoIconSvg className='tooltip-svg' />
				</Conditional>
			</InfoItem>

			<Conditional if={isTooltipOpen}>{renderElement}</Conditional>
		</div>
	);
};

export default PriceBreakupItemTooltip;
