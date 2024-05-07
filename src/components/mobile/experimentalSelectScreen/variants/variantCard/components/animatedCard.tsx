import React, {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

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
	transition: max-height 300ms cubic-bezier(0, 0, 0.3, 1);
`;

type AnimatedCardProps = {
	primaryContent: React.ReactNode;
	secondaryContent: React.ReactNode;
	showToggleButton?: boolean;
	updateParentState?: ((state: boolean) => void) | undefined;
	disableClick?: boolean;
	trackReadMoreClick?: (label: string) => void;
	minHeightOverride?: number;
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
					? `${contentRef.current.scrollHeight + 500}px`
					: `${minHeightOverride}px`;
			}
		}, [isOpen, minHeightOverride]);

		return (
			<ListWrapper>
				<PrimaryContent
					onClick={() => {
						if (!disableClick) setIsOpen(true);
					}}
				>
					{primaryContent}
				</PrimaryContent>
				<SecondaryContent ref={contentRef}>
					{secondaryContent}
				</SecondaryContent>
				<Conditional if={showToggleButton}>
					<ToggleReadMoreButton
						isExpanded={isOpen}
						onClick={() => {
							setIsOpen(!isOpen);
							trackReadMoreClick?.(
								isOpen ? 'read less' : 'read more',
							);
						}}
					/>
				</Conditional>
			</ListWrapper>
		);
	},
);

const ToggleReadMoreButton = ({ onClick, isExpanded }: any) => (
	<ReadMoreButton $addTopMargin={false} onClick={onClick}>
		{isExpanded
			? strings.NEW_SELECT_PAGE.READ_LESS
			: strings.NEW_SELECT_PAGE.READ_MORE}
	</ReadMoreButton>
);

AnimatedCard.displayName = 'Animated Card';
