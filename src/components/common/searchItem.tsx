import Link from 'next/link';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SearchItemImage from 'Components/common/searchItemImage';

import { DividerDotSvg } from 'Assets/svg/feedPage';

import PlatformUtils from 'Utils/platformUtils';
import { truncateToWord } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SEARCH_ENTITY_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.25rem;
		max-width: fit-content;
	}

	&.result-link-desktop {
		margin: 0.25rem 0;
		padding: 0.5rem 1rem;

		&:focus,
		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}

		&:focus-visible {
			outline: 2px solid ${colors.PURPS};
			outline-offset: -2px;
			border-radius: 0.25rem;
		}
	}

	&.result-link {
		padding: 0.75rem 1.5rem;
	}
`;

const ResultDescription = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	margin-left: 0.75rem;

	.search-result-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		display: -webkit-box;
		-webkit-line-clamp: 1;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.search-result-description {
		margin-top: 0.25rem;
		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.search-result-experience-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};

		svg {
			margin: 0.25rem 0.25rem 0;
		}
	}
`;

const isMobile = !PlatformUtils.isDesktop();
const SearchItem = ({
	pageLinkHref,
	recentSearchDisplayName,
	countryAndCityDescription,
	countryName,
	recentSearchCityAndCountryName,
	displayName,
	name,
	searchType,
	imageUrl,
	rank,
	entityId,
	onSearchItemClick,
	countExperiences,
	optionId,
}: any) => {
	const intl = useIntlAdapter();
	const resultLinkClassNames = classNames({
		'result-link': isMobile,
		'result-link-desktop': !isMobile,
	});
	const resultName = truncateToWord(
		displayName || name || recentSearchDisplayName,
		75,
	);
	const resultDescription =
		countryAndCityDescription ||
		countryName ||
		recentSearchCityAndCountryName;
	const shouldShowExperienceCount =
		(searchType === SEARCH_ENTITY_TYPE.COLLECTION ||
			searchType === SEARCH_ENTITY_TYPE.CATEGORY ||
			searchType === SEARCH_ENTITY_TYPE.SUBCATEGORY) &&
		!!countExperiences;

	if (!pageLinkHref) return null;
	return (
		<Link prefetch={false} href={pageLinkHref} passHref legacyBehavior>
			<SearchResultLinks
				className={resultLinkClassNames}
				id={optionId}
				{...(optionId && {
					role: 'option',
					tabIndex: -1,
					'aria-selected': false as const,
				})}
				onClick={() =>
					onSearchItemClick({ rank, searchType, entityId })
				}
				title={resultName}
			>
				<SearchItemImage
					imageUrl={imageUrl}
					// Explicitly pass empty string to alt to avoid accessibility issues. The image is decorative and doesn't add additional context to the search result.
					alt={''}
					searchType={searchType}
				/>
				<ResultDescription>
					<LSpan className='search-result-name'>{resultName}</LSpan>
					<LSpan className='search-result-description'>
						<Conditional if={shouldShowExperienceCount}>
							<LSpan className='search-result-experience-count'>
								{intl.formatMessage(
									countExperiences > 1
										? 'COUNT_EXPERIENCES'
										: 'COUNT_EXPERIENCE',
									countExperiences || 0,
								)}
								<DividerDotSvg />
							</LSpan>
						</Conditional>
						{resultDescription}
					</LSpan>
				</ResultDescription>
			</SearchResultLinks>
		</Link>
	);
};

export default SearchItem;
