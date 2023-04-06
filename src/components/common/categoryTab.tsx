import Link from 'next/link';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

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
	margin: 0 1.2rem 1.2rem 0;
	padding: 1.1rem 1.5rem;
	border: ${({ $shouldHighlightCategory }) =>
		`1px solid ${
			$shouldHighlightCategory ? colors.GREY_DS.G2 : colors.GREY_DS.G6
		}`};
	border-radius: 0.4rem;
	cursor: pointer;

	.category-icon-wrapper {
		width: 2rem;
		height: 2rem;
		margin-right: 0.8rem;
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
		margin-right: 0.8rem;
		padding: 0.7rem 1.1rem;

		.category-icon-wrapper {
			width: 1.4rem;
			height: 1.4rem;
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
	<Link href={categoryUrl} passHref>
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
