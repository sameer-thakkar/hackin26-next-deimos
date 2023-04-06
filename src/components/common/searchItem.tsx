import Link from 'next/link';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SearchItemImage from 'Components/common/searchItemImage';

import { DividerDotSvg } from 'Assets/svg/feedPage';

import PlatformUtils from 'Utils/platformUtils';
import { truncateToWord } from 'Utils/stringUtils';

import { SEARCH_ENTITY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.4rem;
		max-width: fit-content;
	}

	&.result-link-desktop {
		margin: 0.4rem 0;
		padding: 0.8rem 1.6rem;

		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}
	}

	&.result-link {
		padding: 1.2rem 2.4rem;
	}
`;

const ResultDescription = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	margin-left: 1.2rem;

	.search-result-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		display: -webkit-box;
		-webkit-line-clamp: 1;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.search-result-description {
		margin-top: 0.4rem;
		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.search-result-experience-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;

		svg {
			margin: 0.4rem 0.4rem 0;
		}
	}
`;

const isMobile = !PlatformUtils.isDesktop();
const SearchItem = ({
	pageLinkAs,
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
	onSearchItemClick,
	countExperiences,
	isTreatment,
}: any) => {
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
		isTreatment &&
		searchType === SEARCH_ENTITY_TYPE.COLLECTION &&
		!!countExperiences;

	return (
		<Link as={pageLinkAs} href={pageLinkHref} passHref>
			<SearchResultLinks
				className={resultLinkClassNames}
				onClick={() => onSearchItemClick({ rank, searchType })}
				title={resultName}
			>
				<SearchItemImage
					imageUrl={imageUrl}
					alt={displayName || name}
					searchType={searchType}
					isTreatment={isTreatment}
				/>
				<ResultDescription>
					<LSpan className='search-result-name'>{resultName}</LSpan>
					<LSpan className='search-result-description'>
						<Conditional if={shouldShowExperienceCount}>
							<LSpan className='search-result-experience-count'>
								{strings.formatString(
									EN.COUNT_EXPERIENCES,
									countExperiences || '',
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
