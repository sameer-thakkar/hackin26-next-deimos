import React from 'react';

import TourPeopleSection from 'Containers/common/oldTourPeopleSection';

import { strings } from 'Constants/strings';

import SlideUpPopup from '../slideUpPopup';

import UpsellBottomBar from './comboUpsellbottomBar';

interface IPaxSelectionBottomDrawer {
	comboTourGroupId: number;
	onPaxSelectionDrawerClose: (...args: any) => void;
	upsellProductTourId: number;
}

const PaxSelectionBottomDrawer = ({
	comboTourGroupId,
	onPaxSelectionDrawerClose,
	upsellProductTourId,
}: IPaxSelectionBottomDrawer) => {
	return (
		<>
			<SlideUpPopup
				visible={true}
				heading={strings.COMBO_UPSELL.WHO_COMING}
				onClose={onPaxSelectionDrawerClose}
			>
				<TourPeopleSection
					id={comboTourGroupId}
					tourId={upsellProductTourId}
				/>
			</SlideUpPopup>
			<UpsellBottomBar
				bottomBarAction={onPaxSelectionDrawerClose}
				bottomBarText={strings.COMBO_UPSELL.CONFIRM_SELECTION}
				isSkippingEnabled={false}
			/>
		</>
	);
};

export default PaxSelectionBottomDrawer;
