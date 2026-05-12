import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import { css } from '@headout/pixie/css';

import { SavedCardsContainer } from 'Components/common/profileSection/savedCardSection/savedCardsContainer';
import { SavedCardHeader } from 'Components/mobile/savedCards/savedCardHeader';

const SavedCardsOnProfile = () => {
	return (
		<div data-qa-marker='saved-cards-page'>
			<SavedCardHeader />
			<div
				className={css({
					padding: 'space.16',
				})}
			>
				<SavedCardsContainer isMobile />
			</div>
		</div>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default SavedCardsOnProfile;
