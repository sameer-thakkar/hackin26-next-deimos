import React from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ChevronDownSvg, ChevronUpSvg } from 'Assets/svg/productPage';

import { trackEvent } from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { READ_MORE_BOX_MAX_HEIGHT } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LinkCTA from './linkCTA';

const MoreInclusionsSection = styled.div`
	display: flex;
	align-items: center;
	margin-left: 1.25rem;
	.more-inclusions-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		margin-right: 0.1786rem;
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
	readMoreHeight?: string | number;
};

const ReadMoreBox = ({
	height,
	className,
	children,
	isInclusions,
	readMoreHeight,
}: Props) => {
	const intl = useIntlAdapter();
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
							? 'max-content'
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
					onKeyDown={e => onEnterKeyPress(e, handleClick)}
					style={{
						display: 'flex',
						top:
							isExpanded && isInclusions
								? 'auto'
								: `calc(${readMoreHeightCalc}px + (${readMoreHeightCalc}px - (100% - 20px)) * 20)`,
					}}
				>
					{isInclusions ? (
						<MoreInclusionsSection
							aria-expanded={isExpanded}
							tabIndex={0}
							role='button'
						>
							<span className={'more-inclusions-text'}>
								{isExpanded
									? intl.t(
											'COLLECTIONS_PAGE.COMPARISON_TABLE.LESS_INCLUSIONS',
									  )
									: intl.t(
											'COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_INCLUSIONS',
									  )}
							</span>
							{isExpanded ? (
								<ChevronUpSvg
									aria-hidden={'true'}
									role={'img'}
								/>
							) : (
								<ChevronDownSvg
									aria-hidden={'true'}
									role={'img'}
								/>
							)}
						</MoreInclusionsSection>
					) : (
						<span className={'expanded-read-more-text-content'}>
							<LinkCTA
								as='button'
								text={intl.t('PPRM_READ_MORE')}
								underline={false}
								size='regular'
								onClick={handleClick}
							/>
						</span>
					)}
				</div>
			) : null}
		</div>
	);
};

export default ReadMoreBox;
