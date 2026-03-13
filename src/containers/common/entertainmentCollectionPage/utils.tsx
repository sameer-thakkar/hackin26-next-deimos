import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';

import type { TOnixIconName } from '@headout/onix/web/utils/types';

import { DEFAULT_ICON_NAME } from 'Containers/common/entertainmentCollectionPage/constants';

/**
 * Returns the icon name for the given entertainment section, falling back to
 * the default icon when API metadata is missing.
 */
export const getEntertainmentSectionIconName = (section: TSectionMetadata) =>
	(section.icon || DEFAULT_ICON_NAME) as TOnixIconName;
