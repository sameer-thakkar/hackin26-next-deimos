import { useEffect } from 'react';

import type { LanguageVariantSwipeSheetProps } from 'Components/mobile/languageVariantCardsSwipesheet/interface';
import { VariantListWrapper } from 'Components/mobile/languageVariantCardsSwipesheet/styles';
import { VariantCard } from 'Components/mobile/languageVariantCardsSwipesheet/variantCards';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { trackEvent } from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MWEB_DRAWER_TYPES } from 'Constants/constants';

export const LanguageVariantSwipeSheet = ({
	langSelected,
	id,
}: LanguageVariantSwipeSheetProps) => {
	const { pricing, product } = useAppSelector(state => ({
		pricing: getPricing(state, id),
		product: getProduct(state, id),
	}));
	const { currency } = pricing;
	const isOpenDated = isTourGroupOpenDated(product);
	const { sortedVariantList } = useVariantOrdering({
		tgid: id,
		filterSelectedAdditionalProperty: true,
		selectedFilter: langSelected,
	});

	useEffect(() => {
		trackEvent({
			eventName: 'Select page drawer open',
			[ANALYTICS_PROPERTIES.DRAWER_TYPE]:
				MWEB_DRAWER_TYPES.VARIANTS_DRAWER,
		});
	}, []);

	return (
		<VariantListWrapper data-qa-marker='variant-card-swipe-sheet'>
			{sortedVariantList.map((tour: any) => {
				return (
					<VariantCard
						key={tour.tour.name}
						currency={currency}
						tgid={Number(id)}
						isOpenDated={isOpenDated}
						langSelected={langSelected}
						{...tour}
					/>
				);
			})}
		</VariantListWrapper>
	);
};
