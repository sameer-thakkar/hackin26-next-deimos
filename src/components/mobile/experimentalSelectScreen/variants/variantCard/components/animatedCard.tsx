import React, {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { Contract } from 'Assets/svg/contract';
import { Expand } from 'Assets/svg/expand';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { BOOKING_STAGES } from 'Constants/constants';

import { ReadMoreButton } from '../styles';

const ListWrapper = styled.div`
	/* overflow: hidden; */
`;

const PrimaryContent = styled.div`
	cursor: pointer;
`;

const SecondaryContent = styled.div`
	overflow: hidden;
	transition: max-height 300ms cubic-bezier(0.4, 0, 0.2, 1);
`;

type AnimatedCardProps = {
	primaryContent?: React.ReactNode;
	secondaryContent: React.ReactNode;
	showToggleButton?: boolean;
	updateParentState?: ((state: boolean) => void) | undefined;
	disableClick?: boolean;
	trackReadMoreClick?: (label: string) => void;
	minHeightOverride?: number;
	overrideMargin?: boolean;
	fullComponentButton?: boolean;
	isPaxInfo?: boolean;
	showFullContent?: boolean;
	defaultOpen?: boolean;
	actionButtonText?: {
		expand: string;
		collapse: string;
	};
};

export const AnimatedCard = forwardRef(
	(
		{
			primaryContent,
			secondaryContent,
			showToggleButton = false,
			updateParentState,
			disableClick = false,
			trackReadMoreClick,
			minHeightOverride = 0,
			overrideMargin = false,
			fullComponentButton,
			isPaxInfo,
			showFullContent = false,
			defaultOpen = false,
			actionButtonText,
		}: AnimatedCardProps,

		ref,
	) => {
		const [isOpen, setIsOpen] = useState(defaultOpen);
		const contentRef = useRef<HTMLDivElement>(null);

		useEffect(() => {
			updateParentState?.(isOpen);
		}, [isOpen]);

		const router = useRouter();

		const isPaxStage = router.asPath.includes(BOOKING_STAGES.PAX_SELECTION);

		// Close the card when the user is in the pax stage
		useEffect(() => {
			if (isPaxStage) {
				setIsOpen(false);
				updateParentState?.(false);
			}
		}, [isPaxStage]);

		useImperativeHandle(
			ref,
			() => ({
				toggleOpen: (openState: boolean) => {
					setIsOpen(openState);
				},
				getOpenState: isOpen,
			}),
			[isOpen],
		);

		useEffect(() => {
			if (contentRef.current) {
				contentRef.current.style.maxHeight =
					isOpen || showFullContent
						? `1000px`
						: `${minHeightOverride}px`;
			}
		}, [showFullContent, isOpen, minHeightOverride]);

		return (
			<ListWrapper
				onClick={() => {
					if (fullComponentButton) {
						setIsOpen(!isOpen);
						trackReadMoreClick?.(
							isOpen ? 'read less' : 'read more',
						);
					}
				}}
			>
				<Conditional if={primaryContent}>
					<PrimaryContent
						onClick={() => {
							if (!disableClick) setIsOpen(!isOpen);
						}}
					>
						{primaryContent}
					</PrimaryContent>
				</Conditional>
				<SecondaryContent ref={contentRef}>
					{secondaryContent}
				</SecondaryContent>
				<Conditional if={showToggleButton && !showFullContent}>
					<ToggleReadMoreButton
						isPaxInfo={isPaxInfo}
						isExpanded={isOpen}
						overrideMargin={overrideMargin}
						onClick={() => {
							if (!fullComponentButton) {
								setIsOpen(!isOpen);
								trackReadMoreClick?.(
									isOpen ? 'read less' : 'read more',
								);
							}
						}}
						expandedText={actionButtonText?.collapse}
						collapsedText={actionButtonText?.expand}
					/>
				</Conditional>
			</ListWrapper>
		);
	},
);

const ToggleReadMoreButton = ({
	onClick,
	isExpanded,
	overrideMargin,
	isPaxInfo,
	expandedText,
	collapsedText,
}: any) => {
	const intl = useIntlAdapter();
	return (
		<ReadMoreButton
			$overrideMargin={overrideMargin}
			$isPaxInfo={isPaxInfo}
			onClick={onClick}
		>
			{isExpanded
				? expandedText ?? intl.t('NEW_SELECT_PAGE.READ_LESS')
				: collapsedText ?? intl.t('NEW_SELECT_PAGE.READ_MORE')}
			<div>{!isExpanded ? <Expand /> : <Contract />}</div>
		</ReadMoreButton>
	);
};

AnimatedCard.displayName = 'Animated Card';
