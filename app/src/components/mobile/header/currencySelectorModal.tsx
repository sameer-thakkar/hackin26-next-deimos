'use client';

import type { TCurrencies, TCurrency } from 'app/src/api/currency';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { PROFILE_PAGE_MODAL } from 'Constants/constants';

import CurrencySelector from '../currencySelector';

type TProps = {
	activeModal: string;
	currencies: TCurrencies;
	geoLocationCurrency: TCurrency | null;
	deactivateModal: (...args: any[]) => any;
};

const CurrencySelectorModal = ({
	activeModal,
	currencies,
	geoLocationCurrency,
	deactivateModal,
}: TProps) => {
	return (
		<PopUpSlide
			visible={activeModal === PROFILE_PAGE_MODAL.CURRENCY}
			ContainerClassName='confirmation-popup-content currency-popup-content'
			onClose={deactivateModal}
			isSelectorModal
			allowTouchEvents
		>
			<CurrencySelector
				currencies={currencies}
				geoLocationCurrency={geoLocationCurrency}
				deactivateModal={deactivateModal}
			/>
		</PopUpSlide>
	);
};

export default CurrencySelectorModal;
