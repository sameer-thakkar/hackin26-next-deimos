import { css } from '@headout/pixie/css';

import { SavedCardsContainer } from 'Components/common/profileSection/savedCardSection/savedCardsContainer';
import { SavedCardHeader } from 'Components/mobile/savedCards/savedCardHeader';

const SavedCardsOnProfile = () => {
	return (
		<>
			<SavedCardHeader />
			<div
				className={css({
					padding: 'space.16',
				})}
			>
				<SavedCardsContainer isMobile />
			</div>
		</>
	);
};

export default SavedCardsOnProfile;
