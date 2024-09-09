import Link from 'next/link';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCategoryIconUrl } from 'Utils/imageUtils';

import colors from 'Static/typography/colors';
/* Constants/Labels */
import TYPE_LABELS from 'Static/typography/labels';

const TabContainer = styled.div<{
	$shouldHighlightCategory: boolean;
	svgUrl: string;
}>`
	display: flex;
	justify-content: center;
	align-items: center;
	margin: 0 0.75rem 0.75rem 0;
	padding: 0.6875rem 0.9375rem;
	border: ${({ $shouldHighlightCategory }) =>
		`1px solid ${
			$shouldHighlightCategory ? colors.GREY_DS.G2 : colors.GREY_DS.G6
		}`};
	border-radius: 0.25rem;
	cursor: pointer;

	.category-icon-wrapper {
		width: 1.25rem;
		height: 1.25rem;
		margin-right: 0.5rem;
		background-color: ${colors.GREY_DS.G2};
		mask: ${({ svgUrl }) => `url("${svgUrl}") no-repeat center / contain`};
	}

	.category-name {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
	}

	&:hover,
	&.selected {
		background: ${colors.PURPS_LEVEL[10]};
		border: ${({ $shouldHighlightCategory }) =>
			`1px solid ${
				$shouldHighlightCategory
					? colors.PURPS_LIGHT
					: colors.PURPS_LEVEL[10]
			}`};

		.category-name {
			color: ${colors.PURPS};
			text-decoration: none;
		}

		.category-icon-wrapper {
			background: ${colors.PURPS};
		}
	}

	@media (max-width: 768px) {
		margin-right: 0.5rem;
		padding: 0.4375rem 0.6875rem;

		.category-icon-wrapper {
			width: 0.875rem;
			height: 0.875rem;
		}

		.category-name {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

interface TProps {
	categoryName: string;
	categoryHeading?: string;
	categoryUrl: string;
	shouldHighlightCategory?: boolean;
	isSelected?: boolean;
	entityId: string;
	isCategory: boolean;
}

const CategoryTab = ({
	categoryName,
	categoryHeading,
	categoryUrl,
	shouldHighlightCategory = false,
	isSelected = false,
	entityId,
	isCategory,
}: TProps) => (
	<Link href={categoryUrl} passHref legacyBehavior>
		<TabContainer
			as={'a'}
			title={categoryHeading}
			$shouldHighlightCategory={shouldHighlightCategory}
			svgUrl={getCategoryIconUrl({ entityId, isCategory })}
			className={classNames({ selected: isSelected })}
		>
			<div className={'category-icon-wrapper'} />
			<LSpan className={'category-name'}>{categoryName}</LSpan>
		</TabContainer>
	</Link>
);

export default CategoryTab;
