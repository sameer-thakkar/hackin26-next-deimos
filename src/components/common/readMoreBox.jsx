/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { useAmp } from 'next/amp';
import classNames from 'classnames';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { READ_MORE_BOX_MAX_HEIGHT } from 'Constants/constants';

/* Assets */
import { ChevronDownSvg, ChevronUpSvg } from 'Assets/svg/productPage';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { trackEvent } from 'Utils/analytics';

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

const ReadMoreBox = ({
	height,
	className,
	children,
	isInclusions,
	readMoreHeight,
}) => {
	const [isExpanded, setIsExpanded] = React.useState(useAmp());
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
								: `calc(${
                        }px + (${readMoreHeightCalc}px - (100% - 20px)) * 20)`,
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

ReadMoreBox.propTypes = {
	height: PropTypes.number,
	className: PropTypes.string,
	children: PropTypes.node,
	isInclusions: PropTypes.bool,
	expandedClassName: PropTypes.string,
};

export default ReadMoreBox;
