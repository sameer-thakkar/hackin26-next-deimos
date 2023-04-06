
import React from 'react';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { ChevronDownSvg, ChevronUpSvg } from 'Assets/svg/productPage';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { READ_MORE_BOX_MAX_HEIGHT } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MoreInclusionsSection = styled.div`
	display: flex;
	align-items: center;
	margin-left: 2em;
	.more-inclusions-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		margin-right: 0.2857142857em;
		&:hover {
			text-decoration: none !important;
		}
	}
	svg {
		margin-top: 2.5px;
		width: 16px;
		height: 16px;
	}
`;

type Props = {
    height?: number;
    className?: string;
    children?: React.ReactNode;
    isInclusions?: boolean;
    expandedClassName?: string;
};

// @ts-expect-error TS(2339): Property 'readMoreHeight' does not exist on type '... Remove this comment to see the full error message
const ReadMoreBox = ({ height, className, children, isInclusions, readMoreHeight, }: Props) => {
	const [isExpanded, setIsExpanded] = React.useState(false);
	const isDesktop = PlatformUtils.isDesktop();
	const readMoreContainerClass = classNames({
		'core-read-more-container': true,
		'is-desktop': isDesktop,
		'is-mobile': !isDesktop,
	});
	const readMoreHeightCalc = readMoreHeight || height;

	const handleClick = () => {
		trackEvent({
			eventName: 'Read More Clicked',
		});
		setIsExpanded(!isExpanded);
	};

	return (
		<div className={readMoreContainerClass}>
			<div
				className={[
					'core-read-more-box',
					className,
					isExpanded ? 'open' : 'close',
				]
					.filter(x => !!x)
					.join(' ')}
				style={{
					maxHeight:
						isExpanded && isInclusions
							? '400px'
							: isExpanded
							? READ_MORE_BOX_MAX_HEIGHT
							: `${height}px`,
				}}
			>
				{children}
			</div>
			{!isExpanded || isInclusions ? (
				<div
					className={`core-read-more-text ${
						isExpanded && isInclusions
							? 'expanded-read-more-text'
							: ''
					} ${isInclusions ? 'inclusion-text' : ''}`}
					onClick={handleClick}
					style={{
						top:
							isExpanded && isInclusions
								? 'auto'
								: `calc(${readMoreHeightCalc}px + (${readMoreHeightCalc}px - (100% - 20px)) * 20)`,
					}}
				>
					{isInclusions ? (
						<MoreInclusionsSection>
							<span className={'more-inclusions-text'}>
								{isExpanded
									? strings.COLLECTIONS_PAGE.COMPARISON_TABLE
											.LESS_INCLUSIONS
									: strings.COLLECTIONS_PAGE.COMPARISON_TABLE
											.MORE_INCLUSIONS}
							</span>
							{isExpanded ? <ChevronUpSvg /> : <ChevronDownSvg />}
						</MoreInclusionsSection>
					) : (
						<span className={'expanded-read-more-text-content'}>
							{strings.PPRM_READ_MORE}
						</span>
					)}
				</div>
			) : null}
		</div>
	);
};

export default ReadMoreBox;
