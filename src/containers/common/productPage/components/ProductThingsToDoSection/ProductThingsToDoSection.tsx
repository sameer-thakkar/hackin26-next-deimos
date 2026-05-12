import { useDispatch, useSelector } from 'react-redux';

import ThingsToDoSection from 'Components/common/thingsToDoSection';

import { useFetchQuery } from 'Hooks/useFetchQuery';
import { isBot as selectIsBot } from 'Utils/stateUtils';

import { fetchCategoriesByCityCode } from 'Thunks/categories';

import { ProductThingsToDoSectionSkeleton } from './components/ProductThingsToDoSectionSkeleton';
import type { TProductThingsToDoSectionProps } from './types';

export const ProductThingsToDoSection = ({
	cityCode,
	cityDisplayName,
	isMobile = false,
	lang = 'en',
	mwebPagePadding,
	primaryCategory,
	showStarredCategories = false,
}: TProductThingsToDoSectionProps) => {
	const dispatch = useDispatch<any>();
	const isBotRequest = useSelector(selectIsBot);
	const categoryIds = useSelector((state: any) =>
		cityCode ? state?.categoriesStore?.byCityCode?.[cityCode] : undefined,
	);

	const { loading } = useFetchQuery(
		[cityCode, lang],
		() =>
			Promise.resolve(
				dispatch(
					fetchCategoriesByCityCode({
						cityCode,
						lang,
					}),
				),
			),
		{
			enabled:
				!isBotRequest && Boolean(cityCode) && categoryIds === undefined,
		},
	);

	if (!isBotRequest && (loading || categoryIds === undefined)) {
		return (
			<ProductThingsToDoSectionSkeleton
				isMobile={isMobile}
				showStarredCategories={showStarredCategories}
			/>
		);
	}

	if (categoryIds === undefined) {
		return null;
	}

	return (
		<ThingsToDoSection
			cityDisplayName={cityDisplayName}
			cityCode={cityCode}
			lang={lang}
			primaryCategory={primaryCategory}
			showStarredCategories={showStarredCategories}
			isMobile={isMobile}
			mwebPagePadding={mwebPagePadding}
		/>
	);
};
