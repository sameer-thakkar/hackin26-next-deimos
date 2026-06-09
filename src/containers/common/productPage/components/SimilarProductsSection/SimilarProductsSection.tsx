import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import RenderOneOf from 'Components/common/renderOneOf';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { createSanitisedIdentifer } from 'Utils/gen';
import { isBot as selectIsBot } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchSimilarProducts } from 'Thunks/similarProducts';

import {
	DesktopSimilarProductsSection,
	MobileSimilarProductsSection,
	SimilarProductsLoadingSection,
} from './components';
import type { TSimilarProductsSectionProps } from './types';

export const SimilarProductsSection = ({
	id,
	lang = DEFAULT_LANGUAGE,
	isMobile = false,
	isInWebviewMode = false,
}: TSimilarProductsSectionProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const similarExperiencesTitle = intl.getMessage<string>(
		'SIMILAR_EXPERIENCES',
	);

	const isBotRequest = useAppSelector(selectIsBot);
	const storeEntry = useAppSelector(
		state => state?.similarProductStore?.[id],
	);
	const similarProductIds: number[] = storeEntry?.productIdList ?? [];
	const dataLoaded = !!storeEntry && storeEntry.isFetching === false;

	const { loading } = useFetchQuery(
		[id, lang],
		() =>
			Promise.resolve(
				// @ts-expect-error TS(2345): thunk types
				dispatch(fetchSimilarProducts({ id, lang })),
			),
		{ enabled: !isBotRequest && !dataLoaded },
	);

	const isLoading = loading || (!dataLoaded && !isBotRequest);
	const parentIdentifier = createSanitisedIdentifer(similarExperiencesTitle);

	if (!isLoading && !similarProductIds.length) {
		return null;
	}

	return (
		<RenderOneOf positionalConditions={[isLoading, isMobile, !isMobile]}>
			<SimilarProductsLoadingSection
				isInWebviewMode={isInWebviewMode}
				isMobile={isMobile}
			/>
			<MobileSimilarProductsSection
				isInWebviewMode={isInWebviewMode}
				parentIdentifier={parentIdentifier}
				similarExperiencesTitle={similarExperiencesTitle}
				similarProductIds={similarProductIds}
			/>
			<DesktopSimilarProductsSection
				parentIdentifier={parentIdentifier}
				similarExperiencesTitle={similarExperiencesTitle}
				similarProductIds={similarProductIds}
			/>
		</RenderOneOf>
	);
};
