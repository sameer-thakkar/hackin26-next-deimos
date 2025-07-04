import type { TProductCardDataV2 } from 'Components/mobile/miniProductCard/types';

export type TExperienceCardsProps = {
	isExperienceCardsVisible: boolean;
	productCards: TProductCardDataV2[];
	totalExperiences: number;
	handleSeeAllCtaClick: (event: React.MouseEvent) => void;
	cityCode: string;
	lang: string;
	collectionId: string;
	trackExperienceCardsScrolled: () => void;
	trackExperienceListExpanded: () => void;
	trackUserIntent?: () => void;
};
