'use client';

import { formatString } from 'app/src/utils/strings';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SearchItemImage from 'Components/common/searchItemImage';

import { DividerDotSvg } from 'Assets/svg/feedPage';

import { appAtom } from 'State/atoms/app';
import { truncateToWord } from 'Utils/stringUtils';

import { SEARCH_ENTITY_TYPE } from 'Constants/constants';

import { EN } from 'Static/labels/english';

import {
	searchResultDescription,
	searchResultExperienceCount,
	searchResultLinks,
	searchResultName,
} from './styles';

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
	onSearchItemClick,
	countExperiences,
}: any) => {
	const { isMobile } = useAtomValue(appAtom);

	const resultName = truncateToWord(
		displayName || name || recentSearchDisplayName,
		75,
	);
	const resultDescription =
		countryAndCityDescription ||
		countryName ||
		recentSearchCityAndCountryName;
	const shouldShowExperienceCount =
		searchType === SEARCH_ENTITY_TYPE.COLLECTION && !!countExperiences;

	if (!pageLinkHref) return null;
	return (
		<a
			className={cx(
				searchResultLinks,
				isMobile ? 'result-link' : 'result-link-desktop',
			)}
			title={resultName}
			href={pageLinkHref}
			onClick={() => onSearchItemClick({ rank, searchType })}
		>
			<SearchItemImage
				imageUrl={imageUrl}
				alt={displayName || name}
				searchType={searchType}
			/>
			<div className={resultDescription}>
				<LSpan className={searchResultName}>{resultName}</LSpan>
				<LSpan className={searchResultDescription}>
					<Conditional if={shouldShowExperienceCount}>
						<LSpan className={searchResultExperienceCount}>
							{formatString(
								EN.COUNT_EXPERIENCES,
								countExperiences || '',
							)}
							<DividerDotSvg />
						</LSpan>
					</Conditional>
					{resultDescription}
				</LSpan>
			</div>
		</a>
	);
};

export default SearchItem;
