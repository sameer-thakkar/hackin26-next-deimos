import React, { useEffect } from 'react';

import UniversalSearch, {
	UNIVERSAL_SEARCH_RESULTS_WRAPPER,
} from 'Containers/mobile/universalSearch';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

type Props = {
	onClose: () => void;
	visible: boolean;
};

const UniversalSearchPopupSlide = ({ onClose, visible }: Props) => {
	const handleSearchBarDropdown = ({ initialState }: any) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.STARTED,
			[ANALYTICS_PROPERTIES.INITIAL_STATE]: initialState,
		});
	};

	useEffect(() => {
		if (visible) {
			window.document.documentElement.style.overflow = 'hidden';
			window.document.body.style.position = 'relative';
			window.document.body.style.height = '100vh';
		} else {
			window.document.documentElement.style.overflow = 'auto';
			window.document.body.style.overflow = 'auto';
			window.document.body.style.position = '';
			window.document.body.style.height = '';
		}
	}, [visible]);

	return (
		<PopUpSlide
			visible={visible}
			isSelectorModal
			allowTouchEvents
			onClose={onClose}
			scrollContainerId={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
		>
			<AlgoliaSearchContext.Consumer>
				{algoliaSearchIndexes => (
					<UniversalSearch
						handleSearchBarDropdown={handleSearchBarDropdown}
						popupCloseCallback={onClose}
						// @ts-expect-error TS(2698): Spread types may only be created from object types... Remove this comment to see the full error message
						{...algoliaSearchIndexes}
					/>
				)}
			</AlgoliaSearchContext.Consumer>
		</PopUpSlide>
	);
};

export default UniversalSearchPopupSlide;
