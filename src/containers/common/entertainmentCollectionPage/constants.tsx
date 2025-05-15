import { Icon } from '@headout/eevee';
import Kids from '@headout/onix/web/category/entertainment/Kids';
import Musicals from '@headout/onix/web/category/entertainment/Musicals';
import Plays from '@headout/onix/web/category/entertainment/Plays';
import Specials from '@headout/onix/web/category/specials/Specials';
import Immersive from '@headout/onix/web/category/tickets/ImmersiveExperiences';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import Fire from '@headout/onix/web/ui/stroke/miscellaneous/Fire';

import { strings } from 'Constants/strings';

export const DEFAULT_CATEGORY_ICON = <Icon height={20} width={20} svg={Grid} />;

// This is a function to avoid SSR issues with strings
export const EntertainmentCategoryIconMap: () => Record<
	string,
	React.ReactNode
> = () => {
	return {
		[strings.ENTERTAINMENT_COLLECTIONS.TOP_SHOWS]: (
			<Icon height={20} width={20} svg={Fire} />
		),
		[strings.ENTERTAINMENT_COLLECTIONS.NEW]: (
			<Icon height={20} width={20} svg={Specials} />
		),
		[strings.ENTERTAINMENT_COLLECTIONS.MUSICALS]: (
			<Icon height={20} width={20} svg={Musicals} />
		),
		[strings.ENTERTAINMENT_COLLECTIONS.PLAYS]: (
			<Icon height={20} width={20} svg={Plays} />
		),
		[strings.ENTERTAINMENT_COLLECTIONS.KIDS]: (
			<Icon height={20} width={20} svg={Kids} />
		),
		[strings.ENTERTAINMENT_COLLECTIONS.IMMERSIVE_THEATRE]: (
			<Icon height={20} width={20} svg={Immersive} />
		),
		[strings.ENTERTAINMENT_COLLECTIONS.MORE_SHOWS]: (
			<Icon height={20} width={20} svg={Grid} />
		),
	};
};

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT = {
	dweb: 24,
	mweb: 12,
};
export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET = {
	dweb: 0,
	mweb: 0,
};
export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH = {
	dweb: 12,
	mweb: 4,
};
export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER =
	'entertainment-collection-page-top-shows-product-list';

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_CARD_SCROLL_OFFSET =
	{
		dweb: 234,
		mweb: 150,
	};

export const SCROLL_OFFSET = {
	dweb: 206,
	mweb: 136,
};
