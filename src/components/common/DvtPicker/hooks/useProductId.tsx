import { useRouter } from 'next/router';

interface IUseProductId {
	isCrossSell: boolean;
	tourGroupId?: string | number;
}

export const useProductId = ({ tourGroupId, isCrossSell }: IUseProductId) => {
	const { query } = useRouter();
	const { id } = query;

	if (isCrossSell) {
		if (tourGroupId) {
			return {
				id: tourGroupId,
			};
		} else {
			throw new Error(
				'Need to have id passed as prop with isCrossSell being true',
			);
		}
	}

	return { id };
};
