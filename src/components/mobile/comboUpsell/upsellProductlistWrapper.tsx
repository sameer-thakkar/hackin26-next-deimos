import React from 'react';

import UpsellProductCardWrapper from './cardWrapper';
import type { MComboUpsell } from './interfaces';
import { UpsellExperienceCardList } from './styles';

interface IUpsellProductListWrapper {
	initialTourGroupId: string;
	onMoreDetailsClicked: (id: number) => void;
	onProductSelection: (tgid: number) => void;
	onProductUnselection: () => void;
	recommendedProductsList: MComboUpsell.TComboUpsellRecommendations;
	selectedCardId: number | null;
}

const UpsellProductListWrapper = ({
	initialTourGroupId,
	onMoreDetailsClicked,
	onProductSelection,
	onProductUnselection,
	recommendedProductsList,
	selectedCardId,
}: IUpsellProductListWrapper) => {
	return (
		<UpsellExperienceCardList>
			{recommendedProductsList?.map((recommendationCardData, index) => {
				const { comboDetails, amtourGroupCard } =
					recommendationCardData;

				return (
					<UpsellProductCardWrapper
						amTourGroupCardDetails={amtourGroupCard}
						comboDetails={comboDetails}
						initialTourGroupId={initialTourGroupId}
						key={`${comboDetails.productTourId}-${amtourGroupCard.id}`}
						onMoreDetailsClicked={onMoreDetailsClicked}
						onProductSelection={onProductSelection}
						onProductUnselection={onProductUnselection}
						productIndex={index + 1}
						recommendedProductsCount={
							recommendedProductsList?.length
						}
						selectedCardId={selectedCardId}
					/>
				);
			})}
		</UpsellExperienceCardList>
	);
};

export default UpsellProductListWrapper;
