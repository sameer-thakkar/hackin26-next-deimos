/* Node Dependencies */
import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Assets */
import { LineSvg } from 'Assets/svg/line';
import Conditional from 'Components/common/conditional';

/* Styled Components */
const HorizontalTabSection = styled.div`
	display: flex;
	flex-wrap: wrap;
	width: 100%;
`;

const TabContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	margin: 0 1.2em 1.2em 0;
	cursor: pointer;

	&.tab-container {
		font-size: 10px;
		line-height: 1em;
	}

	.text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

		&.heading {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		&:hover {
			text-decoration: underline;
		}

		&.text-mobile {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}

		&.text-category-mobile {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}

	.divider {
		margin-left: 1.2em;
	}
`;
interface Props {
	categories: Array<any>;
	className: string;
	isMobile?: boolean;
}

const HorizontalTabs = (props: Props) => {
	const { categories, className, isMobile } = props;
	const entitiesLength = categories.length;
	const tabs = categories.map((category, index) => {
		const { name, isCategory, as, href } = category;
		const textClassName = classNames({
			text: true,
			heading: isCategory,
			'text-mobile': isMobile,
			'text-category-mobile': isCategory && isMobile,
		});
		return (
			<Link href={href} as={as} passHref key={index}>
				<TabContainer as={'a'} className={'tab-container'}>
					<LSpan className={textClassName}>{name}</LSpan>
					{isCategory ? (
						<LSpan className={textClassName}>{' :'}</LSpan>
					) : (
						<Conditional if={index !== entitiesLength - 1}>
							<LineSvg className={'divider'} />
						</Conditional>
					)}
				</TabContainer>
			</Link>
		);
	});
	return (
		<HorizontalTabSection className={className}>
			{tabs}
			<LineSvg className={'divider'} />
		</HorizontalTabSection>
	);
};

HorizontalTabs.propTypes = {
	categories: PropTypes.array,
	className: PropTypes.string,
	isMobile: PropTypes.bool,
};

export default HorizontalTabs;
