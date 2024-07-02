import React, {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { Contract } from 'Assets/svg/contract';
import { Expand } from 'Assets/svg/expand';

import { strings } from 'Constants/strings';

import { ReadMoreButton } from '../styles';

const ListWrapper = styled.div`
	overflow: hidden;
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
		}: AnimatedCardProps,

		ref,
	) => {
		const [isOpen, setIsOpen] = useState(false);
		const contentRef = useRef<HTMLDivElement>(null);

		useEffect(() => {
			updateParentState?.(isOpen);
		}, [isOpen]);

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
				contentRef.current.style.maxHeight = isOpen
					? `1000px`
					: `${minHeightOverride}px`;
			}
		}, [isOpen, minHeightOverride]);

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
				<Conditional if={showToggleButton}>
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
}: any) => {
	return (
		<ReadMoreButton
			$overrideMargin={overrideMargin}
			$addTopMargin={false}
			$isPaxInfo={isPaxInfo}
			onClick={onClick}
		>
			{isExpanded
				? strings.NEW_SELECT_PAGE.READ_LESS
				: strings.NEW_SELECT_PAGE.READ_MORE}
			<div>{!isExpanded ? <Expand /> : <Contract />}</div>
		</ReadMoreButton>
	);
};

AnimatedCard.displayName = 'Animated Card';
