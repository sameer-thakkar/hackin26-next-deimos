'use client';

import type { TLanguages } from 'app/src/api/language';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { PROFILE_PAGE_MODAL } from 'Constants/constants';

import LanguageSelector from '../languageSelector';

type TProps = {
	host: string;
	languages: TLanguages;
	activeModal: string;
	deactivateModal: (...args: any[]) => void;
};

const LanguageSelectorModal = ({
	host,
	languages,
	activeModal,
	deactivateModal,
}: TProps) => {
	return (
		<PopUpSlide
			visible={activeModal === PROFILE_PAGE_MODAL.LANGUAGE}
			ContainerClassName='confirmation-popup-content language-popup-content'
			onClose={deactivateModal}
			isSelectorModal
			allowTouchEvents
		>
			<LanguageSelector
				host={host}
				languages={languages}
				deactivateModal={deactivateModal}
			/>
		</PopUpSlide>
	);
};

export default LanguageSelectorModal;
