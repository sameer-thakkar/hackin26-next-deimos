import type { TCollection } from 'ReduxTypes/collection';

export type TCollectionStackCardProps = {
	collection: TCollection;
	additionalDataEventProperties?: Record<string, any>;
	rank: number;
};
