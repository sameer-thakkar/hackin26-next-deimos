import type {
	TCategoryPageProps,
	TCategoryRatingsProps,
} from 'Containers/common/cityCategoryPage/interface';

export type TSubCategoryPageProps = TCategoryPageProps & {
	subCategoryId: string;
};

export type TSubCategoryRatingsProps = TCategoryRatingsProps & {
	isTicketCategory?: boolean;
};
